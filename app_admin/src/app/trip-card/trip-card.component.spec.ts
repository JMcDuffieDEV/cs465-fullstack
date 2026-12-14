import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { mockToken } from '../data/mock-token';
import { trips } from '../data/trips';
import { TripDataService } from '../services/trip-data.service';
import { TripCardComponent } from './trip-card.component';

describe('TripCardComponent', () => {
  let service: jasmine.SpyObj<TripDataService>;

  afterEach(() => localStorage.removeItem('travlr-token'));

  beforeEach(() => {
    localStorage.setItem('travlr-token', mockToken());
    service = jasmine.createSpyObj<TripDataService>('TripDataService', ['deleteTrip']);
    TestBed.configureTestingModule({
      imports: [TripCardComponent],
      providers: [provideRouter([]), { provide: TripDataService, useValue: service }]
    });
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  const create = () => {
    const fixture = TestBed.createComponent(TripCardComponent);
    fixture.componentRef.setInput('trip', trips[0]);
    fixture.detectChanges();
    return fixture;
  };

  it('shows the mock trip details', () => {
    const text = create().nativeElement.textContent;

    expect(text).toContain('Gale Reef');
    expect(text).toContain('$799.00');
  });

  it('shows Edit and Delete only when logged in', () => {
    expect(create().nativeElement.querySelectorAll('button').length).toBe(2);

    localStorage.removeItem('travlr-token');
    expect(create().nativeElement.querySelectorAll('button').length).toBe(0);
  });

  it('saves the trip code and opens the edit screen', () => {
    create().componentInstance.editTrip(trips[0]);

    expect(localStorage.getItem('tripCode')).toBe('GALR210315');
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['edit-trip']);
  });

  it('deletes only after the user confirms', () => {
    service.deleteTrip.and.returnValue(of(undefined));
    const confirmSpy = spyOn(window, 'confirm').and.returnValue(false);
    const card = create().componentInstance;

    card.deleteTrip(trips[0]);
    expect(service.deleteTrip).not.toHaveBeenCalled();

    confirmSpy.and.returnValue(true);
    card.deleteTrip(trips[0]);
    expect(service.deleteTrip).toHaveBeenCalledWith('GALR210315');
  });
});
