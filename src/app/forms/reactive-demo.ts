import { JsonPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { delay, map, of } from 'rxjs';

@Component({
  selector: 'app-reactive-demo',
  imports: [ReactiveFormsModule, JsonPipe],
  template: `
    <section class="lesson">
      <div class="lesson-copy">
        <p class="eyebrow">Reactive forms</p>
        <h2>TypeScript owns the form tree.</h2>
        <p>
          See typed controls, nested groups, form arrays, sync and async validators,
          cross-field validation, enable and disable, patching, resetting, and derived state.
        </p>
        <div class="concept-list" aria-label="Reactive form concepts">
          <span>Typed controls</span>
          <span>FormGroup</span>
          <span>FormArray</span>
          <span>Async validators</span>
          <span>valueChanges</span>
        </div>
      </div>

      <form [formGroup]="profileForm" (ngSubmit)="submit()" novalidate>
        <div class="form-grid">
          <label>
            Username with async validator
            <input formControlName="username" placeholder="try angular" />
            @if (username.pending) {
              <small>Checking availability...</small>
            } @else if (username.touched && username.hasError('taken')) {
              <small>This username is already taken.</small>
            } @else if (username.touched && username.invalid) {
              <small>Use at least 3 characters.</small>
            }
          </label>

          <label>
            Email
            <input type="email" formControlName="email" />
            @if (email.touched && email.invalid) {
              <small>Enter a valid email.</small>
            }
          </label>

          <label>
            Age
            <input type="number" formControlName="age" />
            @if (age.touched && age.invalid) {
              <small>Age must be between 13 and 120.</small>
            }
          </label>

          <label>
            Notification mode
            <select formControlName="notification">
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="none">None</option>
            </select>
          </label>

          <fieldset formGroupName="passwords">
            <legend>Cross-field validation</legend>
            <label>
              Password
              <input type="password" formControlName="password" />
            </label>
            <label>
              Confirm password
              <input type="password" formControlName="confirm" />
            </label>
            @if (passwords.touched && passwords.hasError('mismatch')) {
              <small>Passwords must match.</small>
            }
          </fieldset>

          <fieldset formGroupName="address">
            <legend>Nested address group</legend>
            <label>
              City
              <input formControlName="city" />
            </label>
            <label>
              Country
              <input formControlName="country" />
            </label>
          </fieldset>

          <label class="inline wide">
            <input type="checkbox" formControlName="hasCoupon" />
            I have a coupon code
          </label>

          <label>
            Coupon code
            <input formControlName="coupon" placeholder="LEARN20" />
            @if (coupon.disabled) {
              <small>Enable the checkbox to edit this disabled control.</small>
            }
          </label>
        </div>

        <section class="array-panel" formArrayName="skills">
          <div class="section-head">
            <div>
              <h3>FormArray skills</h3>
              <p>Add, remove, and validate repeated controls.</p>
            </div>
            <button type="button" class="secondary" (click)="addSkill()">Add skill</button>
          </div>

          @for (skill of skills.controls; track $index; let i = $index) {
            <div class="array-row one-field">
              <input [formControlName]="i" placeholder="Angular forms" />
              <button type="button" class="secondary" (click)="removeSkill(i)" [disabled]="skills.length === 1">
                Remove
              </button>
            </div>
          }
        </section>

        <div class="actions">
          <button type="submit" [disabled]="profileForm.invalid || profileForm.pending">Submit valid form</button>
          <button type="button" class="secondary" (click)="patchReactive()">Patch sample</button>
          <button type="button" class="secondary" (click)="resetReactive()">Reset</button>
        </div>
      </form>

      <aside class="debug">
        <h3>Derived summary</h3>
        <p>{{ summary() }}</p>
        <h3>Live state</h3>
        <p>Status: {{ profileForm.status }} | Dirty: {{ profileForm.dirty }} | Touched: {{ profileForm.touched }}</p>
        <pre>{{ profileForm.getRawValue() | json }}</pre>
        <h3>Last submit</h3>
        <pre>{{ submittedValue | json }}</pre>
      </aside>
    </section>
  `,
})
export class ReactiveDemo {
  private readonly fb = inject(FormBuilder).nonNullable;
  submittedValue: unknown = null;

  profileForm = this.fb.group({
    username: this.fb.control('', {
      validators: [Validators.required, Validators.minLength(3)],
      asyncValidators: [this.usernameAvailable()],
      updateOn: 'blur',
    }),
    email: ['', [Validators.required, Validators.email]],
    age: [18, [Validators.required, Validators.min(13), Validators.max(120)]],
    notification: this.fb.control<'email' | 'sms' | 'none'>('email'),
    passwords: this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirm: ['', Validators.required],
      },
      { validators: [this.passwordsMatch] },
    ),
    address: this.fb.group({
      city: ['Bengaluru', Validators.required],
      country: ['India', Validators.required],
    }),
    hasCoupon: [false],
    coupon: [{ value: '', disabled: true }, [Validators.required, Validators.pattern(/^[A-Z0-9]{5,10}$/)]],
    skills: this.fb.array([this.fb.control('Validation', Validators.required)]),
  });

  private readonly formValue = toSignal(this.profileForm.valueChanges, {
    initialValue: this.profileForm.value,
  });

  readonly summary = computed(() => {
    const value = this.formValue();
    const skills = value.skills?.filter(Boolean).join(', ') || 'no skills yet';
    return `${value.username || 'Someone'} wants ${skills} updates by ${value.notification}.`;
  });

  constructor() {
    this.profileForm.controls.hasCoupon.valueChanges.subscribe((hasCoupon) => {
      if (hasCoupon) {
        this.coupon.enable();
      } else {
        this.coupon.disable();
        this.coupon.reset('');
      }
    });
  }

  get username() {
    return this.profileForm.controls.username;
  }

  get email() {
    return this.profileForm.controls.email;
  }

  get age() {
    return this.profileForm.controls.age;
  }

  get passwords() {
    return this.profileForm.controls.passwords;
  }

  get coupon() {
    return this.profileForm.controls.coupon;
  }

  get skills(): FormArray {
    return this.profileForm.controls.skills;
  }

  addSkill(): void {
    this.skills.push(this.fb.control('', Validators.required));
  }

  removeSkill(index: number): void {
    this.skills.removeAt(index);
  }

  patchReactive(): void {
    this.profileForm.patchValue({
      username: 'forms-fan',
      email: 'student@example.com',
      age: 27,
      notification: 'email',
      passwords: {
        password: 'Angular21',
        confirm: 'Angular21',
      },
      address: {
        city: 'Bengaluru',
        country: 'India',
      },
      hasCoupon: true,
      coupon: 'LEARN20',
    });

    this.skills.clear();
    ['Template forms', 'Reactive forms', 'Signal forms'].forEach((skill) =>
      this.skills.push(this.fb.control(skill, Validators.required)),
    );
  }

  resetReactive(): void {
    this.profileForm.reset({
      username: '',
      email: '',
      age: 18,
      notification: 'email',
      passwords: {
        password: '',
        confirm: '',
      },
      address: {
        city: 'Bengaluru',
        country: 'India',
      },
      hasCoupon: false,
      coupon: '',
      skills: ['Validation'],
    });
  }

  submit(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.submittedValue = this.profileForm.getRawValue();
  }

  private passwordsMatch(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirm = group.get('confirm')?.value;
    return password && confirm && password !== confirm ? { mismatch: true } : null;
  }

  private usernameAvailable(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      const taken = ['admin', 'angular', 'forms'];
      return of(control.value).pipe(
        delay(450),
        map((value: string) => (taken.includes(value?.toLowerCase()) ? { taken: true } : null)),
      );
    };
  }
}
