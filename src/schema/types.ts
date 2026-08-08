export type Breakpoint = 'desktop' | 'tablet' | 'mobile';
export type EditorMode = 'edit' | 'preview';
export type InsertPosition = 'before' | 'after' | 'inside';

export type ResponsiveValue<T> =
  | T
  | {
      desktop?: T;
      tablet?: T;
      mobile?: T;
    };

export type PropValue = string | number | boolean | string[] | ResponsiveValue<number> | undefined;

export type ComponentType =
  | 'page'
  | 'row'
  | 'column'
  | 'container'
  | 'tabs'
  | 'accordion'
  | 'text'
  | 'input'
  | 'number'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'button'
  | 'table'
  | 'chart'
  | 'stepper'
  | 'date'
  | 'file';

export interface LayoutProps {
  width?: ResponsiveValue<number>;
  height?: ResponsiveValue<number>;
  minWidth?: number;
  maxWidth?: number;
}

export interface ComponentNode {
  id: string;
  type: ComponentType;
  props?: Record<string, PropValue>;
  layout?: LayoutProps;
  children?: ComponentNode[];
}

export interface Workspace {
  id: string;
  name: string;
  version: number;
  layout: ComponentNode;
  updatedAt: string;
}

export interface PropField {
  key: string;
  label: string;
  kind: 'text' | 'number' | 'checkbox' | 'select' | 'textarea';
  options?: string[];
}

export interface ComponentDefinition {
  type: ComponentType;
  label: string;
  group: 'Basic' | 'Layout' | 'Advanced';
  canHaveChildren: boolean;
  defaultProps: Record<string, PropValue>;
  defaultLayout: LayoutProps;
  propFields: PropField[];
}

export interface DropIntent {
  targetId: string;
  position: InsertPosition;
}
