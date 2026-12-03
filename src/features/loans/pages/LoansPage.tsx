import { IRootState } from "@/app/store";
import PageHeader from "@/shared/components/PageHeader";
import StatCard from "@/shared/components/StatCard";
import { Button } from "@/shared/components/ui/button";
import { formatCurrency } from "@/shared/utils/CustomFunctions";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useGetLoansQuery } from "../api/loansApi";
import LoanDialog from "../components/LoanDialog";
import LoanList from "../components/LoanList";
import { LoanData } from "../types/loans.types";
import { LoanTab } from "../utils/loanTabs";

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

const LoansPage = () => {
  const currency = useSelector((state: IRootState) => state.settings.currency);
  const [activeLoan, setActiveLoan] = useState<string | null>(null);
  const [editLoan, setEditLoan] = useState<LoanData | null>(null);
  const [loanDialogOpen, setLoanDialogOpen] = useState<boolean>(false);
  const [tab, setTab] = useState<LoanTab>("owe");
  const { data, isLoading } = useGetLoansQuery({});
  const loans = data?.loans ?? [];
  const summary = data?.summary;

  const format = (amount = 0) => formatCurrency(amount, currency, "symbol");

  const stats = [
    {
      title: "You owe",
      key: "owe",
      value: format(summary?.owe),
      footer: plural(summary?.oweLength ?? 0, "loan"),
      color: "text-primary bg-primary/10",
      icon: ArrowDownLeft,
    },
    {
      title: "Owed to you",
      key: "owed",
      value: format(summary?.owed),
      footer: plural(summary?.owedLength ?? 0, "loan"),
      color: "text-emerald-600 bg-emerald-500/10",
      icon: ArrowUpRight,
    },
    {
      title: "Due this month",
      key: "due",
      value: format(summary?.due),
      footer: "Payments you need to make",
      color: "text-yellow-600 bg-yellow-500/10",
      icon: CalendarClock,
    },
    {
      title: "Overdue",
      key: "overdue",
      value: (summary?.overdue ?? 0) > 0 ? format(summary?.overdue) : "—",
      footer:
        (summary?.overdueLength ?? 0) > 0
          ? `${plural(summary?.overdueLength ?? 0, "loan")} past due`
          : "Nothing overdue",
      color: "text-red-600 bg-red-500/10",
      icon: TriangleAlert,
    },
  ];

  return (
    <>
      <div className="flex p-5 flex-col gap-5">
        <PageHeader
          pageName="Loans"
          description="Manage money you owe and owed to you"
          monthPicker={false}
        >
          <div className="flex flex-row gap-2">
            {/* TODO: open the new loan dialog once it exists */}
            <Button variant={"default"} onClick={() => setLoanDialogOpen(true)}>
              <Plus /> <span className="hidden sm:inline">New loan</span>
            </Button>
          </div>
        </PageHeader>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <StatCard
              key={item.key}
              title={item.title}
              value={item.value}
              footer={item.footer}
              icon={item.icon}
              color={item.color}
              loading={isLoading}
            />
          ))}
        </div>
        <div className="flex flex-col 2xl:flex-row gap-3 h-full">
          <LoanList
            data={loans}
            active={activeLoan}
            setActive={setActiveLoan}
            isLoading={isLoading}
            tab={tab}
            setTab={setTab}
          />
        </div>
      </div>
      <LoanDialog
        open={loanDialogOpen}
        setOpen={setLoanDialogOpen}
        loan={editLoan}
      />
    </>
  );
};

export default LoansPage;
