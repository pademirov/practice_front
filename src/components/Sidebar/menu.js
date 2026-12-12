import { modules } from '../../modules';

export const menu = [
  {
    title: 'Рабочее пространство',
    items: [
      { id: 'home', label: 'Главная', icon: 'dashboard' },
      { id: 'tasks', label: 'Мои задачи', icon: 'todo', hidden: true },
    ],
  },
  {
    title: 'Модули',
    items: modules,
  },
  {
    title: 'Система',
    hidden: true,
    items: [
      { id: 'settings', label: 'Настройки', icon: 'settings' },
      { id: 'help', label: 'Помощь', icon: 'help' },
    ],
  },
];
