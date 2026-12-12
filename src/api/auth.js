// Временная проверка для учебного интерфейса до подключения Django.
const sessionKey = 'practice-front.demo-session';

export function isLoggedIn() {
  return sessionStorage.getItem(sessionKey) === '1' || localStorage.getItem(sessionKey) === '1';
}

export function clearSession() {
  sessionStorage.removeItem(sessionKey);
  localStorage.removeItem(sessionKey);
}

export function login(username, password, remember) {
  if (username !== 'admin' || password !== 'demo123') return false;

  clearSession();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(sessionKey, '1');
  return true;
}
