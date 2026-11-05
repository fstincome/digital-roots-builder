import { describe, expect, it } from 'vitest';
import { articleSlug, publicationDate, validateArticle } from '@/lib/articleEditor';

describe('article creation', () => {
  it('creates an address from accented titles', () => {
    expect(articleSlug('Formation d’excellence SIGHT')).toBe('formation-d-excellence-sight');
  });
  it('allows a draft without body content', () => {
    expect(validateArticle('SIGHT', 'sight', '', false)).toBeNull();
  });
  it('rejects publication of an empty body', () => {
    expect(validateArticle('SIGHT', 'sight', '<p>&nbsp;</p>', true)).not.toBeNull();
  });
  it('preserves the first publication date when editing', () => {
    expect(publicationDate('published', '2026-11-01T00:00:00Z', '2026-11-05T00:00:00Z')).toBe('2026-11-01T00:00:00Z');
  });
  it('assigns a date on first publication', () => {
    expect(publicationDate('published', null, '2026-11-05T00:00:00Z')).toBe('2026-11-05T00:00:00Z');
  });
});