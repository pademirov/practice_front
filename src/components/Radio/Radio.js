import './Radio.scss';

export default function Radio({ children, className = '', ...props }) {
  return (
    <label className={`ui-radio ${className}`.trim()}>
      <input {...props} type="radio" className="ui-radio__control" />
      <span>{children}</span>
    </label>
  );
}
