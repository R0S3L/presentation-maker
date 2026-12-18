import { configureStore } from '@reduxjs/toolkit';
import { expect, it, vi } from 'vitest';
import { rootReducer } from '../store';
import {
  clearError, fetchPresentations, removePresentationAsync, resetServer,
} from '../store/slices/serverSlice';
import { getPresentations, deletePresentation } from '../services/presentation';
import { createTestPresentation } from '../data';

vi.mock('../services/presentation', () => ({
  getPresentations: vi.fn(),
  deletePresentation: vi.fn(),
}));

const data = createTestPresentation();
const record = {
  id: 'server-id', name: data.name, data, user_id: 'owner',
  thumbnail: '', created: '', updated: '',
};

it('удаляет карточку только после подтверждения PocketBase', async () => {
  const store = configureStore({ reducer: rootReducer });
  vi.mocked(getPresentations).mockResolvedValueOnce([record]);
  await store.dispatch(fetchPresentations()).unwrap();
  vi.mocked(deletePresentation).mockRejectedValueOnce(new Error('offline'));
  await store.dispatch(removePresentationAsync(record.id));
  expect(store.getState().server.records).toEqual([record]);
  expect(store.getState().server.status).toBe('error');
  store.dispatch(clearError());
  expect(store.getState().server.error).toBeNull();
  vi.mocked(deletePresentation).mockResolvedValueOnce(undefined);
  await store.dispatch(removePresentationAsync(record.id)).unwrap();
  expect(store.getState().server.records).toEqual([]);
  expect(store.getState().server.status).toBe('idle');
});

it('игнорирует ответ после ухода со страницы списка', () => {
  const store = configureStore({ reducer: rootReducer });
  store.dispatch(fetchPresentations.pending('old', undefined));
  store.dispatch(resetServer());
  store.dispatch(fetchPresentations.fulfilled([record], 'old', undefined));
  expect(store.getState().server.records).toBeNull();
});

it('устаревшая ошибка не сбрасывает статус нового запроса', () => {
  const store = configureStore({ reducer: rootReducer });
  store.dispatch(fetchPresentations.pending('old', undefined));
  store.dispatch(fetchPresentations.pending('new', undefined));
  store.dispatch(fetchPresentations.rejected(new Error('offline'), 'old', undefined));
  expect(store.getState().server.status).toBe('loading');
  store.dispatch(fetchPresentations.fulfilled([record], 'new', undefined));
  expect(store.getState().server.records).toEqual([record]);
  expect(store.getState().server.error).toBeNull();
});
