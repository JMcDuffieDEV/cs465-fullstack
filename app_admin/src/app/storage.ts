import { InjectionToken } from '@angular/core';

// The app gets browser storage through this, so tests can swap in a fake one.
export const BROWSER_STORAGE = new InjectionToken<Storage>('Browser Storage', {
  providedIn: 'root',
  factory: () => localStorage
});
