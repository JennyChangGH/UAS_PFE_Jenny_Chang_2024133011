import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, PrivilegeFlags } from './auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) return router.parseUrl('/login');
  try {
    await auth.loadMenus();
  } catch {
    auth.logout();
    return false;
  }
  return true;
};

export const can =
  (url: string, action: keyof PrivilegeFlags = 'read'): CanActivateFn =>
  () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    return auth.privilegeFor(url)?.[action] ? true : router.parseUrl('/forbidden');
  };
