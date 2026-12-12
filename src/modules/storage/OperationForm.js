import { useState } from 'react';
import { apiUrl } from '../../api/config';
import Input from '../../components/Input/Input';
import Select from '../../components/Select/Select';
import Button from '../../components/Button/Button';
import Textarea from '../../components/Textarea/Textarea';
import { examples, forms } from './examples';
import { batchNo, decisions, locations, placeName } from './batches';
import Panel from '../../components/Panel/Panel';
import FormGrid, { FormField } from '../../components/FormGrid/FormGrid';

const labels = {
  received_at: 'Время приёмки', checked_at: 'Время проверки', op_at: 'Время операции',
  measured_at: 'Время замера', test_report_id: 'Протокол', transfer_id: 'Акт передачи',
  decision: 'Решение', note: 'Примечание', quantity: 'Количество, кг', order_ref: 'Задание',
  from_location_id: 'Откуда', to_location_id: 'Куда', to_department_id: 'Подразделение',
  indicator_id: 'Показатель', control_point_id: 'Точка контроля', value_num: 'Значение',
};
const places = locations.map(p => ({ value: p.id, label: p.code }));
const choices = {
  from_location_id: places,
  to_location_id: places,
  to_department_id: examples['/departments'].map(d => ({ value: d.id, label: d.name })),
  indicator_id: examples['/indicators'].map(i => ({ value: i.id, label: i.name + ', ' + i.unit })),
  transfer_id: examples['/incoming-transfers'].map(({ batch_transfer: t }) => ({ value: t.id, label: t.act_no })),
  test_report_id: examples['/batches/{batch_id}/test-reports'].map(({ test_report: r }) => ({ value: r.id, label: r.report_no })),
  control_point_id: [{ value: 71, label: 'Хранение' }],
};

export default function OperationForm({ action, title }) {
  const { fields, id, path, role, required, decisions: allowed } = forms[action];
  const [values, setValues] = useState(fields);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const target = action === 'measurements' ? placeName(id)
    : action === 'receive' ? choices.transfer_id.find(t => t.value === id).label : batchNo(id);

  function update(key, value) {
    setValues({ ...values, [key]: value });
    setPreview('');
    setError('');
  }

  function submit(event) {
    event.preventDefault();
    const body = {};
    for (const [key, value] of Object.entries(values)) {
      if (!String(value ?? '').trim()) {
        if (required.includes(key)) return setError('Заполните поле «' + labels[key] + '»');
        continue;
      }
      body[key] = typeof fields[key] === 'number' ? Number(value) : value;
    }
    if (body.quantity <= 0) return setError('Количество должно быть больше нуля');
    if (body.from_location_id && body.from_location_id === body.to_location_id) {
      return setError('Выберите другое место назначения');
    }
    if (action === 'receive' && Date.parse(body.received_at) < Date.parse(examples['/incoming-transfers'][0].batch_transfer.transferred_at)) {
      return setError('Время приёмки не может быть раньше передачи');
    }
    if (action === 'receipt' && body.quantity > examples['/incoming-transfers'][0].batch_transfer.quantity) {
      return setError('Количество превышает указанное в акте');
    }
    if (action === 'issues') {
      const readiness = examples['/batches/{batch_id}/movement-readiness'];
      const source = readiness.balances.find(row => row.location_id === body.from_location_id);
      if (!source) return setError('В выбранном месте нет подтверждённого остатка этой партии');
      if (body.quantity > source.quantity) return setError('Количество превышает остаток до выдачи');
    }
    if (body.to_location_id) {
      const place = locations.find(entry => entry.id === body.to_location_id);
      if (place.capacity_unit === 'кг' && body.quantity > place.capacity) {
        return setError('Количество превышает вместимость места хранения');
      }
    }
    if (action === 'measurements' && Date.parse(body.measured_at) > Date.now()) {
      return setError('Время замера не может быть в будущем');
    }
    const key = crypto.getRandomValues(new Uint32Array(4)).join('-');
    setPreview('POST ' + apiUrl(path) + '\nIdempotency-Key: ' + key + '\n\n' + JSON.stringify(body, null, 2));
  }

  return (
    <Panel compact title={title + ' · ' + target}>
      <p className="storage__hint">{role} · Пример из контракта. Запрос не отправляется.</p>
      <form onSubmit={submit} className="storage__stack">
        <FormGrid compact>
          {Object.entries(fields).map(([key, initial]) => {
            const options = key === 'decision' ? allowed.map(value => ({ value, label: decisions[value] })) : choices[key];
            const time = key.endsWith('_at');
            const Field = key === 'note' ? Textarea : Input;
            const value = values[key] ?? '';
            return (
              <FormField key={key} id={key} label={labels[key] + (time ? ' (МСК)' : '')}>
                {options ? (
                  <Select id={key} options={options} value={value} onChange={next => update(key, next)} />
                ) : (
                  <Field id={key} required={required.includes(key)}
                    {...(key === 'note' ? {} : { type: time ? 'datetime-local' : typeof initial === 'number' ? 'number' : 'text' })}
                    step={typeof initial === 'number' ? 'any' : undefined}
                    value={time ? value.slice(0, 16) : value}
                    onChange={e => update(key, time && e.target.value ? e.target.value + ':00+03:00' : e.target.value)} />
                )}
              </FormField>
            );
          })}
        </FormGrid>
        {error && <p role="alert">{error}</p>}
        <div><Button type="submit">Проверить запрос</Button></div>
        {preview && <pre>{preview}</pre>}
      </form>
    </Panel>
  );
}
