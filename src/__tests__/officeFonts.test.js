import { describe, expect, it } from 'vitest';
import { officeFontFor } from '../utils/officeFonts';

describe('officeFontFor', () => {
  it('maps web fonts to fonts that ship with Office', () => {
    expect(officeFontFor('Cairo', true)).toBe('Arial');
    expect(officeFontFor('Amiri', true)).toBe('Times New Roman');
    expect(officeFontFor('Plus Jakarta Sans', false)).toBe('Calibri');
  });
  it('defaults by language when no font is chosen', () => {
    expect(officeFontFor(undefined, true)).toBe('Arial');
    expect(officeFontFor(undefined, false)).toBe('Calibri');
  });
});
