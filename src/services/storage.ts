import pb from '../lib/pocketbase';
import { getAuth } from './auth';

async function uploadThumbnail(presentationId: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append('thumbnail', file);
  const record = await pb.collection('presentations').update(presentationId, formData);
  return pb.files.getURL(record, record.thumbnail);
}

export { uploadThumbnail };

export const slideImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function uploadSlideImage(file: File): Promise<string> {
  const user = getAuth();
  if (!user) throw new Error('Войдите в аккаунт для загрузки изображений.');
  if (!slideImageTypes.includes(file.type)) {
    throw new Error('Выберите изображение PNG, JPEG, WebP или GIF.');
  }
  if (!file.size || file.size > 5 * 1024 * 1024) {
    throw new Error('Файл должен быть непустым и не больше 5 МБ.');
  }

  const body = new FormData();
  body.append('user_id', user.id);
  body.append('file', file);
  // Одновременные загрузки фона и объекта не должны отменять друг друга.
  const record = await pb.collection('slide_images').create(body, { requestKey: null });
  return pb.files.getURL(record, record.file);
}
