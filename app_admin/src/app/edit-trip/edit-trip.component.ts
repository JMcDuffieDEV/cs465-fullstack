import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { tripFormFields } from '../models/trip-form';
import { TripDataService } from '../services/trip-data.service';

@Component({
  selector: 'app-edit-trip',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './edit-trip.component.html',
  styleUrl: './edit-trip.component.css'
})
export class EditTripComponent implements OnInit {
  public editForm!: FormGroup;
  submitted = false;
  message = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private tripDataService: TripDataService,
    private changes: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // The trip card saved the code of the trip to edit.
    const tripCode = localStorage.getItem('tripCode');
    if (!tripCode) {
      this.router.navigate(['']);
      return;
    }

    this.editForm = this.formBuilder.group(tripFormFields());

    this.tripDataService.getTrip(tripCode).subscribe({
      next: (trips) => {
        // The date picker needs YYYY-MM-DD, but the database sends a full timestamp.
        this.editForm.patchValue({ ...trips[0], start: trips[0].start.slice(0, 10) });
        this.changes.markForCheck();
      },
      error: (error) => {
        this.message = error.error?.message ?? 'Could not load the trip.';
        this.changes.markForCheck();
      }
    });
  }

  public onSubmit(): void {
    this.submitted = true;
    this.message = '';
    if (this.editForm.invalid) {
      return;
    }
    this.tripDataService.updateTrip(this.editForm.value).subscribe({
      next: () => this.router.navigate(['']),
      error: (error) => {
        this.message = error.error?.message ?? 'Could not save the trip.';
        this.changes.markForCheck();
      }
    });
  }

  // Short name for the form fields, used by the template.
  get f() { return this.editForm.controls; }
}
