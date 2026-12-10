import GoalCardSkeleton from "@/features/savings/components/GoalCardSkeleton";
import TabbedList, {
  TabbedListEmpty,
  TabbedListSort,
  TabbedListTab,
} from "@/shared/components/TabbedList";
import { LoanData } from "../types/loans.types";
import { isInLoanTab, LoanTab } from "../utils/loanTabs";
import LoanCard from "./LoanCard";

const loanTabs: TabbedListTab<LoanData, LoanTab>[] = [
  { value: "owe", label: "I owe", filter: (l) => isInLoanTab(l, "owe") },
  {
    value: "owed",
    label: "Owed to me",
    filter: (l) => isInLoanTab(l, "owed"),
  },
  {
    value: "settled",
    label: "Settled",
    filter: (l) => isInLoanTab(l, "settled"),
  },
  {
    value: "archived",
    label: "Archived",
    filter: (l) => isInLoanTab(l, "archived"),
  },
];

const emptyText: Record<LoanTab, string> = {
  owe: "You don't owe anyone",
  owed: "Nobody owes you",
  settled: "No settled loans",
  archived: "No archived loans",
};

const dueTime = (loan: LoanData) =>
  loan.dueDate ? new Date(loan.dueDate).getTime() : Infinity;

const sortOptions: TabbedListSort<LoanData>[] = [
  {
    value: "due",
    label: "Due date",
    // Loans without a due date go last. Equal times are checked first because
    // Infinity - Infinity is NaN
    compare: (a, b) => {
      const [aDue, bDue] = [dueTime(a), dueTime(b)];
      return aDue === bDue ? 0 : aDue - bDue;
    },
  },
  {
    value: "outstanding",
    label: "Amount left",
    compare: (a, b) => b.outstanding - a.outstanding,
  },
  {
    value: "name",
    label: "Name",
    compare: (a, b) => a.name.localeCompare(b.name),
  },
];

const getKey = (loan: LoanData) => loan.key;

const LoanList = ({
  data,
  active,
  setActive,
  isLoading,
  tab,
  setTab,
}: {
  data: LoanData[];
  active: string | null;
  setActive: (active: string | null) => void;
  isLoading: boolean;
  // Owned by the page, which can show an empty state for an empty tab
  tab: LoanTab;
  setTab: (tab: LoanTab) => void;
}) => (
  <TabbedList
    title="Loans"
    data={data}
    getKey={getKey}
    tabs={loanTabs}
    tab={tab}
    setTab={setTab}
    active={active}
    setActive={setActive}
    isLoading={isLoading}
    sortOptions={sortOptions}
    sortLabel="Sort loans"
    renderItem={(loan, { isSelected, onSelect }) => (
      <LoanCard
        data={loan}
        isSelected={isSelected}
        onSelect={onSelect}
        tab={tab}
      />
    )}
    renderSkeleton={() => <GoalCardSkeleton />}
    renderEmpty={(empty) => (
      <TabbedListEmpty>{emptyText[empty]}</TabbedListEmpty>
    )}
  />
);

export default LoanList;
