import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { finalize } from 'rxjs';
import { Invoice } from '../invoices/invoice.model';
import { InvoiceService } from '../invoices/invoice.service';

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatNativeDateModule,
    MatTableModule,
  ],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  protected readonly loading = signal(false);
  protected readonly items = signal<Invoice[]>([]);

  protected readonly form = new FormGroup({
    start: new FormControl<Date | null>(new Date(new Date().getFullYear(), new Date().getMonth(), 1)),
    end: new FormControl<Date | null>(new Date()),
  });

  protected readonly displayedColumns = ['issueDate', 'cnpj', 'value', 'cancelled'] as const;

  protected readonly totals = computed(() => {
    const data = this.items();
    let billed = 0;
    let cancelledValue = 0;
    let count = 0;
    let cancelledCount = 0;

    for (const inv of data) {
      if (inv.cancelled) {
        cancelledCount += 1;
        cancelledValue += inv.value ?? 0;
        continue;
      }
      count += 1;
      billed += inv.value ?? 0;
    }

    return { billed, cancelledValue, count, cancelledCount };
  });

  constructor(private readonly invoices: InvoiceService) {
    this.reload();
  }

  reload(): void {
    const start = this.form.value.start ?? null;
    const end = this.form.value.end ?? null;

    this.loading.set(true);
    this.invoices
      .list({
        issueDateGte: start ? toIsoDate(start) : undefined,
        issueDateLte: end ? toIsoDate(end) : undefined,
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (items) => this.items.set(items),
        error: () => this.items.set([]),
      });
  }
}
