import { describe, expect, it } from 'vitest';
import { productDescription, validateProduct, type SightProduct } from '@/lib/products';

const product: SightProduct = {
  id: 'test', name: 'SIGHT', slug: 'sight', description: 'Description française',
  description_key: null, image: 'https://example.org/image.jpg', link: 'https://example.org',
  translations: { en: 'English description', fr: 'Description française' },
  display_order: 0, is_active: true, created_by: 'test', created_at: '', updated_at: '',
};
describe('SIGHT products', () => {
  it('accepts products with a name, image and open link', () => {
    expect(validateProduct('SIGHT', product.image, product.link)).toBeNull();
  });
  it('rejects products without an image', () => {
    expect(validateProduct('SIGHT', '', product.link)).not.toBeNull();
  });
  it('rejects unsafe open links', () => {
    expect(validateProduct('SIGHT', product.image, 'javascript:alert(1)')).not.toBeNull();
  });
  it('uses the selected language description', () => {
    expect(productDescription(product, 'en-US', key => key)).toBe('English description');
  });
  it('falls back to the product description when untranslated', () => {
    expect(productDescription(product, 'sw', key => key)).toBe('Description française');
  });
});