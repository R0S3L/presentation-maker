import type { RecordModel } from 'pocketbase';
import pb from '../lib/pocketbase';

async function register(
  email: string,
  password: string,
  passwordConfirm: string
) {
  return pb.collection('users').create({
    email,
    password,
    passwordConfirm,
  });
}

async function login(email: string, password: string) {
  return pb.collection('users').authWithPassword(email, password);
}

function logout(): void {
  pb.authStore.clear();
}

function getAuth(): RecordModel | null {
  if (!pb.authStore.isValid) {
    return null;
  }

  return pb.authStore.record;
}

function isAuthenticated(): boolean {
  return pb.authStore.isValid;
}

export { register, login, logout, getAuth, isAuthenticated };