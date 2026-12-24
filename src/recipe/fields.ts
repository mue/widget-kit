type SavedType = 'text' | 'number' | 'switch' | 'list';

export type FieldKind =
  | { kind: 'text'; max: number }
  | { kind: 'template' }
  | { kind: 'address' }
  | { kind: 'number'; min: number; max: number; dynamic?: boolean }
  | { kind: 'flag' }
  | { kind: 'choice'; values: readonly string[]; dynamic?: boolean }
  | { kind: 'day' }
  | { kind: 'place' }
  | { kind: 'choices' }
  | { kind: 'texts' }
  | { kind: 'saved'; types: readonly SavedType[] }
  | { kind: 'block' };

export type Field = FieldKind & { summary: string; required?: boolean; fallback?: string | number };

export type Fields = Record<string, Field>;
