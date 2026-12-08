import { Trip } from '../models/trip';

// Mock data for the component tests, copied from data/trips.json.
export const trips: Trip[] = [
  {
    "code": "GALR210315",
    "name": "Gale Reef",
    "length": "4 nights / 5 days",
    "start": "2026-03-15T00:00:00Z",
    "resort": "Emerald Bay, Gale Reef Resort",
    "perPerson": "799.00",
    "image": "reef1.jpg",
    "description": "<p>Gale Reef: Sed et augue lorem. In sit amet placerat arcu. Mauris volutpat ipsum ac justo mollis vel vestibulum orci gravida. Vestibulum sit amet porttitor odio. Nulla facilisi. Fusce at pretium felis.</p><p>Sed consequat libero ut turpis venenatis ut aliquam risus semper. Etiam convallis mi vel risus pretium sodales. Etiam nunc lorem ullamcorper vitae laoreet.</p>"
  },
  {
    "code": "DAWR210621",
    "name": "Dawson's Reef",
    "length": "5 nights / 6 days",
    "start": "2026-06-21T00:00:00Z",
    "resort": "Blue Lagoon, Dawson's Reef Resort",
    "perPerson": "1199.00",
    "image": "reef2.jpg",
    "description": "<p>Dawson's Reef: Integer magna leo, posuere et dignissim vitae, porttitor at odio. Pellentesque a metus nec magna placerat volutpat. Nunc nisi mi, elementum sit amet aliquet quis, tristique quis nisl. Curabitur odio lacus, blandit ut hendrerit</p><p>vulputate, vulputate at est. Morbi aliquet viverra metus eu consectetur. In lorem dui, elementum sit amet convallis ac, tincidunt vel sapien.</p>"
  },
  {
    "code": "CLAR211010",
    "name": "Claire's Reef",
    "length": "4 nights / 5 days",
    "start": "2026-10-10T00:00:00Z",
    "resort": "Coral Cove, Claire's Reef Resort",
    "perPerson": "999.00",
    "image": "reef3.jpg",
    "description": "<p>Claire's Reef: Donec sed felis risus. Nulla facilisi. Donec a orci tellus, et auctor odio. Fusce ac orci nibh, quis semper arcu. Cras orci neque, euismod et accumsan ac, sagittis molestie lorem. Proin odio sapien, elementum at tempor non.</p><p>Vulputate eget libero. In hac habitasse platea dictumst. Integer purus justo, egestas eu consectetur eu, cursus in tortor. Quisque nec nunc ac mi ultrices iaculis.</p>"
  }
];
