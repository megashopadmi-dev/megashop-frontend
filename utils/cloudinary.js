// Pide a Cloudinary la imagen redimensionada y en el formato más ligero
// que acepte el navegador. Las URLs que no son de Cloudinary no se tocan.
export function optimizeImage(url, width) {
  if (typeof url !== 'string' || !url.includes('res.cloudinary.com')) {
    return url
  }
  if (!url.includes('/image/upload/') || url.includes('/upload/f_auto')) {
    return url
  }
  const transform = `f_auto,q_auto,c_limit,w_${width}`
  return url.replace('/image/upload/', `/image/upload/${transform}/`)
}
