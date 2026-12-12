import Table, { TableLink } from '../../components/Table/Table';
import Metrics from '../../components/Metrics/Metrics';
import Panel from '../../components/Panel/Panel';
import Toolbar from '../../components/Toolbar/Toolbar';
import FormGrid, { FormField } from '../../components/FormGrid/FormGrid';
import Tabs from '../../components/Tabs/Tabs';
import Checkbox from '../../components/Checkbox/Checkbox';
import Header from '../../components/Header/Header';
import useNavigation from '../../layouts/useNavigation';
import Sidebar from '../../components/Sidebar/Sidebar';
import { useState } from 'react';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import Pagination from '../../components/Pagination/Pagination';
import Radio from '../../components/Radio/Radio';
import Select from '../../components/Select/Select';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import Switch from '../../components/Switch/Switch';
import Textarea from '../../components/Textarea/Textarea';
import './TestPage.scss';

const colors = [
  'primary', 'hover', 'pressed', 'primary-subtle', 'background', 'surface',
  'muted', 'border', 'input', 'disabled', 'secondary', 'text-muted',
  'foreground', 'dark', 'success', 'warning', 'error', 'info',
];
const fonts = ['page-title', 'section-title', 'card-title', 'label', 'body', 'caption'];
const icons = require.context('../../assets/icons', false, /\.svg$/);

const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'];

function ButtonPreview() {
  const [variant, setVariant] = useState('primary');
  const [label, setLabel] = useState('Создать заявку');
  const [count, setCount] = useState(0);

  return (
    <section>
      <h2>Кнопка</h2>
      <div className="preview__matrix">
        <table aria-label="Варианты и состояния кнопок">
          <thead>
            <tr>
              <th scope="col">Вариант</th>
              <th scope="col">Обычная</th>
              <th scope="col">Наведение</th>
              <th scope="col">Нажатие</th>
              <th scope="col">Отключена</th>
            </tr>
          </thead>
          <tbody>
            {variants.map(name => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {['default', 'hover', 'pressed', 'disabled'].map(state => (
                  <td key={state}>
                    <Button variant={name} disabled={state === 'disabled'}
                      data-state={state} tabIndex={-1}>
                      Создать заявку
                    </Button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Интерактивный пример</h3>
      <div className="preview__demo">
        <div>
          <label htmlFor="button-variant">Вариант</label>
          <Select id="button-variant" value={variant} onChange={setVariant}
            options={variants.map(name => ({ value: name, label: name }))} />
        </div>
        <label>Текст кнопки
          <Input value={label} onChange={event => setLabel(event.target.value)} />
        </label>
        <div className="preview__buttons">
          <Button variant={variant} onClick={() => setCount(n => n + 1)}>{label.trim() || 'Кнопка'}</Button>
          <Button variant={variant} disabled>{label.trim() || 'Кнопка'}</Button>
          <output>Нажатий — {count}</output>
        </div>
      </div>
    </section>
  );
}

const searchPlaceholder = 'Поиск по наименованию...';
const inputExamples = [
  ['Пустое', {}],
  ['Фокус', { className: 'preview__focus' }],
  ['Заполненное', { defaultValue: searchPlaceholder }],
  ['Ошибка', { error: 'Обязательное поле' }],
  ['Отключено', { disabled: true }],
];

function FieldPreview({ Field, title, label, placeholder, examples }) {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const showError = touched && !disabled && !value.trim();

  return (
    <section>
      <h2>{title}</h2>
      <div className="preview__fields">
        {examples.map(([name, props]) => (
          <label key={name}>
            {name}
            <Field placeholder={placeholder} readOnly tabIndex={-1} {...props} />
          </label>
        ))}
      </div>
      <h3>Интерактивный пример</h3>
      <div className="preview__controls">
        <Field
          aria-label={label}
          placeholder={placeholder}
          required
          value={value}
          onChange={event => setValue(event.target.value)}
          onBlur={() => setTouched(true)}
          disabled={disabled}
          error={showError ? 'Обязательное поле' : undefined}
        />
        <Switch checked={disabled} onChange={event => setDisabled(event.target.checked)}>
          Отключить поле
        </Switch>
      </div>
    </section>
  );
}

function SwitchPreview() {
  return (
    <section>
      <h2>Переключатель</h2>
      <div className="preview__demo">
        <Switch defaultChecked>Уведомления</Switch>
        <Switch>Уведомления</Switch>
        <Switch disabled>Уведомления</Switch>
      </div>
    </section>
  );
}

function RadioPreview() {
  return (
    <section>
      <h2 id="radio-title">Выбор одного варианта</h2>
      <div className="preview__radios" role="radiogroup" aria-labelledby="radio-title">
        <Radio name="preview-option" value="first" defaultChecked>Вариант 1</Radio>
        <Radio name="preview-option" value="second">Вариант 2</Radio>
        <Radio name="preview-option" value="third" disabled>Вариант 3</Radio>
      </div>
    </section>
  );
}

const equipment = [
  { value: 'pump', label: 'Насос Н-01' },
  { value: 'line', label: 'Линия розлива' },
];

function SelectPreview() {
  const common = { options: equipment, placeholder: 'Выберите оборудование' };

  return (
    <section>
      <h2>Выпадающий список</h2>
      <div className="preview__selects">
        <Select {...common} aria-label="Оборудование" />
        <Select {...common} aria-label="Открытый список оборудования" defaultOpen />
        <Select {...common} aria-label="Выбранное оборудование" defaultValue="pump" />
        <Select {...common} aria-label="Недоступное оборудование" disabled />
      </div>
    </section>
  );
}

function StatusBadgePreview() {
  const [text, setText] = useState('Ожидает');

  return (
    <section>
      <h2>Метки статуса</h2>
      <div className="preview__badges">
        {['neutral', 'success', 'warning', 'error', 'info'].map(variant => (
          <StatusBadge key={variant} variant={variant}>
            {text.trim() || 'Ожидает'}
          </StatusBadge>
        ))}
      </div>
      <label className="preview__demo">
        Текст метки
        <Input value={text} onChange={event => setText(event.target.value)} />
      </label>
    </section>
  );
}

function PaginationPreview() {
  const [page, setPage] = useState(1);

  return (
    <section>
      <h2>Пагинация</h2>
      <Pagination page={page} totalPages={10} onChange={setPage} />
    </section>
  );
}

function TablePreview() {
  const [query, setQuery] = useState('');
  const [compact, setCompact] = useState(false);
  const [selected, setSelected] = useState('');
  const records = [
    { id: 'ПИ-001', title: 'Игристый виноградный сок', status: 'Испытания' },
    { id: 'ПИ-002', title: 'Виноградный лимонад', status: 'В разработке' },
  ];
  const rows = records.filter(row => (row.id + ' ' + row.title).toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Panel title="Таблица и показатели">
      <Metrics items={[
        { id: 'all', label: 'Всего проектов', value: records.length, variant: 'primary' },
        { id: 'found', label: 'Найдено', value: rows.length },
      ]} onSelect={id => {
        if (id === 'all') setQuery('');
        else document.getElementById('preview-search').focus();
      }} />
      <FormGrid>
        <FormField id="preview-search" label="Поиск по номеру или названию">
          <Input id="preview-search" type="search" value={query} onChange={event => {
            setQuery(event.target.value);
            setSelected('');
          }} />
        </FormField>
      </FormGrid>
      <Toolbar spread>
        <Switch checked={compact} onChange={event => setCompact(event.target.checked)}>Компактная таблица</Switch>
        <output>{selected}</output>
      </Toolbar>
      <Table
        label="Примеры проектов"
        compact={compact}
        columns={['Номер', 'Проект', 'Статус']}
        rows={rows}
        rowKey={row => row.id}
        renderRow={row => [
          <TableLink onClick={() => setSelected(row.title)}>{row.id}</TableLink>,
          row.title,
          <StatusBadge variant="info">{row.status}</StatusBadge>,
        ]}
      />
    </Panel>
  );
}

export default function TestPage({ onLogout }) {
  const navigation = useNavigation({ initialItem: 'storage', initialSection: 1, startInModule: true });
  const theme = getComputedStyle(document.documentElement);

  return (
    <main className="preview">
      <div className="preview__inner">
        <header>
          <strong>Абрау-Дюрсо / UI Kit</strong>
          <h1>Проверка компонентов</h1>
        </header>
        <section>
          <h2>Шапка и навигация</h2>
          <Header items={navigation.items} />
          <div className="preview__sidebars">
            <Sidebar onLogout={onLogout} initialItem="equipment" />
            <Sidebar onLogout={onLogout} navigation={navigation} />
          </div>
        </section>
        <section>
          <h2>Вкладки</h2>
          <Tabs label="Администрирование" defaultValue="Роли и права доступа" items={{
            'Пользователи': <p>Список пользователей</p>,
            'Роли и права доступа': <p>Настройки прав для каждой роли</p>,
            'Журнал действий': <p>История изменений</p>,
          }} />
        </section>
        <TablePreview />
        <PaginationPreview />
        <StatusBadgePreview />
        <SelectPreview />
        <section>
          <h2>Флажок</h2>
          <div className="preview__controls">
            <Checkbox>Запомнить меня</Checkbox>
            <Checkbox defaultChecked>Выбрано</Checkbox>
            <Checkbox disabled>Недоступно</Checkbox>
            <Checkbox defaultChecked disabled>Выбрано и недоступно</Checkbox>
          </div>
        </section>
        <RadioPreview />
        <SwitchPreview />
        <FieldPreview
          Field={Textarea}
          title="Многострочное поле"
          label="Комментарий"
          placeholder="Введите комментарий"
          examples={inputExamples.filter(([, props]) => !props.defaultValue)}
        />
        <FieldPreview
          Field={Input}
          title="Поле ввода"
          label="Наименование"
          placeholder={searchPlaceholder}
          examples={inputExamples}
        />
        <ButtonPreview />
        <section>
          <h2>Цвета</h2>
          <div className="preview__colors">
            {colors.map(name => (
              <div key={name}>
                <div className="preview__swatch" style={{ background: `var(--color-${name})` }} />
                {name}
                <small>{theme.getPropertyValue(`--color-${name}`).trim()}</small>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2>Типографика</h2>
          {fonts.map(name => (
            <div className="preview__type" key={name}>
              <small>--font-{name}</small>
              <span style={{ font: `var(--font-${name})` }}>Отчёт за декабрь 2026</span>
            </div>
          ))}
        </section>
        <section>
          <h2>Иконки</h2>
          <div className="preview__icons">
            {icons.keys().map(path => (
              <div key={path}>
                <img src={icons(path).default || icons(path)} alt="" />
                <small>{path.slice(2, -4)}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
