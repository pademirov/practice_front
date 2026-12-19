let sequence = 0;
const uid = () => window.crypto?.randomUUID?.() ?? '00000000-0000-4000-8000-' + String(++sequence).padStart(12, '0');
const now = () => new Date().toISOString();
export function day(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
const admin = uid();
export const departments = { [uid()]: 'Цех розлива', [uid()]: 'Лаборатория' };
export const staff = { [uid()]: 'Сергей Орлов', [uid()]: 'Анна Волкова' };
export const equipment = ['Насос Н-01', 'Линия розлива', 'Весы В-02'].map((name, i) => ({
  id: uid(), inventory_no: 'ИНВ-00' + (i + 1), name, status: 'В эксплуатации',
  department_id: Object.keys(departments)[Number(i === 2)], is_measuring: i === 2,
}));
export const docs = ['Регламент обслуживания', 'Методика калибровки'].map((title, i) => ({
  id: uid(), title, doc_number: 'НД-0' + (i + 1), version: '1', doc_type: i ? 'Методика' : 'Регламент',
}));
export const norms = equipment.map(e => ({
  id: uid(), equipment_id: e.id, work_type: e.is_measuring ? 'calibration' : 'maintenance',
  interval_days: 90, labor_hours: 2, downtime_hours: 1, doc_id: docs[Number(e.is_measuring)].id,
}));
export const schedules = [], requests = [], works = [], protocols = [], stops = [], events = [];
export const find = (rows, id) => rows.find(row => row.id === id);
export const positions = () => schedules.filter(s => s.status === 'approved').flatMap(s => s.items);
const ensure = (ok, message) => { if (!ok) throw new Error(message); };

export function register(data) {
  ensure(!equipment.some(e => e.inventory_no === data.inventory_no), 'Инвентарный номер уже используется');
  equipment.unshift({ ...data, id: uid() });
}

export function plan(data) {
  ensure(data.period_start <= data.period_end, 'Проверьте границы периода');
  const id = uid();
  const items = data.items.map(item => {
    ensure(item.planned_date >= data.period_start && item.planned_date <= data.period_end,
      'Дата работы должна входить в период графика');
    return { ...item, equipment_id: find(norms, item.norm_id).equipment_id, id: uid(), schedule_id: id, status: 'planned' };
  });
  schedules.unshift({ ...data, items, id, compiled_by_id: admin, status: 'draft' });
}

export function approve(schedule) {
  ensure(schedule.items.every(i => i.window_agreed), 'Согласуйте все окна работ');
  Object.assign(schedule, { status: 'approved', approved_by_id: admin, approved_on: day() });
}

export function request(data) {
  requests.unshift({ ...data, id: uid(), request_no: 'З-' + (requests.length + 1),
    registered_at: now(), requested_by_id: admin, status: 'registered' });
}

export function assign(data) {
  const ticket = find(requests, data.request_id);
  const item = find(positions(), data.schedule_item_id);
  ensure(ticket || item, 'Укажите заявку или позицию утверждённого графика');
  ensure(!ticket || !item || ticket.equipment_id === item.equipment_id, 'Выберите одно и то же оборудование');
  if (ticket) ticket.status = 'assigned';
  works.unshift({ ...data, equipment_id: (item || ticket).equipment_id, id: uid(),
    work_no: 'Р-' + (works.length + 1), assigned_by_id: admin, assigned_at: now(), status: 'assigned' });
}

export function calibrate(work, data) {
  ensure(!data.next_due_on || data.next_due_on >= data.calibrated_on, 'Проверьте дату следующей калибровки');
  protocols.unshift({ ...data, id: uid(), work_id: work.id, equipment_id: work.equipment_id, executor_id: work.executor_id });
}

function duration(data) {
  if (!data.finished_at) return 0;
  const minutes = Math.floor((Date.parse(data.finished_at) - Date.parse(data.started_at)) / 60000);
  ensure(minutes >= 0, 'Окончание не может быть раньше начала');
  return minutes;
}

export function complete(work, data) {
  duration(data);
  ensure(work.work_type !== 'calibration' || protocols.some(p => p.work_id === work.id),
    'Сначала оформите протокол в разделе «Калибровка»');
  Object.assign(work, data, { status: 'completed' });
}

export function decide(work, data) {
  ensure(work.status === 'completed', 'Работа не ожидает приёмки');
  if (data.decision === 'return') {
    ensure(data.reason, 'Укажите причину возврата');
    work.status = 'returned';
    work.returnReason = data.reason;
    return;
  }
  Object.assign(work, { status: 'accepted', accepted_by_id: admin, accepted_at: now() });
  if (work.request_id && works.every(w => w.request_id !== work.request_id || w.status === 'accepted')) {
    find(requests, work.request_id).status = 'closed';
  }
  if (work.schedule_item_id) find(positions(), work.schedule_item_id).status = 'done';
  events.unshift({ event_id: uid(), schema_version: 1, event_type: 'maintenance.work_accepted',
    maintenance_work_id: work.id, work_no: work.work_no, equipment_id: work.equipment_id, finished_at: work.finished_at });
}

export function stop(data) {
  for (const link of [find(requests, data.request_id), find(works, data.work_id)]) {
    ensure(!link || link.equipment_id === data.equipment_id, 'Проверьте оборудование в связанных записях');
  }
  stops.unshift({ ...data, duration_minutes: duration(data), id: uid(), recorded_by_id: admin });
}

export function closeStop(row, data) {
  Object.assign(row, data, { duration_minutes: duration({ ...row, ...data }) });
}

export function report({ period_start: start, period_end: end, equipment_id: id }) {
  ensure(start <= end, 'Проверьте границы периода');
  const matches = row => !id || row.equipment_id === id;
  const within = date => date >= start && date <= end;
  const latest = new Map();
  for (const p of protocols.filter(matches)) {
    if (p.calibrated_on <= end && (!latest.has(p.equipment_id) || latest.get(p.equipment_id).calibrated_on < p.calibrated_on))
      latest.set(p.equipment_id, p);
  }
  return {
    scheduled_count: positions().filter(i => matches(i) && within(i.planned_date)).length,
    accepted_work_count: works.filter(w => matches(w) && w.accepted_at && within(day(new Date(w.accepted_at)))).length,
    closed_downtime_minutes: stops.filter(s => matches(s) && s.finished_at && within(day(new Date(s.finished_at))))
      .reduce((sum, s) => sum + s.duration_minutes, 0),
    overdue_calibration_count: [...latest.values()].filter(p => p.next_due_on < end).length,
  };
}

plan({ period_start: day(), period_end: day(), version: 1, items: norms.slice(1).map(n => ({
  norm_id: n.id, planned_date: day(), planned_labor_hours: n.labor_hours, window_agreed: true,
})) });
approve(schedules[0]);
request({ equipment_id: equipment[0].id, failure_description: 'Повышенный шум', priority: 'high' });
assign({ request_id: requests[0].id, executor_id: Object.keys(staff)[0], work_type: 'repair' });
assign({ schedule_item_id: positions()[1].id, executor_id: Object.keys(staff)[1], work_type: 'calibration' });
