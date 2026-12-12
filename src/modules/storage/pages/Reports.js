import Screen from '../../../components/Screen/Screen';
import Panel from '../../../components/Panel/Panel';
import Table from '../../../components/Table/Table';
import Tabs from '../../../components/Tabs/Tabs';
import Journal from '../Journal';
import { examples } from '../examples';
import { stock, summary, amount, date, decisions, operations } from '../batches';

export function Reports({ section }) {
  const movements = examples['/reports/batch-movements'];
  const violations = examples['/reports/storage-violations'];
  const period = report => date(report.date_from) + ' — ' + date(report.date_to);

  return (
    <Screen className="storage" title={section.label}>
      <Tabs label={section.label} items={{
        'Остатки': <Panel compact title={'На ' + date(stock.as_of)}>
          <Table compact columns={['Партия', 'Номенклатура', 'Место', 'Остаток', 'Дней до истечения срока']}
            rows={stock.rows.map(row => [row.batch.batch_no, row.item.name, row.storage_location.code,
              amount(row.quantity, row.item.unit), row.days_left])} />
        </Panel>,
        'Движение': <Panel compact title={period(movements)}>
          {movements.batches.map(row => (
            <div className="storage__stack" key={row.batch.id}>
              <p>{row.batch.batch_no} · Начальный остаток {row.opening_balance} · Конечный {row.closing_balance}</p>
              <Journal entries={row.operations} />
            </div>
          ))}
        </Panel>,
        'Сводка': <Panel compact title={period(summary)}>
          <Table compact columns={['Операция', 'Число операций', 'Количество в единицах учёта']}
            rows={summary.operations.map(op => [operations[op.op_type], op.count, op.quantity])} />
          <Table compact columns={['Решение', 'Число проверок']} rows={summary.checks.map(c => [decisions[c.decision], c.count])} />
          <p>Замеров — {summary.measurements_total}, вне нормы — {summary.measurements_non_compliant}</p>
        </Panel>,
        'Нарушения': <Panel compact title={period(violations)}>
          {violations.entries.map(entry => (
            <div key={entry.nonconformity.id} className="storage__stack">
              <strong>{entry.nonconformity.nc_no} · {date(entry.nonconformity.detected_at)}</strong>
              <p>{entry.nonconformity.description}</p>
              <p>Партии — {entry.batches.map(b => b.batch_no).join(', ')}</p>
              <p>{entry.measurement.note}</p>
              <p>{entry.storage_check?.note}</p>
            </div>
          ))}
        </Panel>,
      }} />
    </Screen>
  );
}

export function Access({ section }) {
  const { user_role: role, user_account: user } = examples['/me/access'];
  const permissions = {
    receive_transfer: 'Приёмка', register_admission: 'Допуск', register_receipt: 'Поступление',
    register_placement: 'Размещение', register_measurement: 'Замеры', register_relocation: 'Перемещение',
    register_issue: 'Выдача',
  };
  return (
    <Screen className="storage" title={section.label}>
      <Panel compact title="Права пользователя">
        <p>{user.login} · {role.name}</p>
        <p>{role.permissions.map(key => permissions[key] || key).join(' · ')}</p>
      </Panel>
      <Panel compact title="Нормативные документы">
        <Table compact columns={['Номер', 'Название', 'Версия']} rows={examples['/normative-docs'].map(doc =>
          [doc.doc_number, doc.title, doc.version || '—'])} />
      </Panel>
      <Panel compact title="Подразделения">
        <Table compact columns={['Код', 'Название']} rows={examples['/departments'].map(d => [d.code, d.name])} />
      </Panel>
    </Screen>
  );
}
