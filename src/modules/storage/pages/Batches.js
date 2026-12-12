import Toolbar from '../../../components/Toolbar/Toolbar';
import Screen from '../../../components/Screen/Screen';
import Panel from '../../../components/Panel/Panel';
import Table, { TableLink } from '../../../components/Table/Table';
import { useState } from 'react';
import Input from '../../../components/Input/Input';
import Button from '../../../components/Button/Button';
import StatusBadge from '../../../components/StatusBadge/StatusBadge';
import { examples } from '../examples';
import { amount, batches, date, department, itemFor, stock, decisions } from '../batches';
import Journal from '../Journal';

export default function Batches({ section }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const filtered = batches.filter(batch => {
    const item = itemFor(batch);
    return [batch.batch_no, item.name, item.code].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  });
  const details = examples['/batches/{batch_id}'];
  const release = examples['/batches/{batch_id}/release-decision'];

  return (
    <Screen className="storage" title={section.label}>
      <Toolbar spread>
        <Input aria-label="Поиск партий" placeholder="Номер или наименование" value={query}
          onChange={event => { setSelected(null); setQuery(event.target.value); }} />
        <p>Найдено партий — {filtered.length}</p>
      </Toolbar>
      <Panel compact title={'Остатки на ' + date(stock.as_of)}>
        <Table compact columns={['Партия', 'Номенклатура', 'Исходно', 'Остаток', 'Годна до', 'Статус']}
          rows={filtered.map(batch => {
            const item = itemFor(batch);
            const rows = stock.rows.filter(row => row.batch.id === batch.id);
            return [
              <TableLink onClick={() => setSelected(batch)}>{batch.batch_no}</TableLink>,
              item.name, amount(batch.quantity, item.unit),
              rows.length ? amount(rows.reduce((n, row) => n + row.quantity, 0), item.unit) : 'Нет данных',
              date(batch.expiry_date), <StatusBadge variant="success">{batch.status === 'in_storage' ? 'На хранении' : batch.status}</StatusBadge>,
            ];
          })} />
      </Panel>
      {selected && (
        <Panel compact title={'Партия ' + selected.batch_no}>
          <Toolbar spread>
            <p>{department(selected.department_id)} · Создана {date(selected.created_at)}</p>
            <Button variant="outline" onClick={() => setSelected(null)}>Закрыть</Button>
          </Toolbar>
          {stock.rows.filter(row => row.batch.id === selected.id).map(row =>
            <p key={row.storage_location.id}>{row.storage_location.name} · {amount(row.quantity, row.item.unit)}</p>)}
          {details.batch.id === selected.id && details.storage_checks.map(check =>
            <p key={check.id}>{date(check.checked_at)} · {decisions[check.decision]} {check.note}</p>)}
          {release.batch_id === selected.id && release.decision === 'release' && <p>Выпуск разрешён · {date(release.decided_at)}</p>}
          <Journal entries={examples['/stock-operations'].filter(op => op.batch_id === selected.id)} />
        </Panel>
      )}
    </Screen>
  );
}
