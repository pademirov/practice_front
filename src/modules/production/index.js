import icon from '../../assets/icons/factory.svg';
import Production from './pages/Production';

const sections = [
  ['overview', 'Обзор производства'],
  ['batches', 'Принятые партии'],
  ['resources', 'Техкарты и ресурсы'],
  ['cards', 'Карточки переработки'],
  ['journal', 'Журнал брожения'],
  ['control', 'Контроль качества'],
  ['press', 'Прессование'],
  ['transfer', 'Передача выжимки'],
];

const moduleConfig = {
  id: 'production',
  label: 'Производство',
  subtitle: 'Модуль 1.3 · Переработка',
  icon,
  sections: sections.map(([id, label]) => ({ id, label, component: Production })),
};

export default moduleConfig;
