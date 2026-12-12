import { useEffect, useId, useRef, useState } from 'react';
import './Select.scss';

export default function Select({
  options,
  placeholder = 'Выберите значение',
  value,
  defaultValue = '',
  onChange,
  defaultOpen = false,
  disabled = false,
  name,
  className = '',
  ...props
}) {
  const listId = useId();
  const root = useRef(null);
  const [localValue, setLocalValue] = useState(defaultValue);
  const [expanded, setExpanded] = useState(defaultOpen);
  const [cursor, setCursor] = useState(-1);
  const current = value === undefined ? localValue : value;
  const selected = options.findIndex(item => item.value === current);
  const open = expanded && !disabled && options.length > 0;
  const active = options[cursor] ? cursor : selected;

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!root.current?.contains(event.target)) setExpanded(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  useEffect(() => {
    if (disabled) setExpanded(false);
  }, [disabled]);

  useEffect(() => {
    if (open && active >= 0) {
      document.getElementById(`${listId}-${active}`)?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [open, active, listId]);

  function choose(index) {
    const next = options[index].value;
    if (value === undefined) setLocalValue(next);
    setExpanded(false);
    if (next !== current) onChange?.(next);
  }

  function handleKey(event) {
    const last = options.length - 1;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        const down = event.key === 'ArrowDown';
        const start = open ? active : selected;
        const next = start < 0 ? (down ? 0 : last) : start + (down ? 1 : -1);
        setCursor(Math.max(0, Math.min(last, next)));
        setExpanded(true);
        break;
      }
      case 'Home':
      case 'End':
        setCursor(event.key === 'Home' ? 0 : last);
        setExpanded(true);
        break;
      case 'Enter':
      case ' ':
        if (!open) return;
        if (active >= 0) choose(active);
        else setCursor(0);
        break;
      case 'Escape':
        if (!open) return;
        setExpanded(false);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <div className={`ui-select ${className}`.trim()} ref={root}>
      {name && <input type="hidden" name={name} value={options[selected]?.value ?? ''} disabled={disabled} />}
      <button
        {...props}
        type="button"
        role="combobox"
        className="ui-select__trigger"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        disabled={disabled || !options.length}
        onClick={() => { setCursor(selected); setExpanded(!open); }}
        onKeyDown={handleKey}
        onBlur={() => setExpanded(false)}
      >
        <span className={selected < 0 ? 'ui-select__placeholder' : undefined}>
          {options[selected]?.label ?? placeholder}
        </span>
      </button>
      {open && (
        <ul id={listId} role="listbox" aria-label={props['aria-label'] || placeholder}
          className="ui-select__list" onMouseDown={event => event.preventDefault()}>
          {options.map(({ value: key, label }, index) => (
            <li key={key} id={`${listId}-${index}`} role="option"
              aria-selected={selected === index}
              className={active === index ? 'ui-select__active' : undefined}
              onMouseMove={() => setCursor(index)}
              onClick={() => choose(index)}>
              {label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
