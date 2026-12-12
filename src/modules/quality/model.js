import { useSyncExternalStore } from 'react';
import { initial } from './data';
import { checks, relations } from './catalog';
import contract from './contract.json';

let records = initial;
const listeners = new Set();
function subscribe(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}
export function useQuality() {
  return useSyncExternalStore(subscribe, () => records);
}

export function nameOf(row) {
  if (!row) return '—';
  return row.name || row.batch_no || row.sample_no || row.report_no ||
    '№ ' + row.id + ' · ' + (row.indicator || row.category || row.description);
}

export function format(db, key, value) {
  if (value == null) return '—';
  if (relations[key]) return nameOf(db[relations[key]].find(r => r.id === value));
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет';
  if (key.endsWith('_at') || key.endsWith('_on')) {
    return new Date(value).toLocaleString('ru-RU', {
      dateStyle: 'medium', timeStyle: key.endsWith('_at') ? 'short' : undefined, timeZone: 'Europe/Moscow',
    });
  }
  return String(value);
}

export function releaseCheck(db, id) {
  const samples = db.samples.filter(s => s.batch_id === id);
  const reports = db.reports.filter(r => samples.some(s => s.id === r.sample_id));
  const signals = db.signals.filter(s => s.status !== 'закрыто' &&
    db.links.some(link => link.nonconformity_id === s.id && link.batch_id === id));
  const reasons = [];
  if (!samples.length) reasons.push('Нет зарегистрированных проб');
  if (samples.some(s => !reports.some(r => r.sample_id === s.id && r.status === 'подписан'))) {
    reasons.push('Не по каждой пробе есть подписанный протокол');
  }
  if (reports.some(r => r.status === 'подписан' && r.conclusion !== 'соответствует')) {
    reasons.push('Есть отрицательное заключение');
  }
  if (signals.length) reasons.push('Есть открытые несоответствия');
  return { samples, reports, signals, reasons };
}

function validate(db, action, values) {
  const v = values;
  if (action === 'samples' && Boolean(v.batch_id) === Boolean(v.prototype_id)) return 'Выберите партию или опытный образец';
  if (action === 'actions' && !v.nonconformity_id && !v.measurement_id && !v.incident_id) return 'Укажите основание для меры';
  if (action === 'admissions' && v.admitted && checks.some(key => !v[key])) return 'Для допуска нужны все четыре отметки';
  if (action === 'release') {
    const held = db.batches.find(b => b.id === v.batch_id).status === 'на удержании';
    if (v.decision === 'разрешить выпуск') {
      const { reasons } = releaseCheck(db, v.batch_id);
      if (reasons.length) return reasons.join('. ');
    }
    if (!held && v.decision === 'снять удержание') return 'Партия не находится на удержании';
  }
  if (action === 'downtimes' && v.started_at >= v.ended_at) return 'Время окончания должно быть позже начала';
  if (action === 'verify' && v.check_result === 'неудовлетворительно' && v.ready_status === 'допущено') return 'Проверка не пройдена';
  if (action === 'links' && db.links.some(r => r.batch_id === v.batch_id && r.nonconformity_id === v.nonconformity_id)) return 'Эта партия уже привязана';
  if (action === 'decisions' && db.decisions.some(r => r.nonconformity_id === v.nonconformity_id)) return 'По этому сигналу уже есть решение';
  if (action === 'sanitations' && db.sanitations.some(r => r.equipment_id === v.equipment_id && !r.ready_status)) return 'Сначала проверьте предыдущую обработку';
  for (const key of ['sample_no', 'report_no']) {
    if (v[key] && db[action].some(r => r[key] === v[key])) return 'Этот номер уже используется';
  }
}

// Все связанные изменения публикуются одним снимком после успешной проверки.
export function commit(action, operation, values, row) {
  const problem = validate(records, action, values);
  if (problem) return { error: problem };
  const db = { ...records };
  function add(key, fields) {
    const id = Math.max(0, ...db[key].map(item => item.id)) + 1;
    db[key] = [{ ...fields, id }, ...db[key]];
    return id;
  }
  function update(key, id, fields) {
    db[key] = db[key].map(item => item.id === id ? { ...item, ...fields } : item);
  }
  const now = new Date().toISOString();
  let id = row?.id;
  let target = id;
  switch (action) {
    case 'release': {
      const status = { 'удержать': 'на удержании', 'снять удержание': 'на контроле', 'разрешить выпуск': 'разрешена к выпуску' };
      id = add('releases', values);
      update('batches', values.batch_id, { status: status[values.decision] });
      break;
    }
    case 'signals': {
      const { batch_id, ...signal } = values;
      id = add('signals', { ...signal, status: 'сигнал' });
      if (batch_id) add('links', { batch_id, nonconformity_id: id });
      break;
    }
    case 'decisions':
      id = add(action, { ...values, status: 'на согласовании' });
      update('signals', values.nonconformity_id, { status: 'рассматривается' });
      break;
    case 'approve':
    case 'execute': {
      const approved = action === 'approve';
      update('decisions', id, { ...values, status: approved ? 'утверждено' : 'исполнено' });
      update('signals', row.nonconformity_id, { status: approved ? 'решение утверждено' : 'исполнено' });
      break;
    }
    case 'sanitations':
      id = add(action, values);
      update('equipment', values.equipment_id, { status: 'ожидает проверки' });
      break;
    case 'verify':
      update('sanitations', id, values);
      update('equipment', row.equipment_id, { status: values.ready_status === 'запрещено' ? 'запрещено к использованию' : 'допущено' });
      break;
    case 'incidents':
      id = add(action, { ...values, status: 'зарегистрировано' });
      break;
    case 'investigate':
      update('incidents', id, { ...values, status: 'расследовано' });
      break;
    case 'notices':
      target = values.incident_id;
      id = add(action, { ...values, status: 'подготовлено локально' });
      break;
    default:
      target = values.report_id || values.nonconformity_id;
      id = add(action, values);
  }
  const endpoint = operation.endpoint.replace('{id}', target);
  add('audit', { logged_at: now, object_id: id, action: operation.action, endpoint });
  records = db;
  listeners.forEach(callback => callback());
  return { id };
}

export const pageSize = contract.limit;
