import { useState } from 'react';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import Pagination from '../../components/Pagination/Pagination';
import Panel from '../../components/Panel/Panel';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import Table, { TableLink } from '../../components/Table/Table';
import Toolbar from '../../components/Toolbar/Toolbar';
import { labels, tables, operations } from './catalog';
import { format, pageSize } from './model';
import Editor from './Editor';

export function Status({ value }) {
  const text = String(value);
  let variant = 'neutral';
  if (/запрещено|удержании|сигнал|не соответствует/.test(text)) variant = 'error';
  else if (/допущено|разрешена|исполнено|подписан|соответствует|утверждено/.test(text)) variant = 'success';
  else if (/контроле|ожидает|согласовании/.test(text)) variant = 'warning';
  return <StatusBadge variant={variant}>{text}</StatusBadge>;
}

function nextAction(table, row) {
  if (table === 'sanitations' && !row.ready_status) return 'verify';
  if (table === 'incidents' && !row.investigation) return 'investigate';
  if (table === 'decisions') {
    if (row.status === 'на согласовании') return 'approve';
    if (row.status === 'утверждено') return 'execute';
  }
}

function Trace({ db, signal }) {
  const batches = db.links.filter(link => link.nonconformity_id === signal.id);
  return (
    <Panel compact title="Прослеживаемость">
      <Table compact columns={['Партия', 'Исходная партия', 'Операция', 'Оборудование']}
        rows={batches.map(link => {
          const record = db.trace.find(r => r.batch_id === link.batch_id);
          return [format(db, 'batch_id', link.batch_id), record?.source || '—', record?.operation || '—',
            format(db, 'equipment_id', record?.equipment_id)];
        })} emptyText="Затронутые партии не указаны" />
    </Panel>
  );
}

export default function Registry({ db, table }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [action, setAction] = useState('');
  const { columns, title, action: create } = tables[table];
  const row = db[table].find(item => item.id === selected);
  const filtered = db[table].filter(item => columns.some(field =>
    format(db, field, item[field]).toLowerCase().includes(query.trim().toLowerCase())));
  const start = (page - 1) * pageSize;

  if (action) return <Editor db={db} action={action} row={row} onCancel={() => setAction('')}
    onSaved={id => {
      setAction('');
      setSelected(id);
      setQuery('');
      setPage(1);
    }} />;

  if (row) {
    const next = nextAction(table, row);
    return (
      <>
        <Panel>
          <Toolbar spread>
            <Toolbar>
              <Button variant="outline" onClick={() => setSelected(null)}>К списку</Button>
              <h2>{title} · № {row.id}</h2>
            </Toolbar>
            {next && <Button onClick={() => setAction(next)}>{operations[next].action}</Button>}
          </Toolbar>
          <dl className="quality__details">
            {Object.entries(row).filter(([field, value]) => field !== 'id' && value != null).map(([field, value]) => (
              <div key={field}><dt>{labels[field]}</dt><dd>{format(db, field, value)}</dd></div>
            ))}
          </dl>
        </Panel>
        {table === 'signals' && <Trace db={db} signal={row} />}
      </>
    );
  }

  return (
    <>
      <Toolbar spread>
        <Input type="search" aria-label={'Поиск · ' + title} placeholder="Поиск по реестру" value={query}
          onChange={event => { setQuery(event.target.value); setPage(1); }} />
        {create && <Button onClick={() => setAction(table)}>{create}</Button>}
      </Toolbar>
      <Table label={title} columns={columns.map(key => labels[key])}
        rows={filtered.slice(start, start + pageSize)} rowKey={item => item.id}
        renderRow={item => columns.map((field, index) => {
          const text = format(db, field, item[field]);
          if (!index) return <TableLink onClick={() => setSelected(item.id)}>{text}</TableLink>;
          if (field === 'admitted') return <StatusBadge variant={item.admitted ? 'success' : 'error'}>{text}</StatusBadge>;
          if (field === 'status' || field === 'ready_status') return <Status value={text} />;
          return text;
        })} />
      <Pagination page={page} totalPages={Math.ceil(filtered.length / pageSize)} onChange={setPage} />
    </>
  );
}
