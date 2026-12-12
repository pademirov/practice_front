import './Switch.scss';

export default function Switch({ children, disabled, className = '', ...props }) {
  return (
    <label className={`ui-switch ${className}`.trim()}>
      <input
        {...props}
        className="ui-switch__control"
        type="checkbox"
        role="switch"
        disabled={disabled}
      />
      <span>{children}</span>
    </label>
  );
}
