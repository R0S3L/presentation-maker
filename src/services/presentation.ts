import { z } from 'zod';
import pb from '../lib/pocketbase';
import { PresentationSchema } from '../schemas/presentation';
import type { Presentation } from '../types/presentation';
import { getAuth } from './auth';

const presentations = pb.collection('presentations');

// id — ключ записи PocketBase, data.id — локальный ID в редакторе.
const PresentationRecordSchema = z.object({
  id: z.string().min(1),
  user_id: z.string().min(1),
  name: PresentationSchema.shape.name,
  data: PresentationSchema,
  thumbnail: z.string(),
  created: z.string(),
  updated: z.string(),
});

export type PresentationRecord = z.infer<typeof PresentationRecordSchema>;

function requireUserId(): string {
  const user = getAuth();
  if (!user) throw new Error('Пользователь не авторизован');
  return user.id;
}

export async function getPresentations(): Promise<PresentationRecord[]> {
  const records = await presentations.getFullList({
    sort: '-updated',
    filter: pb.filter('user_id = {:userId}', { userId: requireUserId() }),
  });
  return z.array(PresentationRecordSchema).parse(records);
}

export async function getPresentation(recordId: string): Promise<PresentationRecord> {
  requireUserId();
  const record = await presentations.getOne(recordId);
  return PresentationRecordSchema.parse(record);
}

export async function savePresentation(
  presentation: Presentation,
  recordId?: string,
): Promise<PresentationRecord> {
  const userId = requireUserId();
  const data = PresentationSchema.parse(presentation);
  const fields = { name: data.name, data };

  const record = recordId === undefined
    ? await presentations.create({ ...fields, user_id: userId })
    : await presentations.update(recordId, fields);

  return PresentationRecordSchema.parse(record);
}

export async function deletePresentation(recordId: string): Promise<void> {
  requireUserId();
  await presentations.delete(recordId);
}
