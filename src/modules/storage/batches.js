import { examples } from './examples';

export const batches = examples['/batches'];
export const stock = examples['/reports/stock-balances'];
export const summary = examples['/reports/storage-summary'];
export const locations = [...examples['/storage-locations']];
for (const { storage_location: place } of stock.rows) {
  if (place && !locations.some(item => item.id === place.id)) locations.push(place);
}

export const itemFor = batch => examples['/items'].find(item => item.id === batch.item_id);
export const placeName = id => locations.find(item => item.id === id)?.code || '—';
export const department = id => examples['/departments'].find(item => item.id === id)?.name || '—';
export const batchNo = id => batches.find(batch => batch.id === id)?.batch_no || '—';
export const date = value => value ? value.slice(0, 10).split('-').reverse().join('.') : '—';
export const amount = (quantity, unit) => quantity.toLocaleString('ru-RU') + ' ' + unit;
export const operations = {
  receipt: 'Поступление', placement: 'Размещение', relocation: 'Перемещение', issue: 'Выдача',
};
export const decisions = {
  admitted: 'Допущена', rejected: 'Отклонена', fit: 'Пригодна', hold: 'Приостановить', unfit: 'Непригодна',
};
