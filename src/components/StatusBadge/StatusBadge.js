import './StatusBadge.scss';

export default function StatusBadge({ variant = 'neutral', className = '', children, ...props }) {
  return (
    <span
      {...props}
      className={`status-badge status-badge--${variant} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
