import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { App } from './components/App';
import { createTestPresentation } from './data';
import { store } from './store';
import { setPresentation } from './store/slices/presentationSlice';

store.dispatch(setPresentation(createTestPresentation()));

const root = createRoot(document.getElementById('root')!);
root.render(
  <Provider store={store}>
    <App />
  </Provider>,
);
