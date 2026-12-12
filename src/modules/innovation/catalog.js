// Название, первичный ключ, колонки реестра, путь создания и подпись действия.
const definitions = {
  ideas: ['Идеи', 'idea_id', 'idea_no title category received_on status', '/ideas', 'Создать идею'],
  assessments: ['Заключения', 'assessment_id', 'idea_id author_id unit_cost duration_months conclusion approved_on', '/ideas/{ideaId}/assessments', 'Добавить заключение'],
  meetings: ['Заседания', 'meeting_id', 'protocol_no meeting_date chair_id secretary_id status', '/committee-meetings', 'Создать заседание'],
  decisions: ['Решения', 'decision_id', 'meeting_id idea_id decision rationale', '/committee-meetings/{meetingId}/decisions', 'Внести решение'],
  projects: ['Проекты', 'project_id', 'project_no idea_id manager_id deadline status', '/product-projects', 'Создать проект'],
  requirements: ['Требования', 'requirement_id', 'project_id req_type req_text status', '/product-projects/{projectId}/requirements', 'Добавить требование'],
  recipes: ['Рецептуры', 'recipe_id', 'recipe_no project_id version developed_by_id status', '/product-projects/{projectId}/recipes', 'Создать рецептуру'],
  components: ['Состав', 'component_id', 'recipe_id item_id quantity share_pct', '/recipes/{recipeId}/components', 'Добавить компонент'],
  prototypes: ['Опытные образцы', 'prototype_id', 'project_id recipe_id version_no made_on status', '/product-projects/{projectId}/prototypes', 'Создать образец'],
  layouts: ['Упаковка', 'layout_id', 'project_id version designer_id label_text status', '/product-projects/{projectId}/package-layouts', 'Добавить макет'],
  samples: ['Пробы', 'sample_id', 'sample_no prototype_id sampled_at sampled_by_id amount', '/prototypes/{prototypeId}/samples', 'Зарегистрировать пробу'],
  reports: ['Протоколы', 'report_id', 'report_no sample_id report_type tested_on status', '/samples/{sampleId}/test-reports', 'Создать протокол'],
  results: ['Результаты', 'result_id', 'report_id indicator_id value_num value_text is_compliant', '/test-reports/{reportId}/results', 'Добавить результат'],
  remarks: ['Замечания', 'remark_id', 'prototype_id remark_type remark_text status', '/prototypes/{prototypeId}/remarks', 'Добавить замечание'],
  conclusions: ['Заключения', 'conclusion_id', 'prototype_id conclusion issued_on approved_by_id', '/prototypes/{prototypeId}/conclusion', 'Оформить заключение'],
  changes: ['Заявки', 'request_id', 'request_no project_id subject created_on status', '/change-requests', 'Создать заявку'],
  approvals: ['Согласования', 'approval_id', 'object_type object_id employee_id approval_role decision', '/approvals', 'На согласование'],
  notifications: ['Уведомления', 'notification_id', 'subject recipient_id created_at is_read', '/notifications', 'Новое уведомление'],
  employees: ['Сотрудники', 'employee_id', 'full_name department_name position'],
  items: ['Номенклатура', 'item_id', 'code name item_type unit is_active'],
  batches: ['Партии', 'batch_id', 'batch_no item_id quantity status warehouse_id'],
  equipment: ['Оборудование', 'equipment_id', 'inventory_no name equipment_type status'],
  maintenance: ['График ППР', 'pm_item_id', 'equipment_id planned_date status'],
  docs: ['Документы', 'doc_id', 'doc_number title doc_type version'],
  indicators: ['Показатели', 'indicator_id', 'code name unit'],
  norms: ['Нормативы', 'norm_id', 'indicator_id item_id min_value max_value'],
  categories: ['Категории', 'category_id', 'name'],
  admissions: ['Допуски', 'admission_id', 'employee_id work_type admitted'],
};

export const catalog = Object.fromEntries(Object.entries(definitions).map(([key, fields]) => {
  const [title, id, columns, path, create] = fields;
  return [key, { title, id, columns: columns.split(' '), path, create }];
}));

export const objectTables = {
  requirement: 'requirements', product_project: 'projects', recipe: 'recipes',
  package_layout: 'layouts', change_request: 'changes',
};

export const relations = {
  idea_id: 'ideas', meeting_id: 'meetings', decision_id: 'decisions', project_id: 'projects',
  recipe_id: 'recipes', prototype_id: 'prototypes', sample_id: 'samples', report_id: 'reports',
  item_id: 'items', equipment_id: 'equipment', basis_doc_id: 'docs', indicator_id: 'indicators',
  employee_id: 'employees', initiator_id: 'employees', author_id: 'employees', manager_id: 'employees',
  chair_id: 'employees', secretary_id: 'employees', approved_by_id: 'employees', made_by_id: 'employees',
  developed_by_id: 'employees', designer_id: 'employees', sampled_by_id: 'employees', tester_id: 'employees',
  checked_by_id: 'employees', recipient_id: 'employees', handed_over_by_id: 'employees',
};

export const labels = {
  idea_no: 'Номер', idea_id: 'Идея', title: 'Название', received_on: 'Дата поступления', source: 'Источник',
  source_doc_ref: 'Документ-основание', initiator_id: 'Инициатор', initiator_department_id: 'ID подразделения',
  description: 'Описание', target_audience: 'Целевая аудитория', expected_result: 'Ожидаемый результат',
  category: 'Категория', manager_id: 'Менеджер', status: 'Статус', comment: 'Комментарий',
  author_id: 'Автор', unit_cost: 'Себестоимость', duration_months: 'Срок, мес.', conclusion: 'Заключение',
  approved_on: 'Утверждено', approved_by_id: 'Утвердил', demand_note: 'Спрос', assortment_note: 'Ассортимент',
  production_note: 'Возможности производства', meeting_id: 'Заседание', meeting_date: 'Дата заседания',
  protocol_no: 'Протокол', chair_id: 'Председатель', secretary_id: 'Секретарь', decision: 'Решение',
  rationale: 'Обоснование', decision_id: 'Решение комитета', project_id: 'Проект', project_no: 'Номер проекта',
  deadline: 'Срок', cost_limit: 'Лимит затрат', req_type: 'Тип требования', req_text: 'Требование',
  basis_doc_id: 'Основание', recipe_id: 'Рецептура', recipe_no: 'Номер рецептуры', version: 'Версия',
  developed_by_id: 'Разработчик', item_id: 'Номенклатура', quantity: 'Количество', share_pct: 'Доля, %',
  prototype_id: 'Образец', version_no: 'Версия', made_on: 'Изготовлен', made_by_id: 'Изготовил',
  equipment_id: 'Оборудование', designer_id: 'Дизайнер', label_text: 'Маркировка', file_ref: 'Ссылка на файл',
  sample_id: 'Проба', sample_no: 'Номер пробы', sampled_at: 'Время отбора', sampled_by_id: 'Отобрал',
  amount: 'Объём', report_id: 'Протокол', report_no: 'Номер протокола', report_type: 'Вид испытаний',
  tested_on: 'Дата испытания', tester_id: 'Исполнитель', checked_by_id: 'Проверил', indicator_id: 'Показатель',
  value_num: 'Значение', value_text: 'Описание результата', min_value: 'Минимум', max_value: 'Максимум',
  is_compliant: 'Соответствие', remark_type: 'Тип замечания', remark_text: 'Замечание', note: 'Примечание',
  issued_on: 'Дата выдачи', request_no: 'Номер заявки', subject: 'Тема', created_on: 'Дата создания',
  object_type: 'Объект', object_id: 'Запись', employee_id: 'Сотрудник', approval_role: 'Роль согласующего',
  decided_at: 'Дата решения', handed_over_by_id: 'Передал', recipient_id: 'Получатель', message: 'Сообщение',
  created_at: 'Создано', is_read: 'Прочитано', read_at: 'Время прочтения', full_name: 'ФИО',
  department_name: 'Подразделение', position: 'Должность', code: 'Код', name: 'Наименование',
  item_type: 'Тип', unit: 'Единица', is_active: 'Активна', batch_no: 'Партия', warehouse_id: 'ID склада',
  inventory_no: 'Инвентарный номер', equipment_type: 'Тип', planned_date: 'Дата ППР',
  doc_number: 'Документ', doc_type: 'Тип', work_type: 'Вид работ', admitted: 'Допуск',
  release_approved_on: 'Выпуск утверждён', assignment_approved_on: 'Задание утверждено',
  reason: 'Причина изменения',
  assignment_approved_by_id: 'Задание утвердил', handed_over_on: 'Передано в производство',
};

export const terms = {
  draft: 'Черновик', registered: 'Зарегистрирована', under_review: 'На рассмотрении',
  approved: 'Одобрено', rejected: 'Отклонено', postponed: 'Отложено', in_development: 'В разработке',
  completed: 'Завершено', cancelled: 'Отменено', requirements_forming: 'Сбор требований',
  requirements_approved: 'Требования утверждены', testing: 'Испытания', approved_for_release: 'К выпуску',
  handed_over: 'Передано', active: 'Действует', archived: 'В архиве', created: 'Создан',
  under_testing: 'На испытаниях', needs_revision: 'На доработке', open: 'Открыто', in_progress: 'В работе',
  resolved: 'Устранено', submitted: 'Подана', implemented: 'Внедрено', pending: 'Ожидает',
  approve: 'Одобрить', reject: 'Отклонить', postpone: 'Отложить', planned: 'Запланировано', held: 'Проведено',
  assortment_plan: 'План ассортимента', sales_analysis: 'Анализ продаж', marketing_research: 'Исследование рынка',
  employee_proposal: 'Предложение сотрудника', competitors: 'Конкуренты', characteristic: 'Характеристика',
  cost: 'Стоимость', deadline: 'Срок', packaging: 'Упаковка', labeling: 'Маркировка', legislative: 'Законодательство',
  laboratory: 'Лабораторные', organoleptic: 'Органолептические', analogous: 'Сравнительные',
  quality: 'Качество', other: 'Прочее', requirement: 'Требование', product_project: 'Проект',
  recipe: 'Рецептура', package_layout: 'Макет упаковки', change_request: 'Заявка на изменение',
  raw_material: 'Сырьё', ingredient: 'Ингредиент', packaging_material: 'Упаковка',
  finished_product: 'Готовая продукция', gost: 'ГОСТ', test_method: 'Метод испытаний',
};
