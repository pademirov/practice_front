export default function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <ol>
        {items.map(({ label, onClick }, index) => (
          <li key={index}>
            {index === items.length - 1 ? (
              <span aria-current="page" title={label}>{label}</span>
            ) : (
              <button type="button" onClick={onClick} title={label}>{label}</button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
