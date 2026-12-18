import { AuthForm } from './AuthForm';
import shared from './AuthForm.module.css';
import styles from './Register.module.css';

export function Register() {
  return (
    <main className={`${shared.page} ${styles.page}`}>
      <AuthForm mode="register" />
    </main>
  );
}

