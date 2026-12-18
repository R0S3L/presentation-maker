import { configureStore } from '@reduxjs/toolkit';
import { expect, it, vi } from 'vitest';
import { createPresentation } from '../functions/presentationFunc';
import { savePresentation, deletePresentation } from '../services/presentation';
import { rootReducer } from '../store';
import { undo, redo } from '../store/slices/historySlice';
import { setPresentation, updatePresentationName } from '../store/slices/presentationSlice';
import { createPresentationAsync, savePresentationAsync, removePresentationAsync } from '../store/slices/serverSlice';

vi.mock('../services/presentation', () => ({ savePresentation: vi.fn(), deletePresentation: vi.fn() }));

function setup() {
  const store = configureStore({ reducer: rootReducer });
  const data = createPresentation('Исходное');
  store.dispatch(setPresentation(data));
  vi.mocked(savePresentation).mockImplementation(async snapshot => ({
    data: snapshot, name: snapshot.name, id: 'server', created: '', updated: '', user_id: 'owner', thumbnail: '',
  }));
  return store;
}

it('после создания и сохранения Undo срабатывает с первого раза, сохранение не уничтожает Redo', async () => {
  const { dispatch, getState } = setup();
  const original = getState().presentation.presentation!;
  await dispatch(createPresentationAsync(original)).unwrap();
  expect(getState().history.lastSaved).toEqual(original);
  expect(getState().history.past).toHaveLength(0);
  dispatch(updatePresentationName('Правка'));
  const edited = getState().presentation.presentation!;
  await dispatch(savePresentationAsync({ presentation: edited, recordId: 'server' })).unwrap();
  expect(getState().history.lastSaved).toEqual(edited);
  dispatch(undo());
  expect(getState().presentation.presentation).toEqual(original);
  await dispatch(savePresentationAsync({ presentation: original, recordId: 'server' })).unwrap();
  dispatch(redo());
  expect(getState().presentation.presentation).toEqual(edited);
});

it('сбой сохранения или удаления сохраняет историю, успешное удаление очищает её', async () => {
  const { dispatch, getState } = setup();
  dispatch(updatePresentationName('Правка'));
  const history = getState().history;
  vi.mocked(savePresentation).mockRejectedValueOnce(new Error('offline'));
  await dispatch(createPresentationAsync(getState().presentation.presentation!));
  vi.mocked(deletePresentation).mockRejectedValueOnce(new Error('offline'));
  await dispatch(removePresentationAsync('server'));
  expect(getState().history).toEqual(history);
  await dispatch(removePresentationAsync('server')).unwrap();
  expect(getState().history).toEqual({ past: [], future: [], transactionStart: null, lastSaved: null });
});

it('при новой правке во время запроса сохраняется отправленный снимок', async () => {
  const { dispatch, getState } = setup();
  const snapshot = getState().presentation.presentation!;
  const request = dispatch(createPresentationAsync(snapshot));
  dispatch(updatePresentationName('Ещё одна правка'));
  await request.unwrap();
  expect(getState().history.lastSaved).toEqual(snapshot);
  expect(getState().presentation.presentation?.name).toBe('Ещё одна правка');
  dispatch(setPresentation(createPresentation('Другой документ')));
  expect(getState().history.lastSaved).toBeNull();
  expect(getState().history.past).toHaveLength(0);
});
