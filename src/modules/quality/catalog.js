import contract from './contract.json';

// Подпись, колонки, действие, адрес и поля формы. Знак ? отмечает необязательные поля.
const definitions = {
  samples: ['Пробы', 'sample_no batch_id prototype_id control_point_id sampled_at amount',
    'Зарегистрировать пробу', 'POST /samples', 'sample_no batch_id? prototype_id? control_point_id sampled_at sampled_by_id amount'],
  measurements: ['Замеры', 'id control_point_id indicator value_num unit measured_at',
    'Добавить замер', 'POST /measurements', 'control_point_id indicator value_num unit measured_at'],
  reports: ['Протоколы', 'report_no sample_id conclusion status',
    'Создать протокол', 'POST /test-reports', 'report_no sample_id conclusion status'],
  results: ['Результаты', 'id report_id indicator value_num unit',
    'Добавить результат', 'POST /test-reports/{id}/results', 'report_id indicator value_num unit'],
  norms: ['Нормативы', 'control_point_id indicator min max unit'],
  check: ['Сверка комплекта'],
  releases: ['История решений', 'batch_id decision decided_by_id decided_at'],
  signals: ['Сигналы', 'id description measurement_id status',
    'Создать сигнал', 'POST /nonconformities', 'description measurement_id? batch_id?'],
  links: ['Связанные партии', 'batch_id nonconformity_id',
    'Привязать партию', 'POST /nonconformities/{id}/batches', 'nonconformity_id batch_id'],
  decisions: ['Решения', 'id nonconformity_id decision_type note status',
    'Оформить решение', 'POST /nc-decisions', 'nonconformity_id decision_type note?'],
  actions: ['Корректирующие меры', 'id description nonconformity_id incident_id measurement_id',
    'Добавить меру', 'POST /corrective-actions', 'description nonconformity_id? incident_id? measurement_id?'],
  plans: ['График', 'equipment_id name planned_on'],
  equipment: ['Оборудование', 'name status'],
  sanitations: ['Обработки', 'id equipment_id performed_on is_unscheduled ready_status',
    'Записать обработку', 'POST /sanitations', 'equipment_id performed_on is_unscheduled'],
  downtimes: ['Простои', 'equipment_id started_at ended_at note',
    'Записать простой', 'POST /downtimes', 'equipment_id started_at ended_at note?'],
  programs: ['Программы', 'number name'],
  briefings: ['Инструктажи', 'employee_id program_id briefed_on instructor_id',
    'Записать инструктаж', 'POST /ohs-briefings', 'employee_id program_id briefed_on instructor_id'],
  admissions: ['Допуски', 'employee_id work_type admitted decided_on decided_by_id',
    'Оформить допуск', 'POST /work-admissions', 'employee_id work_type decided_by_id decided_on briefing_ok training_ok exam_ok internship_ok admitted'],
  incidents: ['Сообщения', 'id category occurred_at injured_id status',
    'Сообщить о происшествии', 'POST /incidents', 'occurred_at category injured_id description'],
  notices: ['Извещения', 'id incident_id recipient message status',
    'Подготовить извещение', 'POST /incidents/{id}/notices', 'incident_id recipient message'],
  audit: ['Журнал изменений', 'id logged_at action object_id endpoint'],
};

export const tables = Object.fromEntries(Object.entries(definitions).map(([key, [title, columns, action, endpoint, fields]]) =>
  [key, { title, columns: columns?.split(' '), action, endpoint, fields }]));

export const operations = {
  release: { action: 'Сохранить решение', endpoint: 'POST /batch-releases', fields: 'decision decided_by_id decided_at' },
  verify: { action: 'Проверить обработку', endpoint: 'PATCH /sanitations/{id}/check', fields: 'checked_by_id check_result ready_status' },
  investigate: { action: 'Оформить акт расследования', endpoint: 'PATCH /incidents/{id}', fields: 'investigation' },
  approve: { action: 'Утвердить решение', endpoint: 'POST /nc-decisions/{id}/approve', fields: 'approved_by_id' },
  execute: { action: 'Отметить исполнение', endpoint: 'PATCH /nc-decisions/{id}', fields: 'execution' },
};

export const labels = {
  id: '№', name: 'Наименование', number: 'Номер', status: 'Статус', description: 'Описание',
  batch_id: 'Партия', prototype_id: 'Образец', sample_no: 'Номер пробы', sample_id: 'Проба',
  control_point_id: 'Точка контроля', sampled_at: 'Отбор пробы', sampled_by_id: 'Отобрал', amount: 'Объём пробы',
  indicator: 'Показатель', value_num: 'Значение', unit: 'Единица', measured_at: 'Дата замера',
  report_id: 'Протокол', report_no: 'Номер протокола', conclusion: 'Заключение', min: 'Минимум', max: 'Максимум',
  decision: 'Решение', decided_at: 'Время решения', decided_on: 'Дата решения', decided_by_id: 'Решение принял',
  measurement_id: 'Замер', nonconformity_id: 'Несоответствие', incident_id: 'Происшествие',
  decision_type: 'Вид решения', note: 'Примечание', approved_by_id: 'Утвердил', execution: 'Отметка об исполнении',
  equipment_id: 'Оборудование', planned_on: 'Плановая дата', performed_on: 'Дата обработки',
  is_unscheduled: 'Вне графика', ready_status: 'Готовность', checked_by_id: 'Проверил', check_result: 'Результат проверки',
  started_at: 'Начало', ended_at: 'Окончание', employee_id: 'Сотрудник', program_id: 'Программа', briefed_on: 'Дата инструктажа',
  instructor_id: 'Инструктор', work_type: 'Вид работ', briefing_ok: 'Инструктаж', training_ok: 'Обучение',
  exam_ok: 'Экзамен', internship_ok: 'Стажировка', admitted: 'Допустить к работе', category: 'Категория',
  injured_id: 'Пострадавший', occurred_at: 'Дата события', recipient: 'Получатель', message: 'Текст извещения',
  investigation: 'Акт расследования', logged_at: 'Время', action: 'Действие', object_id: 'ID записи', endpoint: 'Операция API',
};

export const relations = {
  batch_id: 'batches', prototype_id: 'prototypes', control_point_id: 'points', sample_id: 'samples',
  report_id: 'reports', measurement_id: 'measurements', nonconformity_id: 'signals', equipment_id: 'equipment',
  program_id: 'programs', incident_id: 'incidents', employee_id: 'employees', sampled_by_id: 'employees',
  decided_by_id: 'employees', injured_id: 'employees', instructor_id: 'employees', checked_by_id: 'employees', approved_by_id: 'employees',
};

export const options = {
  decision: contract.enums['batch_release.decision'],
  decision_type: contract.enums['nc_decision.decision_type'],
  ready_status: contract.enums['sanitation.ready_status'],
  category: contract.enums['incident.category'],
  conclusion: ['соответствует', 'не соответствует'],
  status: ['проект', 'подписан'],
  check_result: ['удовлетворительно', 'неудовлетворительно'],
};

export const checks = ['briefing_ok', 'training_ok', 'exam_ok', 'internship_ok'];
