/** Always the same "random" numbers for a seed, so a landscape is drawn the same every time. */
function random(seed: number) {
  let value = seed
  return () => (value = (value * 16807) % 2147483647) / 2147483647
}

type Cloud = { x: number; y: number; width: number; height: number; size: number; count: number; colors: string[] }

/** A cloud of circles: the treetops and the petals on the ground. */
export function blobs(seed: number, { x, y, width, height, size, count, colors }: Cloud) {
  const next = random(seed)
  return Array.from({ length: count }, (_, index) => {
    const angle = next() * Math.PI * 2, distance = Math.sqrt(next())
    const cx = x + Math.cos(angle) * distance * width, cy = y + Math.sin(angle) * distance * height
    return `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${(size * (0.6 + next() * 0.7)).toFixed(0)}" fill="${colors[Math.floor((index / count) * colors.length)]}"/>`
  }).join('')
}

/** A row of buildings with some windows lit; with `roof`, they get a tiled roof of that color. */
export function city(seed: number, y: number, colors: string[], light: string, roof?: string) {
  const next = random(seed)
  let out = ''
  for (let x = 0; x < 900;) {
    const width = 26 + next() * 34, height = 40 + next() * 85
    out += `<rect x="${x.toFixed(0)}" y="${(y - height).toFixed(0)}" width="${width.toFixed(0)}" height="${(height + 120).toFixed(0)}" fill="${colors[Math.floor(next() * colors.length)]}"/>`
    if (roof) out += `<path d="M${(x - 4).toFixed(0)} ${(y - height).toFixed(0)}l${(width / 2 + 4).toFixed(0)} -13l${(width / 2 + 4).toFixed(0)} 13z" fill="${roof}"/>`
    for (let left = x + 6; left < x + width - 7; left += 9) {
      for (let top = y - height + 8; top < y + 6; top += 13) {
        if (next() > 0.55) out += `<rect x="${left.toFixed(0)}" y="${top.toFixed(0)}" width="4" height="6" fill="${light}"/>`
      }
    }
    x += width + 3
  }
  return out
}

/** For the greeting (wide and low): a drawing in a 900 × 300 box, with the interesting part on the right. */
export const heroArt = (art: string) => `<svg viewBox="0 0 900 300" preserveAspectRatio="xMaxYMax slice">${art}</svg>`
/** For the whole page: the same landscape at the bottom, with sky above. */
export const pageArt = (art: string) => `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMaxYMax slice"><g transform="translate(0 400) scale(1.3334)">${art}</g></svg>`
