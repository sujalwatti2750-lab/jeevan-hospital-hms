import { createBrowserClient, createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
export const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

/** Whether Supabase environment variables are present (safe in server & client code). */
export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}

// Types for Supabase database
export type ClinicSettings = {
  id: string
  hospital_name: string
  address: string
  phone1: string
  phone2: string
  email: string | null
  is_24x7: boolean
  pc_pndt_notice_en: string
  pc_pndt_notice_hi: string
  created_at: string
  updated_at: string
}

export type Department = {
  id: string
  code: string
  name_en: string
  name_hi: string
  description_en: string | null
  description_hi: string | null
  created_at: string
}

export type Doctor = {
  id: string
  user_id: string | null
  department_id: string | null
  patient_profile_id: string | null
  name: string
  qualifications: string | null
  fees: number | null
  consultation_timings: Record<string, unknown> | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type Patient = {
  id: string
  user_id: string | null
  role: string
  preferred_language: string
  name: string
  phone: string | null
  gender: string | null
  date_of_birth: string | null
  address: string | null
  created_at: string
  updated_at: string
}

export type DiagnosticService = {
  id: string
  code: string
  name_en: string
  name_hi: string
  description_en: string | null
  description_hi: string | null
  price: number | null
  prep_notes_en: string | null
  prep_notes_hi: string | null
  requires_form_f: boolean
  form_f_required_desc_en: string | null
  form_f_required_desc_hi: string | null
  created_at: string
}

export type Appointment = {
  id: string
  date: string
  doctor_id: string | null
  department_id: string | null
  patient_id: string | null
  uhid: string | null
  token_number: number
  status: string
  payment_status: string
  amount: number | null
  created_at: string
  updated_at: string
}

export type Consultation = {
  id: string
  appointment_id: string | null
  doctor_id: string | null
  patient_id: string | null
  complaint: string | null
  vitals: Record<string, unknown> | null
  diagnosis: string | null
  prescription_notes: string | null
  follow_up_date: string | null
  created_at: string
  updated_at: string
}

export type Prescription = {
  id: string
  consultation_id: string | null
  appointment_id: string | null
  patient_id: string | null
  status: string
  dispensed: boolean
  issued_at: string
  created_at: string
  updated_at: string
}

export type PrescriptionItem = {
  id: string
  prescription_id: string
  medicine_name: string
  dosage: string | null
  frequency: string | null
  duration: string | null
  instructions: string | null
  quantity: number | null
  created_at: string
}

export type DiagnosticOrder = {
  id: string
  patient_id: string | null
  appointment_id: string | null
  consultation_id: string | null
  service_id: string | null
  order_status: string
  form_f_verified: boolean
  form_f_reference: string | null
  form_f_verified_by: string | null
  form_f_verified_at: string | null
  report_download_url: string | null
  created_at: string
  updated_at: string
}

export type Invoice = {
  id: string
  patient_id: string | null
  appointment_id: string | null
  order_ids: string[] | null
  items: Record<string, unknown> | null
  subtotal: number
  tax: number
  total: number
  payment_method: string | null
  payment_status: string
  receipt_number: string | null
  received_at: string | null
  created_at: string
  updated_at: string
}

export type CallbackRequest = {
  id: string
  name: string
  phone: string
  message: string | null
  status: string
  created_at: string
  responded_at: string | null
  created_by: string | null
}

export type AuditLog = {
  id: string
  user_id: string | null
  action: string
  table_name: string
  record_id: string | null
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  ip_address: string | null
  user_agent: string | null
  role_at_time: string | null
  created_at: string
}

// Database types for Supabase client
export type Database = {
  public: {
    Tables: {
      clinic_settings: {
        Row: ClinicSettings
        Insert: Omit<ClinicSettings, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<ClinicSettings, 'id' | 'created_at' | 'updated_at'>>
      }
      departments: {
        Row: Department
        Insert: Omit<Department, 'id' | 'created_at'>
        Update: Partial<Omit<Department, 'id' | 'created_at'>>
      }
      doctors: {
        Row: Doctor
        Insert: Omit<Doctor, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Doctor, 'id' | 'created_at' | 'updated_at'>>
      }
      patients: {
        Row: Patient
        Insert: Omit<Patient, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Patient, 'id' | 'created_at' | 'updated_at'>>
      }
      diagnostic_services: {
        Row: DiagnosticService
        Insert: Omit<DiagnosticService, 'id' | 'created_at'>
        Update: Partial<Omit<DiagnosticService, 'id' | 'created_at'>>
      }
      appointments: {
        Row: Appointment
        Insert: Omit<Appointment, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Appointment, 'id' | 'created_at' | 'updated_at'>>
      }
      consultations: {
        Row: Consultation
        Insert: Omit<Consultation, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Consultation, 'id' | 'created_at' | 'updated_at'>>
      }
      prescriptions: {
        Row: Prescription
        Insert: Omit<Prescription, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Prescription, 'id' | 'created_at' | 'updated_at'>>
      }
      prescription_items: {
        Row: PrescriptionItem
        Insert: Omit<PrescriptionItem, 'id' | 'created_at'>
        Update: Partial<Omit<PrescriptionItem, 'id' | 'created_at'>>
      }
      diagnostic_orders: {
        Row: DiagnosticOrder
        Insert: Omit<DiagnosticOrder, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<DiagnosticOrder, 'id' | 'created_at' | 'updated_at'>>
      }
      invoices: {
        Row: Invoice
        Insert: Omit<Invoice, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Invoice, 'id' | 'created_at' | 'updated_at'>>
      }
      callback_requests: {
        Row: CallbackRequest
        Insert: Omit<CallbackRequest, 'id' | 'created_at'>
        Update: Partial<Omit<CallbackRequest, 'id' | 'created_at'>>
      }
      audit_logs: {
        Row: AuditLog
        Insert: Omit<AuditLog, 'id' | 'created_at'>
        Update: never
      }
    }
    Functions: {
      book_opd_appointment: {
        Args: {
          p_patient_id: string
          p_doctor_id: string
          p_date: string
        }
        Returns: {
          success: boolean
          appointment_id: string
          token_number: number
          error_message: string
        }[]
      }
      get_public_tv_queue: {
        Args: {
          p_department_code?: string
          p_date?: string
        }
        Returns: {
          token_number: number
          department_name: string
          doctor_name: string
          status: string
          queue_position: number
          appointment_time: string
        }[]
      }
      verify_form_f_for_sonography: {
        Args: {
          p_order_id: string
          p_verifier_id: string
          p_form_f_reference: string
        }
        Returns: {
          success: boolean
          error_message: string
        }[]
      }
    }
  }
}

// Create Supabase client for browser (client components)
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
  )
}

// Create Supabase client for server (Server Components & Server Actions).
// In Next.js 16 `cookies()` is async, so this helper must be awaited.
export async function createServerSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: Record<string, unknown> }[]) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options as never)
            }
          } catch {
            // `setAll` is expected to be a no-op inside Server Components;
            // cookie writes only work in Server Actions / Route Handlers.
          }
        },
      },
    }
  )
}

// Create Supabase admin client (server only, uses service role key)
export async function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')
  }
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    key,
    {
      cookies: {
        getAll() {
          return []
        },
        setAll() {
          // Server-side only
        },
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInactivity: false,
      },
    }
  )
}