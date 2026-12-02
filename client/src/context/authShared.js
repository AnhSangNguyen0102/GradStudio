import { createContext } from 'react';

export const ROLE_LANDING_PATHS = {
  customer: '/lich-chup-cua-toi',
  admin: '/admin/tu-van',
  staff: '/staff/jobs',
  superadmin: '/superadmin/accounts',
};

/**
 * Resolve the role-based home route defined in CLAUDE.md and docs/api/01-auth.md.
 * @param {string | undefined | null} role
 */
export function getLandingPath(role) {
  return ROLE_LANDING_PATHS[role] || '/';
}

export const AuthContext = createContext(null);
