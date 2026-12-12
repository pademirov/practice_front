import Button from '../../../components/Button/Button';
import Metrics from '../../../components/Metrics/Metrics';
import Panel from '../../../components/Panel/Panel';
import Table from '../../../components/Table/Table';
import { Status } from '../Registry';
import { format, releaseCheck } from '../model';

export default function Overview({ db, openSection }) {
  const metrics = [
    { id: 'lab', label: 'Пробы', value: db.samples.length, variant: 'primary' },
    { id: 'release', label: 'Партии на контроле', value: db.batches.filter(b => b.status === 'на контроле').length },
    { id: 'deviations', label: 'Открытые несоответствия', value: db.signals.filter(s => s.status !== 'закрыто').length, variant: 'error' },
    { id: 'incidents', label: 'К расследованию', value: db.incidents.filter(i => !i.investigation).length },
  ];

  return (
    <>
      <Metrics items={metrics} onSelect={openSection} />
      <Panel title="Готовность партий">
        <Table compact columns={['Партия', 'Статус', 'Пробы', 'Протоколы', 'Сверка']}
          rows={db.batches.map(batch => {
            const check = releaseCheck(db, batch.id);
            return [batch.batch_no, <Status value={batch.status} />, check.samples.length,
              check.reports.length, check.reasons.join(' · ') || 'Комплект проверен'];
          })} />
        <div><Button onClick={() => openSection('release')}>К выпуску партий</Button></div>
      </Panel>
      <Panel title="Последние изменения">
        <Table compact columns={['Время', 'Действие', 'ID записи']}
          rows={db.audit.slice(0, 5).map(log => [format(db, 'logged_at', log.logged_at), log.action, log.object_id])}
          emptyText="Здесь появятся записи после первого действия в модуле" />
      </Panel>
    </>
  );
}
