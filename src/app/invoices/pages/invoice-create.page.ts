import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { InvoiceCreate } from '../invoice.model';
import { InvoiceService } from '../invoice.service';

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Component({
  selector: 'app-invoice-create-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatNativeDateModule,
    MatSnackBarModule,
  ],
  templateUrl: './invoice-create.page.html',
  styleUrl: './invoice-create.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceCreatePage {
  protected readonly saving = signal(false);

  protected readonly form = new FormGroup({
    cnpj: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d{14}$/)],
    }),
    issueDate: new FormControl<Date | null>(null, [Validators.required]),
    value: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
  });

  constructor(
    private readonly router: Router,
    private readonly invoices: InvoiceService,
    private readonly snackBar: MatSnackBar,
  ) {}

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const payload: InvoiceCreate = {
      cnpj: value.cnpj,
      issueDate: value.issueDate ? toIsoDate(value.issueDate) : toIsoDate(new Date()),
      value: value.value ?? 0,
      cancelled: false,
    };

    this.saving.set(true);
    this.invoices
      .create(payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.snackBar.open('Nota salva.', 'Fechar', { duration: 2500 });
          this.router.navigate(['/invoices']);
        },
        error: () => {
          this.snackBar.open('Nao foi possivel salvar a nota.', 'Fechar', { duration: 4000 });
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/invoices']);
  }
}

