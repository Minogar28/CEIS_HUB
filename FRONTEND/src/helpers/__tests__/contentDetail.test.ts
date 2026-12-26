import { describe, expect, it } from 'vitest';
import { detailErrorKind, detailPath, findByIdOrSlug } from '@/helpers/contentDetail';

describe('detalle de noticias y eventos', () => {
  it('usa el slug si el dato lo trae y si no, el id', () => {
    expect(detailPath('/noticias', { id: '7', slug: 'apertura' })).toBe('/noticias/apertura');
    expect(detailPath('/eventos', { id: '7', slug: '' })).toBe('/eventos/7');
  });

  it('encuentra el registro del listado por id o por slug', () => {
    const items = [{ id: '7', slug: 'apertura' }];
    expect(findByIdOrSlug(items, '7')).toBe(items[0]);
    expect(findByIdOrSlug(items, 'apertura')).toBe(items[0]);
    expect(findByIdOrSlug(items, 'otra')).toBeUndefined();
  });

  it('separa «no existe» de «el servidor falló»', () => {
    expect(detailErrorKind({ status: 404 })).toBe('missing');
    expect(detailErrorKind({ status: 422 })).toBe('missing');
    expect(detailErrorKind({ status: 500 })).toBe('server');
    expect(detailErrorKind({ status: 0 })).toBe('server');
  });
});
