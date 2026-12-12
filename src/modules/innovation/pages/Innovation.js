import Screen from '../../../components/Screen/Screen';
import Tabs from '../../../components/Tabs/Tabs';
import { catalog } from '../catalog';
import { useRecords } from '../model';
import Registry from '../Registry';
import Overview, { Summary } from './Overview';
import '../innovation.scss';

const titles = { registry: 'Реестр идей', summary: 'Статусы проектов', release: 'Подготовка к выпуску' };

export default function Innovation({ section, openSection }) {
  const db = useRecords();
  const tabs = section.tabs || [];
  function panel(key) {
    if (key === 'summary') return <Summary db={db} />;
    if (key === 'registry') return <Registry table="ideas" db={db} readOnly />;
    if (key === 'release') return <Registry table="projects" db={db} />;
    return <Registry table={key} db={db} />;
  }

  return (
    <Screen className="innovation" title={section.label}>
      {!tabs.length && <Overview db={db} openSection={openSection} />}
      {tabs.length === 1 && panel(tabs[0])}
      {tabs.length > 1 && <Tabs label={section.label}
        items={Object.fromEntries(tabs.map(key => [titles[key] || catalog[key].title, panel(key)]))} />}
    </Screen>
  );
}
