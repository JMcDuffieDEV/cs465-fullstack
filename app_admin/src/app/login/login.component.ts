import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  formError = '';
  credentials = { email: '', password: '' };

  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private changes: ChangeDetectorRef
  ) {}

  public onLoginSubmit(): void {
    this.formError = '';
    const { email, password } = this.credentials;
    if (!email.trim() || !password.trim()) {
      this.formError = 'All fields are required, please try again';
      return;
    }

    this.authenticationService.login(email, password).subscribe({
      next: () => this.router.navigate(['']),
      error: (error) => {
        this.formError = error.error?.message ?? 'Could not log in. Is the Express server running?';
        this.changes.markForCheck();
      }
    });
  }
}
