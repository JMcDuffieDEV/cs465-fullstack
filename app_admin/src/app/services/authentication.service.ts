import { Inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from '../models/auth-response';
import { User } from '../models/user';
import { BROWSER_STORAGE } from '../storage';
import { TripDataService } from './trip-data.service';

const TOKEN_KEY = 'travlr-token';

// Reads the middle part of a token, which holds the user details and expiry time.
const readPayload = (token: string) => {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
};

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  constructor(
    @Inject(BROWSER_STORAGE) private storage: Storage,
    private tripDataService: TripDataService
  ) {}

  public getToken(): string {
    return this.storage.getItem(TOKEN_KEY) ?? '';
  }

  public saveToken(token: string): void {
    this.storage.setItem(TOKEN_KEY, token);
  }

  public logout(): void {
    this.storage.removeItem(TOKEN_KEY);
  }

  // Logged in means we hold a token that has not expired. This only decides what
  // to show; the server checks the signature on every protected request.
  public isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    try {
      return readPayload(token).exp > Date.now() / 1000;
    } catch {
      return false;
    }
  }

  public getCurrentUser(): User | null {
    if (!this.isLoggedIn()) {
      return null;
    }
    const { email, name } = readPayload(this.getToken());
    return { email, name };
  }

  public login(email: string, password: string): Observable<AuthResponse> {
    return this.tripDataService
      .login(email, password)
      .pipe(tap((response) => this.saveToken(response.token)));
  }

  public register(user: User, password: string): Observable<AuthResponse> {
    return this.tripDataService
      .register(user, password)
      .pipe(tap((response) => this.saveToken(response.token)));
  }
}
