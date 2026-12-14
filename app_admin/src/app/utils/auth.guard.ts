import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

// Keeps logged-out visitors off the add and edit screens, even by typed address.
export const authGuard: CanActivateFn = () =>
  inject(AuthenticationService).isLoggedIn() || inject(Router).createUrlTree(['login']);
