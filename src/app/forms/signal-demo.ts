import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  FormField,
  applyEach,
  disabled,
  email,
  form,
  hidden,
  max,
  min,
  minLength,
  pattern,
  readonly,
  required,
  submit,
  validate,
} from '@angular/forms/signals';

interface SignalRegistration {
  account: {
    username: string;
    email: string;
    age: number;
  };
  password: string;
  confirmPassword: string;
  plan: 'free' | 'pro' | 'team';
  teamName: string;
  promoCode: string;
  readonlyId: string;
  skills: Array<{ name: string; years: number }>;
  acceptTerms: boolean;
}

type FieldPath =
  | 'account.username'
  | 'account.email'
  | 'account.age'
  | 'teamName'
  | 'promoCode'
  | 'password'
  | 'confirmPassword';

@Component({
  selector: 'app-signal-demo',
  imports: [FormField, JsonPipe],
  template: `
    <section class="lesson">
      <div class="lesson-copy">
        <p class="eyebrow">Signal forms</p>
        <h2>The model is a writable signal and the form state is signal based.</h2>
        <p>
          Angular 21 signal forms are experimental. See <code>form()</code>,
          <code>[formField]</code>, schema validators, custom and cross-field validation,
          hidden, disabled, readonly, dynamic arrays, field state signals, and
          <code>submit()</code>.
        </p>
        <div class="concept-list" aria-label="Signal form concepts">
          <span>Writable model signal</span>
          <span>form()</span>
          <span>[formField]</span>
          <span>Schema rules</span>
          <span>submit()</span>
        </div>
      </div>

      <form (submit)="submitSignal($event)" novalidate>
        <div class="form-grid">
          <label>
            Username
            <input [formField]="registrationForm.account.username" placeholder="signal-student" />
            @if (showErrors('account.username')) {
              <small>{{ firstError('account.username') }}</small>
            }
          </label>

          <label>
            Email
            <input type="email" [formField]="registrationForm.account.email" />
            @if (showErrors('account.email')) {
              <small>{{ firstError('account.email') }}</small>
            }
          </label>

          <label>
            Age
            <input type="number" [formField]="registrationForm.account.age" />
            @if (showErrors('account.age')) {
              <small>{{ firstError('account.age') }}</small>
            }
          </label>

          <label>
            Plan
            <select [formField]="registrationForm.plan">
              <option value="free">Free</option>
              <option value="pro">Pro</option>
              <option value="team">Team</option>
            </select>
          </label>

          @if (!registrationForm.teamName().hidden()) {
            <label>
              Team name appears only for Team plan
              <input [formField]="registrationForm.teamName" />
              @if (showErrors('teamName')) {
                <small>{{ firstError('teamName') }}</small>
              }
            </label>
          }

          <label>
            Promo code disabled unless plan is Pro or Team
            <input [formField]="registrationForm.promoCode" placeholder="FORM21" />
            @if (registrationForm.promoCode().disabled()) {
              <small>Choose Pro or Team to enable this field.</small>
            } @else if (showErrors('promoCode')) {
              <small>{{ firstError('promoCode') }}</small>
            }
          </label>

          <label>
            Readonly generated id
            <input [formField]="registrationForm.readonlyId" />
          </label>

          <label>
            Password
            <input type="password" [formField]="registrationForm.password" />
            @if (showErrors('password')) {
              <small>{{ firstError('password') }}</small>
            }
          </label>

          <label>
            Confirm password
            <input type="password" [formField]="registrationForm.confirmPassword" />
            @if (showErrors('confirmPassword')) {
              <small>{{ firstError('confirmPassword') }}</small>
            }
          </label>

          <label class="inline wide">
            <input type="checkbox" [formField]="registrationForm.acceptTerms" />
            I accept the signal forms experiment notice.
          </label>
        </div>

        <section class="array-panel">
          <div class="section-head">
            <div>
              <h3>Signal dynamic array</h3>
              <p>The model signal is updated immutably; the field tree follows it.</p>
            </div>
            <button type="button" class="secondary" (click)="addSkill()">Add skill</button>
          </div>

          @for (skill of registrationModel().skills; track $index; let i = $index) {
            <div class="array-row">
              <input [formField]="registrationForm.skills[i].name" placeholder="Signals" />
              <input type="number" [formField]="registrationForm.skills[i].years" aria-label="Years of experience" />
              <button
                type="button"
                class="secondary"
                (click)="removeSkill(i)"
                [disabled]="registrationModel().skills.length === 1"
              >
                Remove
              </button>
            </div>
          }
        </section>

        <div class="actions">
          <button type="submit" [disabled]="registrationForm().invalid() || registrationForm().submitting()">
            Submit valid form
          </button>
          <button type="button" class="secondary" (click)="setSample()">Set sample data</button>
          <button type="button" class="secondary" (click)="resetSignal()">Reset</button>
        </div>
      </form>

      <aside class="debug">
        <h3>Form state signals</h3>
        <p>
          Valid: {{ registrationForm().valid() }} | Dirty: {{ registrationForm().dirty() }} |
          Touched: {{ registrationForm().touched() }} | Submitting:
          {{ registrationForm().submitting() }}
        </p>
        <pre>{{ registrationModel() | json }}</pre>
        <h3>Error summary</h3>
        <pre>{{ errorMessages() | json }}</pre>
        <h3>Last submit</h3>
        <pre>{{ submittedValue() | json }}</pre>
      </aside>
    </section>
  `,
})
export class SignalDemo {
  readonly submittedValue = signal<unknown>(null);
  readonly registrationModel = signal<SignalRegistration>(this.initialModel());

  readonly registrationForm = form(this.registrationModel, (path) => {
    required(path.account.username, { message: 'Username is required.' });
    minLength(path.account.username, 3, { message: 'Use at least 3 characters.' });
    pattern(path.account.username, /^[a-z0-9-]+$/, {
      message: 'Only lowercase letters, numbers, and hyphens are allowed.',
    });
    validate(path.account.username, ({ value }) =>
      ['admin', 'root'].includes(value()) ? { kind: 'reserved', message: 'That name is reserved.' } : null,
    );

    required(path.account.email, { message: 'Email is required.' });
    email(path.account.email, { message: 'Enter a valid email address.' });
    min(path.account.age, 13, { message: 'Minimum age is 13.' });
    max(path.account.age, 120, { message: 'Maximum age is 120.' });

    required(path.password, { message: 'Password is required.' });
    minLength(path.password, 8, { message: 'Password needs at least 8 characters.' });
    required(path.confirmPassword, { message: 'Confirm your password.' });
    validate(path.confirmPassword, ({ value, valueOf }) =>
      value() !== valueOf(path.password) ? { kind: 'mismatch', message: 'Passwords must match.' } : null,
    );

    hidden(path.teamName, ({ valueOf }) => valueOf(path.plan) !== 'team');
    required(path.teamName, {
      message: 'Team name is required for team plans.',
      when: ({ valueOf }) => valueOf(path.plan) === 'team',
    });

    disabled(path.promoCode, ({ valueOf }) =>
      valueOf(path.plan) === 'free' ? 'Promo codes are paid-plan only.' : false,
    );
    pattern(path.promoCode, /^[A-Z0-9]{5,10}$/, { message: 'Use 5 to 10 uppercase letters or numbers.' });
    readonly(path.readonlyId);

    applyEach(path.skills, (skill) => {
      required(skill.name, { message: 'Skill name is required.' });
      min(skill.years, 0, { message: 'Years cannot be negative.' });
      max(skill.years, 50, { message: 'Keep years under 50.' });
    });

    required(path.acceptTerms, { message: 'Accept the notice to submit.' });
  });

  showErrors(path: FieldPath): boolean {
    const field = this.field(path)();
    return (field.touched() || this.registrationForm().touched()) && field.invalid();
  }

  firstError(path: FieldPath): string {
    return this.field(path)().errors()[0]?.message ?? 'Invalid value.';
  }

  errorMessages(): string[] {
    return this.registrationForm()
      .errorSummary()
      .map((error) => error.message)
      .filter((message): message is string => Boolean(message));
  }

  addSkill(): void {
    this.registrationModel.update((model) => ({
      ...model,
      skills: [...model.skills, { name: '', years: 0 }],
    }));
  }

  removeSkill(index: number): void {
    this.registrationModel.update((model) => ({
      ...model,
      skills: model.skills.filter((_, skillIndex) => skillIndex !== index),
    }));
  }

  setSample(): void {
    this.registrationModel.set({
      account: {
        username: 'signal-student',
        email: 'student@example.com',
        age: 29,
      },
      password: 'Angular21',
      confirmPassword: 'Angular21',
      plan: 'team',
      teamName: 'Forms Guild',
      promoCode: 'FORM21',
      readonlyId: 'USR-2026-001',
      skills: [
        { name: 'Template driven forms', years: 1 },
        { name: 'Reactive forms', years: 2 },
        { name: 'Signal forms', years: 0 },
      ],
      acceptTerms: true,
    });
  }

  resetSignal(): void {
    this.registrationModel.set(this.initialModel());
    this.registrationForm().reset();
    this.submittedValue.set(null);
  }

  async submitSignal(event: SubmitEvent): Promise<void> {
    event.preventDefault();

    await submit(this.registrationForm, {
      action: async () => {
        this.submittedValue.set(this.registrationModel());
        return null;
      },
      onInvalid: (field) => field().markAsTouched(),
    });
  }

  private initialModel(): SignalRegistration {
    return {
      account: {
        username: '',
        email: '',
        age: 18,
      },
      password: '',
      confirmPassword: '',
      plan: 'free',
      teamName: '',
      promoCode: '',
      readonlyId: 'USR-2026-001',
      skills: [{ name: 'Validation', years: 0 }],
      acceptTerms: false,
    };
  }

  private field(path: FieldPath) {
    switch (path) {
      case 'account.username':
        return this.registrationForm.account.username;
      case 'account.email':
        return this.registrationForm.account.email;
      case 'account.age':
        return this.registrationForm.account.age;
      case 'teamName':
        return this.registrationForm.teamName;
      case 'promoCode':
        return this.registrationForm.promoCode;
      case 'password':
        return this.registrationForm.password;
      case 'confirmPassword':
        return this.registrationForm.confirmPassword;
    }
  }
}
