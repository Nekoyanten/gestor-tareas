-- Esquema inicial. Los permisos viven aquí (RLS): la interfaz nunca es la única barrera.

-- ---------- Personas ----------
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60)
);

-- Separada de profiles porque nadie más del grupo debe verla.
create table user_settings (
  user_id uuid primary key references profiles on delete cascade,
  timezone text not null default 'America/Bogota',
  reminders_enabled boolean not null default true,
  reminder_hour smallint check (reminder_hour between 6 and 21) -- null = automática
);

create function handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name) values (new.id, left(split_part(new.email, '@', 1), 60));
  insert into public.user_settings (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- ---------- Grupos ----------
create table groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  owner_id uuid not null references profiles on delete cascade,
  invite_code uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table group_members (
  group_id uuid not null references groups on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index on group_members (user_id);

create function add_owner_as_member() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.group_members (group_id, user_id) values (new.id, new.owner_id);
  return new;
end $$;
create trigger on_group_created after insert on groups for each row execute function add_owner_as_member();

-- security definer evita que la política de group_members se consulte a sí misma.
create function is_member(p_group uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members where group_id = p_group and user_id = auth.uid());
$$;
create function shares_group(p_user uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members a join public.group_members b using (group_id)
                 where a.user_id = auth.uid() and b.user_id = p_user);
$$;

create function join_group(p_code uuid) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_group uuid;
begin
  if auth.uid() is null then raise exception 'unauthenticated'; end if;
  select id into v_group from public.groups where invite_code = p_code;
  if v_group is null then raise exception 'not_found'; end if;
  insert into public.group_members (group_id, user_id) values (v_group, auth.uid()) on conflict do nothing;
  return v_group;
end $$;

-- ---------- Tareas ----------
create table tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  notes text not null default '' check (char_length(notes) <= 5000),
  due_date date,
  group_id uuid references groups on delete cascade,          -- null = tarea propia
  created_by uuid references profiles on delete set null,
  assignee_id uuid references profiles on delete set null,    -- null = sin asignar (solo en grupos)
  completed_at timestamptz,                                   -- null = pendiente
  completed_by uuid references profiles on delete set null,
  postponed_count integer not null default 0,
  created_at timestamptz not null default now(),
  check (group_id is not null or assignee_id = created_by),
  -- Solo se asigna a miembros. Si alguien sale del grupo, sus tareas quedan sin asignar.
  foreign key (group_id, assignee_id) references group_members (group_id, user_id) on delete set null (assignee_id)
);
create index on tasks (assignee_id, due_date) where completed_at is null;
create index on tasks (group_id, due_date);
create index on tasks (completed_by, completed_at) where completed_at is not null;

create function count_postponement() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.due_date > old.due_date then new.postponed_count := old.postponed_count + 1; end if;
  return new;
end $$;
create trigger on_due_date_moved before update of due_date on tasks for each row execute function count_postponement();

-- ---------- Habilidades (siempre privadas) ----------
create table skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  weekly_target smallint not null default 3 check (weekly_target between 1 and 7), -- días por semana
  status text not null default 'active' check (status in ('active', 'paused', 'achieved')),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create index on skills (user_id);

-- Cada persona vincula una tarea con su propia habilidad, también en tareas de grupo.
create table task_skills (
  task_id uuid not null references tasks on delete cascade,
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  skill_id uuid not null,
  primary key (task_id, user_id),
  foreign key (skill_id, user_id) references skills (id, user_id) on delete cascade
);

create table practice_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  skill_id uuid not null,
  task_id uuid unique references tasks on delete set null,    -- null = práctica registrada a mano
  practiced_on date not null,                                 -- fecha local de la persona
  created_at timestamptz not null default now(),
  foreign key (skill_id, user_id) references skills (id, user_id) on delete cascade
);
create index on practice_logs (user_id, practiced_on);

-- ---------- Componente inteligente ----------
create table reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  skill_id uuid not null references skills on delete cascade,
  kind text not null check (kind in ('meta', 'retomar')),
  sent_on date not null,
  emailed_at timestamptz,
  email_attempts smallint not null default 0,
  dismissed_at timestamptz,
  unique (user_id, sent_on)                                   -- máximo uno al día, aunque el proceso se repita
);

create table idea_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  kind text not null check (kind in ('sobrecarga', 'aplazada', 'meta', 'momento')),
  subject text not null default '',                           -- id de la tarea o habilidad, si aplica
  response text not null check (response in ('useful', 'dismissed')),
  created_at timestamptz not null default now()
);
create index on idea_responses (user_id, created_at);

-- ---------- Completar y reabrir ----------
-- Una sola transacción: la tarea y su práctica se guardan juntas o no se guardan.
create function complete_task(p_task uuid) returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  update public.tasks t set completed_at = now(), completed_by = v_uid
   where t.id = p_task and t.completed_at is null
     and ((t.group_id is null and t.created_by = v_uid) or public.is_member(t.group_id));
  if not found then
    if exists (select 1 from public.tasks t where t.id = p_task
               and ((t.group_id is null and t.created_by = v_uid) or public.is_member(t.group_id))) then
      return; -- ya estaba completada: repetir la acción no cambia nada
    end if;
    raise exception 'not_found';
  end if;
  insert into public.practice_logs (user_id, skill_id, task_id, practiced_on)
  select v_uid, s.id, p_task, (now() at time zone c.timezone)::date
    from public.task_skills ts
    join public.skills s on s.id = ts.skill_id and s.status = 'active'
    join public.user_settings c on c.user_id = v_uid
   where ts.task_id = p_task and ts.user_id = v_uid
  on conflict (task_id) do nothing;
end $$;

create function reopen_task(p_task uuid) returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  update public.tasks t set completed_at = null, completed_by = null
   where t.id = p_task and ((t.group_id is null and t.created_by = v_uid) or public.is_member(t.group_id));
  if not found then raise exception 'not_found'; end if;
  delete from public.practice_logs where task_id = p_task;
end $$;

-- ---------- Permisos ----------
alter table profiles enable row level security;
alter table user_settings enable row level security;
alter table groups enable row level security;
alter table group_members enable row level security;
alter table tasks enable row level security;
alter table skills enable row level security;
alter table task_skills enable row level security;
alter table practice_logs enable row level security;
alter table reminders enable row level security;
alter table idea_responses enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on function is_member, shares_group, join_group, complete_task, reopen_task to authenticated;

grant select, update (display_name) on profiles to authenticated;
create policy ver on profiles for select to authenticated using (id = auth.uid() or shares_group(id));
create policy editar on profiles for update to authenticated using (id = auth.uid());

grant select, update (timezone, reminders_enabled, reminder_hour) on user_settings to authenticated;
create policy propio on user_settings to authenticated using (user_id = auth.uid());

grant select, insert (name, owner_id), update (name, invite_code), delete on groups to authenticated;
create policy ver on groups for select to authenticated using (owner_id = auth.uid() or is_member(id));
create policy crear on groups for insert to authenticated with check (owner_id = auth.uid());
create policy editar on groups for update to authenticated using (owner_id = auth.uid());
create policy borrar on groups for delete to authenticated using (owner_id = auth.uid());

grant select, delete on group_members to authenticated;
create policy ver on group_members for select to authenticated using (is_member(group_id));
-- Cada quien puede salir y el dueño puede sacar a otros. El dueño no sale: borra el grupo.
create policy salir on group_members for delete to authenticated using (
  exists (select 1 from groups g where g.id = group_id and g.owner_id <> group_members.user_id
          and (group_members.user_id = auth.uid() or g.owner_id = auth.uid())));

-- completed_at, completed_by y postponed_count no se editan directamente.
grant select, insert (id, title, notes, due_date, group_id, created_by, assignee_id), update (title, notes, due_date, assignee_id), delete on tasks to authenticated;
create policy ver on tasks for select to authenticated using ((group_id is null and created_by = auth.uid()) or is_member(group_id));
create policy crear on tasks for insert to authenticated with check (created_by = auth.uid() and (group_id is null or is_member(group_id)));
create policy editar on tasks for update to authenticated using ((group_id is null and created_by = auth.uid()) or is_member(group_id));
create policy borrar on tasks for delete to authenticated using (
  (created_by = auth.uid() and (group_id is null or is_member(group_id)))
  or exists (select 1 from groups g where g.id = group_id and g.owner_id = auth.uid()));

grant select, insert, update (name, weekly_target, status), delete on skills to authenticated;
create policy propio on skills to authenticated using (user_id = auth.uid());

grant select, insert, update (skill_id), delete on task_skills to authenticated;
create policy propio on task_skills to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (select 1 from tasks t where t.id = task_id));

grant select, insert (skill_id, practiced_on), delete on practice_logs to authenticated;
create policy propio on practice_logs to authenticated using (user_id = auth.uid());

grant select, update (dismissed_at) on reminders to authenticated;
create policy propio on reminders to authenticated using (user_id = auth.uid());

grant select, insert (kind, subject, response) on idea_responses to authenticated;
create policy propio on idea_responses to authenticated using (user_id = auth.uid());

-- El proceso de recordatorios usa service_role, que no pasa por RLS.
grant all on all tables in schema public to service_role;
