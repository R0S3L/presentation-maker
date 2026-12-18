import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import type { Presentation } from '../types/presentation';
import { createPresentation } from '../functions/presentationFunc';
import { fetchPresentation } from '../store/slices/serverSlice';
import { useAppDispatch } from '../store/hooks';
import { setPresentation, setPreviewMode } from '../store/slices/presentationSlice';

export function usePresentationRoute() {
  const { id } = useParams();
  const location = useLocation();
  const imported: Presentation | undefined = !id ? location.state?.imported : undefined;
  const dispatch = useAppDispatch();
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  function retry() {
    setError('');
    setAttempt(value => value + 1);
  }
  // Два разных файла могут открываться подряд по одному адресу /editor.
  const key = id ?? (imported ? 'import-' + location.key : '');

  useEffect(() => {
    if (loadedId === key) return;
    if (id && createdId === id) {
      setCreatedId(null);
      setLoadedId(id);
      return;
    }
    let active = true;
    setError('');
    async function load() {
      try {
        const data = id
          ? (await dispatch(fetchPresentation(id)).unwrap()).data
          : imported ?? createPresentation('Новая презентация');
        if (!active) return;
        dispatch(setPreviewMode(false));
        dispatch(setPresentation(data));
        setLoadedId(key);
      } catch (reason) {
        if (active) setError(typeof reason === 'string' ? reason : 'Не удалось открыть презентацию.');
      }
    }
    void load();
    return () => { active = false; };
  }, [dispatch, id, key, loadedId, createdId, attempt, imported]);

  return { id, imported, ready: loadedId === key || createdId === key, error, retry, setCreatedId };
}
