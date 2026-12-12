import './Panel.scss';

export default function Panel({ as: Container = 'section', title, compact = false, children, ...props }) {
  return (
    <Container className={compact ? 'ui-panel ui-panel--compact' : 'ui-panel'} {...props}>
      {title && <h2>{title}</h2>}
      {children}
    </Container>
  );
}
