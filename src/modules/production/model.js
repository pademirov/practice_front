import contract from '../П1.json';

const root = '/processing-cards/{card_id}/';
const path = key => contract.paths[key.startsWith('/') ? key : root + key];
const example = operation => Object.values(operation.responses)[0].content['application/json'].example;
const get = key => example(path(key).get);
const response = key => example(path(key).post);

export const grape = get('/accepted-batches')[0];
export const tech = get('/tech-cards')[0];
export const readiness = get('/equipment/{equipment_id}/readiness');
export const stock = get('/materials')[0];
export const departments = get('/departments');
export const operator = get('/operators')[0];
export const plan = get('fermentation/control-plan')[0];
export const quality = get('pomace-quality');
export const items = get('/items');
export const stages = {
  prepared: 'Подготовлена', crushed: 'Дробление завершено', fermenting: 'Брожение',
  fermented: 'Брожение завершено', press_allowed: 'Прессование разрешено',
  pressed: 'Прессование завершено', transfer_pending: 'Ожидает получения', transferred: 'Передана',
};
export const actions = {
  create: ['/processing-cards', 'Создать карточку', null],
  crush: ['crushing', 'Зарегистрировать дробление', 'prepared'],
  start: ['fermentation', 'Начать брожение', 'crushed'],
  usage: ['fermentation/materials', 'Добавить расход', 'fermenting'],
  measure: ['fermentation/measurements', 'Записать замер', 'fermenting'],
  sample: ['fermentation/samples', 'Зарегистрировать пробу', 'fermenting', 'fermented'],
  report: ['fermentation/test-reports', 'Оформить протокол', 'fermenting', 'fermented'],
  finish: ['fermentation/finish', 'Завершить брожение', 'fermenting'],
  allow: ['press-authorization', 'Разрешить прессование', 'fermented'],
  press: ['pressing', 'Зарегистрировать прессование', 'press_allowed'],
  send: ['pomace-transfers', 'Оформить передачу', 'pressed'],
  receive: ['pomace-transfers/{transfer_id}/confirm', 'Подтвердить получение', 'transfer_pending'],
};

export const db = {
  status: null, remaining: stock.batch.quantity, usage: [], measurements: [], samples: [], reports: [], signals: [],
};
export const available = key => actions[key].slice(2).includes(db.status);
export function defaults(key) {
  const data = path(actions[key][0]).post.requestBody?.content['application/json'].example || {};
  if (key === 'send') return { ...data, quantity: db.pomace.quantity };
  return data;
}

function check(valid, message) {
  if (!valid) throw new Error(message);
}
function after(end, start) {
  check(Date.parse(end) >= Date.parse(start), 'Нарушена хронология. Проверьте даты и время.');
}
function consume(row) {
  check(row.material_batch_id === stock.batch.id && tech.materials.some(m => m.item_id === row.item_id),
    'Материал не соответствует технологической карте');
  check(row.quantity > 0 && row.quantity <= db.remaining, 'Проверьте количество и остаток материала');
  db.remaining = Number((db.remaining - row.quantity).toFixed(10));
  db.usage.push(row);
}
function evaluate(value, source) {
  const { min_value: min, max_value: max } = plan.indicator_norm;
  const compliant = (min == null || value >= min) && (max == null || value <= max);
  if (!compliant) db.signals.push({ source, value, number: 'NC-' + (db.signals.length + 1) });
  return compliant;
}
export function blockers() {
  const reasons = [];
  if (!db.measurements.length) reasons.push('Нет замеров');
  if (!db.reports.length) reasons.push('Нет протокола испытаний');
  if (db.signals.length) reasons.push('Есть открытые несоответствия');
  if (db.reports.some(r => r.conclusion !== 'Соответствует')) reasons.push('Нет положительного заключения по всем протоколам');
  return reasons;
}

export function record(key, data) {
  check(available(key), 'Действие недоступно на текущем этапе');
  const result = response(actions[key][0]);
  if (data.started_at && data.finished_at) after(data.finished_at, data.started_at);
  switch (key) {
    case 'create':
      check(grape.batch.item_id === tech.tech_card.item_id && readiness.ready &&
        readiness.equipment.capacity >= grape.batch.quantity, 'Проверьте техкарту и готовность ёмкости');
      db.card = { ...result.processing_card };
      break;
    case 'crush':
      after(data.started_at, db.card.created_at);
      check(readiness.ready && data.mash_quantity > 0 && data.mash_quantity <= grape.batch.quantity, 'Проверьте выход мезги');
      db.crushing = data;
      db.mash = { ...result.mash_batch, quantity: data.mash_quantity };
      break;
    case 'start':
      after(data.started_at, db.crushing.finished_at);
      consume(data.materials[0]);
      db.started = data.started_at;
      break;
    case 'usage':
      consume(data);
      return;
    case 'measure':
      after(data.measured_at, db.started);
      db.measurements.push({ ...data, is_compliant: evaluate(data.value_num, 'Замер') });
      return;
    case 'sample':
      after(data.sampled_at, db.started);
      db.samples.push({ ...data, id: result.id + db.samples.length, sample_no: 'S-' + (db.samples.length + 1) });
      return;
    case 'report': {
      const sample = db.samples.find(s => s.id === data.sample_id);
      check(sample && data.tested_on >= sample.sampled_at.slice(0, 10), 'Проверьте пробу и дату испытаний');
      const value = data.results[0].value_num;
      db.reports.push({ ...data, sample: sample.sample_no, number: 'LAB-' + (db.reports.length + 1),
        value, is_compliant: evaluate(value, 'Протокол') });
      return;
    }
    case 'finish':
      after(data.finished_at, db.started);
      db.measurements.forEach(m => after(data.finished_at, m.measured_at));
      db.samples.forEach(s => after(data.finished_at, s.sampled_at));
      db.finished = data.finished_at;
      break;
    case 'allow':
      check(!blockers().length, blockers().join('. '));
      db.allowed = [db.finished, result.processing_card.press_allowed_at, ...db.samples.map(s => s.sampled_at),
        ...db.reports.map(r => r.tested_on + 'T00:00:00+03:00')].sort((a, b) => Date.parse(b) - Date.parse(a))[0];
      break;
    case 'press':
      after(data.started_at, db.allowed);
      check(data.wine_quantity > 0 && data.pomace_quantity > 0 && data.pomace_quantity <= db.mash.quantity,
        'Проверьте количество выходных партий');
      db.press = { ...data, act_no: result.process_operation.act_no };
      db.wine = { ...result.wine_batch, quantity: data.wine_quantity };
      db.pomace = { ...result.pomace_batch, quantity: data.pomace_quantity };
      break;
    case 'send':
      after(data.transferred_at, db.press.finished_at);
      check(quality.ready && quality.batch_id === db.pomace.id && data.quantity === db.pomace.quantity,
        'Передача требует подтверждения качества всей партии');
      check(data.from_department_id !== data.to_department_id, 'Подразделения должны различаться');
      db.transfer = { ...data, act_no: result.batch_transfer.act_no };
      break;
    case 'receive':
      after(data.received_at, db.transfer.transferred_at);
      db.transfer.received_at = data.received_at;
      break;
    default: throw new Error('Неизвестная операция');
  }
  db.status = result.processing_card.status;
  db.card.status = db.status;
  if (db.pomace) db.pomace.status = result.batch?.status || db.pomace.status;
}
