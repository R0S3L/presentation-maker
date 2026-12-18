// @vitest-environment jsdom
import { act, createElement as h } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ExportButton } from '../components/ExportButton';
import { ImportButton } from '../components/ImportButton';
import { usePresentationRoute } from '../hooks/usePresentationRoute';
import { store } from '../store';
import { createTestPresentation } from '../data';
import { parsePresentationFile } from '../utils/validate';

const data = createTestPresentation();
vi.mock('../services/presentation', () => ({
  getPresentation: async () => ({ data: { ...data, name: 'Исходная презентация' } }),
}));
let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('скачивает JSON с именем презентации и сохраняет структуру слайдов', async () => {
  const blobUrl = vi.fn((_blob: Blob) => 'blob:test');
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = blobUrl;
    static revokeObjectURL = vi.fn();
  });
  let name = '';
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    name = this.download;
  });
  act(() => root.render(h(ExportButton, { presentation: data, notify: vi.fn() })));
  act(() => container.querySelector('button')!.click());
  expect(name).toBe(data.name + '.json');
  const blob = blobUrl.mock.calls[0][0];
  const text = await new Promise<string>(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(blob);
  });
  expect(parsePresentationFile(text)).toEqual({ ok: true, data });
});

it.each(['{', 'null', '{"slides":[]}', JSON.stringify({ ...data, activeSlideId: 'missing' })])(
  'отклоняет повреждённый файл %#', text => {
    expect(parsePresentationFile(text).ok).toBe(false);
  },
);

it('не покидает редактор при ошибке и открывает исправленный файл без старого серверного ID', async () => {
  const onError = vi.fn();
  const beforeLeave = vi.fn(async () => true);
  function Page() {
    const { id, ready } = usePresentationRoute();
    if (!ready) return null;
    return h('div', null, id || 'new', h(ImportButton, { onError, beforeLeave }));
  }
  await act(async () => root.render(h(Provider, { store, children:
    h(MemoryRouter, { initialEntries: ['/editor/existing'] },
      h(Routes, null, h(Route, { path: '/editor/:id?', element: h(Page) }))) })));
  expect(container.textContent).toContain('existing');
  const input = container.querySelector('input')!;
  async function pick(text: string) {
    Object.defineProperty(input, 'files', { configurable: true, value: [{ text: async () => text }] });
    await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); });
  }
  const original = store.getState().presentation.presentation;
  await pick('{');
  expect(onError).toHaveBeenCalledOnce();
  expect(beforeLeave).not.toHaveBeenCalled();
  expect(store.getState().presentation.presentation).toBe(original);
  await pick(JSON.stringify(data));
  expect(beforeLeave).toHaveBeenCalledOnce();
  expect(store.getState().presentation.presentation).toEqual(data);
  expect(store.getState().history.past).toEqual([]);
  expect(container.textContent).toContain('new');
});
