import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const roles = route.data['roles'] as string[] | undefined;
  if (!roles?.length) return true;
  const hasRole = roles.some((r) => auth.hasRole(r));
  if (hasRole) return true;
  if (auth.hasRole('ROLE_ADMIN')) router.navigate(['/admin']);
  else router.navigate(['/user']);
  return false;
};
