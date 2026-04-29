export type InvoiceId = number;

export interface Invoice {
  id: InvoiceId;
  cnpj: string;
  // ISO date (yyyy-mm-dd) for easier json-server filtering and display.
  issueDate: string;
  value: number;
  cancelled: boolean;
}

export type InvoiceCreate = Omit<Invoice, 'id'>;
export type InvoiceUpdate = InvoiceCreate;

