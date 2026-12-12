import icon from '../../assets/icons/shield.svg';
import Quality from './pages/Quality';

const sections = [
  ['overview', 'Обзор качества'],
  ['lab', 'Лабораторный контроль', ['samples', 'measurements', 'reports', 'results', 'norms']],
  ['release', 'Выпуск партий', ['check', 'releases']],
  ['deviations', 'Несоответствия', ['signals', 'links', 'decisions', 'actions']],
  ['sanitation', 'Санитарная обработка', ['plans', 'sanitations', 'equipment', 'downtimes', 'measurements', 'actions']],
  ['safety', 'Охрана труда', ['briefings', 'admissions', 'programs']],
  ['incidents', 'Происшествия', ['incidents', 'notices', 'actions']],
  ['audit', 'Журнал изменений', ['audit']],
];

const moduleConfig = {
  id: 'quality',
  label: 'Контроль качества',
  subtitle: 'Модуль 2.3 · Качество',
  icon,
  sections: sections.map(([id, label, tabs]) => ({ id, label, tabs, component: Quality })),
};

export default moduleConfig;
