import { useSyncExternalStore } from 'react';
import { initial } from './data';
import { catalog, objectTables, relations, terms } from './catalog';

let data = initial;
const listeners = new Set();
function subscribe(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}
export function useRecords() {
  return useSyncExternalStore(subscribe, () => data);
}

export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Moscow' });

export function reference(field, record) {
  if (field === 'object_id') return Object.hasOwn(objectTables, record.object_type) ? objectTables[record.object_type] : undefined;
  return relations[field];
}

export function nameOf(key, row) {
  const titleField = {
    ideas: 'title', projects: 'project_no', recipes: 'recipe_no', reports: 'report_no',
    samples: 'sample_no', employees: 'full_name', meetings: 'protocol_no', changes: 'request_no',
    requirements: 'req_text', docs: 'doc_number',
  }[key];
  if (key === 'decisions') return format('meeting_id', row) + ' · ' + terms[row.decision];
  if (key === 'prototypes' || key === 'layouts') return format('project_id', row) + ' · версия ' + row[key === 'layouts' ? 'version' : 'version_no'];
  return row[titleField] || row.name || '№ ' + row[catalog[key].id];
}

export function format(field, row) {
  const value = row[field];
  if (value == null || value === '') return '—';
  const key = reference(field, row);
  if (key) {
    const linked = data[key].find(item => item[catalog[key].id] === value);
    return linked ? nameOf(key, linked) : '№ ' + value;
  }
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет';
  if (typeof value === 'number') return field.endsWith('_id') ? String(value) : value.toLocaleString('ru-RU');
  if (/_on$|_at$|_date$|^deadline$/.test(field)) {
    return new Date(value).toLocaleString('ru-RU', {
      dateStyle: 'short', timeStyle: field.endsWith('_at') ? 'short' : undefined, timeZone: 'Europe/Moscow',
    });
  }
  return Object.hasOwn(terms, value) && ['decision', 'status', 'source', 'object_type', 'item_type', 'doc_type', 'remark_type', 'req_type', 'report_type'].includes(field) ? terms[value] : String(value);
}

function nextId(key) {
  return Math.max(0, ...data[key].map(row => row[catalog[key].id])) + 1;
}

function defaults(key, values, id) {
  const number = String(id).padStart(3, '0');
  const version = data[key].filter(row => row.project_id === values.project_id).length + 1;
  return {
    ideas: { status: 'draft', idea_no: 'Черновик № ' + id },
    meetings: { status: 'planned' },
    projects: { status: 'draft', project_no: 'ПИ-' + number },
    requirements: { status: 'draft' },
    recipes: { status: 'draft', recipe_no: 'РЦ-' + number, version: 1 },
    prototypes: { status: 'created', version_no: version },
    layouts: { status: 'draft', version },
    samples: { sample_no: 'ПР-' + number },
    reports: { report_no: 'ЛК-' + number, status: 'draft' },
    remarks: { status: 'open' },
    changes: { request_no: 'ЗИ-' + number, status: 'draft', created_on: today() },
    approvals: { decision: 'pending' },
    notifications: { is_read: false, created_at: new Date().toISOString() },
  }[key];
}

function update(key, id, patch) {
  data = { ...data, [key]: data[key].map(row => row[catalog[key].id] === id ? { ...row, ...patch } : row) };
}

function add(key, values) {
  const id = nextId(key);
  const record = { [catalog[key].id]: id, ...defaults(key, values, id), ...values };
  data = { ...data, [key]: [record, ...data[key]] };
  return record;
}

export function save(key, row, action, values) {
  const id = row?.[catalog[key].id];
  const now = new Date().toISOString();
  let result = row;
  if (action === 'create') {
    result = add(key, values);
    if (key === 'decisions') {
      const status = { approve: 'approved', reject: 'rejected', postpone: 'postponed' }[values.decision];
      update('ideas', values.idea_id, { status });
    }
    if (key === 'projects') update('ideas', values.idea_id, { status: 'in_development' });
  } else if (action === 'delete') {
    data = { ...data, [key]: data[key].filter(item => item !== row) };
    result = null;
  } else if (action === 'register') {
    const number = 'IDEA-' + today().slice(0, 4) + '-' + String(id).padStart(4, '0');
    update(key, id, { ...values, idea_no: number, status: 'registered' });
    if (row.initiator_id) add('notifications', { recipient_id: row.initiator_id, subject: 'Идея зарегистрирована', message: number + ' · ' + row.title });
  } else if (action === 'approve-assignment') {
    update(key, id, { assignment_approved_by_id: values.approved_by_id, assignment_approved_on: today(), status: 'requirements_forming' });
  } else if (action === 'approve-release') {
    update(key, id, { release_approved_on: today(), status: 'approved_for_release' });
  } else if (action === 'handover') {
    update(key, id, { handed_over_on: today(), status: 'handed_over' });
    if (row.item_id) update('items', row.item_id, { is_active: true });
    update('ideas', row.idea_id, { status: 'completed' });
  } else if (action === 'approve') {
    update(key, id, { approved_by_id: values.approved_by_id, approved_on: today(),
      ...(key === 'assessments' ? {} : { status: 'approved' }) });
  } else if (action === 'read') {
    update(key, id, { is_read: true, read_at: now });
  } else {
    update(key, id, key === 'approvals' ? { ...values, decided_at: now } : values);
  }
  listeners.forEach(callback => callback());
  return result?.[catalog[key].id];
}
