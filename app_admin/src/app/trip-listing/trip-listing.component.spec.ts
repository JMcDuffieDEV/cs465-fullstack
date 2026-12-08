import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { trips } from '../data/trips';
import { TripDataService } from '../services/trip-data.service';
import { TripListingComponent } from './trip-listing.component';

describe('TripListingComponent', () => {
  let service: jasmine.SpyObj<TripDataService>;

  beforeEach(() => {
    service = jasmine.createSpyObj<TripDataService>('TripDataService', ['getTrips']);
    TestBed.configureTestingModule({
      imports: [TripListingComponent],
      providers: [provideRouter([]), { provide: TripDataService, useValue: service }]
    });
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  it('shows one card for each mock trip', () => {
    service.getTrips.and.returnValue(of(trips));
    const fixture = TestBed.createComponent(TripListingComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-trip-card').length).toBe(trips.length);
    expect(fixture.nativeElement.textContent).toContain('There are 3 trips available.');
  });
});
