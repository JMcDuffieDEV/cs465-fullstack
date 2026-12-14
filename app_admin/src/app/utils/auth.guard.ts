import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

// Sends logged-out visitors to the login page, even if they type the add or edit address.
export const authGuard: CanActivateFn = () =>
  inject(AuthenticationService).isLoggedIn() || inject(Router).createUrlTree(['login']);
