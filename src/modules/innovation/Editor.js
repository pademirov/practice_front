import Toolbar from '../../components/Toolbar/Toolbar';
import Panel from '../../components/Panel/Panel';
import FormGrid, { FormField } from '../../components/FormGrid/FormGrid';
import { useState } from 'react';
import Input from '../../components/Input/Input';
import Textarea from '../../components/Textarea/Textarea';
import Select from '../../components/Select/Select';
import Button from '../../components/Button/Button';
import { catalog, labels, terms } from './catalog';
import { reference, nameOf, save, today } from './model';
import { actionLabels, fieldsFor } from './actions';

function optionsFor(name, field, key, values, db) {
  if (field.options) return field.options.map(value => ({ value, label: terms[value] || value }));
  if (field.type === 'boolean') return [{ value: true, label: 'Да' }, { value: false, label: 'Нет' }];
  const table = reference(name, values);
  if (!table) return null;
  if (name === 'object_id' && key === 'notifications') return null;
  let rows = db[table];
  if (key === 'projects' && name === 'idea_id') rows = rows.filter(r => r.status === 'approved');
  if (name === 'decision_id') rows = rows.filter(r => r.idea_id === values.idea_id && r.decision === 'approve');
  if (key === 'prototypes' && name === 'recipe_id') rows = rows.filter(r => r.project_id === values.project_id);
  return rows.map(row => ({ value: row[catalog[table].id], label: nameOf(table, row) }));
}

function validate(key, row, action, values, db) {
  if (key === 'projects' && action === 'create' && !db.decisions.some(d =>
    d.decision_id === values.decision_id && d.decision === 'approve' && d.idea_id === values.idea_id
  )) return 'Выберите положительное решение комитета по этой идее';
  if (action === 'register' && db.ideas.some(i => i !== row && i.title.toLowerCase() === row.title.toLowerCase())) {
    return 'Идея с таким названием уже есть в реестре';
  }
  if (key === 'results' && values.value_num == null && !values.value_text) return 'Укажите числовой или текстовый результат';
  if (values.min_value != null && values.max_value != null && values.min_value > values.max_value) return 'Минимум превышает максимум';
  if (key === 'components' && action !== 'delete') {
    const total = db.components.filter(c => c.recipe_id === (row?.recipe_id ?? values.recipe_id) && c !== row)
      .reduce((sum, c) => sum + c.share_pct, 0);
    if (values.quantity <= 0 || values.share_pct <= 0) return 'Количество и доля должны быть положительными';
    if (total + values.share_pct > 100.000001) return 'Общая доля компонентов превышает 100%';
  }
  if (key === 'requirements' && action === 'delete' && db.approvals.some(a => a.object_type === 'requirement' && a.object_id === row.requirement_id)) {
    return 'Требование уже связано с согласованием';
  }
}

export default function Editor({ db, table, row, action, onClose, onSaved }) {
  const fields = fieldsFor(table, action);
  const [values, setValues] = useState(() => Object.fromEntries(Object.entries(fields).map(([name, field]) =>
    [name, action === 'edit' ? row[name] ?? '' : field.type === 'date' && name !== 'deadline' ? today() : '']
  )));
  const [error, setError] = useState('');
  function change(name, value) {
    const next = { ...values, [name]: value };
    if (name === 'idea_id') next.decision_id = '';
    if (name === 'object_type') next.object_id = '';
    if (name === 'project_id') next.recipe_id = '';
    setValues(next);
    setError('');
  }

  function submit(event) {
    event.preventDefault();
    const body = {};
    for (const [name, field] of Object.entries(fields)) {
      const value = typeof values[name] === 'string' ? values[name].trim() : values[name];
      if (value === '') {
        if (field.required) return setError('Заполните поле «' + labels[name] + '»');
        if (action === 'edit' && row[name] != null) body[name] = null;
      } else if (['integer', 'decimal', 'number'].includes(field.type)) body[name] = Number(value);
      else if (field.type === 'date-time') body[name] = value + ':00+03:00';
      else body[name] = value;
    }
    const message = validate(table, row, action, body, db);
    if (message) return setError(message);
    onSaved(save(table, row, action, body));
  }

  return (
    <Panel as="form" onSubmit={submit} title={action === 'create' ? catalog[table].create : actionLabels[action]}>
      {action === 'create' && table === 'projects' && (
        <p>Для нового проекта выберите одобренную идею. Решение по ней можно внести в разделе «Оценка и комитет» на вкладке «Решения».</p>
      )}
      {action === 'delete' && <p>Удалить выбранную запись?</p>}
      <FormGrid>
        {Object.entries(fields).map(([name, field]) => {
          const options = optionsFor(name, field, table, values, db);
          const multiline = /description|note|comment|conclusion|rationale|message|_text|expected_result/.test(name);
          const Field = multiline ? Textarea : Input;
          const type = { integer: 'number', decimal: 'number', number: 'number', date: 'date', 'date-time': 'datetime-local' }[field.type] || 'text';
          const id = 'innovation-' + name;
          return (
            <FormField key={name} id={id} required={field.required}
              label={labels[name] + (field.type === 'date-time' ? ' (МСК)' : '')}>
              {options ? (
                <Select id={id} value={values[name]} onChange={v => change(name, v)}
                  placeholder={options.length ? 'Выберите значение' : 'Нет доступных записей'}
                  options={field.required ? options : [{ value: '', label: 'Не указано' }, ...options]} />
              ) : (
                <Field id={id} required={field.required} maxLength={field.maxLength}
                  {...(multiline ? {} : { type, step: type === 'number' && field.type !== 'integer' ? 'any' : undefined })}
                  value={values[name]} onChange={event => change(name, event.target.value)} />
              )}
            </FormField>
          );
        })}
      </FormGrid>
      {error && <p role="alert">{error}</p>}
      <Toolbar>
        <Button type="submit" variant={action === 'delete' ? 'danger' : 'primary'}>
          {action === 'delete' ? 'Удалить' : 'Сохранить'}
        </Button>
        <Button variant="outline" onClick={onClose}>Отмена</Button>
      </Toolbar>
    </Panel>
  );
}
