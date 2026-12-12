import Toolbar from '../../../components/Toolbar/Toolbar';
import Screen from '../../../components/Screen/Screen';
import Panel from '../../../components/Panel/Panel';
import Metrics from '../../../components/Metrics/Metrics';
import Button from '../../../components/Button/Button';
import StatusBadge from '../../../components/StatusBadge/StatusBadge';
import { examples } from '../examples';
import { summary, date, operations } from '../batches';
import Journal from '../Journal';

export default function Overview({ section, openSection }) {
  const metrics = summary.operations.map(op => ({
    id: op.op_type === 'receipt' ? 'receiving' : 'dispatch',
    label: operations[op.op_type],
    value: op.count,
  }));
  metrics.push(
    { id: 'monitoring', label: 'Замеры', value: summary.measurements_total },
    { id: 'reports', label: 'Вне нормы', value: summary.measurements_non_compliant, variant: 'error' },
  );

  return (
    <Screen className="storage" title={section.label}>
      <Toolbar spread>
        <p>Сводка за {date(summary.date_from)} — {date(summary.date_to)}</p>
        <Button onClick={() => openSection('batches')}>Открыть партии</Button>
      </Toolbar>
      <Metrics items={metrics} onSelect={openSection} />
      <Panel compact title="Нарушения условий хранения">
        {examples['/nonconformities'].map(signal => (
          <Toolbar spread key={signal.id}>
            <StatusBadge variant="error">{signal.nc_no}</StatusBadge>
            <p>{signal.description}</p>
            <Button variant="outline" onClick={() => openSection('monitoring')}>К контролю</Button>
          </Toolbar>
        ))}
      </Panel>
      <Panel compact title="Журнал операций"><Journal /></Panel>
    </Screen>
  );
}
