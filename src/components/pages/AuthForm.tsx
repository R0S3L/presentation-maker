import { useState, type SubmitEvent } from 'react';
import { ClientResponseError } from 'pocketbase';
import { LoginSchema, RegisterSchema } from '../../schemas/auth';
import { login, register } from '../../services/auth';
import styles from './AuthForm.module.css';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const signup = mode === 'register';
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const fields = new FormData(event.currentTarget);
    const credentials = {
      email: String(fields.get('email')).trim(),
      password: fields.get('password'),
    };
    setError('');
    try {
      if (signup) {
        const result = RegisterSchema.safeParse({
          ...credentials,
          passwordConfirm: fields.get('passwordConfirm'),
        });
        if (!result.success) return setError(result.error.issues[0].message);

        setPending(true);
        const { email, password, passwordConfirm } = result.data;
        await register(email, password, passwordConfirm);
        window.location.replace('/login?registered');
      } else {
        const result = LoginSchema.safeParse(credentials);
        if (!result.success) return setError(result.error.issues[0].message);

        setPending(true);
        await login(result.data.email, result.data.password);
        window.location.replace('/editor');
      }
    } catch (err) {
      if (err instanceof ClientResponseError && err.status === 400) {
        if (signup) {
          setError(err.response.data?.password?.message || 'Проверьте адрес почты. Возможно, он уже зарегистрирован.');
        } else {
          setError('Неверная почта или пароль.');
        }
      } else {
        setError('Не удалось выполнить запрос. Попробуйте ещё раз позже.');
      }
      setPending(false);
    }
  }

  return (
    <form noValidate className={styles.card} onSubmit={handleSubmit} onChange={() => setError('')}>
      <span className={styles.brand}>Presentation Maker</span>
      <h1>{signup ? 'Регистрация' : 'Вход'}</h1>
      {!signup && new URLSearchParams(window.location.search).has('registered') && (
        <p role="status">Аккаунт создан. Войдите с новым паролем.</p>
      )}
      <label>
        Электронная почта
        <input name="email" type="email" autoComplete="email" placeholder="name@example.com" required />
      </label>
      <label>
        Пароль
        <input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'}
          placeholder="Минимум 6 символов" required />
      </label>
      {signup && (
        <label>
          Повторите пароль
          <input name="passwordConfirm" type="password" autoComplete="new-password" required />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button disabled={pending} type="submit">
        {pending ? 'Подождите…' : signup ? 'Зарегистрироваться' : 'Войти'}
      </button>
      <p>
        {signup ? 'Уже есть аккаунт? ' : 'Нет аккаунта? '}
        <a href={signup ? '/login' : '/register'}>{signup ? 'Войти' : 'Зарегистрироваться'}</a>
      </p>
    </form>
  );
}
