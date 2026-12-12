import Button from '../Button/Button';
import './Pagination.scss';

function getPages(page, total) {
  const start = Math.max(1, Math.min(page - 1, total - 2));
  const end = Math.min(start + 2, total);
  const pages = [];

  if (start > 1) pages.push(1);
  if (start > 2) pages.push(start === 3 ? 2 : 'before');

  for (let number = start; number <= end; number++) {
    pages.push(number);
  }

  if (end < total - 1) pages.push(end === total - 2 ? total - 1 : 'after');
  if (end < total) pages.push(total);
  return pages;
}

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Пагинация">
      <Button
        className="pagination__arrow"
        variant="outline"
        aria-label="Предыдущая страница"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <span className="pagination__previous" aria-hidden="true" />
      </Button>

      {getPages(page, totalPages).map(item => {
        if (typeof item !== 'number') {
          return <span key={item} className="pagination__gap" aria-hidden="true">…</span>;
        }

        const current = page === item;
        return (
          <Button
            key={item}
            variant={current ? 'primary' : 'outline'}
            aria-label={`Страница ${item}`}
            aria-current={current ? 'page' : undefined}
            onClick={current ? undefined : () => onChange(item)}
          >
            {item}
          </Button>
        );
      })}

      <Button
        className="pagination__arrow"
        variant="outline"
        aria-label="Следующая страница"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
      >
        <span className="pagination__next" aria-hidden="true" />
      </Button>
    </nav>
  );
}
