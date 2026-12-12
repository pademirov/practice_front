import { useEffect, useState } from 'react';
import { menu } from '../components/Sidebar/menu';

const entries = menu.flatMap(group => group.items);
const home = entries.find(item => item.id === 'home');

function readLocation() {
  const [id, sectionId] = window.location.hash.slice(2).split('/');
  const current = entries.find(item => item.id === id && !item.disabled) || home;
  const index = current.sections?.findIndex(item => item.id === sectionId) ?? -1;
  return { current, section: Math.max(0, index), inside: Boolean(current.sections) };
}

export default function useNavigation({
  initialItem = 'home',
  initialSection = 0,
  startInModule = false,
  syncHash = false,
} = {}) {
  const [state, setState] = useState(() => syncHash ? readLocation() : {
    current: entries.find(item => item.id === initialItem) || home,
    section: initialSection,
    inside: startInModule,
  });
  const { current, section, inside } = state;

  useEffect(() => {
    if (!syncHash) return;
    const restore = () => setState(readLocation());
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, [syncHash]);

  function setInside(next) {
    setState(previous => ({ ...previous, inside: next }));
  }

  function navigate(item, index = 0) {
    setState({ current: item, section: index, inside: Boolean(item.sections) });
    if (syncHash) {
      const suffix = index ? '/' + item.sections[index].id : '';
      window.location.hash = item === home ? '/' : '/' + item.id + suffix;
    }
  }

  function openSection(id) {
    const index = current.sections?.findIndex(item => item.id === id);
    if (index >= 0) navigate(current, index);
  }

  const items = [{ label: home.label, onClick: () => navigate(home) }];
  if (current && current !== home) {
    items.push({
      label: current.breadcrumb || current.label,
      onClick: () => navigate(current),
    });
    if (section > 0 && current.sections?.[section]) {
      items.push({ label: current.sections[section].label });
    }
  }

  return { current, section, inside, setInside, navigate, openSection, items };
}
