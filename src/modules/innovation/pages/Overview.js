import Panel from '../../../components/Panel/Panel';
import Metrics from '../../../components/Metrics/Metrics';
import Button from '../../../components/Button/Button';
import StatusBadge from '../../../components/StatusBadge/StatusBadge';
import { format, today } from '../model';

export function Summary({ db }) {
  const counts = {};
  for (const project of db.projects) counts[project.status] = (counts[project.status] || 0) + 1;
  const overdue = db.projects.filter(project => project.deadline && project.deadline < today() &&
    !['handed_over', 'cancelled'].includes(project.status));
  return (
    <Panel title={'Всего проектов — ' + db.projects.length}>
      {Object.entries(counts).map(([status, count]) => (
        <div className="innovation__split" key={status}>
          <span>{format('status', { status })}</span><strong>{count}</strong>
        </div>
      ))}
      <h3>Просроченные проекты · {overdue.length}</h3>
      {overdue.map(project => <p key={project.project_id}>
        {project.project_no} · {format('idea_id', project)} · {format('deadline', project)}
      </p>)}
    </Panel>
  );
}

export default function Overview({ db, openSection }) {
  const metrics = [
    { id: 'ideas', label: 'Идеи', value: db.ideas.length, variant: 'primary' },
    { id: 'projects', label: 'Проекты', value: db.projects.length },
    { id: 'release', label: 'Ждут согласования', value: db.approvals.filter(a => a.decision === 'pending').length },
    { id: 'notifications', label: 'Новые уведомления', value: db.notifications.filter(n => !n.is_read).length },
  ];

  return (
    <>
      <Metrics items={metrics} onSelect={openSection} />
      <div className="innovation__columns">
        <Panel>
          <div className="innovation__split">
            <h2>Последние идеи</h2>
            <Button variant="outline" onClick={() => openSection('ideas')}>Все идеи</Button>
          </div>
          {db.ideas.slice(0, 5).map(idea => (
            <div className="innovation__split" key={idea.idea_id}>
              <div><h3>{idea.title}</h3><p>{idea.category} · {format('received_on', idea)}</p></div>
              <StatusBadge>{format('status', idea)}</StatusBadge>
            </div>
          ))}
        </Panel>
        <Summary db={db} />
      </div>
      <Panel title="Проекты в работе">
        {db.projects.filter(p => !['cancelled', 'handed_over'].includes(p.status)).map(project => (
          <div className="innovation__split" key={project.project_id}>
            <div><h3>{format('idea_id', project)}</h3><p>{project.project_no} · {format('manager_id', project)}</p></div>
            <StatusBadge variant="info">{format('status', project)}</StatusBadge>
            <span>Срок · {format('deadline', project)}</span>
            <Button variant="outline" onClick={() => openSection('projects')}>К проектам</Button>
          </div>
        ))}
      </Panel>
    </>
  );
}
