import './Metrics.scss';

export default function Metrics({ items, onSelect }) {
  return (
    <div className="ui-metrics">
      {items.map(({ id, label, value, variant = 'default' }) => (
        <button key={id} type="button" className={`ui-metrics__item ui-metrics__item--${variant}`}
          onClick={() => onSelect(id)}>
          <span>{label}</span>
          <strong>{value}</strong>
        </button>
      ))}
    </div>
  );
}
