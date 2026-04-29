import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../core/api.tokens';
import { Invoice, InvoiceCreate, InvoiceId, InvoiceUpdate } from './invoice.model';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private readonly resourceUrl: string;

  constructor(
    private readonly http: HttpClient,
    @Inject(API_BASE_URL) apiBaseUrl: string,
  ) {
    this.resourceUrl = `${apiBaseUrl}/invoices`;
  }

  list(params?: { q?: string; issueDateGte?: string; issueDateLte?: string }): Observable<Invoice[]> {
    let httpParams = new HttpParams();
    if (params?.q) httpParams = httpParams.set('q', params.q);
    if (params?.issueDateGte) httpParams = httpParams.set('issueDate_gte', params.issueDateGte);
    if (params?.issueDateLte) httpParams = httpParams.set('issueDate_lte', params.issueDateLte);

    return this.http.get<Invoice[]>(this.resourceUrl, { params: httpParams }).pipe(
      map((items) =>
        [...items].sort((a, b) => {
          if (a.issueDate !== b.issueDate) return a.issueDate < b.issueDate ? 1 : -1;
          return b.id - a.id;
        }),
      ),
    );
  }

  getById(id: InvoiceId): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.resourceUrl}/${id}`);
  }

  create(payload: InvoiceCreate): Observable<Invoice> {
    return this.http.post<Invoice>(this.resourceUrl, payload);
  }

  update(id: InvoiceId, payload: InvoiceUpdate): Observable<Invoice> {
    return this.http.put<Invoice>(`${this.resourceUrl}/${id}`, payload);
  }

  delete(id: InvoiceId): Observable<void> {
    return this.http.delete<void>(`${this.resourceUrl}/${id}`);
  }
}

