import publicImages from 'virtual:public-images'

const available = new Set(publicImages)

/**
 * True when the file exists in /public, so `<img src>` won't 404. Local `blob:` / `data:` URLs
 * (a photo the shopper picked, previewed on their device) always count.
 */
export function hasImage(path: string | undefined): path is string {
  if (path === undefined) return false
  return available.has(path) || path.startsWith('blob:') || path.startsWith('data:')
}
