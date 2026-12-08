import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { trips } from '../data/trips';
import { TripDataService } from '../services/trip-data.service';
import { EditTripComponent } from './edit-trip.component';

describe('EditTripComponent', () => {
  let service: jasmine.SpyObj<TripDataService>;

  beforeEach(() => {
    service = jasmine.createSpyObj<TripDataService>('TripDataService', ['getTrip', 'updateTrip']);
    TestBed.configureTestingModule({
      imports: [EditTripComponent],
      providers: [provideRouter([]), { provide: TripDataService, useValue: service }]
    });
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  it('loads the mock trip into the form and saves a change', () => {
    localStorage.setItem('tripCode', 'GALR210315');
    service.getTrip.and.returnValue(of([trips[0]]));
    service.updateTrip.and.returnValue(of(trips[0]));
    const fixture = TestBed.createComponent(EditTripComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(component.editForm.value.name).toBe('Gale Reef');
    expect(component.editForm.value.start).toBe('2026-03-15');

    component.editForm.patchValue({ perPerson: '849.00' });
    component.onSubmit();
    expect(service.updateTrip).toHaveBeenCalledWith(jasmine.objectContaining({ perPerson: '849.00' }));
  });
});
