import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";

/**
 * Get current user session (server-side)
 */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user;
}

/**
 * Require authentication - redirect to signin if not authenticated
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/signin");
  }
  return user;
}

/**
 * Check if user has a specific role
 */
export function hasRole(userRoles: UserRole[], requiredRole: UserRole): boolean {
  return userRoles.includes(requiredRole);
}

/**
 * Check if user has any of the specified roles
 */
export function hasAnyRole(userRoles: UserRole[], requiredRoles: UserRole[]): boolean {
  return requiredRoles.some(role => userRoles.includes(role));
}

/**
 * Require specific role - redirect if user doesn't have it
 */
export async function requireRole(requiredRole: UserRole) {
  const user = await requireAuth();

  if (!hasRole(user.roles, requiredRole)) {
    redirect("/dashboard");
  }

  return user;
}

/**
 * Require instructor role
 */
export async function requireInstructor() {
  return requireRole(UserRole.INSTRUCTOR);
}

/**
 * Require admin role
 */
export async function requireAdmin() {
  return requireRole(UserRole.ADMIN);
}

/**
 * Check if user is authenticated (client-side helper)
 */
export function isAuthenticated(user: any): boolean {
  return !!user;
}

/**
 * Check if user is instructor
 */
export function isInstructor(user: any): boolean {
  return user?.roles?.includes(UserRole.INSTRUCTOR) || false;
}

/**
 * Check if user is admin
 */
export function isAdmin(user: any): boolean {
  return user?.roles?.includes(UserRole.ADMIN) || false;
}

/**
 * Check if user is student
 */
export function isStudent(user: any): boolean {
  return user?.roles?.includes(UserRole.STUDENT) || false;
}
