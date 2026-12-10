import { IRootState } from "@/app/store";
import { StackedBar } from "@/shared/components/charts/CommonBar";
import { IconBadge } from "@/shared/components/IconBadge";
import { Card } from "@/shared/components/ui/card";
import { formatCurrency } from "@/shared/utils/CustomFunctions";
import moment from "moment";
import { useSelector } from "react-redux";
import { LoanData } from "../types/loans.types";
import { LoanTab } from "../utils/loanTabs";

const LoanCard = ({
  data,
  isSelected,
  onSelect,
  tab,
}: {
  data: LoanData;
  isSelected: boolean;
  onSelect: () => void;
  tab: LoanTab;
}) => {
  const currency = useSelector((state: IRootState) => state.settings.currency);
  const format = (amount: number) =>
    formatCurrency(amount, data.currency ?? currency, "symbol", 0);

  const paid = Math.max(data.totalPayable - data.outstanding, 0);
  // Floored so an unfinished loan never reads as 100%
  const progress =
    data.totalPayable > 0 ? Math.floor((paid / data.totalPayable) * 100) : 0;

  console.log(data);
  return (
    <Card
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      className={`p-3 cursor-pointer transition-colors space-y-3 duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${isSelected ? "ring-2 ring-primary bg-primary/5" : "hover:bg-accent/50"}`}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="flex flex-row items-center justify-between gap-2">
        <div className="flex flex-row gap-3 items-center min-w-0">
          <IconBadge
            icon={data.type === "Bank" ? "User" : "Landmark"}
            size="md"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold truncate" title={data.name}>
              {data.name}
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {format(paid)} of {format(data.totalPayable)}
            </span>
          </div>
        </div>
        <div className=" flex flex-col text-end">
          {" "}
          <span className="shrink-0 text-sm font-semibold">
            {format(data.outstanding)}
          </span>{" "}
          <span className="text-sm text-muted-foreground">
            {tab === "owe" ? "left" : tab === "owed" ? "owed to you" : ""}
          </span>
        </div>
      </div>
      <StackedBar
        segments={[
          { label: "Paid", value: paid, color: "hsl(var(--primary))" },
        ]}
        maxColor="hsl(var(--primary))"
        maxValue={data.totalPayable}
        mode="progress"
      />
      <div className="flex flex-row items-center justify-between gap-2">
        <span className="shrink-0 rounded-full font-bold text-xs px-2 py-0.5 bg-muted text-muted-foreground">
          {data.type}
        </span>
        <span className="text-xs text-muted-foreground text-right">
          {data.dueDate
            ? `Due ${moment(data.dueDate).format("MMM D, YYYY")}`
            : "No due date"}
        </span>
      </div>
    </Card>
  );
};

export default LoanCard;
