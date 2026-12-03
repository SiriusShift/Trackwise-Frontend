import { LoanData } from "../types/loans.types";

export type LoanTab = "owe" | "owed" | "settled" | "archived";

// Archived loans only show in their own tab. Settled means paid off or
// written off; open ones are split by who owes whom
export const isInLoanTab = (loan: LoanData, tab: LoanTab) => {
  if (tab === "archived") return loan.archivedAt != null;
  if (loan.archivedAt != null) return false;
  const settled = loan.status != null && loan.status !== "ACTIVE";
  if (tab === "settled") return settled;
  if (settled) return false;
  return loan.direction === (tab === "owe" ? "BORROWED" : "LENT");
};
