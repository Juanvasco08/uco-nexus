import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import type { UserRole } from '../models/user.model';
import { AuthService } from '../services/auth.service';

export const roleGuard = (allowed: UserRole): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const role = auth.role();

  if (!role) return router.createUrlTree(['/login']);

  return role === allowed ? true : router.createUrlTree([`/${role}`]);
};