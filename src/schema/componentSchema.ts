import { z } from 'zod';
import { ComponentDefinition, ComponentNode, ComponentType } from './types';

export const responsiveNumberSchema = z.union([
  z.number(),
  z.object({
    desktop: z.number().optional(),
    tablet: z.number().optional(),
    mobile: z.number().optional(),
  }),
]);

export const componentNodeSchema: z.ZodType<ComponentNode> = z.lazy(() =>
  z.object({
    id: z.string(),
    type: z.string() as z.ZodType<ComponentType>,
    props: z.record(z.union([z.string(), z.number(), z.boolean(), z.array(z.string()), responsiveNumberSchema, z.undefined()])).optional(),
    layout: z
      .object({
        width: responsiveNumberSchema.optional(),
        height: responsiveNumberSchema.optional(),
        minWidth: z.number().optional(),
        maxWidth: z.number().optional(),
      })
      .optional(),
    children: z.array(componentNodeSchema).optional(),
  }),
);

export const workspaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.number(),
  layout: componentNodeSchema,
  updatedAt: z.string(),
});

export const componentDefinitions: ComponentDefinition[] = [
  {
    type: 'text',
    label: 'Text',
    group: 'Basic',
    canHaveChildren: false,
    defaultProps: { text: 'Section title', variant: 'heading' },
    defaultLayout: { width: { desktop: 6, tablet: 12, mobile: 12 }, height: 1, minWidth: 2, maxWidth: 12 },
    propFields: [
      { key: 'text', label: 'Text', kind: 'textarea' },
      { key: 'variant', label: 'Variant', kind: 'select', options: ['heading', 'body', 'caption'] },
    ],
  },
  {
    type: 'input',
    label: 'Text Input',
    group: 'Basic',
    canHaveChildren: false,
    defaultProps: { label: 'Name', placeholder: 'Enter text', required: false },
    defaultLayout: { width: { desktop: 6, tablet: 12, mobile: 12 }, height: 2, minWidth: 3, maxWidth: 12 },
    propFields: [
      { key: 'label', label: 'Label', kind: 'text' },
      { key: 'placeholder', label: 'Placeholder', kind: 'text' },
      { key: 'required', label: 'Required', kind: 'checkbox' },
    ],
  },
  {
    type: 'number',
    label: 'Number Input',
    group: 'Basic',
    canHaveChildren: false,
    defaultProps: { label: 'Amount', placeholder: '0', min: 0, required: false },
    defaultLayout: { width: { desktop: 4, tablet: 6, mobile: 12 }, height: 2, minWidth: 3, maxWidth: 12 },
    propFields: [
      { key: 'label', label: 'Label', kind: 'text' },
      { key: 'placeholder', label: 'Placeholder', kind: 'text' },
      { key: 'min', label: 'Minimum', kind: 'number' },
      { key: 'required', label: 'Required', kind: 'checkbox' },
    ],
  },
  {
    type: 'select',
    label: 'Select',
    group: 'Basic',
    canHaveChildren: false,
    defaultProps: { label: 'Status', options: ['Draft', 'Active', 'Archived'], required: false },
    defaultLayout: { width: { desktop: 4, tablet: 6, mobile: 12 }, height: 2, minWidth: 3, maxWidth: 12 },
    propFields: [
      { key: 'label', label: 'Label', kind: 'text' },
      { key: 'options', label: 'Options, comma separated', kind: 'text' },
      { key: 'required', label: 'Required', kind: 'checkbox' },
    ],
  },
  {
    type: 'checkbox',
    label: 'Checkbox',
    group: 'Basic',
    canHaveChildren: false,
    defaultProps: { label: 'I agree', checked: false },
    defaultLayout: { width: { desktop: 4, tablet: 6, mobile: 12 }, height: 1, minWidth: 2, maxWidth: 12 },
    propFields: [
      { key: 'label', label: 'Label', kind: 'text' },
      { key: 'checked', label: 'Checked', kind: 'checkbox' },
    ],
  },
  {
    type: 'radio',
    label: 'Radio',
    group: 'Basic',
    canHaveChildren: false,
    defaultProps: { label: 'Choice', options: ['One', 'Two', 'Three'] },
    defaultLayout: { width: { desktop: 5, tablet: 12, mobile: 12 }, height: 2, minWidth: 3, maxWidth: 12 },
    propFields: [
      { key: 'label', label: 'Label', kind: 'text' },
      { key: 'options', label: 'Options, comma separated', kind: 'text' },
    ],
  },
  {
    type: 'button',
    label: 'Button',
    group: 'Basic',
    canHaveChildren: false,
    defaultProps: { text: 'Submit', tone: 'primary' },
    defaultLayout: { width: { desktop: 3, tablet: 4, mobile: 12 }, height: 1, minWidth: 2, maxWidth: 12 },
    propFields: [
      { key: 'text', label: 'Text', kind: 'text' },
      { key: 'tone', label: 'Tone', kind: 'select', options: ['primary', 'secondary', 'danger'] },
    ],
  },
  {
    type: 'row',
    label: 'Row',
    group: 'Layout',
    canHaveChildren: true,
    defaultProps: { gap: 12 },
    defaultLayout: { width: { desktop: 12, tablet: 12, mobile: 12 }, height: 3, minWidth: 6, maxWidth: 12 },
    propFields: [{ key: 'gap', label: 'Gap', kind: 'number' }],
  },
  {
    type: 'column',
    label: 'Column',
    group: 'Layout',
    canHaveChildren: true,
    defaultProps: { gap: 12 },
    defaultLayout: { width: { desktop: 6, tablet: 12, mobile: 12 }, height: 4, minWidth: 3, maxWidth: 12 },
    propFields: [{ key: 'gap', label: 'Gap', kind: 'number' }],
  },
  {
    type: 'container',
    label: 'Container',
    group: 'Layout',
    canHaveChildren: true,
    defaultProps: { title: 'Container', padding: 16 },
    defaultLayout: { width: { desktop: 12, tablet: 12, mobile: 12 }, height: 5, minWidth: 4, maxWidth: 12 },
    propFields: [
      { key: 'title', label: 'Title', kind: 'text' },
      { key: 'padding', label: 'Padding', kind: 'number' },
    ],
  },
  {
    type: 'tabs',
    label: 'Tabs',
    group: 'Layout',
    canHaveChildren: true,
    defaultProps: { tabs: ['Details', 'Activity'] },
    defaultLayout: { width: { desktop: 12, tablet: 12, mobile: 12 }, height: 5, minWidth: 6, maxWidth: 12 },
    propFields: [{ key: 'tabs', label: 'Tabs, comma separated', kind: 'text' }],
  },
  {
    type: 'accordion',
    label: 'Accordion',
    group: 'Layout',
    canHaveChildren: true,
    defaultProps: { title: 'More details' },
    defaultLayout: { width: { desktop: 12, tablet: 12, mobile: 12 }, height: 4, minWidth: 6, maxWidth: 12 },
    propFields: [{ key: 'title', label: 'Title', kind: 'text' }],
  },
  {
    type: 'table',
    label: 'Data Table',
    group: 'Advanced',
    canHaveChildren: false,
    defaultProps: { title: 'Pipeline', rows: 4 },
    defaultLayout: { width: { desktop: 8, tablet: 12, mobile: 12 }, height: 5, minWidth: 5, maxWidth: 12 },
    propFields: [
      { key: 'title', label: 'Title', kind: 'text' },
      { key: 'rows', label: 'Rows', kind: 'number' },
    ],
  },
  {
    type: 'chart',
    label: 'Chart',
    group: 'Advanced',
    canHaveChildren: false,
    defaultProps: { title: 'Revenue', kind: 'bar' },
    defaultLayout: { width: { desktop: 6, tablet: 12, mobile: 12 }, height: 5, minWidth: 4, maxWidth: 12 },
    propFields: [
      { key: 'title', label: 'Title', kind: 'text' },
      { key: 'kind', label: 'Kind', kind: 'select', options: ['bar', 'line'] },
    ],
  },
  {
    type: 'stepper',
    label: 'Stepper',
    group: 'Advanced',
    canHaveChildren: false,
    defaultProps: { steps: ['Account', 'Details', 'Confirm'], active: 1 },
    defaultLayout: { width: { desktop: 8, tablet: 12, mobile: 12 }, height: 2, minWidth: 4, maxWidth: 12 },
    propFields: [
      { key: 'steps', label: 'Steps, comma separated', kind: 'text' },
      { key: 'active', label: 'Active step', kind: 'number' },
    ],
  },
  {
    type: 'date',
    label: 'Date Picker',
    group: 'Advanced',
    canHaveChildren: false,
    defaultProps: { label: 'Due date', required: false },
    defaultLayout: { width: { desktop: 4, tablet: 6, mobile: 12 }, height: 2, minWidth: 3, maxWidth: 12 },
    propFields: [
      { key: 'label', label: 'Label', kind: 'text' },
      { key: 'required', label: 'Required', kind: 'checkbox' },
    ],
  },
  {
    type: 'file',
    label: 'File Upload',
    group: 'Advanced',
    canHaveChildren: false,
    defaultProps: { label: 'Attachment', accept: '.pdf,.png' },
    defaultLayout: { width: { desktop: 5, tablet: 12, mobile: 12 }, height: 2, minWidth: 3, maxWidth: 12 },
    propFields: [
      { key: 'label', label: 'Label', kind: 'text' },
      { key: 'accept', label: 'Accepted files', kind: 'text' },
    ],
  },
];

export const componentRegistry = new Map(componentDefinitions.map((definition) => [definition.type, definition]));

export function getComponentDefinition(type: ComponentType) {
  const definition = componentRegistry.get(type);
  if (!definition) {
    throw new Error(`Unknown component type: ${type}`);
  }
  return definition;
}
