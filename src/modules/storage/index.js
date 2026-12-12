import './storage.scss';
import icon from '../../assets/icons/warehouse.svg';
import Overview from './pages/Overview';
import Batches from './pages/Batches';
import { Receiving, Locations, Movement, Monitoring } from './pages/Operations';
import { Reports, Access } from './pages/Reports';

const moduleConfig = {
  id: 'storage',
  label: 'Склад и логистика',
  icon,
  breadcrumb: 'Хранение',
  subtitle: 'Модуль 2.5 · Хранение',
  sections: [
    { id: 'overview', label: 'Обзор хранения', component: Overview },
    { id: 'batches', label: 'Партии', component: Batches },
    { id: 'receiving', label: 'Поступление', component: Receiving },
    { id: 'locations', label: 'Места хранения', component: Locations },
    { id: 'transfer', label: 'Перемещение', component: Movement },
    { id: 'dispatch', label: 'Выдача', component: Movement },
    { id: 'monitoring', label: 'Контроль хранения', component: Monitoring },
    { id: 'reports', label: 'Отчеты', component: Reports },
    { id: 'admin', label: 'Администрирование', component: Access },
  ],
};

export default moduleConfig;
