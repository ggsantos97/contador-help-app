import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { InvoiceId, InvoiceUpdate } from '../invoice.model';
import { InvoiceService } from '../invoice.service';

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseId(value: string | null): InvoiceId | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) ? (n as InvoiceId) : null;
}

@Component({
  selector: 'app-invoice-edit-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatNativeDateModule,
    MatSnackBarModule,
  ],
  templateUrl: './invoice-edit.page.html',
  styleUrl: './invoice-edit.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceEditPage {
  protected readonly saving = signal(false);
  private readonly invoiceId: InvoiceId;

  protected readonly form = new FormGroup({
    cnpj: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d{14}$/)],
    }),
    issueDate: new FormControl<Date | null>(null, [Validators.required]),
    value: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    cancelled: new FormControl<boolean>(false, { nonNullable: true }),
  });

  constructor(
    route: ActivatedRoute,
    private readonly router: Router,
    private readonly invoices: InvoiceService,
    private readonly snackBar: MatSnackBar,
  ) {
    const id = parseId(route.snapshot.paramMap.get('id'));
    if (id == null) {
      // Shouldn't happen; fall back to list.
      this.invoiceId = 0 as InvoiceId;
      this.goBack();
      return;
    }

    this.invoiceId = id;
    this.load(id);
  }

  private load(id: InvoiceId): void {
    this.invoices.getById(id).subscribe({
      next: (inv) => {
        this.form.setValue({
          cnpj: inv.cnpj,
          issueDate: inv.issueDate ? new Date(inv.issueDate) : null,
          value: inv.value,
          cancelled: inv.cancelled,
        });
      },
      error: () => {
        this.snackBar.open('Nao foi possivel carregar a nota.', 'Fechar', { duration: 4000 });
        this.goBack();
      },
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const payload: InvoiceUpdate = {
      cnpj: value.cnpj,
      issueDate: value.issueDate ? toIsoDate(value.issueDate) : toIsoDate(new Date()),
      value: value.value ?? 0,
      cancelled: value.cancelled,
    };

    this.saving.set(true);
    this.invoices
      .update(this.invoiceId, payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.snackBar.open('Nota atualizada.', 'Fechar', { duration: 2500 });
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

