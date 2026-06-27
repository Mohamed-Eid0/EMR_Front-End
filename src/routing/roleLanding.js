/* Single source of truth for "where does this role belong?".
   Used by ProtectedRoute (bounce on forbidden), the post-login redirect, and
   the catch-all 404 route — never let an authed user land on an empty page. */

export const ROLE_LANDING = {
  admin: '/admin',
  doctor: '/doctor',
  receptionist: '/reception',
  assistant: '/assistant',
  data_entry: '/data-entry',
};

export const roleLanding = (role) => ROLE_LANDING[role] || '/login';
