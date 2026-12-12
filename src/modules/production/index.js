import icon from '../../assets/icons/factory.svg';
import Overview from './pages/Overview';

const moduleConfig = {
  id: 'production',
  label: 'Производство',
  icon,
  sections: [
    { id: 'overview', label: 'Обзор', component: Overview },
  ],
};

export default moduleConfig;
