import icon from '../../assets/icons/bulb.svg';
import Innovation from './pages/Innovation';

const sections = [
  ['overview', 'Обзор инноваций'],
  ['ideas', 'Идеи', ['ideas']],
  ['assessment', 'Оценка и комитет', ['assessments', 'meetings', 'decisions']],
  ['projects', 'Проекты и требования', ['projects', 'requirements']],
  ['development', 'Разработка', ['recipes', 'components', 'prototypes', 'layouts']],
  ['testing', 'Испытания', ['samples', 'reports', 'results', 'remarks', 'conclusions']],
  ['release', 'Согласование и выпуск', ['changes', 'approvals', 'release']],
  ['notifications', 'Уведомления', ['notifications']],
  ['reports', 'Отчёты', ['registry', 'summary']],
  ['references', 'Справочники', ['employees', 'items', 'batches', 'equipment', 'maintenance', 'docs', 'indicators', 'norms', 'categories', 'admissions']],
];

const moduleConfig = {
  id: 'innovation',
  label: 'Продуктовые инновации',
  subtitle: 'Модуль 3.2 · Инновации',
  icon,
  sections: sections.map(([id, label, tabs]) => ({ id, label, tabs, component: Innovation })),
};

export default moduleConfig;
