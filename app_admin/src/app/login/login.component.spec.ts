import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthenticationService } from '../services/authentication.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let service: jasmine.SpyObj<AuthenticationService>;

  beforeEach(() => {
    service = jasmine.createSpyObj<AuthenticationService>('AuthenticationService', ['login']);
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthenticationService, useValue: service }]
    });
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  const create = (email: string, password: string) => {
    const component = TestBed.createComponent(LoginComponent).componentInstance;
    component.credentials = { email, password };
    component.onLoginSubmit();
    return component;
  };

  it('requires both fields', () => {
    for (const [email, password] of [['', ''], ['a@example.com', ''], ['', 'secret-word']]) {
      expect(create(email, password).formError).toContain('required');
    }
    expect(service.login).not.toHaveBeenCalled();
  });

  it('opens the trip list after logging in', () => {
    service.login.and.returnValue(of({ token: 't' }));
    create('a@example.com', 'secret-word');
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['']);
  });

  it('shows the server message when login fails', () => {
    service.login.and.returnValue(
      throwError(() => ({ error: { message: 'Incorrect email or password' } }))
    );
    expect(create('a@example.com', 'wrong').formError).toBe('Incorrect email or password');
    expect(TestBed.inject(Router).navigate).not.toHaveBeenCalled();
  });
});
