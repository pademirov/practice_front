import Breadcrumbs from './Breadcrumbs';
import './Header.scss';

export default function Header({ items }) {
  return (
    <div className="app-header">
      <Breadcrumbs items={items} />
    </div>
  );
}
