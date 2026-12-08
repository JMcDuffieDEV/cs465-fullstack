import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Trip } from '../models/trip';

// All calls to the Express API go through this service.
@Injectable({ providedIn: 'root' })
export class TripDataService {
  private url = 'http://localhost:3000/api/trips';

  constructor(private http: HttpClient) {}

  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(this.url);
  }

  // The API returns a list holding the one matching trip.
  getTrip(tripCode: string): Observable<Trip[]> {
    return this.http.get<Trip[]>(`${this.url}/${encodeURIComponent(tripCode)}`);
  }

  addTrip(trip: Trip): Observable<Trip> {
    return this.http.post<Trip>(this.url, trip);
  }

  updateTrip(trip: Trip): Observable<Trip> {
    return this.http.put<Trip>(`${this.url}/${encodeURIComponent(trip.code)}`, trip);
  }

  deleteTrip(tripCode: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${encodeURIComponent(tripCode)}`);
  }
}
