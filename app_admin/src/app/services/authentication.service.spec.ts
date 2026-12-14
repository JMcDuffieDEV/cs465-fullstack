import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { mockToken } from '../data/mock-token';
import { authGuard } from '../utils/auth.guard';
import { jwtInterceptor } from '../utils/jwt.interceptor';
import { AuthenticationService } from './authentication.service';
import { API_URL } from './trip-data.service';

describe('Login security', () => {
  let auth: AuthenticationService;
  let http: HttpClient;
  let server: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting()
      ]
    });
    auth = TestBed.inject(AuthenticationService);
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  afterEach(() => {
    server.verify();
    localStorage.clear();
  });

  const guard = () =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );

  it('is logged out with no token, a broken token or an expired token', () => {
    expect(auth.isLoggedIn()).toBeFalse();
    auth.saveToken('not-a-token');
    expect(auth.isLoggedIn()).toBeFalse();
    auth.saveToken(mockToken(-60));
    expect(auth.isLoggedIn()).toBeFalse();
    expect(auth.getCurrentUser()).toBeNull();
  });

  it('saves the token after a successful login', () => {
    const token = mockToken();
    auth.login('tester@example.com', 'secret-word').subscribe();
    const request = server.expectOne(`${API_URL}/login`);
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({ token });

    expect(auth.isLoggedIn()).toBeTrue();
    expect(auth.getCurrentUser()).toEqual({ email: 'tester@example.com', name: 'Tester' });
  });

  it('does not keep a customer token on the admin site', () => {
    let message = '';
    auth.login('customer@example.com', 'secret-word')
      .subscribe({ error: (e) => (message = e.error.message) });
    server.expectOne(`${API_URL}/login`).flush({ token: mockToken(3600, 'customer') });

    expect(message).toBe('This account is not an administrator');
    expect(auth.getToken()).toBe('');
  });

  it('stays logged out after a failed login', () => {
    auth.login('tester@example.com', 'wrong').subscribe({ error: () => {} });
    server.expectOne(`${API_URL}/login`).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBeFalse();
  });

  it('sends the token to our API only', () => {
    auth.saveToken(mockToken());
    http.put(`${API_URL}/trips/GALR210315`, {}).subscribe();
    http.get('https://example.com/data').subscribe();

    const ours = server.expectOne(`${API_URL}/trips/GALR210315`);
    expect(ours.request.headers.get('Authorization')).toBe(`Bearer ${auth.getToken()}`);
    const theirs = server.expectOne('https://example.com/data');
    expect(theirs.request.headers.has('Authorization')).toBeFalse();
    ours.flush({});
    theirs.flush({});
  });

  it('logs out and opens the login screen when the API answers 401', () => {
    auth.saveToken(mockToken());
    http.delete(`${API_URL}/trips/GALR210315`).subscribe({ error: () => {} });
    server.expectOne(`${API_URL}/trips/GALR210315`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.getToken()).toBe('');
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['login']);
  });

  it('guards the add and edit screens', () => {
    expect(guard() instanceof UrlTree).toBeTrue();
    auth.saveToken(mockToken());
    expect(guard()).toBeTrue();
  });
});
