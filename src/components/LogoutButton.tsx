import { useNavigate } from 'react-router-dom';
import { logout } from '../services/auth';
import { Button } from './Button';

export function LogoutButton({ beforeLeave }: { beforeLeave?: () => Promise<boolean> }) {
  const navigate = useNavigate();
  async function handleLogout() {
    if (beforeLeave && !(await beforeLeave())) return;
    logout();
    navigate('/login', { replace: true });
  }
  return <Button text="Выйти" variant="secondary" onClick={handleLogout} />;
}
