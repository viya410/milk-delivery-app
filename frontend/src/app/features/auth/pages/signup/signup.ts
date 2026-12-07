import { Component, inject, signal } from '@angular/core';

import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

import { Router, RouterLink } from '@angular/router';

import { CommonModule } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatIconModule,
  ],
  templateUrl: './signup.html',
  styleUrl: './signup.scss',
})
export class Signup {\n  private readonly passwordRules = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$/;\n\n  private readonly passwordsMatch = (control: AbstractControl): ValidationErrors | null => {\n    const password = control.get('password')?.value;\n    const confirmation = control.get('confirmPassword')?.value;\n    return !confirmation || password === confirmation ? null : { passwordMismatch: true };\n  };
  private readonly router = inject(Router);

  private readonly fb = inject(FormBuilder);

  private readonly authService = inject(AuthService);

  loading = false;

  accountType = signal<'customer' | 'delivery-partner'>('customer');

  setAccountType(type: 'customer' | 'delivery-partner'): void {
    this.accountType.set(type);
    const emailControl = this.signupForm.controls.email;
    emailControl.setValidators(type === 'delivery-partner'
      ? [Validators.required, Validators.email]
      : [Validators.email]);
    emailControl.updateValueAndValidity();
  }

  hidePassword = signal(true);

  hideConfirmPassword = signal(true);

  signupForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],

    mobileNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],

    email: ['', [Validators.email]],

    password: ['', [Validators.required, Validators.pattern(this.passwordRules)]],

    confirmPassword: ['', Validators.required],

    termsAccepted: [false, Validators.requiredTrue],
  });

  submit(): void {
    /*
     * Prevent duplicate requests
     * from double-clicking the button.
     */
    if (this.loading) {
      return;
    }

    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();

      return;
    }

    const formValue = this.signupForm.getRawValue();

    if (formValue.password !== formValue.confirmPassword) {
      alert('Passwords do not match');

      return;
    }

    const payload = {
      fullName: formValue.fullName.trim(),

      phoneNumber: formValue.mobileNumber.trim(),

      email: formValue.email.trim(),

      password: formValue.password,
    };

    /*
     * Disable button immediately
     * before starting HTTP request.
     */
    this.loading = true;

    const registration = this.accountType() === 'delivery-partner'
      ? this.authService.registerDeliveryPartner(payload)
      : this.authService.register(payload);

    registration.subscribe({
      next: (response) => {
        /*
         * HTTP request completed
         */
        this.loading = false;

        console.log(response);

        alert(this.accountType() === 'delivery-partner'
          ? 'Delivery partner account created. Please log in to continue.'
          : 'Account created successfully');

        this.router.navigate(['/auth/login']);
      },

      error: (error) => {
        /*
         * HTTP request failed.
         * Enable button again so
         * the user can retry.
         */
        this.loading = false;

        console.error(error);

        const message = error?.status === 0\n          ? 'Unable to reach RK Farms. Check your internet connection and try again.'\n          : (error?.error?.message ?? error?.error ?? 'Signup failed. Please try again.');\n        alert(message);
      },
    });
  }
}
