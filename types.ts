export interface Reference {
  id: number;
  title: string;
  url: string;
  sourceName: string;
  author?: string;
  year?: number;
}

export interface EditorStateProps {
  references: Reference[];
}
