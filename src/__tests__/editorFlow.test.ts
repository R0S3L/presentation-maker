// @vitest-environment jsdom
import { act, createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { expect, it, vi } from 'vitest';
import { App } from '../components/App';
import { rootReducer } from '../store';
import type { Presentation } from '../types/presentation';

const session = vi.hoisted(() => ({ loggedIn: false }));
vi.mock('../services/auth', () => ({
  isAuthenticated: () => session.loggedIn,
  login: async () => { session.loggedIn = true; },
  logout: () => { session.loggedIn = false; },
  register: async () => {},
}));

vi.mock('../services/presentation', () => {
  let stored: Presentation | undefined;
  const read = () => ({ id: 'record', data: stored, name: stored?.name });
  return {
    getPresentation: async () => read(),
    getPresentations: async () => stored ? [read()] : [],
    savePresentation: async (data: Presentation) => { stored = data; return read(); },
    deletePresentation: async () => { stored = undefined; },
  };
});

it('вход, создание, сохранение, карточка, просмотр, повторное открытие, удаление и выход', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('confirm', () => true);
  document.body.innerHTML = '<div id="root"></div><div id="overlay"></div>';
  const root = createRoot(document.getElementById('root')!);
  const store = configureStore({ reducer: rootReducer });
  async function click(text: string) {
    const target = Array.from(document.querySelectorAll<HTMLElement>('a,button'))
      .find(node => node.textContent?.includes(text));
    expect(target, text).toBeDefined();
    await act(async () => target!.click());
  }
  try {
    await act(async () => root.render(h(Provider, { store, children: h(App) })));
    expect(location.pathname).toBe('/login');
    document.querySelector<HTMLInputElement>('[name=email]')!.value = 'demo@example.com';
    document.querySelector<HTMLInputElement>('[name=password]')!.value = 'test-password';
    await click('Войти');
    await click('Создать новую');
    await click('＋ Слайд');
    await click('Сохранить');
    expect(location.pathname).toBe('/editor/record');
    expect(store.getState().history.lastSaved?.slides).toHaveLength(2);
    await click('Мои презентации');
    expect(document.querySelector('li [role=group]')?.getAttribute('aria-label')).toBe('Новый слайд');
    await click('Просмотр');
    expect(location.pathname).toBe('/view/record');
    await click('Далее');
    expect(document.getElementById('overlay')?.textContent).toContain('02 / 02');
    await click('Закрыть');
    await click('Новая презентация');
    expect(store.getState().history.past).toHaveLength(0);
    expect(store.getState().presentation.presentation?.slides).toHaveLength(2);
    await click('Мои презентации');
    await click('Удалить');
    expect(document.querySelector('li')).toBeNull();
    await click('Выйти');
    expect(location.pathname).toBe('/login');
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
