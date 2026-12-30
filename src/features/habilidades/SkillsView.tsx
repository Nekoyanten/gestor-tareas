'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Loaded } from '@/features/shared/Loaded';
import { SkillDetail } from './SkillDetail';
import { SkillList } from './SkillList';

const title = 'text-[2rem] leading-tight font-bold tracking-tight';

/** La lista, o una sola habilidad con `?id=`. */
export function SkillsView() {
  const id = useSearchParams().get('id');
  if (!id) {
    return (
      <>
        <h1 className={title}>Habilidades</h1>
        <Loaded>{(data, today) => <SkillList data={data} today={today} />}</Loaded>
      </>
    );
  }
  return (
    <>
      <Link href="/habilidades" className="-mt-3 mb-1 inline-flex min-h-11 items-center text-sm text-soft hover:text-ink"><span aria-hidden="true">←&nbsp;</span>Todas las habilidades</Link>
      <Loaded>
        {(data, today) => {
          const skill = data.skills.find((s) => s.id === id);
          return skill ? <SkillDetail key={id} skill={skill} data={data} today={today} /> : <h1 className={title}>Esta habilidad ya no existe</h1>;
        }}
      </Loaded>
    </>
  );
}
