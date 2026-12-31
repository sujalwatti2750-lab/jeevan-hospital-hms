/**
 * Zero-cost WhatsApp deep-link (wa.me) helpers for Jeevan Hospital HMS.
 * Works immediately without DLT approval or paid SMS credits.
 */

function normalizeIndianPhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `91${digits}`
  if (digits.length === 12 && digits.startsWith('91')) return digits
  return null
}

function buildWhatsAppUrl(phone: string, message: string): string | null {
  const normalized = normalizeIndianPhone(phone)
  if (!normalized) return null
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}

export function whatsappTokenConfirmationUrl(params: {
  phone: string
  patientName: string
  tokenNumber: string | number
  doctorName: string
  date?: string
}): string | null {
  const when = params.date ? ` on ${params.date}` : ''
  const msg = [
    `Hello ${params.patientName},`,
    `Your OPD token at *Jeevan Hospital, Kondagaon* is confirmed.`,
    `Token: *#${params.tokenNumber}*`,
    `Doctor: *${params.doctorName}*${when}`,
    `OPD Timings: 9:00 AM–2:00 PM & 3:00 PM–8:00 PM`,
    `Location: Main Road Kondagaon, Near Raipur Naka (JM49+F36)`,
    `Helpline: 797450 3182 · 950964 3085`,
  ].join('\n')
  return buildWhatsAppUrl(params.phone, msg)
}

export function whatsappTurnNextUrl(params: {
  phone: string
  patientName: string
  tokenNumber: string | number
  doctorName: string
}): string | null {
  const msg = [
    `Hello ${params.patientName},`,
    `Your turn is coming up next at *Jeevan Hospital*.`,
    `Token: *#${params.tokenNumber}* · *${params.doctorName}*`,
    `Please proceed to the consultation room shortly.`,
  ].join('\n')
  return buildWhatsAppUrl(params.phone, msg)
}

export function whatsappLabReportReadyUrl(params: {
  phone: string
  patientName: string
  testName: string
}): string | null {
  const msg = [
    `Hello ${params.patientName},`,
    `Your lab/imaging report (*${params.testName}*) is ready at *Jeevan Hospital, Kondagaon*.`,
    `You can collect it from the lab counter or check your Patient Portal.`,
    `Helpline: 797450 3182 · 950964 3085`,
  ].join('\n')
  return buildWhatsAppUrl(params.phone, msg)
}

export function whatsappPrescriptionSummaryUrl(params: {
  phone: string
  patientName: string
  doctorName: string
  medicines: string[]
}): string | null {
  const list = params.medicines.length
    ? params.medicines.map((m, i) => `${i + 1}. ${m}`).join('\n')
    : 'See printed A4 prescription for details.'
  const msg = [
    `Hello ${params.patientName},`,
    `Prescription summary from *${params.doctorName}*, Jeevan Hospital:`,
    list,
    `Follow exact dosage on your printed A4 prescription.`,
    `Emergency (24x7): 797450 3182`,
  ].join('\n')
  return buildWhatsAppUrl(params.phone, msg)
}
