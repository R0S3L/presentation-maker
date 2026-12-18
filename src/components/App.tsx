import { useSelector } from 'react-redux';
import { useHistoryShortcuts } from '../hooks/useHistoryShortcuts';
import { getIsPreviewMode, hasPresentation } from '../store/selectors';
import { PreviewOverlay } from './PreviewOverlay';
import { SlideList } from './SlideList';
import { Toolbar } from './Toolbar';
import { Workspace } from './Workspace';
import styles from './App.module.css';

function App() {
  const ready = useSelector(hasPresentation);
  const isPreviewMode = useSelector(getIsPreviewMode);
  useHistoryShortcuts();

  if (!ready) {
    return <p>Загрузка…</p>;
  }

  if (isPreviewMode) {
    return <PreviewOverlay />;
  }

  return (
    <main className={styles.appShell}>
      <Toolbar />
      <div className={styles.editorLayout}>
        <SlideList />
        <Workspace />
      </div>
    </main>
  );
}

export { App };
