import Toolbar from '../../components/Toolbar/Toolbar';
import Panel from '../../components/Panel/Panel';
import Table, { TableLink } from '../../components/Table/Table';
import { useState } from 'react';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import Select from '../../components/Select/Select';
import Pagination from '../../components/Pagination/Pagination';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import { actions, actionLabels } from './actions';
import { catalog, labels, terms } from './catalog';
import { format, save } from './model';
import Editor from './Editor';

function Cell({ field, row }) {
  const text = format(field, row);
  if (!['status', 'decision', 'is_read', 'is_compliant'].includes(field)) return text;
  const value = String(row[field]);
  let variant = 'neutral';
  if (['rejected', 'cancelled', 'reject', 'false'].includes(value)) variant = 'error';
  if (['approved', 'approved_for_release', 'completed', 'true', 'approve', 'handed_over'].includes(value)) variant = 'success';
  if (['pending', 'under_review', 'postponed', 'needs_revision'].includes(value)) variant = 'warning';
  if (['registered', 'testing', 'in_development'].includes(value) || (field === 'is_read' && !row.is_read)) variant = 'info';
  return <StatusBadge variant={variant}>{text}</StatusBadge>;
}

function Details({ table, row, db }) {
  const recipe = table === 'prototypes' ? db.recipes.find(r => r.recipe_id === row.recipe_id) : null;
  const components = db.components.filter(c => c.recipe_id === row.recipe_id);
  return (
    <>
      <dl className="innovation__fields">
        {Object.keys(row).filter(name => labels[name] && row[name] != null && name !== catalog[table].id).map(name =>
          <div key={name}><dt>{labels[name]}</dt><dd><Cell field={name} row={row} /></dd></div>)}
      </dl>
      {recipe && <h3>Паспорт образца · {recipe.recipe_no} · версия {recipe.version}</h3>}
      {['recipes', 'prototypes'].includes(table) && components.map(c =>
        <p key={c.component_id}>{format('item_id', c)} · {c.quantity} · {c.share_pct}%</p>)}
    </>
  );
}

export default function Registry({ table, db, readOnly = false, rows = db[table] }) {
  const { id, columns, create } = catalog[table];
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [action, setAction] = useState('');
  const [dates, setDates] = useState({ from: '', to: '' });
  const row = rows.find(item => item[id] === selected);
  const statusKey = columns.find(name => ['status', 'decision'].includes(name));
  const statuses = [...new Set(rows.map(item => item[statusKey]))].filter(Boolean);
  const filterFields = table === 'ideas' && !readOnly ? ['source', 'category'] :
    columns.includes('project_id') ? ['project_id'] : [];
  const filtered = rows.filter(item => {
    if (filterFields.some(name => filters[name] && filters[name] !== item[name])) return false;
    if (status && item[statusKey] !== status) return false;
    if (dates.from && item.received_on < dates.from) return false;
    if (dates.to && item.received_on > dates.to) return false;
    return [...columns, 'description'].some(field => format(field, item).toLowerCase().includes(query.trim().toLowerCase()));
  });
  const currentPage = Math.max(1, Math.min(page, Math.ceil(filtered.length / 20)));

  if (action) return <Editor db={db} table={table} action={action} row={row}
    onClose={() => setAction('')} onSaved={next => {
      setSelected(next);
      setFilters({});
      setStatus('');
      setQuery('');
      setPage(1);
      setAction('');
    }} />;

  if (row) return (
    <Panel>
      <Toolbar>
        <Button variant="outline" onClick={() => setSelected(null)}>К списку</Button>
        <h2>{format(columns[0], row)}</h2>
      </Toolbar>
      <Details table={table} row={row} db={db} />
      {!readOnly && <Toolbar>
        {actions(table, row).map((name, i) => (
          <Button key={name} variant={name === 'delete' ? 'danger' : i ? 'primary' : 'outline'}
            onClick={() => name === 'read' ? save(table, row, name) : setAction(name)}>
            {actionLabels[name]}
          </Button>
        ))}
      </Toolbar>}
    </Panel>
  );

  return (
    <>
      <Toolbar>
        <Input type="search" aria-label="Поиск" placeholder="Поиск по реестру" value={query}
          onChange={e => { setQuery(e.target.value); setPage(1); }} />
        {statusKey && <Select aria-label="Статус" value={status} onChange={v => { setStatus(v); setPage(1); }}
          options={[{ value: '', label: 'Все статусы' }, ...statuses.map(value => ({ value, label: terms[value] || value }))]} />}
        {filterFields.map(field => {
          const values = [...new Set(rows.map(item => item[field]).filter(Boolean))];
          const all = { source: 'Все источники', category: 'Все категории', project_id: 'Все проекты' };
          return <Select key={field} aria-label={labels[field]} value={filters[field] || ''}
            onChange={value => { setFilters({ ...filters, [field]: value }); setPage(1); }}
            options={[{ value: '', label: all[field] }, ...values.map(value =>
              ({ value, label: format(field, { [field]: value }) }))]} />;
        })}
        {readOnly && table === 'ideas' && ['from', 'to'].map(key =>
          <label key={key}>{key === 'from' ? 'С ' : 'По '}
            <Input type="date" value={dates[key]} onChange={e => { setDates({ ...dates, [key]: e.target.value }); setPage(1); }} />
          </label>)}
        {create && !readOnly && <Button className="innovation__create" onClick={() => setAction('create')}>{create}</Button>}
      </Toolbar>
      <Table
        label={catalog[table].title}
        columns={columns.map(field => labels[field])}
        rows={filtered.slice((currentPage - 1) * 20, currentPage * 20)}
        rowKey={item => item[id]}
        renderRow={item => columns.map((field, index) => index === 0
          ? <TableLink onClick={() => setSelected(item[id])}>{format(field, item)}</TableLink>
          : <Cell field={field} row={item} />
        )}
      />
      <Pagination page={currentPage} totalPages={Math.ceil(filtered.length / 20)} onChange={setPage} />
    </>
  );
}
