import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ComponentNode } from '../../schema/types';

interface RenderComponentProps {
  node: ComponentNode;
  children?: React.ReactNode;
}

const chartData = [
  { name: 'Jan', value: 18 },
  { name: 'Feb', value: 26 },
  { name: 'Mar', value: 22 },
  { name: 'Apr', value: 34 },
  { name: 'May', value: 41 },
];

export function RenderComponent({ node, children }: RenderComponentProps) {
  const props = node.props ?? {};

  switch (node.type) {
    case 'page':
      return <div className="render-page">{children}</div>;
    case 'row':
      return <div className="render-row" style={{ gap: Number(props.gap ?? 12) }}>{children}</div>;
    case 'column':
      return <div className="render-column" style={{ gap: Number(props.gap ?? 12) }}>{children}</div>;
    case 'container':
      return (
        <section className="render-container" style={{ padding: Number(props.padding ?? 16) }}>
          <div className="container-title">{String(props.title ?? 'Container')}</div>
          <div className="render-column">{children}</div>
        </section>
      );
    case 'tabs': {
      const tabs = toList(props.tabs, ['Details', 'Activity']);
      return (
        <section className="render-container">
          <div className="tabs">{tabs.map((tab, index) => <button className={index === 0 ? 'active' : ''} key={tab}>{tab}</button>)}</div>
          <div className="render-column">{children}</div>
        </section>
      );
    }
    case 'accordion':
      return (
        <details className="accordion" open>
          <summary>{String(props.title ?? 'Details')}</summary>
          <div className="render-column">{children}</div>
        </details>
      );
    case 'text':
      return <TextBlock text={String(props.text ?? '')} variant={String(props.variant ?? 'body')} />;
    case 'input':
      return <Field label={String(props.label ?? 'Label')} required={Boolean(props.required)}><input placeholder={String(props.placeholder ?? '')} /></Field>;
    case 'number':
      return <Field label={String(props.label ?? 'Number')} required={Boolean(props.required)}><input min={Number(props.min ?? 0)} placeholder={String(props.placeholder ?? '0')} type="number" /></Field>;
    case 'select':
      return <Field label={String(props.label ?? 'Select')} required={Boolean(props.required)}><select>{toList(props.options, ['One', 'Two']).map((option) => <option key={option}>{option}</option>)}</select></Field>;
    case 'checkbox':
      return <label className="check-line"><input defaultChecked={Boolean(props.checked)} type="checkbox" />{String(props.label ?? 'Checkbox')}</label>;
    case 'radio':
      return (
        <div className="options-field">
          <span className="field-label">{String(props.label ?? 'Choice')}</span>
          <div className="radio-group">
            {toList(props.options, ['One', 'Two']).map((option) => (
              <label className="check-line" key={option}>
                <input name={node.id} type="radio" />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </div>
      );
    case 'button':
      return (
        <div className="button-row">
          <button className={`action-button ${String(props.tone ?? 'primary')}`}>
            {String(props.text ?? 'Button')}
          </button>
        </div>
      );
    case 'table':
      return <DataTable title={String(props.title ?? 'Table')} rows={Number(props.rows ?? 4)} />;
    case 'chart':
      return <Chart title={String(props.title ?? 'Chart')} kind={String(props.kind ?? 'bar')} />;
    case 'stepper':
      return <Stepper steps={toList(props.steps, ['Start', 'Finish'])} active={Number(props.active ?? 1)} />;
    case 'date':
      return <Field label={String(props.label ?? 'Date')} required={Boolean(props.required)}><input type="date" /></Field>;
    case 'file':
      return <Field label={String(props.label ?? 'Upload')}><input accept={String(props.accept ?? '')} type="file" /></Field>;
    default:
      return <div>Unsupported component</div>;
  }
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="field">
      <span>{label}{required ? ' *' : ''}</span>
      {children}
    </label>
  );
}

function TextBlock({ text, variant }: { text: string; variant: string }) {
  if (variant === 'heading') return <h2>{text}</h2>;
  if (variant === 'caption') return <p className="caption">{text}</p>;
  return <p>{text}</p>;
}

function DataTable({ title, rows }: { title: string; rows: number }) {
  return (
    <div className="data-table">
      <strong>{title}</strong>
      <table>
        <thead><tr><th>Account</th><th>Status</th><th>Value</th></tr></thead>
        <tbody>
          {Array.from({ length: Math.max(1, rows) }).map((_, index) => (
            <tr key={index}><td>Account {index + 1}</td><td>{index % 2 ? 'Active' : 'New'}</td><td>${(index + 2) * 1200}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Chart({ title, kind }: { title: string; kind: string }) {
  const ChartTag = kind === 'line' ? LineChart : BarChart;
  return (
    <div className="chart-card">
      <strong>{title}</strong>
      <ResponsiveContainer height={180} width="100%">
        <ChartTag data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          {kind === 'line' ? <Line dataKey="value" stroke="#2563eb" strokeWidth={2} /> : <Bar dataKey="value" fill="#0f766e" radius={[4, 4, 0, 0]} />}
        </ChartTag>
      </ResponsiveContainer>
    </div>
  );
}

function Stepper({ steps, active }: { steps: string[]; active: number }) {
  return (
    <div className="stepper">
      {steps.map((step, index) => <span className={index + 1 <= active ? 'done' : ''} key={step}>{index + 1}. {step}</span>)}
    </div>
  );
}

function toList(value: unknown, fallback: string[]) {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === 'string') return value.split(',').map((item) => item.trim()).filter(Boolean);
  return fallback;
}
