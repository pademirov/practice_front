import Table from '../../components/Table/Table';
import { examples } from './examples';
import { amount, batchNo, batches, date, itemFor, operations } from './batches';

export default function Journal({ entries = examples['/stock-operations'] }) {
  return <Table compact columns={['Документ', 'Дата', 'Операция', 'Партия', 'Количество']} rows={
    [...entries].sort((a, b) => b.op_at.localeCompare(a.op_at)).map(op => [
      op.op_no, date(op.op_at), operations[op.op_type], batchNo(op.batch_id),
      amount(op.quantity, itemFor(batches.find(b => b.id === op.batch_id)).unit),
    ])
  } />;
}
