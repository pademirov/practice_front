export default function AuthLayout({ children }) {
  return (
    <main className="auth-layout">
      <div className="auth-layout__block">{children}</div>
    </main>
  );
}
