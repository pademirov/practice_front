import icon from '../../assets/icons/wrench.svg';
import Overview from './pages/Overview';

const moduleConfig = {
  id: 'equipment',
  label: 'Оборудование',
  icon,
  sections: [
    { id: 'overview', label: 'Обзор', component: Overview },
  ],
};

export default moduleConfig;
