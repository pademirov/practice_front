import Screen from '../../../components/Screen/Screen';
import Tabs from '../../../components/Tabs/Tabs';
import { useQuality } from '../model';
import { tables } from '../catalog';
import Registry from '../Registry';
import Overview from './Overview';
import Release from './Release';
import '../quality.scss';

export default function Quality({ section, openSection }) {
  const db = useQuality();
  const views = section.tabs?.map(key => [
    tables[key].title,
    key === 'check' ? <Release db={db} /> : <Registry key={key} db={db} table={key} />,
  ]);

  return (
    <Screen title={section.label} className="quality">
      {!views && <Overview db={db} openSection={openSection} />}
      {views?.length === 1 && views[0][1]}
      {views?.length > 1 && <Tabs label={section.label} items={Object.fromEntries(views)} />}
    </Screen>
  );
}
