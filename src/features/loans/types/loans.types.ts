export type LoanType = "Bank" | "Personal";
export type LoanDirection = "BORROWED" | "LENT";
export type LoanStatus = "ACTIVE" | "PAID" | "WRITTEN_OFF";

// One row of GET /loans. Bank and personal loans come from two tables, so
// `key` (e.g. "Bank-3") is the unique id, not `id`
export interface LoanData {
  key: string;
  id: number;
  type: LoanType;
  direction: LoanDirection;
  name: string;
  currency: string;
  outstanding: number;
  principal: number;
  remainingPrincipal: number;
  totalPayable: number;
  totalInterest: number;
  // Not returned by getLoans yet: needed for the Settled / Archived tabs
  // and the due date sort
  status?: LoanStatus;
  archivedAt?: string | null;
  dueDate?: string | null;
  icon?: string | null;
}

export interface LoansSummary {
  owe: number;
  owed: number;
  due: number;
  overdue: number;
  owedDue: number;
  owedOverdue: number;
  oweLength: number;
  owedLength: number;
  overdueLength: number;
  owedOverdueLength: number;
}

export interface LoansResponse {
  loans: LoanData[];
  summary: LoansSummary;
}
