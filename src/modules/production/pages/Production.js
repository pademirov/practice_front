import { useState } from 'react';
import Screen from '../../../components/Screen/Screen';
import Panel from '../../../components/Panel/Panel';
import Table from '../../../components/Table/Table';
import Toolbar from '../../../components/Toolbar/Toolbar';
import Button from '../../../components/Button/Button';
import Tabs from '../../../components/Tabs/Tabs';
import StatusBadge from '../../../components/StatusBadge/StatusBadge';
import Overview from './Overview';
import Editor from '../Editor';
import { actions, available, blockers, db, departments, grape, items, operator, plan, quality,
  readiness, record, stages, stock, tech } from '../model';

const time = value => value ? new Date(value).toLocaleString('ru-RU', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Moscow',
}) : '—';
const assessment = ok => <StatusBadge variant={ok ? 'success' : 'error'}>
  {ok ? 'В норме' : 'Отклонение'}
</StatusBadge>;
const department = id => departments.find(d => d.id === id)?.name;

function Resources() {
  const { tech_card: card, normative_doc: doc } = tech;
  return <Tabs label="Ресурсы" items={{
    'Технологическая карта': <Panel title={doc.doc_number + ' · ' + card.route}>
      <Table columns={['Параметр', 'Значение']} rows={[
        ['Версия документа', doc.version], ['Гребнеотделение', card.destemming ? 'Да' : 'Нет'],
        ['Температура, °C', card.ferm_temp_min + '–' + card.ferm_temp_max],
        ['План, дней', card.ferm_days_plan], ['Условия прессования', card.press_criteria],
      ]} />
    </Panel>,
    'Оборудование': <Panel title={readiness.equipment.inventory_no}>
      <p>{readiness.ready ? 'Готовность подтверждена' : readiness.reasons.join(', ')}</p>
      <Table columns={['Вместимость', 'Санитарная обработка', 'Последнее ТО']}
        rows={[[readiness.equipment.capacity, time(readiness.sanitation.performed_at), time(readiness.maintenance_work[0].finished_at)]]} />
    </Panel>,
    'Материалы': <Table columns={['Партия', 'Материал', 'Этап', 'Норма по карте', 'Остаток, кг']}
      rows={[[stock.batch.batch_no, stock.item.name, tech.materials[0].stage, tech.materials[0].rate, db.remaining]]} />,
    'Номенклатура': <Table columns={['Код', 'Название', 'Единица']} rows={items.map(i => [i.code, i.name, i.unit])} />,
  }} />;
}

function Control({ buttons }) {
  const norm = plan.indicator_norm;
  return <>
    <Panel title="План контроля">
      <Table columns={['Точка контроля', 'Показатель', 'Минимум', 'Максимум', 'Частота']}
        rows={[[plan.control_point.name, plan.indicator.name + ', ' + plan.indicator.unit,
          norm.min_value ?? '—', norm.max_value ?? '—', norm.frequency]]} />
      {buttons('measure', 'sample', 'report')}
    </Panel>
    <Tabs label="Результаты контроля" items={{
      'Замеры': <Table columns={['Время', 'Значение', 'Оценка']}
        rows={db.measurements.map(m => [time(m.measured_at), m.value_num, assessment(m.is_compliant)])} />,
      'Пробы': <Table columns={['Номер', 'Партия', 'Время отбора']}
        rows={db.samples.map(s => [s.sample_no, db.mash.batch_no, time(s.sampled_at)])} />,
      'Протоколы': <Table columns={['Номер', 'Проба', 'Дата', 'Тип', 'Значение', 'Оценка', 'Заключение']}
        rows={db.reports.map(r => [r.number, r.sample, r.tested_on, r.report_type, r.value, assessment(r.is_compliant), r.conclusion])} />,
      'Сигналы для П3': <Table columns={['Номер', 'Источник', 'Значение', 'Статус']}
        rows={db.signals.map(s => [s.number, s.source, s.value, 'Открыто'])} />,
    }} />
  </>;
}

function Transfer({ buttons }) {
  const t = db.transfer;
  return <>
    <Panel title="Контроль выжимки">
      {!db.pomace ? <p>Партия появится после прессования.</p> : <>
        <p>{db.pomace.batch_no} · {db.pomace.quantity} кг · {quality.ready ? 'Передача разрешена' : quality.reasons.join(', ')}</p>
        <Table columns={['Протокол', 'Дата', 'Заключение']}
          rows={quality.test_reports.map(({ test_report: r }) => [r.report_no, r.tested_on, r.conclusion])} />
        {buttons('send')}
      </>}
    </Panel>
    <Panel title={t?.received_at ? 'Полученные акты' : 'Входящие акты'}>
      <Table columns={['Акт', 'Отправитель', 'Получатель', 'Количество, кг', 'Передано', 'Получено']}
        rows={t ? [[t.act_no, department(t.from_department_id), department(t.to_department_id),
          t.quantity, time(t.transferred_at), time(t.received_at)]] : []} />
      {buttons('receive')}
    </Panel>
  </>;
}

export default function Production({ section, openSection }) {
  const [action, setAction] = useState(null);
  const [notice, setNotice] = useState('');
  function buttons(...keys) {
    const visible = keys.filter(available);
    if (!visible.length) return null;
    return <Toolbar>{visible.map((key, index) => <Button key={key} variant={index ? 'outline' : 'primary'}
      disabled={(key === 'report' && !db.samples.length) || (key === 'allow' && !!blockers().length)
        || (key === 'send' && !quality.ready) || (key === 'finish' && !db.measurements.length)}
      onClick={() => setAction(key)}>{actions[key][1]}</Button>)}</Toolbar>;
  }
  const route = {
    prepared: 'cards', crushed: 'journal', fermenting: 'control', fermented: 'press',
    press_allowed: 'press', pressed: 'transfer', transfer_pending: 'transfer',
  }[db.status] || 'cards';
  function link(id, label) {
    return <div><Button variant="outline" onClick={() => openSection(id)}>{label}</Button></div>;
  }
  function page() {
    switch (section.id) {
      case 'overview': return <Overview openSection={openSection} next={link(route, 'Открыть текущий этап')} />;
      case 'batches': return <Panel title={grape.batch.batch_no + ' · ' + grape.item.name}>
        <p>Урожай {grape.batch.harvest_year} · {grape.batch.quantity} кг · {db.mash ? 'Переработана' : 'Принята'}</p>
        <Table columns={['Протокол', 'Тип', 'Дата', 'Заключение']}
          rows={grape.test_reports.map(r => [r.report_no, r.report_type, r.tested_on, r.conclusion])} />
        {link('cards', 'К переработке')}
      </Panel>;
      case 'resources': return <Resources />;
      case 'cards': return <Panel title={db.card?.card_no || 'Доступная партия'}>
        <Table columns={['Виноград', 'Техкарта', 'Ёмкость', 'Оператор', 'Мезга']}
          rows={[[grape.batch.batch_no, tech.normative_doc.doc_number, readiness.equipment.inventory_no,
            operator.name, db.mash ? db.mash.batch_no + ' · ' + db.mash.quantity + ' кг' : '—']]} />
        {db.crushing && <p>Дробление · {time(db.crushing.started_at)} — {time(db.crushing.finished_at)}</p>}
        {buttons('create', 'crush')}
        {db.mash && link('journal', 'К журналу брожения')}
      </Panel>;
      case 'journal': return <>
        <Panel title="Ход операции">
          {!db.mash ? link('cards', 'К карточке переработки') : <>
            <p>{db.mash.batch_no} · {db.mash.quantity} кг · {readiness.equipment.inventory_no}</p>
            {db.started && <p>Начало · {time(db.started)} · Окончание · {time(db.finished)}</p>}
            {available('finish') && !db.measurements.length && <p>Внесите замер до завершения. После завершения добавить замеры нельзя.</p>}
            {buttons('start', 'usage', 'finish')}
            {db.started && link('control', 'Контроль качества')}
            {db.finished && link('press', 'К прессованию')}
          </>}
        </Panel>
        <Panel title="Расход материалов">
          <Table columns={['Материал', 'Партия', 'Расход, кг']}
            rows={db.usage.map(u => [stock.item.name, stock.batch.batch_no, u.quantity])} />
          <p>Остаток · {db.remaining} кг</p>
        </Panel>
      </>;
      case 'control': return <>
        <Control buttons={buttons} />
        {db.finished ? link('press', 'К прессованию') : link('journal', 'К журналу брожения')}
      </>;
      case 'press': return <Panel title="Допуск и выходные партии">
        <p>{tech.tech_card.press_criteria}</p>
        {!db.finished && link('journal', 'К журналу брожения')}
        {db.finished && blockers().length > 0 && <>
          <p>{blockers().join(' · ')}</p>{link('control', 'К результатам контроля')}
        </>}
        {db.allowed && <p>Разрешено · {time(db.allowed)}</p>}
        {buttons('allow', 'press')}
        {db.press && <>
          <p>Акт {db.press.act_no} · {time(db.press.finished_at)}</p>
          <Table columns={['Партия', 'Выход', 'Количество']} rows={[
            [db.wine.batch_no, 'Виноматериал', db.wine.quantity + ' л'],
            [db.pomace.batch_no, 'Выжимка', db.pomace.quantity + ' кг'],
          ]} />
          {link('transfer', 'К передаче выжимки')}
        </>}
      </Panel>;
      case 'transfer': return <Transfer buttons={buttons} />;
      default: return null;
    }
  }

  return <Screen title={section.label}>
    {db.card && <div><StatusBadge variant="info">{db.card.card_no} · {stages[db.status]}</StatusBadge></div>}
    {action ? <Editor action={action} cancel={() => setAction(null)} submit={data => {
      record(action, data);
      setNotice({
        measure: 'Замер добавлен во вкладку «Замеры»',
        sample: 'Проба добавлена во вкладку «Пробы»',
        report: 'Результаты сохранены во вкладке «Протоколы»',
        usage: 'Расход материала зарегистрирован',
      }[action] || 'Этап сохранён');
      setAction(null);
    }} /> : <>{notice && <p role="status">{notice}</p>}{page()}</>}
  </Screen>;
}
