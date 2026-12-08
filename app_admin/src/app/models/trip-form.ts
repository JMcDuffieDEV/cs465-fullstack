import { Validators } from '@angular/forms';

// Form fields shared by the add and edit screens. The patterns match the database schema.
export const tripFormFields = () => ({
  code: ['', [Validators.required, Validators.pattern(/^[A-Z]{4}\d{6}$/)]],
  name: ['', Validators.required],
  length: ['', Validators.required],
  start: ['', Validators.required],
  resort: ['', Validators.required],
  perPerson: ['', [Validators.required, Validators.pattern(/^\d+(\.\d{2})?$/)]],
  image: ['', [Validators.required, Validators.pattern(/\.(jpe?g|png|gif|webp)$/i)]],
  description: ['', Validators.required]
});
