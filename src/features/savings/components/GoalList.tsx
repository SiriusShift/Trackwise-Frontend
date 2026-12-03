import TabbedList, {
  TabbedListEmpty,
  TabbedListSort,
  TabbedListTab,
} from "@/shared/components/TabbedList";
import { SavingsCounts, SavingsData } from "../types/savings.types";
import { GoalTab, isInTab } from "../utils/goalTabs";
import GoalCard from "./GoalCard";
import GoalCardSkeleton from "./GoalCardSkeleton";

const goalTabs: TabbedListTab<SavingsData, GoalTab>[] = [
  { value: "active", label: "Active", filter: (s) => isInTab(s, "active") },
  {
    value: "completed",
    label: "Completed",
    filter: (s) => isInTab(s, "completed"),
  },
  // Restored from the goal details menu
  {
    value: "archived",
    label: "Archived",
    filter: (s) => isInTab(s, "archived"),
  },
];

const dueTime = (saving: SavingsData) =>
  saving.targetDate ? new Date(saving.targetDate).getTime() : Infinity;

const sortOptions: TabbedListSort<SavingsData>[] = [
  {
    value: "due",
    label: "Due date",
    // Goals without a deadline go last. Equal times are checked first because
    // Infinity - Infinity is NaN
    compare: (a, b) => {
      const [aDue, bDue] = [dueTime(a), dueTime(b)];
      return aDue === bDue ? 0 : aDue - bDue;
    },
  },
  {
    value: "progress",
    label: "Progress",
    compare: (a, b) => b.progress - a.progress,
  },
  {
    value: "remaining",
    label: "Amount left",
    compare: (a, b) => a.remainingAmount - b.remainingAmount,
  },
];

const getKey = (saving: SavingsData) => saving.id;

const GoalList = ({
  data,
  active,
  counts,
  setActive,
  isLoading,
  tab,
  setTab,
}: {
  data: SavingsData[];
  active: number | null;
  counts?: SavingsCounts;
  setActive: (active: number | null) => void;
  isLoading: boolean;
  // Owned by the page, which shows an empty state for an empty tab
  tab: GoalTab;
  setTab: (tab: GoalTab) => void;
}) => {
  const activeGoals = data.filter((saving) => isInTab(saving, "active"));
  // isOnTrack is only false for unfinished goals past their expected pace
  const attentionCount = activeGoals.filter((s) => !s.isOnTrack).length;

  return (
    <TabbedList
      title="Goals"
      subtitle={
        activeGoals.length > 0 && (
          <span
            className={`text-xs truncate ${attentionCount > 0 ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground"}`}
          >
            {attentionCount > 0
              ? `${attentionCount} need${attentionCount === 1 ? "s" : ""} attention`
              : "All on track"}
          </span>
        )
      }
      data={data}
      getKey={getKey}
      tabs={goalTabs}
      tab={tab}
      setTab={setTab}
      active={active}
      setActive={setActive}
      isLoading={isLoading}
      counts={counts}
      sortOptions={sortOptions}
      sortLabel="Sort goals"
      // onSelect, not setActive, so the list remembers each tab's last pick
      renderItem={(saving, { onSelect }) => (
        <GoalCard data={saving} setActive={onSelect} active={active} />
      )}
      renderSkeleton={() => <GoalCardSkeleton />}
      renderEmpty={(empty) => (
        <TabbedListEmpty>No {empty} goals</TabbedListEmpty>
      )}
    />
  );
};

export default GoalList;
