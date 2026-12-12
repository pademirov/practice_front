export default function AppLayout({ sidebar, header, children }) {
  return (
    <div className="app-layout">
      <aside className="app-layout__sidebar">{sidebar}</aside>
      <header className="app-layout__header">{header}</header>
      <main className="app-layout__content">{children}</main>
    </div>
  );
}
