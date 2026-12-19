import { useState } from 'react';
import Panel from '../../components/Panel/Panel';
import Button from '../../components/Button/Button';
import FormGrid, { FormField } from '../../components/FormGrid/FormGrid';
import Input from '../../components/Input/Input';
import Select from '../../components/Select/Select';
import { actions, db, defaults, departments, grape, operator, plan, readiness, stock, tech } from './model';

const labels = {
  started_at: 'Начало', finished_at: 'Окончание', mash_quantity: 'Выход мезги, кг',
  quantity: 'Количество, кг', measured_at: 'Время замера', sampled_at: 'Время отбора',
  value_num: plan.indicator.name + ', ' + plan.indicator.unit, sample_id: 'Проба',
  report_type: 'Тип протокола', tested_on: 'Дата испытаний', conclusion: 'Заключение',
  wine_quantity: 'Виноматериал, л', pomace_quantity: 'Выжимка, кг',
  from_department_id: 'Отправитель', to_department_id: 'Получатель',
  transferred_at: 'Время передачи', received_at: 'Время получения',
};
function choices(name) {
  if (name === 'sample_id') return db.samples.map(s => ({ label: s.sample_no, value: s.id }));
  if (name.endsWith('department_id')) return departments.map(d => ({ label: d.name, value: d.id }));
  if (name === 'conclusion') return ['Соответствует', 'Не соответствует'].map(value => ({ value, label: value }));
  return null;
}

function context(key, data) {
  switch (key) {
    case 'create': return [grape.batch.batch_no, tech.normative_doc.doc_number, readiness.equipment.inventory_no, operator.name];
    case 'crush': return ['Дробилка №' + data.equipment_id, readiness.equipment.inventory_no, operator.name];
    case 'start':
    case 'usage': return [db.mash.batch_no, stock.item.name, stock.batch.batch_no, 'Остаток ' + db.remaining + ' кг'];
    case 'measure':
    case 'sample':
    case 'report': return [db.mash.batch_no, plan.control_point.name];
    case 'press': return ['Пресс №' + data.equipment_id, 'Ёмкость №' + data.wine_equipment_id];
    case 'send': return [db.pomace.batch_no, db.pomace.quantity + ' кг'];
    case 'receive': return [db.transfer.act_no, db.pomace.batch_no, db.transfer.quantity + ' кг'];
    case 'allow': return [tech.tech_card.press_criteria];
    default: return [db.card.card_no];
  }
}

export default function Editor({ action, submit, cancel }) {
  const [error, setError] = useState('');
  const initial = defaults(action);
  const fields = { ...initial, ...initial.materials?.[0], ...initial.results?.[0] };
  const names = Object.keys(fields).filter(k => labels[k] && !(action === 'send' && k === 'quantity'));

  function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = JSON.parse(JSON.stringify(initial));
    for (const name of names) {
      const raw = form.get(name)?.trim();
      if (!raw) return setError('Заполните поле «' + labels[name] + '»');
      const target = name in data ? data : (data.results || data.materials)[0];
      target[name] = typeof fields[name] === 'number' ? Number(raw) : name.endsWith('_at') ? raw + ':00+03:00' : raw;
    }
    try {
      submit(data);
    } catch (e) {
      setError(e.message);
    }
  }

  return <Panel as="form" title={actions[action][1]} onSubmit={save}>
    <p>{context(action, initial).join(' · ')}</p>
    {['crush', 'press'].includes(action) && <p>Готовность оборудования для этой операции в примерах не указана.</p>}
    {names.length > 0 && <FormGrid>{names.map(name => {
      const list = choices(name);
      const value = fields[name];
      const type = name.endsWith('_at') ? 'datetime-local' : name === 'tested_on' ? 'date'
        : typeof value === 'number' ? 'number' : 'text';
      return <FormField key={name} id={name} label={labels[name] + (type === 'datetime-local' ? ' (МСК)' : '')} required>
        {list ? <Select id={name} name={name} options={list} defaultValue={value} /> :
          <Input id={name} name={name} type={type} required step={type === 'number' ? 'any' : undefined}
            defaultValue={type === 'datetime-local' ? value.slice(0, 16) : value} />}
      </FormField>;
    })}</FormGrid>}
    {error && <p role="alert">{error}</p>}
    <div><Button type="submit">{actions[action][1]}</Button>
      <Button variant="ghost" onClick={cancel}>Отмена</Button></div>
  </Panel>;
}
