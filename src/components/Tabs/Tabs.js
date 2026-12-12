import { useId, useState } from 'react';
import './Tabs.scss';

export default function Tabs({ items, label, defaultValue, value, onChange }) {
  const id = useId();
  const names = Object.keys(items);
  const [selected, setSelected] = useState(defaultValue);
  const active = names.includes(value ?? selected) ? value ?? selected : names[0];

  function select(name) {
    if (name === active) return;
    if (value === undefined) setSelected(name);
    onChange?.(name);
  }

  function handleKey(event, index) {
    const next = {
      ArrowRight: (index + 1) % names.length,
      ArrowLeft: (index + names.length - 1) % names.length,
      Home: 0,
      End: names.length - 1,
      Enter: index,
      ' ': index,
    }[event.key];

    if (next === undefined) return;
    event.preventDefault();
    select(names[next]);
    document.getElementById(`${id}-tab-${next}`).focus();
  }

  if (!names.length) return null;

  return (
    <div className="ui-tabs">
      <div className="ui-tabs__list" role="tablist" aria-label={label}>
        {names.map((name, index) => (
          <span
            key={name}
            id={`${id}-tab-${index}`}
            role="tab"
            tabIndex={name === active ? 0 : -1}
            aria-selected={name === active}
            aria-controls={`${id}-panel-${index}`}
            onClick={() => select(name)}
            onKeyDown={event => handleKey(event, index)}
          >
            {name}
          </span>
        ))}
      </div>
      {names.map((name, index) => (
        <div
          key={name}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={name !== active}
          tabIndex={0}
        >
          {name === active && items[name]}
        </div>
      ))}
    </div>
  );
}
