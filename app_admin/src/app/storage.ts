import { InjectionToken } from '@angular/core';

// Lets classes ask for browser storage, and lets tests swap in a fake one.
export const BROWSER_STORAGE = new InjectionToken<Storage>('Browser Storage', {
  providedIn: 'root',
  factory: () => localStorage
});
