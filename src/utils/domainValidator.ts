export const DOMAIN_RESTRICTED_MESSAGE =
  'Access restricted. Please login using your official domain email.';

export type UserRole = 'Admin' | 'User';

export function normalizeEmail(email: string | null | undefined): string {
  if (!email) {
    return '';
  }
  return email.trim().toLowerCase();
}

export function getAllowedDomain(overrideDomain?: string): string {
  const configured =
    overrideDomain ?? process.env.EXPO_PUBLIC_ALLOWED_DOMAIN ?? 'hbplus.fit';
  return configured.trim().toLowerCase().replace(/^@+/, '');
}

export function isEmailInAllowedDomain(
  email: string | null | undefined,
  allowedDomain: string = getAllowedDomain()
): boolean {
  const normalized = normalizeEmail(email);
  const targetDomain = allowedDomain.trim().toLowerCase().replace(/^@+/, '');

  if (!normalized || !targetDomain) {
    return false;
  }

  const parts = normalized.split('@');
  if (parts.length !== 2) {
    return false;
  }

  const [localPart, domainPart] = parts;
  if (!localPart || localPart.length === 0 || domainPart !== targetDomain) {
    return false;
  }

  return normalized.endsWith(`@${targetDomain}`);
}

export function resolveInitialRole(
  email: string | null | undefined,
  adminEmailsCsv: string = process.env.EXPO_PUBLIC_ADMIN_EMAILS ?? ''
): UserRole {
  const normalized = normalizeEmail(email);
  const adminList = adminEmailsCsv
    .split(',')
    .map((entry) => normalizeEmail(entry))
    .filter((entry) => entry.length > 0);

  return adminList.includes(normalized) ? 'Admin' : 'User';
}
