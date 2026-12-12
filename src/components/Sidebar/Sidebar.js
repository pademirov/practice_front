import Brand from '../Brand/Brand';
import { useRef } from 'react';
import Profile from '../Profile/Profile';
import useNavigation from '../../layouts/useNavigation';
import { menu } from './menu';
import './Sidebar.scss';

function Icon({ name }) {
  return <span aria-hidden="true" className={`sidebar__icon sidebar__icon--${name}`} />;
}

export default function Sidebar({
  user,
  initialItem = 'home',
  initialSection = 0,
  startInModule = false,
  navigation,
  onSelect,
  onLogout,
}) {
  const local = useNavigation({ initialItem, initialSection, startInModule });
  const { current, section, inside, setInside, navigate } = navigation || local;
  const active = current?.id;
  const nav = useRef(null);
  const nested = inside && current?.sections;

  function focusCurrent() {
    nav.current.scrollTop = 0;
    requestAnimationFrame(() => nav.current?.querySelector('[aria-current]')?.focus());
  }

  function selectItem(item) {
    const index = item.id === active ? section : 0;
    navigate(item, index);
    if (item.sections) focusCurrent();
    onSelect?.(item.id, item.sections?.[index]?.label);
  }

  return (
    <div className="sidebar">
      <Brand subtitle={nested ? current.subtitle || current.label : undefined} />
      <nav className="sidebar__nav" aria-label="Основная навигация" ref={nav}>
        {nested ? (
          <>
            <button type="button" className="sidebar__item sidebar__back" onClick={() => { setInside(false); focusCurrent(); }}>
              <Icon name="chevron-right" />
              <span className="sidebar__text">Главное меню</span>
            </button>
            <h2>{current.label}</h2>
            {current.sections.map(({ id, label }, index) => (
              <button
                type="button"
                key={id}
                className="sidebar__item sidebar__section"
                aria-current={section === index ? 'page' : undefined}
                onClick={() => {
                  navigate(current, index);
                  onSelect?.(active, label);
                }}
              >
                <span className="sidebar__number">{String(index + 1).padStart(2, '0')}</span>
                <span className="sidebar__text" title={label}>{label}</span>
              </button>
            ))}
          </>
        ) : menu.filter(group => !group.hidden).map(group => (
          <div className="sidebar__group" key={group.title}>
            <h2>{group.title}</h2>
            {group.items.filter(item => !item.hidden).map(item => (
              <button
                key={item.id}
                type="button"
                className="sidebar__item"
                aria-current={item.id === active ? 'page' : undefined}
                disabled={item.disabled}
                onClick={() => selectItem(item)}
              >
                <span className="sidebar__label">
                  {item.sections ? (
                    <span aria-hidden="true" className="sidebar__icon" style={{ '--icon': `url("${item.icon}")` }} />
                  ) : <Icon name={item.icon} />}
                  <span className="sidebar__text" title={item.label}>{item.label}</span>
                </span>
                {item.sections && <Icon name="chevron-right" />}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar__footer">
        <Profile user={user} onLogout={onLogout} />
      </div>
    </div>
  );
}
