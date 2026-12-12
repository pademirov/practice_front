import Screen from '../../../components/Screen/Screen';
import Panel from '../../../components/Panel/Panel';
import Table from '../../../components/Table/Table';
import Tabs from '../../../components/Tabs/Tabs';
import Journal from '../Journal';
import OperationForm from '../OperationForm';
import { examples } from '../examples';
import { amount, batchNo, date, decisions, department, locations, placeName, stock } from '../batches';

export function Receiving({ section }) {
  const reports = examples['/batches/{batch_id}/test-reports'];
  return (
    <Screen className="storage" title={section.label}>
      <Panel compact title="Входящие акты">
        <Table compact columns={['Акт', 'Дата', 'Партия', 'Откуда', 'Куда', 'Количество']} rows={
          examples['/incoming-transfers'].map(({ batch_transfer: t, batch, item }) => [
            t.act_no, date(t.transferred_at), batch.batch_no, department(t.from_department_id),
            department(t.to_department_id), amount(t.quantity, item.unit),
          ])
        } />
      </Panel>
      <Tabs label={section.label} items={{
        'Приёмка': <OperationForm title="Принять на проверку" action="receive" />,
        'Допуск': <>
          {reports.map(({ test_report: r }) => <p key={r.id}>Протокол {r.report_no} · {r.report_type} · {r.conclusion}</p>)}
          <OperationForm title="Допуск к хранению" action="admission-checks" />
        </>,
        'Учёт поступления': <OperationForm title="Поступление" action="receipt" />,
      }} />
    </Screen>
  );
}

export function Locations({ section }) {
  return (
    <Screen className="storage" title={section.label}>
      <Panel compact title="Места и вместимость">
        <Table compact columns={['Код', 'Место', 'Вместимость', 'Состояние', 'Партия по отчёту']} rows={
          locations.map(place => [
            place.code, place.name, amount(place.capacity, place.capacity_unit),
            place.status === 'free' ? 'Свободно' : 'Занято',
            stock.rows.filter(row => row.storage_location.id === place.id).map(row => row.batch.batch_no).join(', ') || '—',
          ])
        } />
      </Panel>
      <OperationForm title="Размещение" action="placements" />
    </Screen>
  );
}

export function Movement({ section }) {
  const issue = section.id === 'dispatch';
  const readiness = examples['/batches/{batch_id}/movement-readiness'];
  const type = issue ? 'issue' : 'relocation';
  const entries = examples['/stock-operations'].filter(op => op.op_type === type);
  const details = examples['/stock-operations/{operation_id}'];
  return (
    <Screen className="storage" title={section.label}>
      {issue && <Panel compact title="Допуск к операциям">
        <p>{readiness.batch.batch_no} · {readiness.allowed_operations.map(op => op === 'issue' ? 'Выдача' : 'Перемещение').join(' · ')}</p>
        <p>Остаток до операции — {amount(readiness.balances[0].quantity, 'кг')}</p>
      </Panel>}
      <OperationForm action={issue ? 'issues' : 'relocations'} title={section.label} />
      <Panel compact title="Журнал операций">
        <Journal entries={entries} />
        {!issue && details.audit_log.map(log => <p key={log.id}>Запись {details.stock_operation.op_no} создана {date(log.logged_at)} · Пользователь № {log.user_id}</p>)}
      </Panel>
    </Screen>
  );
}

export function Monitoring({ section }) {
  return (
    <Screen className="storage" title={section.label}>
      <Tabs label={section.label} items={{
        'Замеры': <>
          <Panel compact title="Журнал замеров">
            <Table compact columns={['Дата', 'Место', 'Показатель', 'Значение', 'Соответствие']} rows={
              examples['/storage-locations/{location_id}/measurements'].map(m => {
                const indicator = examples['/indicators'].find(i => i.id === m.indicator_id);
                return [date(m.measured_at), placeName(m.location_id), indicator.name,
                  amount(m.value_num, indicator.unit), m.is_compliant ? 'В норме' : 'Нарушение'];
              })
            } />
          </Panel>
          <OperationForm title="Новый замер" action="measurements" />
        </>,
        'Проверки': <>
          <Table compact columns={['Партия', 'Дата', 'Решение', 'Примечание']} rows={
            examples['/batches/{batch_id}/storage-checks'].map(c => [batchNo(c.batch_id), date(c.checked_at), decisions[c.decision], c.note || '—'])
          } />
          <OperationForm title="Оценка состояния" action="storage-checks" />
        </>,
        'Нормы': <Table compact columns={['Показатель', 'Минимум', 'Максимум', 'Единица']} rows={
          examples['/storage-norms'].map(({ indicator: i, indicator_norm: n }) => [i.name, n.min_value ?? '—', n.max_value, i.unit])
        } />,
      }} />
    </Screen>
  );
}
