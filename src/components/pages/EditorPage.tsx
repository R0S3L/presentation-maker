import { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { LoadState } from '../LoadState';
import { Toast } from '../Toast';
import { usePresentationRoute } from '../../hooks/usePresentationRoute';
import { useHistoryShortcuts } from '../../hooks/useHistoryShortcuts';
import { getIsPreviewMode, getPresentation } from '../../store/selectors';
import { useAutoSave } from '../../hooks/useAutoSave';
import type { Presentation } from '../../types/presentation';
import { PreviewOverlay } from '../PreviewOverlay';
import { SlideList } from '../SlideList';
import { Toolbar } from '../Toolbar';
import { Workspace } from '../Workspace';
import styles from '../App.module.css';

export function EditorPage() {
  const { id, imported, ready, error, retry, setCreatedId } = usePresentationRoute();
  const navigate = useNavigate();
  const presentation = useSelector(getPresentation);
  const onCreated = useCallback((recordId: string) => {
    setCreatedId(recordId);
    navigate('/editor/' + recordId, { replace: true });
  }, [navigate, setCreatedId]);

  if (!ready || !presentation) return <LoadState error={error} retry={retry} home />;
  return <Editor presentation={presentation} id={id} imported={!!imported} onCreated={onCreated} />;
}

function Editor({ presentation, id, imported, onCreated }: {
  presentation: Presentation;
  imported: boolean;
  id?: string;
  onCreated: (id: string) => void;
}) {
  const preview = useSelector(getIsPreviewMode);
  const [fileNotice, setFileNotice] = useState<{ message: string; type: 'success' | 'error' } | null>(
    imported ? { message: 'Открыта копия «' + presentation.name + '»', type: 'success' } : null,
  );
  const closeFileNotice = useCallback(() => setFileNotice(null), []);
  const { status, notice, dismiss, saveError, triggerSave, beforeLeave } = useAutoSave(presentation, id, onCreated);
  useHistoryShortcuts();
  if (preview) return <PreviewOverlay />;

  return (
    <main className={styles.appShell}>
      <Toolbar onSave={triggerSave} status={status} beforeLeave={beforeLeave}
        notify={(message, type) => { dismiss(); setFileNotice({ message, type }); }} />
      {fileNotice && notice !== 'error' ? (
        <Toast {...fileNotice} onClose={closeFileNotice} />
      ) : notice && (
        <Toast type={notice} onClose={dismiss}
          message={notice === 'success' ? '✓ Презентация сохранена' : saveError}
          onRetry={notice === 'error' ? triggerSave : undefined} />
      )}
      <div className={styles.editorLayout}>
        <SlideList />
        <Workspace />
      </div>
    </main>
  );
}

