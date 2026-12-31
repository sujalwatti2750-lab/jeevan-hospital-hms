/**
 * Hospital Management System - Role-based Route Protection
 * Jeevan Hospital - Kondagaon, Chhattisgarh
 *
 * This module provides:
 * 1. Session validation from cookies
 * 2. Role-based route protection
 * 3. Automatic redirection to appropriate portal
 *
 * Next.js 16: this file is the `proxy` (formerly middleware) entry point.
 * The exported `proxy` function enforces role-aware routing before portal
 * pages render. Enforcement is skipped in demo mode (Supabase not
 * configured) so the sample site keeps working without credentials.
 */

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export type UserRole = 'patient' | 'reception' | 'doctor' | 'lab' | 'pharmacy' | 'admin'

export interface AuthenticatedUser {
  id: string
  email: string | null
  role: UserRole
  userMetadata?: Record<string, unknown>
}

export interface ProtectedRouteConfig {
  allowedRoles: UserRole[]
  redirectTo: string
}

// Route definitions by role
const ROUTES_BY_ROLE: Record<UserRole, string[]> = {
  patient: ['/patient'],
  reception: ['/reception'],
  doctor: ['/doctor'],
  lab: ['/lab'],
  pharmacy: ['/pharmacy'],
  admin: ['/admin'],
}

/**
 * Creates a Supabase server client from cookies.
 * In Next.js 16 `cookies()` is async and must be awaited.
 * Intentionally untyped against `Database` to avoid strict
 * generic inference that can collapse query types to `never`.
 */
export async function getSupabaseServerClient() {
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
            // Cookie writes are only permitted in Server Actions / Route Handlers.
          }
        },
      },
    }
  )
}

/**
 * Gets the authenticated user and their role from Supabase.
 * Returns null if not authenticated or if the role cannot be determined.
 */
export async function authenticateUser(): Promise<AuthenticatedUser | null> {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
  if (!configured) return null

  const supabase = await getSupabaseServerClient()
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    return null
  }

  // Get role from the `patients` table
  const { data: patientData } = await supabase
    .from('patients')
    .select('role')
    .eq('user_id', authUser.id)
    .maybeSingle()

  if (!patientData) {
    return null
  }

  const role = patientData.role as UserRole
  if (!ROUTES_BY_ROLE[role]) {
    return null
  }

  return {
    id: authUser.id,
    email: authUser.email ?? null,
    role,
    userMetadata: authUser.user_metadata,
  }
}

/**
 * Validates the session and returns user info.
 * Use in Server Actions and route handlers.
 */
export async function validateSession(): Promise<AuthenticatedUser | null> {
  return authenticateUser()
}

/**
 * Determines the redirect destination based on user role.
 */
export function getRoleBasedRedirect(role: UserRole): string {
  const routes = ROUTES_BY_ROLE[role]
  return routes?.[0] ?? '/login'
}

/**
 * Checks if a role is allowed to access a route.
 */
export function isRoleAllowedForRoute(role: UserRole, path: string): boolean {
  const allowedRoutes = ROUTES_BY_ROLE[role] ?? []
  return allowedRoutes.some((route) => path.startsWith(route))
}

/**
 * Creates middleware-like protection for Server Components.
 * Returns { user, error } — redirect to login or role-based portal if needed.
 */
export async function protectRoute(
  allowedRoles: UserRole[]
): Promise<{ user: AuthenticatedUser | null; error: string | null }> {
  const user = await authenticateUser()

  if (!user) {
    return { user: null, error: 'Not authenticated' }
  }

  if (!allowedRoles.includes(user.role)) {
    const redirectTo = getRoleBasedRedirect(user.role)
    return { user: null, error: `Redirect: ${redirectTo}` }
  }

  return { user, error: null }
}

/**
 * Gets the current user, throwing a redirectable error on unauthenticated access.
 * Used in protected pages.
 */
export async function getUser(
  requiredRoles: UserRole[] = ['patient', 'reception', 'doctor', 'lab', 'pharmacy', 'admin']
): Promise<AuthenticatedUser> {
  const result = await protectRoute(requiredRoles)

  if (result.error && result.error.startsWith('Redirect:')) {
    const redirectTo = result.error.replace('Redirect:', '').trim()
    throw new Error(redirectTo)
  }

  if (!result.user) {
    throw new Error(result.error ?? 'Authentication required')
  }

  return result.user
}

/**
 * Middleware for App Router pages.
 * Use in layout.tsx or page.tsx to protect routes.
 */
export async function middlewareProtectRoute(
  allowedRoles: UserRole[],
  onUnauthorized?: (redirectTo: string) => never
): Promise<AuthenticatedUser | null> {
  const user = await authenticateUser()

  if (!user) {
    onUnauthorized?.('/login')
    return null
  }

  if (!allowedRoles.includes(user.role)) {
    onUnauthorized?.(getRoleBasedRedirect(user.role))
    return null
  }

  return user
}

/**
 * Gets a user's role from the `patients` table.
 */
export async function getUserByRole(
  userId: string
): Promise<{ role: UserRole; name?: string } | null> {
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase.from('patients').select('role, name').eq('user_id', userId).maybeSingle()
  if (!data) return null
  return {
    role: data.role as UserRole,
    name: data.name as string | undefined,
  }
}

/**
 * Next.js 16 Proxy entry point (replaces `middleware`).
 * Runs before portal routes render and enforces role-aware access:
 * - Unauthenticated visitors are sent to /login.
 * - Authenticated users whose role does not match the portal are
 *   redirected to their own role portal.
 * Optimistic checks only; full enforcement also happens in each page.
 */
export async function proxy(request: NextRequest) {
  // Demo mode (no Supabase env vars): pass through so the sample portals render
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
  if (!configured) {
    return NextResponse.next()
  }

  const user = await authenticateUser()
  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const { pathname } = new URL(request.url)
  if (!isRoleAllowedForRoute(user.role, pathname)) {
    return NextResponse.redirect(new URL(getRoleBasedRedirect(user.role), request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/patient/:path*',
    '/reception/:path*',
    '/doctor/:path*',
    '/lab/:path*',
    '/pharmacy/:path*',
    '/admin/:path*',
    '/attendance/:path*',
  ],
}

/**
 * Creates an audit log entry.
 */
export async function logAuditAction(
  action: string,
  tableName: string,
  recordId: string,
  userRole: UserRole,
  oldValues?: Record<string, unknown>,
  newValues?: Record<string, unknown>
): Promise<void> {
  const supabase = await getSupabaseServerClient()
  await supabase.from('audit_logs').insert({
    action,
    table_name: tableName,
    record_id: recordId,
    old_values: oldValues,
    new_values: newValues,
    role_at_time: userRole,
  })
}
