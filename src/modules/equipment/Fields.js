import { useId, useState } from 'react';
import contract from '../П2.json';
import FormGrid, { FormField } from '../../components/FormGrid/FormGrid';
import Checkbox from '../../components/Checkbox/Checkbox';
import Input from '../../components/Input/Input';
import Select from '../../components/Select/Select';
import Button from '../../components/Button/Button';
import Panel from '../../components/Panel/Panel';
import * as db from './model';

const labels = {
  inventory_no: 'Инвентарный номер', name: 'Название', department_id: 'Подразделение', status: 'Статус',
  equipment_type: 'Тип', model: 'Модель', manufacturer: 'Производитель', serial_no: 'Серийный номер',
  commissioned_on: 'Ввод в эксплуатацию', capacity: 'Мощность', capacity_unit: 'Единица мощности',
  is_measuring: 'Средство измерения', calibration_interval_m: 'Интервал калибровки, мес.',
  period_start: 'Начало периода', period_end: 'Конец периода', version: 'Версия', norm_id: 'Оборудование и норма',
  planned_date: 'Дата работы', planned_labor_hours: 'Трудозатраты, ч', window_agreed: 'Окно согласовано',
  equipment_id: 'Оборудование', failure_description: 'Описание неисправности', priority: 'Приоритет',
  work_type: 'Вид работы', executor_id: 'Исполнитель', schedule_item_id: 'Позиция ППР', request_id: 'Заявка',
  started_at: 'Начало', finished_at: 'Окончание', labor_hours_fact: 'Фактические часы',
  result_description: 'Результат работы', act_no: 'Номер акта', report_no: 'Номер протокола',
  method_doc_id: 'Методика', calibrated_on: 'Дата калибровки', result: 'Результат', error_value: 'Погрешность',
  next_due_on: 'Следующая калибровка', reason: 'Причина', work_id: 'Работа',
};
export const names = {
  normal: 'Обычный', high: 'Высокий', urgent: 'Срочный', maintenance: 'Обслуживание',
  repair: 'Ремонт', calibration: 'Калибровка', pass: 'Пройдена', fail: 'Не пройдена',
  assigned: 'Назначено', registered: 'Зарегистрирована', closed: 'Закрыта', returned: 'На доработке',
  completed: 'На приёмке', accepted: 'Принято', approved: 'Утверждён', draft: 'Черновик',
  planned: 'Запланировано', done: 'Выполнено',
};
export const title = id => db.find(db.equipment, id)?.name;
const schemas = contract.components.schemas;
const options = (rows, label) => Object.fromEntries(rows.map(row => [row.id, label(row)]));
function choices(key, field, schema) {
  if (field.enum) return Object.fromEntries(field.enum.map(v => [v, names[v]]));
  switch (key) {
    case 'equipment_id': return options(db.equipment, e => e.inventory_no + ' · ' + e.name);
    case 'department_id': return db.departments;
    case 'executor_id': return db.staff;
    case 'norm_id': return options(db.norms, n => title(n.equipment_id) + ' · ' + names[n.work_type]);
    case 'method_doc_id': return options(db.docs.filter(d => d.doc_type === 'Методика'), d => d.title);
    case 'request_id': return options(db.requests.filter(r => schema !== 'AssignWork' || r.status !== 'closed'),
      r => r.request_no + ' · ' + title(r.equipment_id));
    case 'work_id': return options(db.works, w => w.work_no + ' · ' + title(w.equipment_id));
    case 'schedule_item_id': return options(db.positions().filter(i => !db.works.some(w => w.schedule_item_id === i.id)),
      i => title(i.equipment_id) + ' · ' + i.planned_date);
    default: return null;
  }
}

function fields(schema) {
  if (schema === 'Return') return [['reason', { type: 'string' }, true]];
  if (schema === 'Report') return [['period_start', { format: 'date' }, true],
    ['period_end', { format: 'date' }, true], ['equipment_id', { format: 'uuid' }, false]];
  return Object.entries(schemas[schema].properties)
    .filter(([key]) => key !== 'items' && !(key === 'equipment_id' && ['ScheduleItemInput', 'AssignWork'].includes(schema)))
    .map(([key, field]) => [key, field, schemas[schema].required.includes(key)]);
}

function Fields({ schema, prefix = '' }) {
  const id = useId();
  return <FormGrid>{fields(schema).map(([key, field, required]) => {
    const props = { name: prefix + key, id: id + key };
    const list = choices(key, field, schema);
    const numeric = ['integer', 'number'].includes(field.type);
    const type = numeric ? 'number' : field.format === 'date-time' ? 'datetime-local' : field.format || 'text';
    if (field.type === 'boolean') return <Checkbox key={key} {...props}>{labels[key]}</Checkbox>;
    return <FormField key={key} id={props.id} label={labels[key]} required={required}>
      {list ? <Select {...props} options={Object.entries(required ? list : { '': 'Без выбора', ...list })
        .map(([value, label]) => ({ value, label }))} /> :
        <Input {...props} required={required} type={type} min={field.minimum}
          step={field.type === 'number' ? 'any' : undefined}
          defaultValue={key === 'version' ? 1 : type === 'date' ? db.day() : undefined} />}
    </FormField>;
  })}</FormGrid>;
}

function read(form, schema, prefix = '') {
  const data = {};
  for (const [key, field, required] of fields(schema)) {
    const value = form.get(prefix + key)?.trim();
    if (field.type === 'boolean') data[key] = !!value;
    else if (!value && required) throw new Error('Заполните поле «' + labels[key] + '»');
    else if (value) data[key] = field.format === 'date-time' ? new Date(value).toISOString()
      : ['number', 'integer'].includes(field.type) ? Number(value) : value;
  }
  return data;
}

export default function Editor({ schema, action, save, cancel }) {
  const [count, setCount] = useState(1);
  const [error, setError] = useState('');
  function submit(event) {
    event.preventDefault();
    try {
      const form = new FormData(event.currentTarget);
      const data = read(form, schema);
      if (schema === 'ScheduleInput') data.items = Array.from({ length: count }, (_, i) =>
        read(form, 'ScheduleItemInput', i + '.'));
      save(data);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }
  return <Panel as="form" title={action} onSubmit={submit}>
    <Fields schema={schema} />
    {schema === 'ScheduleInput' && <>
      {Array.from({ length: count }, (_, i) => <Panel key={i} title={'Позиция ' + (i + 1)}>
        <Fields schema="ScheduleItemInput" prefix={i + '.'} />
      </Panel>)}
      <div><Button variant="outline" onClick={() => setCount(count + 1)}>Добавить позицию</Button>
        {count > 1 && <Button variant="ghost" onClick={() => setCount(count - 1)}>Убрать последнюю</Button>}</div>
    </>}
    {error && <p role="alert">{error}</p>}
    <div><Button type="submit">{action}</Button>
      {cancel && <Button variant="ghost" onClick={cancel}>Отмена</Button>}</div>
  </Panel>;
}
