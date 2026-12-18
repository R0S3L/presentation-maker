import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { App } from './components/App';
import { Login } from './components/pages/Login';
import { Register } from './components/pages/Register';
import { createTestPresentation } from './data';
import { store } from './store';
import { setPresentation } from './store/slices/presentationSlice';

const path = window.location.pathname;
const Page = path === '/login' ? Login : path === '/register' ? Register : App;
if (Page === App) {
  store.dispatch(setPresentation(createTestPresentation()));
}

const root = createRoot(document.getElementById('root')!);
root.render(
  <Provider store={store}>
    <Page />
  </Provider>,
);
