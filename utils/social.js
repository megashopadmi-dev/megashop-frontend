// Normaliza enlaces de redes sociales: acepta un enlace completo, un usuario
// con @ o solo el nombre de usuario, y devuelve una URL lista para abrir.
const BASES = {
  facebook: 'https://www.facebook.com/',
  instagram: 'https://www.instagram.com/',
  tiktok: 'https://www.tiktok.com/@',
}

export function socialUrl(network, value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (/^(www\.)?[a-z0-9-]+\.[a-z]{2,}/i.test(raw) && raw.includes('/'))
    return `https://${raw}`
  const user = raw.replace(/^@/, '').replace(/\s+/g, '')
  if (!user) return ''
  const base = BASES[network]
  return base ? `${base}${user}` : `https://${raw}`
}

export function websiteUrl(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
}

export function whatsappUrl(value, text) {
  const raw = String(value || '')
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  let digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('0')) digits = digits.slice(1)
  if (!digits.startsWith('593')) digits = `593${digits}`
  return `https://wa.me/${digits}${
    text ? `?text=${encodeURIComponent(text)}` : ''
  }`
}

export function mapsUrl(location) {
  if (!location) return ''
  if (location.latitude && location.longitude)
    return `https://www.google.com/maps?q=${location.latitude},${location.longitude}`
  return location.mainStreet
    ? `https://www.google.com/maps/search/${encodeURIComponent(
        location.mainStreet
      )}`
    : ''
}
