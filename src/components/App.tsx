import { useSelector } from 'react-redux';
import { useHistoryUI } from '../hooks/useHistoryUI';
import { useAppDispatch } from '../store/hooks';
import { setPreviewMode } from '../store/slices/presentationSlice';
import { getIsPreviewMode, getPresentation } from '../store/slices/selectors';
import { PreviewOverlay } from './PreviewOverlay';
import { SlideList } from './SlideList';
import { Toolbar } from './Toolbar';
import { Workspace } from './Workspace';
import styles from './App.module.css';

function App() {
  const presentation = useSelector(getPresentation);
  const isPreviewMode = useSelector(getIsPreviewMode);
  const dispatch = useAppDispatch();
  const history = useHistoryUI();

  if (!presentation) {
    return <p>Загрузка…</p>;
  }

  if (isPreviewMode) {
    return (
      <PreviewOverlay
        presentation={presentation}
        onClose={() => dispatch(setPreviewMode(false))}
      />
    );
  }

  return (
    <main className={styles.appShell}>
      <Toolbar
        presentation={presentation}
        onPreview={() => dispatch(setPreviewMode(true))}
        {...history}
      />
      <div className={styles.editorLayout}>
        <SlideList presentation={presentation} />
        <Workspace presentation={presentation} />
      </div>
    </main>
  );
}

export { App };
