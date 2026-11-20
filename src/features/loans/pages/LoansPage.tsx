import PageHeader from "@/shared/components/PageHeader";
import StatCard from "@/shared/components/StatCard";
import { Button } from "@/shared/components/ui/button";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { useGetLoansQuery } from "../api/loansApi";
const LoansPage = () => {
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [paymentDialog, setPaymentDialog] = useState<boolean>(false);

  const { data, isLoading } = useGetLoansQuery({});
  const handleLoanOpen = () => {
    setOpenDialog(true);
  };

  const stats = [
    {
      title: "You owe",
      key: "saved-total",
      value: data?.summary.totalSaved,
      additional: data?.summary.savedThisMonth,
      icon: ArrowDownLeft,
    },
    {
      title: "Owed to you",
      key: "monthly-pace",
      value: data?.summary.neededPace,
      additional: data?.summary.currentPace,
      icon: ArrowUpRight,
    },
    {
      title: "Overall progress",
      key: "progress",
      value: data?.summary.overallProgress,
      additional: data?.summary.totalTarget,
      icon: CalendarClock,
    },
    {
      title: "Goal Health",
      key: "count",
      value: data?.summary.onTrack,
      additional: data?.summary.behindSchedule,
      icon: TriangleAlert,
    },
  ];
  return (
    <div className="flex p-5 flex-col gap-5">
      <PageHeader
        pageName="Savings"
        description="Manage money you owe and owed to you"
        monthPicker={false}
      >
        <div className="flex flex-row gap-2">
          <Button variant={"default"} onClick={handleLoanOpen}>
            <Plus /> <span className="hidden sm:inline">New loan</span>
          </Button>
        </div>
      </PageHeader>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.key} data={item} isLoading={isLoading} />
        ))}
      </div>
    </div>
  );
};

export default LoansPage;
