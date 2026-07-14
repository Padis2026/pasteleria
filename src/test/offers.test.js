import { describe, it, expect } from 'vitest';
import {
  isOfferActive, getOfferStatus, getEffectivePrice, getDiscountPercentage,
  calcularPrecioOferta, shouldShowOfferBadge, OFFER_STATUS_LABELS,
} from '../data/offers';

const HOY = new Date('2026-07-14');

function baseProduct(overrides = {}) {
  return {
    id: 'X1', price: 10000, onSale: false,
    discountType: 'percentage', discountValue: null, salePrice: null,
    saleStart: '', saleEnd: '', offerLabel: '',
    ...overrides,
  };
}

describe('isOfferActive', () => {
  it('false si el producto no está en oferta', () => {
    expect(isOfferActive(baseProduct({ onSale: false }))).toBe(false);
  });

  it('true si onSale=true y no tiene fechas (oferta indefinida)', () => {
    expect(isOfferActive(baseProduct({ onSale: true }))).toBe(true);
  });

  it('false si la oferta todavía no empieza (programada)', () => {
    const p = baseProduct({ onSale: true, saleStart: '2026-09-01' });
    expect(isOfferActive(p, HOY)).toBe(false);
  });

  it('false si la oferta ya terminó (vencida)', () => {
    const p = baseProduct({ onSale: true, saleEnd: '2026-03-31' });
    expect(isOfferActive(p, HOY)).toBe(false);
  });

  it('true si HOY está dentro del rango de fechas', () => {
    const p = baseProduct({ onSale: true, saleStart: '2026-01-01', saleEnd: '2026-12-31' });
    expect(isOfferActive(p, HOY)).toBe(true);
  });
});

describe('getOfferStatus', () => {
  it('devuelve sin-oferta cuando onSale es false', () => {
    expect(getOfferStatus(baseProduct())).toBe('sin-oferta');
  });
  it('devuelve programada cuando la fecha de inicio es futura', () => {
    expect(getOfferStatus(baseProduct({ onSale: true, saleStart: '2026-09-01' }), HOY)).toBe('programada');
  });
  it('devuelve vencida cuando la fecha de término ya pasó', () => {
    expect(getOfferStatus(baseProduct({ onSale: true, saleEnd: '2026-03-31' }), HOY)).toBe('vencida');
  });
  it('devuelve activa cuando está vigente', () => {
    expect(getOfferStatus(baseProduct({ onSale: true }), HOY)).toBe('activa');
  });
  it('todas las etiquetas de estado existen', () => {
    ['sin-oferta', 'programada', 'activa', 'vencida'].forEach((k) => {
      expect(OFFER_STATUS_LABELS[k]).toBeTruthy();
    });
  });
});

describe('calcularPrecioOferta', () => {
  it('calcula correctamente un descuento porcentual', () => {
    const p = baseProduct({ price: 10000, discountType: 'percentage', discountValue: 20 });
    expect(calcularPrecioOferta(p)).toBe(8000);
  });
  it('usa el valor directo cuando el tipo es precio fijo', () => {
    const p = baseProduct({ price: 10000, discountType: 'fixed', discountValue: 7500 });
    expect(calcularPrecioOferta(p)).toBe(7500);
  });
});

describe('getEffectivePrice', () => {
  it('devuelve el precio normal si no hay oferta activa', () => {
    expect(getEffectivePrice(baseProduct({ price: 10000 }))).toBe(10000);
  });
  it('devuelve el salePrice guardado si la oferta está activa', () => {
    const p = baseProduct({ price: 10000, onSale: true, salePrice: 8000 });
    expect(getEffectivePrice(p)).toBe(8000);
  });
  it('vuelve automáticamente al precio normal si la oferta expiró', () => {
    const p = baseProduct({ price: 10000, onSale: true, salePrice: 8000, saleEnd: '2026-03-31' });
    expect(getEffectivePrice(p)).toBe(10000);
  });
  it('calcula el precio si no hay salePrice pero sí discountValue', () => {
    const p = baseProduct({ price: 10000, onSale: true, salePrice: null, discountType: 'percentage', discountValue: 30 });
    expect(getEffectivePrice(p)).toBe(7000);
  });
});

describe('getDiscountPercentage', () => {
  it('calcula el porcentaje real de descuento redondeado', () => {
    const p = baseProduct({ price: 45000, onSale: true, salePrice: 36000 });
    expect(getDiscountPercentage(p)).toBe(20);
  });
  it('devuelve 0 si no hay oferta activa', () => {
    expect(getDiscountPercentage(baseProduct({ price: 45000 }))).toBe(0);
  });
});

describe('shouldShowOfferBadge', () => {
  it('true cuando hay oferta activa con precio menor', () => {
    expect(shouldShowOfferBadge(baseProduct({ price: 10000, onSale: true, salePrice: 8000 }))).toBe(true);
  });
  it('false cuando la oferta venció', () => {
    expect(shouldShowOfferBadge(baseProduct({ price: 10000, onSale: true, salePrice: 8000, saleEnd: '2020-01-01' }))).toBe(false);
  });
});
