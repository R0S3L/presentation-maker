import { Link } from 'react-router-dom';
import { Button } from './Button';
import styles from './LoadState.module.css';

export function LoadState({ error, retry, home = false }: {
  error: string;
  retry: () => void;
  home?: boolean;
}) {
  return (
    <div className={styles.state}>
      {error ? (
        <>
          <span role="alert">{error}</span>
          <Button text="Повторить" variant="secondary" onClick={retry} />
          {home && <Link to="/">Мои презентации</Link>}
        </>
      ) : <span className={styles.loading} role="status">Загрузка…</span>}
    </div>
  );
}
