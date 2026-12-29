/** WhatsApp link to a customer's number (Argentina, with or without 0, 15 or 54), or null without a number. */
export function waLink(phone: string | null, text: string) {
  const digits = (phone ?? '').replace(/\D/g, '')
  if (!digits) return null
  const full = digits.startsWith('54') ? digits : `549${digits.replace(/^0/, '').replace(/^15/, '')}`
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`
}

/**
 * The customer is written from the business WhatsApp (11 5106-0953), not the personal one:
 * on Android the link forces the WhatsApp Business app; on a computer it opens WhatsApp Web
 * (keep it signed in with the business number). iPhone can't choose the app, so it uses wa.me.
 */
export function openBusinessWhatsapp(event: React.MouseEvent<HTMLAnchorElement>, link: string) {
  const url = new URL(link)
  const phone = url.pathname.slice(1), text = url.searchParams.get('text') ?? ''
  const agent = navigator.userAgent
  if (/iPhone|iPad|iPod/i.test(agent)) return
  event.preventDefault()
  if (/Android/i.test(agent)) {
    window.location.href = `intent://send/?phone=${phone}&text=${encodeURIComponent(text)}#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=${encodeURIComponent(link)};end`
  } else {
    window.open(`https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }
}
