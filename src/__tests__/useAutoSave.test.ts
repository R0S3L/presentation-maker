// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from '../store';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useAutoSave } from '../hooks/useAutoSave';
import { Toast } from '../components/Toast';
import { savePresentation, type PresentationRecord } from '../services/presentation';
import type { Presentation } from '../types/presentation';

vi.mock('../services/presentation', () => ({ savePresentation: vi.fn() }));
const save = vi.mocked(savePresentation);
const record = { id: 'server' } as PresentationRecord;
const created = vi.fn();
let root: Root;
let container: HTMLDivElement;
let state: ReturnType<typeof useAutoSave>;

function Probe({ data, id }: { data: Presentation; id?: string }) {
  state = useAutoSave(data, id, created);
  return state.notice && createElement(Toast, {
    type: state.notice,
    message: state.notice === 'error' ? state.saveError : 'Сохранено',
    onClose: state.dismiss,
    onRetry: state.notice === 'error' ? state.triggerSave : undefined,
  });
}

function render(name: string, id?: string) {
  const data = { name, id: 'local', activeSlideId: '', slides: [] };
  act(() => root.render(createElement(Provider, { store, children: createElement(Probe, { data, id }) })));
}

async function tick(ms: number) {
  await act(async () => { await vi.advanceTimersByTimeAsync(ms); });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers();
  container = document.createElement('div');
  root = createRoot(container);
  save.mockReset().mockResolvedValue(record);
  created.mockClear();
});

afterEach(() => {
  act(() => root.unmount());
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('не перезаписывает открытую запись и ждёт 2 секунды после последней правки', async () => {
  render('A', 'server');
  await tick(3000);
  render('B', 'server');
  await tick(1500);
  render('C', 'server');
  await tick(1999);
  expect(save).not.toHaveBeenCalled();
  expect(state.dirty).toBe(true);
  await tick(1);
  expect(save).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name: 'C' }), 'server');
  expect(state.status).toBe('saved');
  expect(state.notice).toBe('success');
  await tick(3000);
  expect(state.notice).toBeNull();
});

it('при долгом создании обновляет ту же запись последней версией', async () => {
  let finish!: (value: PresentationRecord) => void;
  save.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  render('A');
  await tick(2000);
  expect(state.status).toBe('saving');
  render('B');
  await tick(2000);
  expect(save).toHaveBeenCalledTimes(1);
  await act(async () => { finish(record); });
  expect(created).toHaveBeenCalledExactlyOnceWith('server');
  expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'B' }), 'server');
  expect(state.dirty).toBe(false);
});

it('сохраняет перед уходом и отменяет отложенный запрос', async () => {
  render('A');
  await act(async () => { expect(await state.beforeLeave()).toBe(true); });
  await tick(3000);
  expect(save).toHaveBeenCalledTimes(1);
});

it('повторяет сохранение из уведомления без ожидания таймера', async () => {
  save.mockRejectedValueOnce(new Error('offline'));
  render('Исходная версия', 'server');
  render('Правки', 'server');
  await tick(2000);
  const retry = container.querySelector<HTMLButtonElement>('[role="alert"] button');
  expect(retry?.textContent).toBe('Повторить');
  await act(async () => { retry!.click(); });
  expect(save).toHaveBeenCalledTimes(2);
  expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'Правки' }), 'server');
  expect(state.status).toBe('saved');
  expect(container.querySelector('[role="alert"]')).toBeNull();
});

it('после ошибки оставляет изменения и позволяет сохранить вручную', async () => {
  save.mockRejectedValueOnce(new Error('offline'));
  render('A');
  await tick(2000);
  expect(state.status).toBe('error');
  expect(state.dirty).toBe(true);
  await tick(6000);
  expect(state.notice).toBeNull();
  expect(state.status).toBe('error');
  await act(async () => { await state.triggerSave(); });
  expect(state.status).toBe('saved');
});
