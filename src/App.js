import { lazy, Suspense, useEffect, useState } from 'react';
import { clearSession, isLoggedIn, login } from './api/auth';
import AuthLayout from './layouts/AuthLayout';
import AuthPage from './pages/AuthPage/AuthPage';

const Workspace = lazy(() => import('./Workspace'));

function isAuthPage() {
  return ['/auth', '/auth/'].includes(window.location.pathname);
}

function showLogin() {
  if (isAuthPage()) return;
  const { pathname, search, hash } = window.location;
  window.history.replaceState({ returnTo: pathname + search + hash }, '', '/auth');
}

function restorePage() {
  if (!isAuthPage()) return;
  const target = window.history.state?.returnTo || '/';
  window.history.replaceState(null, '', target);
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(isLoggedIn);

  useEffect(() => {
    function syncSession() {
      const active = isLoggedIn();
      if (active) restorePage();
      else showLogin();
      setAuthenticated(active);
    }

    syncSession();
    window.addEventListener('storage', syncSession);
    window.addEventListener('pageshow', syncSession);
    return () => {
      window.removeEventListener('storage', syncSession);
      window.removeEventListener('pageshow', syncSession);
    };
  }, []);

  function handleLogin(username, password, remember) {
    if (!login(username, password, remember)) return false;
    restorePage();
    setAuthenticated(true);
    return true;
  }

  function handleLogout() {
    clearSession();
    setAuthenticated(false);
    window.location.replace('/auth');
  }

  if (!authenticated) {
    return (
      <AuthLayout>
        <AuthPage onLogin={handleLogin} />
      </AuthLayout>
    );
  }

  return (
    <Suspense fallback={<p role="status">Загрузка…</p>}>
      <Workspace onLogout={handleLogout} />
    </Suspense>
  );
}
