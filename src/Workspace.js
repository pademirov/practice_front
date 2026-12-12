import Header from './components/Header/Header';
import useNavigation from './layouts/useNavigation';
import Sidebar from './components/Sidebar/Sidebar';
import TestPage from './pages/TestPage/TestPage';
import AppLayout from './layouts/AppLayout';

export default function Workspace({ onLogout }) {
  const navigation = useNavigation({ syncHash: true });
  const moduleConfig = navigation.current;
  const section = moduleConfig.sections?.[navigation.section];
  const Page = section?.component;

  if (['/test', '/test/'].includes(window.location.pathname)) {
    return <TestPage onLogout={onLogout} />;
  }

  return (
    <AppLayout
      sidebar={<Sidebar navigation={navigation} onLogout={onLogout} />}
      header={<Header items={navigation.items} />}
    >
      {section && (
        <div className="app-layout__page" key={moduleConfig.id + '/' + section.id}>
          {Page ? (
            <Page moduleConfig={moduleConfig} section={section} openSection={navigation.openSection} />
          ) : (
            <h1>{section.label}</h1>
          )}
        </div>
      )}
    </AppLayout>
  );
}
