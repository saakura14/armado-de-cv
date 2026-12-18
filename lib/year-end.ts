// Orders with their data in by Tue 22/12 are due 29/12 at the latest (4 business days: 23, 24, 28, 29). Over from 23/12.
export const YEAR_END_UNTIL = Date.parse('2026-12-23T03:00:00Z')

/** Line for the WhatsApp messages of the panel while the year-end deadline is open; empty afterwards. Not a discount. */
export const yearEndLine = () => (Date.now() < YEAR_END_UNTIL ? ' Si me mandás tus datos hasta el martes 22/12, lo tenés antes de Año Nuevo.' : '')
