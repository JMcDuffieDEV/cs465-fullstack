import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { tripFormFields } from '../models/trip-form';
import { TripDataService } from '../services/trip-data.service';

@Component({
  selector: 'app-add-trip',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './add-trip.component.html',
  styleUrl: './add-trip.component.css'
})
export class AddTripComponent implements OnInit {
  public addForm!: FormGroup;
  submitted = false;
  message = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private tripDataService: TripDataService,
    private changes: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.addForm = this.formBuilder.group(tripFormFields());
  }

  public onSubmit(): void {
    this.submitted = true;
    this.message = '';
    if (this.addForm.invalid) {
      return;
    }
    this.tripDataService.addTrip(this.addForm.value).subscribe({
      next: () => this.router.navigate(['']),
      error: (error) => {
        this.message = error.error?.message ?? 'Could not add the trip.';
        this.changes.markForCheck();
      }
    });
  }

  // Short name for the form fields, used by the template.
  get f() { return this.addForm.controls; }
}
