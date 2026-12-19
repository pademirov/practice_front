import Metrics from '../../../components/Metrics/Metrics';
import Panel from '../../../components/Panel/Panel';
import Button from '../../../components/Button/Button';
import Table from '../../../components/Table/Table';
import * as db from '../model';
import { names, title } from '../Fields';

export default function Overview({ openSection }) {
  const active = db.works.filter(w => w.status !== 'accepted');
  return <>
    <Metrics onSelect={openSection} items={[
      { id: 'registry', label: 'Единиц оборудования', value: db.equipment.length, variant: 'primary' },
      { id: 'requests', label: 'Открытые заявки', value: db.requests.filter(r => r.status !== 'closed').length },
      { id: 'works', label: 'Работы в процессе', value: active.length },
      { id: 'downtime', label: 'Текущие простои', value: db.stops.filter(s => !s.finished_at).length },
    ]} />
    <Panel title="Текущие работы">
      <Table columns={['Номер', 'Оборудование', 'Вид работы', 'Исполнитель', 'Статус']}
        rows={active.map(w => [w.work_no, title(w.equipment_id), names[w.work_type], db.staff[w.executor_id], names[w.status]])} />
      <div><Button onClick={() => openSection('works')}>Перейти к работам</Button></div>
    </Panel>
    <Panel title="Плановое обслуживание">
      <Table columns={['Дата', 'Оборудование', 'Трудозатраты, ч', 'Статус']}
        rows={db.positions().filter(i => i.status === 'planned').sort((a, b) => a.planned_date.localeCompare(b.planned_date))
          .map(i => [i.planned_date, title(i.equipment_id), i.planned_labor_hours, names[i.status]])} />
    </Panel>
  </>;
}
