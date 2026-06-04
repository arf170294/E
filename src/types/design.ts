export type LayoutType = 'sidebar-left' | 'sidebar-right' | 'top-nav' | 'minimal' | 'grid' | 'dashboard';
export type ComponentType = 'stats_card' | 'chart' | 'data_table' | 'hero' | 'form' | 'sidebar' | 'nav' | 'header' | 'footer' | 'card_grid' | 'modal';

export interface DesignTokenSet {
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  fontSans: string;
  radius: string;
  spacing: string;
  shadows: string;
}

export interface DesignComponent {
  id: string;
  type: ComponentType;
  title?: string;
  props?: Record<string, any>;
  children?: DesignComponent[];
}

export interface DesignScreen {
  id: string;
  name: string;
  layout: LayoutType;
  components: DesignComponent[];
  path?: string;
}

export interface DesignSchema {
  project: string;
  description: string;
  designTokens: DesignTokenSet;
  screens: DesignScreen[];
  navigation: {
    type: 'sidebar' | 'navbar' | 'tabs';
    items: { label: string; path: string; icon?: string }[];
  };
}
