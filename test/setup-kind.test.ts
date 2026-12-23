import { describe, expect, it } from 'vitest';

import { kindOf } from '../src/setup';

describe('kindOf', () => {
  it('calls anything with a look, packs or places a page', () => {
    expect(kindOf({ v: 1, look: { theme: 'dark' } })).toBe('page');
    expect(kindOf({ v: 1, packs: ['a'] })).toBe('page');
    expect(kindOf({ v: 1, controls: { photo: ['top', 0, 0] } })).toBe('page');
    expect(kindOf({ v: 1, widgets: [{ type: 'time', place: 'center' }] })).toBe('page');
  });

  it('calls widgets without a place widgets to add', () => {
    expect(kindOf({ v: 1, widgets: [{ type: 'group', items: [{ type: 'notes' }] }] })).toBe(
      'widgets',
    );
  });

  it('knows when there is nothing', () => {
    expect(kindOf({ v: 1 })).toBe('nothing');
    expect(kindOf({ v: 1, name: 'Empty', look: {}, widgets: [] })).toBe('nothing');
  });
});
