import { AuthForm } from './AuthForm';
import shared from './AuthForm.module.css';
import styles from './Login.module.css';

export function Login() {
  return (
    <main className={`${shared.page} ${styles.page}`}>
      <AuthForm mode="login" />
    </main>
  );
}

