import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthenticationService } from '../services/authentication.service';
import { API_URL } from '../services/trip-data.service';

// Adds the login token to every call to our API, so no service has to do it itself.
export const jwtInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthenticationService);
  const router = inject(Router);

  // Never send the token to another site, and login itself does not need one.
  const isAuthCall = [`${API_URL}/login`, `${API_URL}/register`].includes(request.url);
  if (isAuthCall || !request.url.startsWith(`${API_URL}/`)) {
    return next(request);
  }

  const authRequest = auth.isLoggedIn()
    ? request.clone({ setHeaders: { Authorization: `Bearer ${auth.getToken()}` } })
    : request;

  return next(authRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      // The server no longer accepts our token, so ask the user to log in again.
      if (error.status === 401) {
        auth.logout();
        router.navigate(['login']);
      }
      return throwError(() => error);
    })
  );
};
