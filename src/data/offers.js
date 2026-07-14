// ====================================
// LÓGICA DE OFERTAS — funciones puras y reutilizables.
// Ningún componente debe calcular precios de oferta "a mano":
// siempre a través de estas funciones, para no duplicar lógica.
//
// Campos esperados en un producto con oferta:
//   onSale: boolean
//   discountType: 'percentage' | 'fixed'
//   discountValue: number   (porcentaje 1-99, o precio fijo de oferta si discountType='fixed')
//   salePrice: number       (precio final ya calculado, se guarda para no recalcular)
//   saleStart: string 'YYYY-MM-DD' (opcional)
//   saleEnd: string 'YYYY-MM-DD'   (opcional)
//   offerLabel: string (opcional, ej: "Oferta aniversario")
// ====================================

/** Devuelve true si la oferta del producto está vigente HOY (respeta saleStart/saleEnd si existen). */
export function isOfferActive(product, referenceDate = new Date()) {
  if (!product || !product.onSale) return false;

  const ref = stripTime(referenceDate);

  if (product.saleStart) {
    const start = stripTime(new Date(product.saleStart));
    if (ref < start) return false; // programada, aún no empieza
  }
  if (product.saleEnd) {
    const end = stripTime(new Date(product.saleEnd));
    if (ref > end) return false; // vencida
  }
  return true;
}

/**
 * Estado de la oferta para mostrar en el panel admin:
 * 'sin-oferta' | 'programada' | 'activa' | 'vencida'
 */
export function getOfferStatus(product, referenceDate = new Date()) {
  if (!product || !product.onSale) return 'sin-oferta';

  const ref = stripTime(referenceDate);
  if (product.saleStart && ref < stripTime(new Date(product.saleStart))) return 'programada';
  if (product.saleEnd && ref > stripTime(new Date(product.saleEnd))) return 'vencida';
  return 'activa';
}

export const OFFER_STATUS_LABELS = {
  'sin-oferta': 'Sin oferta',
  'programada': 'Programada',
  'activa': 'Activa',
  'vencida': 'Vencida',
};

/** Calcula el precio de oferta a partir del tipo y valor del descuento (no depende de un salePrice guardado). */
export function calcularPrecioOferta(product) {
  if (!product) return null;
  const { price, discountType, discountValue } = product;
  if (discountValue == null) return product.salePrice ?? null;

  if (discountType === 'fixed') {
    return discountValue;
  }
  // 'percentage' (o valor por defecto/legacy)
  return Math.round(price * (1 - discountValue / 100));
}

/** Precio efectivo que se debe cobrar HOY por el producto (considera vigencia de la oferta). */
export function getEffectivePrice(product) {
  if (!product) return 0;
  if (isOfferActive(product)) {
    const sale = product.salePrice != null ? product.salePrice : calcularPrecioOferta(product);
    return sale != null ? sale : product.price;
  }
  return product.price;
}

/** Porcentaje de descuento equivalente (redondeado), útil para insignias visuales. */
export function getDiscountPercentage(product) {
  if (!product || !isOfferActive(product)) return 0;
  const effective = getEffectivePrice(product);
  if (!product.price || effective >= product.price) return 0;
  return Math.round((1 - effective / product.price) * 100);
}

/** true si conviene mostrar el precio tachado + insignia de oferta ahora mismo. */
export function shouldShowOfferBadge(product) {
  return isOfferActive(product) && getEffectivePrice(product) < (product?.price ?? 0);
}

function stripTime(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}
