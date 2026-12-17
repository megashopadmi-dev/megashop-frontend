// Utilidades compartidas por las páginas de promociones del admin.
// Las fechas de promoción se guardan como "YYYY-MM-DD" y valen el día completo.

export const PROMOTION_STATUS = {
  active: 'Activa',
  scheduled: 'Programada',
  expired: 'Vencida',
  off: 'Deshabilitada',
}

export function dayKey(value) {
  return String(value || '').slice(0, 10)
}

// today: "YYYY-MM-DD" en la hora local de la tienda
export function promotionStatus(promotion, today) {
  const p = promotion || {}
  if (!p.state) return 'off'
  const start = dayKey(p.timeStart)
  const end = dayKey(p.timeFinish)
  if (start && today < start) return 'scheduled'
  if (end && today > end) return 'expired'
  return 'active'
}

export function money(n) {
  return `$${(Number(n) || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function discountLabel(promotion) {
  const p = promotion || {}
  const v = Number(p.value) || 0
  if (v <= 0) return ''
  return p.typePromotion === 'percentage' ? `-${v}%` : `-${money(v)}`
}

export function promotionProduct(promotion) {
  const p = promotion && promotion.product
  return p && typeof p === 'object' && p._id ? p : null
}
