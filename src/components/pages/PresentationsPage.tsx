import { useCallback, useEffect, useState } from 'react';
import { LoadState } from '../LoadState';
import { Toast } from '../Toast';
import { Link } from 'react-router-dom';
import { Button } from '../Button';
import { SlideThumbnail } from '../SlideThumbnail';
import { LogoutButton } from '../LogoutButton';
import { ImportButton } from '../ImportButton';
import { useSelector } from 'react-redux';
import type { PresentationRecord } from '../../services/presentation';
import type { RootState } from '../../store';
import { useAppDispatch } from '../../store/hooks';
import { fetchPresentations, removePresentationAsync, resetServer } from '../../store/slices/serverSlice';
import styles from './PresentationsPage.module.css';

export function PresentationsPage() {
  const dispatch = useAppDispatch();
  const { records, error, status } = useSelector((state: RootState) => state.server);
  const [deleting, setDeleting] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const dismiss = useCallback(() => setNotice(null), []);

  function retry() {
    void dispatch(fetchPresentations());
  }

  useEffect(() => {
    void dispatch(fetchPresentations());
    return () => { dispatch(resetServer()); };
  }, [dispatch]);

  async function remove(record: PresentationRecord) {
    if (!window.confirm('Удалить презентацию «' + record.name + '»?')) return;
    setDeleting(record.id);
    dismiss();
    try {
      await dispatch(removePresentationAsync(record.id)).unwrap();
      setNotice({ type: 'success', message: 'Презентация удалена' });
    } catch (reason) {
      setNotice({ type: 'error', message: typeof reason === 'string' ? reason : 'Не удалось удалить презентацию.' });
    } finally {
      setDeleting('');
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.row}>
        <h1>Мои презентации</h1>
        <Link className={styles.create} to="/editor">＋ Создать новую</Link>
        <ImportButton onError={message => setNotice({ type: 'error', message })} />
        <LogoutButton />
      </header>
      {records === null && <LoadState error={status === 'error' ? error ?? '' : ''} retry={retry} />}
      {notice && <Toast {...notice} onClose={dismiss} />}
      {records?.length === 0 && <p>Пока нет презентаций. Создайте первую, чтобы начать.</p>}
      <ul className={styles.grid}>
        {records?.map(record => (
          <li key={record.id}>
            <Link to={'/editor/' + record.id}>
              <SlideThumbnail presentation={record.data} />
              <h2>{record.name}</h2>
            </Link>
            <div className={styles.row}>
              <Link to={'/view/' + record.id}>Просмотр</Link>
              <Button text={deleting === record.id ? 'Удаление…' : 'Удалить'} variant="quiet"
                disabled={!!deleting} onClick={() => void remove(record)} />
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
