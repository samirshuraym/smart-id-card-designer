import { FIELD_KEYS } from '../constants';
import { builtInTemplates } from '../templates/builtInTemplates';

describe('built-in templates', () => {
  it('provides a large catalog of unique single-sided templates', () => {
    expect(builtInTemplates.length).toBeGreaterThanOrEqual(50);
    expect(new Set(builtInTemplates.map((template) => template.id)).size).toBe(builtInTemplates.length);
    expect(builtInTemplates.some((template) => template.id === 'modern-academic')).toBe(true);
    for (const template of builtInTemplates) {
      expect(template.widthMm).toBeGreaterThan(0);
      expect(template.heightMm).toBeGreaterThan(0);
      expect(template.isCustom).toBe(false);
    }
  });

  it('defines a valid style for every field', () => {
    for (const template of builtInTemplates) {
      for (const key of FIELD_KEYS) {
        const style = template.geometry.fields[key];
        expect(style).toBeDefined();
        expect(style.fontSize).toBeGreaterThan(0);
        expect(style.x).toBeGreaterThanOrEqual(0);
        expect(style.y).toBeGreaterThanOrEqual(0);
        expect(style.w).toBeGreaterThan(0);
        expect(style.h).toBeGreaterThan(0);
        expect(style.color).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it('keeps one visible name field in every language mode', () => {
    for (const template of builtInTemplates) {
      expect(template.geometry.fields.nameAr.visible || template.geometry.fields.nameEn.visible).toBe(true);
    }
  });
});
