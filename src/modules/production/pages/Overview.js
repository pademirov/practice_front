import Metrics from '../../../components/Metrics/Metrics';
import Panel from '../../../components/Panel/Panel';
import Table from '../../../components/Table/Table';
import { db, grape, stages, tech } from '../model';

export default function Overview({ openSection, next }) {
  return <>
    <Metrics onSelect={openSection} items={[
      { id: 'batches', label: 'Принято винограда, кг', value: grape.batch.quantity, variant: 'primary' },
      { id: 'cards', label: 'Карточки переработки', value: Number(!!db.card) },
      { id: 'control', label: 'Несоответствия', value: db.signals.length, variant: db.signals.length ? 'error' : 'default' },
      { id: 'transfer', label: 'К получению', value: Number(db.status === 'transfer_pending') },
    ]} />
    <Panel title="Текущая переработка">
      <Table columns={['Партия', 'Маршрут', 'Карточка', 'Этап']}
        rows={[[grape.batch.batch_no, tech.tech_card.route, db.card?.card_no || '—', stages[db.status] || 'Партия принята']]} />
      {next}
    </Panel>
    <Panel title="Движение партий">
      <Table columns={['Источник', 'Партия', 'Номенклатура', 'Количество']}
        rows={[[null, grape.batch, grape.item.name, 'кг'], [grape.batch, db.mash, 'Мезга', 'кг'],
          [db.mash, db.wine, 'Виноматериал', 'л'], [db.mash, db.pomace, 'Выжимка', 'кг']]
          .filter(([, batch]) => batch).map(([source, batch, name, unit]) =>
            [source?.batch_no || 'Приёмка', batch.batch_no, name, batch.quantity + ' ' + unit])} />
    </Panel>
  </>;
}
