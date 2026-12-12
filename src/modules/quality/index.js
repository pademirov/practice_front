import icon from '../../assets/icons/shield.svg';
import Overview from './pages/Overview';

const moduleConfig = {
  id: 'quality',
  label: 'Контроль качества',
  icon,
  sections: [
    { id: 'overview', label: 'Обзор', component: Overview },
  ],
};

export default moduleConfig;
