import { useId, useState } from 'react';
import Button from '../../components/Button/Button';
import Checkbox from '../../components/Checkbox/Checkbox';
import FormGrid, { FormField } from '../../components/FormGrid/FormGrid';
import Input from '../../components/Input/Input';
import Panel from '../../components/Panel/Panel';
import Select from '../../components/Select/Select';
import Textarea from '../../components/Textarea/Textarea';
import Toolbar from '../../components/Toolbar/Toolbar';
import { checks, labels, options, relations, operations, tables } from './catalog';
import { commit, nameOf } from './model';

const flags = [...checks, 'admitted', 'is_unscheduled'];
const longText = ['description', 'message', 'note', 'investigation', 'execution'];
const hints = {
  samples: 'Укажите одно основание — партию или опытный образец.',
  actions: 'Укажите хотя бы одно основание — несоответствие, происшествие или замер.',
  notices: 'Извещение останется в приложении. Внешняя отправка не подключена.',
  incidents: 'Для проверки используйте только вымышленные сведения.',
  admissions: 'Для допуска к работе нужны все четыре подтверждения.',
};

function initialValue(name) {
  if (flags.includes(name)) return false;
  const moscow = new Date(Date.now() + 3 * 3600000).toISOString();
  if (name.endsWith('_at')) return moscow.slice(0, 16);
  if (name.endsWith('_on')) return moscow.slice(0, 10);
  return '';
}

export default function Editor({ db, action, row, onSaved, onCancel }) {
  const prefix = useId();
  const operation = operations[action] || tables[action];
  const fields = operation.fields.split(' ').map(key => ({
    name: key.replace('?', ''), required: !key.endsWith('?'),
  }));
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(({ name }) => [name, initialValue(name)])));
  const [error, setError] = useState('');

  function change(key, value) {
    setValues({ ...values, [key]: value });
    setError('');
  }

  function submit(event) {
    event.preventDefault();
    const body = {};
    for (const { name, required } of fields) {
      const value = typeof values[name] === 'string' ? values[name].trim() : values[name];
      if (value === '' && required) return setError('Заполните поле «' + labels[name] + '»');
      if (value === '') body[name] = null;
      else if (name.endsWith('_at')) body[name] = value + ':00+03:00';
      else if (name === 'value_num') body[name] = Number(value);
      else body[name] = value;
    }
    if (action === 'release') body.batch_id = row.id;
    const result = commit(action, operation, body, row);
    if (result.error) setError(result.error);
    else onSaved(result.id);
  }

  return (
    <Panel as="form" onSubmit={submit} title={action === 'release' ? 'Решение по партии' : operation.action}>
      {hints[action] && <p>{hints[action]}</p>}
      <FormGrid>
        {fields.map(({ name, required }) => {
          if (flags.includes(name)) return (
            <Checkbox key={name} checked={values[name]} onChange={event => change(name, event.target.checked)}>
              {labels[name]}
            </Checkbox>
          );
          const id = prefix + name;
          const time = name.endsWith('_at');
          const type = time ? 'datetime-local' : name.endsWith('_on') ? 'date' : name === 'value_num' ? 'number' : 'text';
          const choices = relations[name] ? db[relations[name]].map(r => ({ value: r.id, label: nameOf(r) }))
            : options[name]?.map(value => ({ value, label: value }));
          const FormControl = longText.includes(name) ? Textarea : Input;
          return (
            <FormField key={name} id={id} required={required} label={labels[name] + (time ? ' (МСК)' : '')}>
              {choices ? (
                <Select id={id} value={values[name]} onChange={value => change(name, value)}
                  placeholder={choices.length ? 'Выберите значение' : 'Нет доступных записей'}
                  options={required ? choices : [{ value: '', label: 'Не выбрано' }, ...choices]} />
              ) : (
                <FormControl id={id} value={values[name]} required={required}
                  {...(longText.includes(name) ? {} : { type, step: type === 'number' ? '0.0001' : undefined })}
                  onChange={event => change(name, event.target.value)} />
              )}
            </FormField>
          );
        })}
      </FormGrid>
      {error && <p role="alert">{error}</p>}
      <Toolbar>
        <Button type="submit">{action === 'release' ? operation.action : 'Сохранить'}</Button>
        {onCancel && <Button variant="outline" onClick={onCancel}>Отмена</Button>}
      </Toolbar>
    </Panel>
  );
}
