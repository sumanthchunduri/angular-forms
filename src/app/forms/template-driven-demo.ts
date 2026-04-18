import { JsonPipe } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

interface TemplateCourseForm {
  name: string;
  email: string;
  phone: string;
  contactMethod: 'email' | 'phone';
  level: string;
  topics: {
    validation: boolean;
    arrays: boolean;
    customControls: boolean;
  };
  schedule: {
    startDate: string;
    time: string;
  };
  notes: string;
  acceptTerms: boolean;
}

@Component({
  selector: 'app-template-driven-demo',
  imports: [FormsModule, JsonPipe],
  template: `
    <section class="lesson">
      <div class="lesson-copy">
        <p class="eyebrow">Template driven forms</p>
        <h2>Directives build the form model from the template.</h2>
        <p>
          See <code>ngForm</code>, <code>ngModel</code>, <code>ngModelGroup</code>,
          built-in validation, radio buttons, checkboxes, selects, update-on-blur,
          standalone controls, reset, and live form state.
        </p>
        <div class="concept-list" aria-label="Template driven form concepts">
          <span>ngForm</span>
          <span>ngModel</span>
          <span>ngModelGroup</span>
          <span>Template validators</span>
          <span>Standalone controls</span>
        </div>
      </div>

      <form #courseForm="ngForm" (ngSubmit)="submit(courseForm)" novalidate>
        <div class="form-grid">
          <label>
            Full name
            <input name="name" [(ngModel)]="model.name" #name="ngModel" required minlength="3" />
            @if (name.touched && name.invalid) {
              <small>Name is required and must be at least 3 characters.</small>
            }
          </label>

          <label>
            Email with updateOn blur
            <input
              type="email"
              name="email"
              [(ngModel)]="model.email"
              #email="ngModel"
              required
              email
              [ngModelOptions]="{ updateOn: 'blur' }"
            />
            @if (email.touched && email.invalid) {
              <small>Enter a valid email. The model updates after blur.</small>
            }
          </label>

          <label>
            Phone pattern
            <input name="phone" [(ngModel)]="model.phone" #phone="ngModel" pattern="^[0-9]{10}$" />
            @if (phone.touched && phone.invalid) {
              <small>Use exactly 10 digits.</small>
            }
          </label>

          <fieldset>
            <legend>Preferred contact</legend>
            <label class="inline">
              <input type="radio" name="contactMethod" [(ngModel)]="model.contactMethod" value="email" />
              Email
            </label>
            <label class="inline">
              <input type="radio" name="contactMethod" [(ngModel)]="model.contactMethod" value="phone" />
              Phone
            </label>
          </fieldset>

          <label>
            Experience level
            <select name="level" [(ngModel)]="model.level" required #level="ngModel">
              <option value="">Choose one</option>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
            @if (level.touched && level.invalid) {
              <small>Pick a level.</small>
            }
          </label>

          <fieldset ngModelGroup="topics" #topics="ngModelGroup">
            <legend>Topics group</legend>
            <label class="inline">
              <input type="checkbox" name="validation" [(ngModel)]="model.topics.validation" />
              Validation
            </label>
            <label class="inline">
              <input type="checkbox" name="arrays" [(ngModel)]="model.topics.arrays" />
              Dynamic fields
            </label>
            <label class="inline">
              <input type="checkbox" name="customControls" [(ngModel)]="model.topics.customControls" />
              Custom controls
            </label>
            <small>Group valid: {{ topics.valid }}</small>
          </fieldset>

          <fieldset ngModelGroup="schedule">
            <legend>Nested schedule group</legend>
            <label>
              Start date
              <input type="date" name="startDate" [(ngModel)]="model.schedule.startDate" required />
            </label>
            <label>
              Time
              <input type="time" name="time" [(ngModel)]="model.schedule.time" required />
            </label>
          </fieldset>

          <label class="wide">
            Learning goal
            <textarea name="notes" [(ngModel)]="model.notes" maxlength="160"></textarea>
          </label>

          <label class="inline wide">
            <input type="checkbox" name="acceptTerms" [(ngModel)]="model.acceptTerms" required />
            I understand this is a client-side demo form.
          </label>
        </div>

        <label class="inline">
          <input type="checkbox" [(ngModel)]="showHints" [ngModelOptions]="{ standalone: true }" />
          Standalone ngModel: show teaching hints
        </label>

        @if (showHints) {
          <p class="hint">Standalone controls are not included in the submitted form value.</p>
        }

        <div class="actions">
          <button type="submit" [disabled]="courseForm.invalid">Submit valid form</button>
          <button type="button" class="secondary" (click)="patchTemplate()">Set sample data</button>
          <button type="button" class="secondary" (click)="courseForm.resetForm(initialModel())">Reset</button>
        </div>
      </form>

      <aside class="debug">
        <h3>Live state</h3>
        <p>Valid: {{ courseForm.valid }} | Dirty: {{ courseForm.dirty }} | Touched: {{ courseForm.touched }}</p>
        <pre>{{ courseForm.value | json }}</pre>
        <h3>Last submit</h3>
        <pre>{{ submittedValue | json }}</pre>
      </aside>
    </section>
  `,
})
export class TemplateDrivenDemo {
  @ViewChild('courseForm') private readonly courseForm?: NgForm;

  showHints = true;
  submittedValue: unknown = null;
  model: TemplateCourseForm = this.initialModel();

  initialModel(): TemplateCourseForm {
    return {
      name: '',
      email: '',
      phone: '',
      contactMethod: 'email',
      level: '',
      topics: {
        validation: true,
        arrays: false,
        customControls: false,
      },
      schedule: {
        startDate: '',
        time: '',
      },
      notes: '',
      acceptTerms: false,
    };
  }

  patchTemplate(): void {
    this.courseForm?.setValue({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      phone: '9876543210',
      contactMethod: 'email',
      level: 'Intermediate',
      topics: {
        validation: true,
        arrays: true,
        customControls: false,
      },
      schedule: {
        startDate: '2026-05-01',
        time: '10:30',
      },
      notes: 'I want to understand how Angular tracks state and validation.',
      acceptTerms: true,
    });
  }

  submit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.submittedValue = form.value;
  }
}
