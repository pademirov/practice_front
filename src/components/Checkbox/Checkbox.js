import './Checkbox.scss';

export default function Checkbox({ children, className = '', ...props }) {
  return (
    <label className={`ui-checkbox ${className}`.trim()}>
      <input {...props} type="checkbox" className="ui-checkbox__control" />
      {children}
    </label>
  );
}
