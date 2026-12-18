import { beforeEach, expect, it, vi } from 'vitest';
import { uploadSlideImage } from '../services/storage';

const api = vi.hoisted(() => ({
  create: vi.fn(),
  getURL: vi.fn(),
  getAuth: vi.fn(),
}));

vi.mock('../services/auth', () => ({ getAuth: api.getAuth }));
vi.mock('../lib/pocketbase', () => ({
  default: {
    collection: (name: string) => {
      expect(name).toBe('slide_images');
      return { create: api.create };
    },
    files: { getURL: api.getURL },
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  api.getAuth.mockReturnValue({ id: 'owner' });
});

it('получает постоянный URL из сохранённой записи PocketBase', async () => {
  const file = new File(['image'], 'photo.png', { type: 'image/png' });
  const record = { id: 'record', file: 'photo_123.png' };
  api.create.mockResolvedValue(record);
  api.getURL.mockReturnValue('http://localhost/photo_123.png');
  expect(await uploadSlideImage(file)).toBe('http://localhost/photo_123.png');
  const body: FormData = api.create.mock.calls[0][0];
  expect(body.get('file')).toBe(file);
  expect(body.get('user_id')).toBe('owner');
  expect(api.getURL).toHaveBeenCalledWith(record, record.file);
});

it.each([
  new File([], 'empty.png', { type: 'image/png' }),
  new File(['text'], 'text.txt', { type: 'text/plain' }),
  new File([new Uint8Array(5242881)], 'big.jpg', { type: 'image/jpeg' }),
])('отклоняет неподходящий файл до запроса %#', async file => {
  await expect(uploadSlideImage(file)).rejects.toThrow();
  expect(api.create).not.toHaveBeenCalled();
});

it('требует авторизацию для отправки изображения', async () => {
  api.getAuth.mockReturnValue(null);
  await expect(uploadSlideImage(new File(['x'], 'a.png', { type: 'image/png' }))).rejects.toThrow('Войдите');
  expect(api.create).not.toHaveBeenCalled();
});
