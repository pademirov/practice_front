import contract from './contract.json';

const { check } = contract;
export const initial = {
  batches: [check.batch, { id: 56, batch_no: 'B-2026-0002', status: 'на контроле' }],
  prototypes: [{ id: 1, name: 'Опытный образец № 1' }],
  employees: [
    { id: 42, name: 'Сотрудник № 42' }, { id: 7, name: 'Сотрудник № 7' },
    { id: 15, name: 'Сотрудник № 15' },
  ],
  points: [{ id: 3, name: 'Входной контроль' }, { id: 4, name: 'Линия розлива' }],
  samples: [
    { ...contract.sample, ...check.samples[0] },
    { ...contract.sample, id: 124, batch_id: 56, sample_no: 'S-2026-0043' },
  ],
  reports: [
    { ...check.test_reports[0], sample_id: 123 },
    { id: 78, report_no: 'TR-2026-0102', sample_id: 124, conclusion: 'соответствует', status: 'подписан' },
  ],
  norms: [{ id: 1, control_point_id: 4, indicator: 'Объём наполнения', unit: 'мл', min: 330, max: 335 }],
  measurements: [{ id: 1, control_point_id: 4, indicator: 'Объём наполнения', value_num: 326, unit: 'мл', measured_at: '2026-12-12T09:30:00+03:00' }],
  results: [{ id: 1, report_id: 77, indicator: 'Объём пробы', value_num: 500, unit: 'мл' }],
  signals: [{ id: 1, description: 'Отклонение объёма наполнения', measurement_id: 1, status: 'сигнал' }],
  links: [{ id: 1, nonconformity_id: 1, batch_id: 56 }],
  trace: [{ id: 1, batch_id: 56, source: 'С-2026-0012', operation: 'Розлив', equipment_id: 1 }],
  equipment: [{ id: 1, name: 'Линия розлива № 1', status: 'ожидает проверки' }, { id: 2, name: 'Резервуар № 2', status: 'допущено' }],
  plans: [{ id: 1, equipment_id: 1, planned_on: '2026-12-12', name: 'Плановая обработка' }],
  sanitations: [{ id: 1, equipment_id: 2, performed_on: '2026-12-11', is_unscheduled: false, ...contract.sanitation }],
  programs: [{ id: 1, name: 'Вводный инструктаж', number: 'ОТ-01' }, { id: 2, name: 'Работы на высоте', number: 'ОТ-02' }],
  briefings: [{ id: 1, employee_id: 42, program_id: 2, briefed_on: '2026-12-11', instructor_id: 15 }],
  admissions: [{ id: 1, ...contract.admission }],
  incidents: [{ id: 1, category: 'микротравма', injured_id: 42, occurred_at: '2026-12-11T12:00:00+03:00', description: 'Учебное сообщение № 1', status: 'зарегистрировано' }],
  notices: [], actions: [], decisions: [], releases: [], downtimes: [], audit: [],
};
