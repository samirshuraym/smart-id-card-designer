import {
  containsArabic,
  getExportPixelSize,
  getTextDirection,
  planTextLayout,
} from '../lib/cardRenderer';
import { DEFAULT_CARD_HEIGHT_MM, DEFAULT_CARD_WIDTH_MM } from '../constants';

const measure = (text: string, fontSize: number): number => Array.from(text).length * fontSize * 0.55;

describe('card rendering helpers', () => {
  it('detects Arabic and mixed-direction text', () => {
    expect(containsArabic('أحمد')).toBe(true);
    expect(containsArabic('Ahmed')).toBe(false);
    expect(getTextDirection('John أحمد')).toBe('rtl');
    expect(getTextDirection('John Smith')).toBe('ltr');
  });

  it('shrinks a long single line instead of overflowing', () => {
    const lines = planTextLayout({
      text: 'عبد الرحمن بن محمد بن سلطان بن عبد العزيز',
      width: 220,
      height: 30,
      fontSize: 24,
      maxLines: 1,
      measure,
    });
    expect(lines).toHaveLength(1);
    expect(lines[0].fontSize).toBeLessThan(24);
    expect(measure(lines[0].text, lines[0].fontSize)).toBeLessThanOrEqual(220);
  });

  it('wraps long text into at most two fitting lines', () => {
    const text = 'Ahmed bin Mohammed bin Abdullah Al-Zahrani Student';
    const lines = planTextLayout({ text, width: 170, height: 40, fontSize: 18, maxLines: 2, measure });
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.length).toBeLessThanOrEqual(2);
    for (const line of lines) expect(measure(line.text, line.fontSize)).toBeLessThanOrEqual(170);
  });

  it('truncates only when two lines cannot fit', () => {
    const lines = planTextLayout({
      text: 'بِسْمِ اللهِ الرَّحْمَٰنِ الرَّحِيمِ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ',
      width: 40,
      height: 12,
      fontSize: 20,
      maxLines: 1,
      measure,
    });
    expect(lines).toHaveLength(1);
    expect(lines[0].text.endsWith('…')).toBe(true);
  });

  it('uses 300 DPI pixel dimensions for the standard card', () => {
    const size = getExportPixelSize(DEFAULT_CARD_WIDTH_MM, DEFAULT_CARD_HEIGHT_MM);
    expect(size.width).toBe(1011);
    expect(size.height).toBe(638);
  });
});
