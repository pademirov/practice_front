import './Toolbar.scss';

export default function Toolbar({ children, spread = false }) {
  return <div className={spread ? 'ui-toolbar ui-toolbar--spread' : 'ui-toolbar'}>{children}</div>;
}
