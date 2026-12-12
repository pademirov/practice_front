import { useState } from 'react';
import Panel from '../../../components/Panel/Panel';
import Select from '../../../components/Select/Select';
import Table from '../../../components/Table/Table';
import Toolbar from '../../../components/Toolbar/Toolbar';
import { Status } from '../Registry';
import Editor from '../Editor';
import { releaseCheck } from '../model';

export default function Release({ db }) {
  const [id, setId] = useState(db.batches[0].id);
  const [saved, setSaved] = useState(false);
  const batch = db.batches.find(item => item.id === id);
  const { samples, reports, signals, reasons } = releaseCheck(db, id);

  return (
    <>
      <Toolbar>
        <Select aria-label="Партия" value={id} onChange={next => { setId(next); setSaved(false); }}
          options={db.batches.map(b => ({ value: b.id, label: b.batch_no }))} />
        <Status value={batch.status} />
      </Toolbar>
      <Panel title="Комплект документов">
        <Table compact columns={['Проба', 'Протокол', 'Статус', 'Заключение']}
          rows={samples.flatMap(sample => {
            const linked = reports.filter(r => r.sample_id === sample.id);
            if (!linked.length) return [[sample.sample_no, '—', '—', '—']];
            return linked.map(r => [sample.sample_no, r.report_no, r.status, r.conclusion]);
          })} />
        {signals.map(signal => <p key={signal.id}>№ {signal.id} · {signal.description}</p>)}
        {reasons.length > 0 && <p role="alert">Выпуск заблокирован. {reasons.join('. ')}</p>}
      </Panel>
      {saved && <p role="status">Решение сохранено в журнале</p>}
      {batch.status !== 'разрешена к выпуску' &&
        <Editor key={id + batch.status} action="release" db={db} row={batch} onSaved={() => setSaved(true)} />}
    </>
  );
}
