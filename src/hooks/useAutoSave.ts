import { useCallback, useEffect, useRef, useState } from 'react';
import { useServerSync } from './useServerSync';
import type { Presentation } from '../types/presentation';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export function useAutoSave(
  presentation: Presentation,
  initialId: string | undefined,
  onCreated: (id: string) => void,
) {
  const sync = useServerSync();
  const recordId = useRef(initialId);
  const createdCallback = useRef(onCreated);
  useEffect(() => { createdCallback.current = onCreated; }, [onCreated]);
  const saved = useRef(initialId ? presentation : null);
  const latest = useRef(presentation);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<Promise<boolean> | null>(null);
  const mounted = useRef(false);
  const [status, setStatus] = useState<SaveStatus>(initialId ? 'saved' : 'idle');
  const [notice, setNotice] = useState<'success' | 'error' | null>(null);
  const [saveError, setSaveError] = useState('');
  const dismiss = useCallback(() => setNotice(null), []);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const triggerSave = useCallback(async function save(): Promise<boolean> {
    window.clearTimeout(timer.current);
    // Дожидаемся ID первой записи, прежде чем отправлять следующую версию.
    if (pending.current) {
      const ok = await pending.current;
      if (!mounted.current || !ok) return false;
      return latest.current === saved.current || save();
    }

    const snapshot = latest.current;
    if (snapshot === saved.current) return true;
    setStatus('saving');
    setNotice(null);
    const request = sync(snapshot, recordId.current)
      .then(record => {
        if (!mounted.current) return false;
        saved.current = snapshot;
        if (!recordId.current) {
          recordId.current = record.id;
          createdCallback.current(record.id);
        }
        const upToDate = latest.current === snapshot;
        setStatus(upToDate ? 'saved' : 'idle');
        if (upToDate) setNotice('success');
        return true;
      })
      .catch((error: unknown) => {
        if (mounted.current) {
          setSaveError(typeof error === 'string' ? error : 'Не удалось сохранить презентацию.');
          setStatus('error');
          setNotice('error');
        }
        return false;
      })
      .finally(() => { pending.current = null; });
    pending.current = request;
    return request;
  }, [sync]);

  useEffect(() => {
    latest.current = presentation;
    if (!pending.current && presentation === saved.current) {
      setStatus('saved');
      return;
    }
    setNotice(null);
    if (!pending.current) setStatus('idle');
    timer.current = window.setTimeout(() => void triggerSave(), 2000);
    return () => window.clearTimeout(timer.current);
  }, [presentation, triggerSave]);

  const dirty = status !== 'saved';
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function beforeLeave() {
    if (!dirty) return true;
    const ok = await triggerSave();
    return mounted.current && ((ok && latest.current === saved.current)
      || window.confirm('Остались несохранённые изменения. Выйти без сохранения?'));
  }

  return { status, dirty, notice, dismiss, saveError, triggerSave, beforeLeave };
}
