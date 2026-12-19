import { useState } from 'react';
import Screen from '../../../components/Screen/Screen';
import Table, { TableLink } from '../../../components/Table/Table';
import Tabs from '../../../components/Tabs/Tabs';
import Panel from '../../../components/Panel/Panel';
import Input from '../../../components/Input/Input';
import Button from '../../../components/Button/Button';
import StatusBadge from '../../../components/StatusBadge/StatusBadge';
import Checkbox from '../../../components/Checkbox/Checkbox';
import Editor, { names, title } from '../Fields';
import * as db from '../model';
import Overview from './Overview';

const time = value => value ? new Date(value).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '—';
function badge(status) {
  const variant = ['approved', 'accepted', 'closed', 'pass'].includes(status) ? 'success'
    : ['returned', 'fail'].includes(status) ? 'error' : 'info';
  return <StatusBadge variant={variant}>{names[status]}</StatusBadge>;
}

function Report() {
  const [result, setResult] = useState();
  return <>
    <Editor schema="Report" action="Сформировать отчёт" save={data => setResult({ ...data, ...db.report(data) })} />
    {result && <Panel title={(title(result.equipment_id) || 'Всё оборудование') + ' · ' + result.period_start + ' — ' + result.period_end}>
      <Table columns={['Показатель', 'Значение']} rows={[
        ['Запланировано работ', result.scheduled_count], ['Принято работ', result.accepted_work_count],
        ['Закрытые простои, мин', result.closed_downtime_minutes], ['Просроченные калибровки', result.overdue_calibration_count],
      ]} />
    </Panel>}
  </>;
}

function Planning({ edit, refresh }) {
  return <Tabs label="Планирование" items={{
    'Графики': <>
      <div><Button onClick={() => edit('ScheduleInput', 'Создать график', db.plan)}>Создать график</Button></div>
      {db.schedules.map(s => <Panel key={s.id} title={s.period_start + ' — ' + s.period_end + ' · Версия ' + s.version}>
        <div>{badge(s.status)}</div>
        <Table columns={['Дата', 'Оборудование', 'Вид работы', 'Часы', 'Окно', 'Статус']}
          rows={s.items.map(i => [i.planned_date, title(i.equipment_id), names[db.find(db.norms, i.norm_id).work_type],
            i.planned_labor_hours, s.status === 'approved' ? 'Согласовано' :
              <Checkbox checked={i.window_agreed} onChange={e => { i.window_agreed = e.target.checked; refresh(); }}>Согласовано</Checkbox>,
            names[i.status]])} />
        {s.status === 'draft' && <div><Button disabled={!s.items.every(i => i.window_agreed)}
          onClick={() => { db.approve(s); refresh(); }}>Утвердить график</Button></div>}
      </Panel>)}
    </>,
    'Нормы ТОиР': <Table columns={['Оборудование', 'Вид', 'Интервал, дн.', 'Трудозатраты, ч', 'Простой, ч', 'Документ']}
      rows={db.norms.map(n => [title(n.equipment_id), names[n.work_type], n.interval_days, n.labor_hours,
        n.downtime_hours, db.find(db.docs, n.doc_id).doc_number])} />,
    'Нормативные документы': <Table columns={['Номер', 'Тип', 'Название', 'Версия']}
      rows={db.docs.map(d => [d.doc_number, d.doc_type, d.title, d.version])} />,
  }} />;
}

function Work({ work, edit, close, openSection }) {
  const protocol = db.protocols.find(p => p.work_id === work.id);
  return <Panel title={work.work_no + ' · ' + title(work.equipment_id)}>
    <p>{names[work.work_type]} · {db.staff[work.executor_id]} · {badge(work.status)}</p>
    <p>Назначено {time(work.assigned_at)}</p>
    {work.request_id && <p>Заявка {db.find(db.requests, work.request_id).request_no}</p>}
    {work.schedule_item_id && <p>По графику на {db.find(db.positions(), work.schedule_item_id).planned_date}</p>}
    {protocol && <p>Протокол {protocol.report_no} · {names[protocol.result]}</p>}
    {work.act_no && <Table columns={['Акт', 'Начало', 'Окончание', 'Часы', 'Результат']}
      rows={[[work.act_no, time(work.started_at), time(work.finished_at), work.labor_hours_fact, work.result_description]]} />}
    {work.returnReason && <p>Причина предыдущего возврата — {work.returnReason}</p>}
    <div>
      {['assigned', 'returned'].includes(work.status) && (work.work_type === 'calibration' && !protocol
        ? <Button onClick={() => openSection('calibration')}>К протоколам</Button>
        : <Button onClick={() => edit('CompleteWork', 'Завершить работу', data => db.complete(work, data))}>Завершить работу</Button>)}
      {work.status === 'completed' && <>
        <Button onClick={() => { db.decide(work, { decision: 'accept' }); close(); }}>Принять работу</Button>
        <Button variant="outline" onClick={() => edit('Return', 'Вернуть на доработку',
          data => db.decide(work, { decision: 'return', ...data }))}>Вернуть на доработку</Button>
      </>}
      <Button variant="ghost" onClick={close}>К списку</Button>
    </div>
  </Panel>;
}

export default function Equipment({ section, openSection }) {
  const [editor, setEditor] = useState();
  const [work, setWork] = useState();
  const [query, setQuery] = useState('');
  const [, update] = useState(0);
  const refresh = () => update(n => n + 1);
  const edit = (schema, action, save) => setEditor({ schema, action, save });
  const create = (schema, action, save) => <div><Button onClick={() => edit(schema, action, save)}>{action}</Button></div>;

  function content() {
    if (editor) return <Editor {...editor} cancel={() => setEditor(null)}
      save={data => { editor.save(data); setEditor(null); }} />;
    if (work) return <Work work={work} edit={edit} close={() => setWork(null)} openSection={openSection} />;
    switch (section.id) {
      case 'overview': return <Overview openSection={openSection} />;
      case 'registry': return <>
        {create('EquipmentInput', 'Добавить оборудование', db.register)}
        <Input type="search" aria-label="Поиск оборудования" placeholder="Поиск по названию или номеру"
          value={query} onChange={e => setQuery(e.target.value)} />
        <Table columns={['Инв. номер', 'Название', 'Подразделение', 'Статус', 'Модель', 'Серийный номер', 'Средство измерения']}
          rows={db.equipment.filter(e => [e.inventory_no, e.name, e.serial_no].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
            .map(e => [e.inventory_no, e.name, db.departments[e.department_id], e.status, e.model || '—', e.serial_no || '—', e.is_measuring ? 'Да' : 'Нет'])} />
      </>;
      case 'planning': return <Planning edit={edit} refresh={refresh} />;
      case 'requests': return <>
        {create('RepairRequestInput', 'Создать заявку', db.request)}
        <Table columns={['Номер', 'Создана', 'Оборудование', 'Неисправность', 'Приоритет', 'Статус']}
          rows={db.requests.map(r => [r.request_no, time(r.registered_at), title(r.equipment_id), r.failure_description, names[r.priority], badge(r.status)])} />
      </>;
      case 'works': return <>
        {create('AssignWork', 'Назначить работу', db.assign)}
        <Table columns={['Номер', 'Оборудование', 'Вид работы', 'Исполнитель', 'Статус', 'Акт']}
          rows={db.works.map(w => [<TableLink onClick={() => setWork(w)}>{w.work_no}</TableLink>,
            title(w.equipment_id), names[w.work_type], db.staff[w.executor_id], badge(w.status), w.act_no || '—'])} />
      </>;
      case 'calibration': return <>
        <Panel title="Задания на калибровку">
          <Table columns={['Работа', 'Оборудование', 'Исполнитель', 'Действие']}
            rows={db.works.filter(w => w.work_type === 'calibration' && ['assigned', 'returned'].includes(w.status))
              .map(w => [w.work_no, title(w.equipment_id), db.staff[w.executor_id],
                create('CalibrationInput', 'Оформить протокол', data => db.calibrate(w, data))])} />
        </Panel>
        <Panel title="Протоколы">
          <Table columns={['Номер', 'Работа', 'Оборудование', 'Дата', 'Результат', 'Погрешность', 'Следующая дата']}
            rows={db.protocols.map(p => [p.report_no, db.find(db.works, p.work_id).work_no, title(p.equipment_id),
              p.calibrated_on, badge(p.result), p.error_value ?? '—', p.next_due_on || '—'])} />
        </Panel>
      </>;
      case 'downtime': return <>
        {create('DowntimeInput', 'Зарегистрировать простой', db.stop)}
        <Table columns={['Оборудование', 'Причина', 'Начало', 'Окончание', 'Минуты']}
          rows={db.stops.map(s => [title(s.equipment_id), s.reason, time(s.started_at), s.finished_at ? time(s.finished_at)
            : create('DowntimeClose', 'Закрыть простой', data => db.closeStop(s, data)), s.finished_at ? s.duration_minutes : '—'])} />
      </>;
      case 'report': return <Report />;
      case 'events': return <Panel title="Очередь принятых работ">
        <p>События формируются локально. Отправка в П3 не подключена.</p>
        <Table columns={['Работа', 'Оборудование', 'Завершена', 'Событие']}
          rows={db.events.map(e => [e.work_no, title(e.equipment_id), time(e.finished_at),
            <details><summary>Посмотреть JSON</summary><code>{JSON.stringify(e)}</code></details>])} />
      </Panel>;
      default: return null;
    }
  }

  return <Screen title={section.label}>{content()}</Screen>;
}
