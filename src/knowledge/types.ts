export type KnowledgeHit = {
  source: string;
  title: string;
  content: string;
};

export type TransactionKnowledge = {
  tcode: string;
  name: string;
  purpose?: string;
  entry_keywords?: string[];
  screens?: string[];
  common_actions?: string[];
};

export type ScreenKnowledge = {
  screen_id: string;
  tcode: string;
  title_patterns?: string[];
  visible_labels?: string[];
  toolbar_buttons?: string[];
  status_bar_patterns?: string[];
};

export type FieldKnowledge = {
  field_id: string;
  screen_id: string;
  label: string;
  required?: boolean;
  example_values?: string[];
};
