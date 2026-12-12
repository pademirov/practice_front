import { useId } from 'react';
import './TextField.scss';

export default function TextField({
  multiline = false,
  error,
  className = '',
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}) {
  const Control = multiline ? 'textarea' : 'input';
  const base = multiline ? 'ui-textarea' : 'ui-input';
  const errorId = useId();
  const description = [describedBy, error && errorId].filter(Boolean).join(' ');

  return (
    <span className={base}>
      <Control
        {...props}
        className={`${base}__field ${className}`.trim()}
        aria-invalid={error ? true : invalid}
        aria-describedby={description || undefined}
      />
      {error && (
        <span className={`${base}__error`} id={errorId} role="alert">
          {error}
        </span>
      )}
    </span>
  );
}
