import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { store } from '../store';
import { App } from '../components/App';

const session = vi.hoisted(() => ({ path: '/', signedIn: false }));
vi.mock('../services/auth', () => ({ isAuthenticated: () => session.signedIn }));
vi.mock('react-router-dom', async importOriginal => {
  const router = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...router,
    BrowserRouter: ({ children }: { children: React.ReactNode }) =>
      createElement(router.MemoryRouter, { initialEntries: [session.path] }, children),
    Navigate: ({ to }: { to: string }) => 'redirect=' + to,
  };
});

function render(path: string, signedIn = false) {
  session.path = path;
  session.signedIn = signedIn;
  return renderToStaticMarkup(createElement(Provider, { store, children: createElement(App) }));
}

describe('Маршруты приложения', () => {
  it.each(['/login', '/register'])('открывает форму %s без входа', path => {
    expect(render(path)).toContain('<form');
  });
  it.each(['/', '/editor', '/editor/abc', '/view/abc'])('защищает %s', path => {
    expect(render(path)).toContain('redirect=/login');
    expect(render(path, true)).toContain('Загрузка');
  });
  it('показывает список после входа', () => {
    expect(render('/', true)).toContain('Мои презентации');
  });
  it('перенаправляет неизвестный адрес на главную', () => {
    expect(render('/unknown')).toContain('redirect=/');
  });
});
