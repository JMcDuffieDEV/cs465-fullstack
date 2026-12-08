import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { trips } from '../data/trips';
import { TripDataService } from '../services/trip-data.service';
import { AddTripComponent } from './add-trip.component';

describe('AddTripComponent', () => {
  let service: jasmine.SpyObj<TripDataService>;

  beforeEach(() => {
    service = jasmine.createSpyObj<TripDataService>('TripDataService', ['addTrip']);
    TestBed.configureTestingModule({
      imports: [AddTripComponent],
      providers: [provideRouter([]), { provide: TripDataService, useValue: service }]
    });
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  it('sends a trip only when the form is valid', () => {
    service.addTrip.and.returnValue(of(trips[0]));
    const fixture = TestBed.createComponent(AddTripComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.onSubmit();
    expect(service.addTrip).not.toHaveBeenCalled();

    component.addForm.patchValue({ ...trips[0], start: '2026-03-15' });
    component.onSubmit();
    expect(service.addTrip).toHaveBeenCalled();
  });
});
