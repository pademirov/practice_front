import forms from './forms.json';
import { catalog } from './catalog';

export const actionLabels = {
  edit: 'Редактировать', register: 'Зарегистрировать', status: 'Сменить статус',
  approve: 'Утвердить', 'approve-assignment': 'Утвердить задание',
  'approve-release': 'Одобрить выпуск', handover: 'Передать в производство',
  decide: 'Принять решение', read: 'Отметить прочитанным', delete: 'Удалить',
};

const endpoints = {
  ideas: '/ideas/{ideaId}', assessments: '/assessments/{assessmentId}',
  meetings: '/committee-meetings/{meetingId}', projects: '/product-projects/{projectId}',
  requirements: '/requirements/{requirementId}', recipes: '/recipes/{recipeId}',
  components: '/recipes/{recipeId}/components/{componentId}', prototypes: '/prototypes/{prototypeId}',
  layouts: '/package-layouts/{layoutId}', reports: '/test-reports/{reportId}',
  changes: '/change-requests/{requestId}', approvals: '/approvals/{approvalId}',
};

export function actions(key, row) {
  const result = forms['put ' + endpoints[key]] ? ['edit'] : [];
  if (key === 'ideas') result.push(row.status === 'draft' ? 'register' : 'status');
  if (key === 'assessments' && !row.approved_on) result.push('approve');
  if (['layouts', 'recipes'].includes(key) && row.status !== 'approved') result.push('approve');
  if (key === 'projects' && !['cancelled', 'handed_over'].includes(row.status)) {
    if (row.status === 'approved_for_release') result.push('handover');
    else result.push(row.assignment_approved_on ? 'approve-release' : 'approve-assignment');
  }
  if (key === 'approvals' && row.decision === 'pending') result.push('decide');
  if (key === 'notifications' && !row.is_read) result.push('read');
  if (['requirements', 'components'].includes(key)) result.push('delete');
  return result;
}

export function fieldsFor(key, action) {
  const path = endpoints[key];
  if (action === 'create') {
    const route = catalog[key].path;
    const parent = route.match(/\{(\w+)Id\}/);
    const fields = forms['post ' + route];
    return parent ? { [parent[1] + '_id']: { type: 'integer', required: true }, ...fields } : fields;
  }
  if (action === 'edit') return forms['put ' + path];
  if (action === 'decide') return forms['patch ' + path];
  if (action === 'status') return forms['patch ' + path + '/status'];
  return forms['post ' + path + '/' + action] || {};
}
