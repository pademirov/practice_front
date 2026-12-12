import './FormGrid.scss';

export default function FormGrid({ children, compact = false }) {
  return <div className={compact ? 'ui-form-grid ui-form-grid--compact' : 'ui-form-grid'}>{children}</div>;
}

export function FormField({ id, label, required, children }) {
  return (
    <div className="ui-form-field">
      <label htmlFor={id}>{label}{required && ' *'}</label>
      {children}
    </div>
  );
}
