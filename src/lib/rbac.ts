import { getCurrentUser, getAuthToken } from './auth';

export enum UserRole {
  Superadmin = 'Superadmin',
  Customer = 'Customer',
  InsuranceProvider = 'InsuranceProvider',
  AccomodationOwner = 'AccomodationOwner',
  FlightAirline = 'FlightAirline',
  TourPackageVendor = 'TourPackageVendor',
  RentalVendor = 'RentalVendor',
}

// UPDATE: Izinkan semua role yang ada di enum untuk mengakses aplikasi
const ALLOWED_ROLES: string[] = Object.values(UserRole);

export function isAuthenticated(): boolean {
  const token = getAuthToken();
  const user = getCurrentUser();
  if (token && user && user.exp) {
    return Date.now() < user.exp * 1000;
  }
  return !!(token && user);
}

export function hasRole(role: string): boolean {
  const user = getCurrentUser();
  return user?.role === role;
}

export function isAllowedToAccess(): boolean {
  const user = getCurrentUser();
  if (!user || !user.role) return false;
  return ALLOWED_ROLES.includes(user.role);
}

// Helper baru untuk mengecek akses ke modul Insurance
export function isInsuranceModuleAllowed(): boolean {
    const user = getCurrentUser();
    if (!user || !user.role) return false;
    const insuranceRoles = [UserRole.Superadmin, UserRole.Customer, UserRole.InsuranceProvider];
    return insuranceRoles.includes(user.role as UserRole);
}
