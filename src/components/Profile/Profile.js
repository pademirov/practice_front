import { useEffect, useRef, useState } from 'react';
import Button from '../Button/Button';
import './Profile.scss';

const defaultUser = { initials: 'ИИ', name: 'Иван Иванов', role: 'Администратор' };

export default function Profile({ user = defaultUser, onLogout }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  return (
    <div
      className="profile"
      ref={root}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          trigger.current.focus();
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="profile__trigger"
        aria-expanded={open}
        disabled={!onLogout}
        onClick={() => setOpen(!open)}
      >
        <span className="profile__avatar" aria-hidden="true">{user.initials}</span>
        <span className="profile__info">
          <strong title={user.name}>{user.name}</strong>
          <small title={user.role}>{user.role}</small>
        </span>
      </button>
      {open && <Button className="profile__logout" variant="outline" onClick={onLogout}>Выйти</Button>}
    </div>
  );
}
