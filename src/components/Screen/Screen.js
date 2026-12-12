import './Screen.scss';

export default function Screen({ title, className = '', children }) {
  return (
    <div className={`ui-screen ${className}`.trim()}>
      <h1>{title}</h1>
      {children}
    </div>
  );
}
