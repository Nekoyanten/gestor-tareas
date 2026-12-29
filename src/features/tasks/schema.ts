import { z } from 'zod';

const title = z.string().trim().min(1).max(200);
const notes = z.string().max(5000);
const due = z.iso.date().nullable();

export const newTaskSchema = z.object({ id: z.uuid(), title, due });
export const taskPatchSchema = z.object({ title, notes, due }).partial().refine((patch) => Object.keys(patch).length > 0);
export const idSchema = z.uuid();
export type NewTask = z.infer<typeof newTaskSchema>;
