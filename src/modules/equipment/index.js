import icon from '../../assets/icons/wrench.svg';
import Equipment from './pages/Equipment';

const sections = [
  ['overview', 'Обзор ТОиР'],
  ['registry', 'Реестр оборудования'],
  ['planning', 'График ППР'],
  ['requests', 'Заявки на ремонт'],
  ['works', 'Работы и приёмка'],
  ['calibration', 'Калибровка'],
  ['downtime', 'Простои'],
  ['report', 'Отчёт ТОиР'],
  ['events', 'Обмен с П3'],
];

const moduleConfig = {
  id: 'equipment',
  label: 'Оборудование',
  subtitle: 'Модуль 2.2 · ТОиР',
  icon,
  sections: sections.map(([id, label]) => ({ id, label, component: Equipment })),
};

export default moduleConfig;
