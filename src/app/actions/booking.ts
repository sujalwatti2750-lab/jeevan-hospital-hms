'use server'

import { z } from 'zod'
import { createServerSupabase, isSupabaseConfigured } from '@/lib/supabase'

// Zod schemas
const bookingSchema = z.object({
  departmentCode: z
    .string()
    .min(1, 'Please select a department')
    .regex(/^[A-Z0-9_]+$/, 'Invalid department code'),
  doctorName: z.string().min(2, 'Please select a doctor'),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid date'),
  patientName: z.string().min(2, 'Please enter the patient name'),
  patientPhone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number'),
  patientAge: z.coerce.number().int().min(0, 'Age must be 0 or more').max(150, 'Invalid age'),
  patientGender: z.enum(['male', 'female', 'other', 'not_specified']),
  reason: z.string().max(500, 'Reason must be under 500 characters').optional(),
})

const callbackSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number'),
  message: z.string().max(500, 'Message must be under 500 characters').optional(),
})

type ActionResult =
  | { ok: true; tokenNumber: number; appointmentId: string }
  | { ok: false; error: string; code: string }

/**
 * Books an OPD appointment and atomically generates the token number.
 * If Supabase is not configured, falls back to a local demo token so the
 * public flow remains testable without credentials.
 */
export async function bookAppointment(formData: FormData): Promise<ActionResult> {
  const raw = Object.fromEntries(formData)
  const parsed = bookingSchema.safeParse(raw)

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input', code: 'VALIDATION' }
  }

  const data = parsed.data

  if (!isSupabaseConfigured()) {
    // Demo fallback: generate a token client-side so the flow works pre-deploy
    const tokenNumber = Math.floor(Math.random() * 40) + 1
    return {
      ok: true,
      tokenNumber,
      appointmentId: `demo-${data.patientPhone}-${data.date}`,
    }
  }

  const supabase = await createServerSupabase()

  // Resolve doctor + department by name from masters
  const { data: doctor, error: doctorError } = await supabase
    .from('doctors')
    .select('id, name, department_id')
    .eq('name', data.doctorName)
    .single()

  if (doctorError || !doctor) {
    return { ok: false, error: 'Selected doctor was not found. Please try again.', code: 'DOCTOR_NOT_FOUND' }
  }

  // Resolve or create the patient record keyed by phone
  const { data: existingPatient } = await supabase
    .from('patients')
    .select('id')
    .eq('phone', data.patientPhone)
    .maybeSingle()

  let patientId = existingPatient?.id as string | null

  if (!patientId) {
    const { data: created, error: createError } = await supabase
      .from('patients')
      .insert({
        name: data.patientName,
        phone: data.patientPhone,
        gender: data.patientGender,
        role: 'patient',
      })
      .select('id')
      .single()

    if (createError || !created) {
      return { ok: false, error: 'Unable to create patient profile.', code: 'PATIENT_CREATE_FAILED' }
    }
    patientId = created.id
  }

  // Atomic RPC booking (row-level locking inside the function prevents duplicate tokens)
  const { data: rpcRows, error: rpcError } = await supabase.rpc('book_opd_appointment', {
    p_patient_id: patientId,
    p_doctor_id: doctor.id,
    p_date: data.date,
  })

  if (rpcError || !rpcRows || rpcRows.length === 0) {
    return { ok: false, error: 'Appointment could not be booked. Please call 7974495288.', code: 'RPC_FAILED' }
  }

  const row = rpcRows[0]
  if (!row.success) {
    return { ok: false, error: row.error_message ?? 'Booking failed.', code: 'RPC_FAILED' }
  }

  return { ok: true, tokenNumber: row.token_number, appointmentId: row.appointment_id }
}

/**
 * Submits a public callback request.
 */
export async function submitCallbackRequest(formData: FormData): Promise<{ ok: boolean; error?: string }> {
  const raw = Object.fromEntries(formData)
  const parsed = callbackSchema.safeParse(raw)

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' }
  }

  const data = parsed.data

  if (!isSupabaseConfigured()) {
    // Demo fallback when Supabase is not configured
    return { ok: true }
  }

  const supabase = await createServerSupabase()

  const { error } = await supabase.from('callback_requests').insert({
    name: data.name,
    phone: data.phone,
    message: data.message,
    status: 'pending',
  })

  if (error) {
    return { ok: false, error: 'Could not save your request. Please call 7974495288 instead.' }
  }

  return { ok: true }
}

export { isSupabaseConfigured }
