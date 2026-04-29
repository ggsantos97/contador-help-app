import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { Invoice, InvoiceId } from '../invoice.model';
import { InvoiceService } from '../invoice.service';

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Component({
  selector: 'app-invoice-list-page',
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
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './invoice-list.page.html',
  styleUrl: './invoice-list.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceListPage {
  protected readonly loading = signal(false);
  protected readonly items = signal<Invoice[]>([]);
  protected readonly displayedColumns = ['issueDate', 'cnpj', 'value', 'cancelled', 'actions'] as const;

  protected readonly filters = new FormGroup({
    q: new FormControl<string>(''),
    start: new FormControl<Date | null>(null),
    end: new FormControl<Date | null>(null),
  });

  constructor(
    private readonly invoices: InvoiceService,
    private readonly snackBar: MatSnackBar,
  ) {
    this.reload();
  }

  clearFilters(): void {
    this.filters.reset({ q: '', start: null, end: null });
    this.reload();
  }

  reload(): void {
    const { q, start, end } = this.filters.value;
    this.loading.set(true);
    this.invoices
      .list({
        q: q?.trim() ? q.trim() : undefined,
        issueDateGte: start ? toIsoDate(start) : undefined,
        issueDateLte: end ? toIsoDate(end) : undefined,
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (items) => this.items.set(items),
        error: () => {
          this.items.set([]);
          this.snackBar.open('Nao foi possivel carregar as notas.', 'Fechar', { duration: 4000 });
        },
      });
  }

  remove(id: InvoiceId): void {
    this.invoices.delete(id).subscribe({
      next: () => {
        this.snackBar.open('Nota excluida.', 'Fechar', { duration: 2500 });
        this.reload();
      },
      error: () => this.snackBar.open('Nao foi possivel excluir a nota.', 'Fechar', { duration: 4000 }),
    });
  }
}

