import CommonDialog from "@/shared/components/dialog/CommonDialog";
import { Button } from "@/shared/components/ui/button";
import { commonDialogProps } from "@/shared/types";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Info,
  Landmark,
} from "lucide-react";
import { useEffect, useState } from "react";
import { FormProvider, Resolver, useForm } from "react-hook-form";
import {
  BankLoanForm,
  PersonalLoanForm,
  bankLoanForm,
  personalLoanForm,
} from "../schema/loan.schema";
import { LoanData } from "../types/loans.types";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Separator } from "@/shared/components/ui/separator";
import { Input } from "@/shared/components/ui/input";
import { AccountSelect } from "@/features/transactions/components/forms/section/AccountSelect";
import { useGetAccountsQuery } from "@/shared/api/accountsApi";
import { InterestMethodSelector } from "./InterestMethodSelector";
import moment from "moment";
import { useDateFormat } from "@/shared/hooks/useDateFormat";
import { cn } from "@/lib/utils";
import DatePicker from "@/shared/components/dialog/DatePicker";
import { DialogFooter } from "@/shared/components/ui/dialog";
import { PaymentMethodSelector } from "./PaymentMethodSelector";
import { formatCurrency } from "@/shared/utils/CustomFunctions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { frequencyList } from "@/shared/constants/dateConstants";

type LoanForm = BankLoanForm | PersonalLoanForm;

const TERM_PRESETS = [2, 3, 4, 6, 12];

interface LoanDialogProps extends commonDialogProps {
  onSaved?: (loan: LoanData) => void;
  // null creates a new loan
  loan: LoanData | null;
}

const LoanDialog = ({ open, setOpen, loan }: LoanDialogProps) => {
  const isEdit = loan != null;
  const [type, setType] = useState<string | null>();
  const [openDate, setOpenDate] = useState<boolean>(false);
  const { dateFormat } = useDateFormat();

  const { data: rawAssetData } = useGetAccountsQuery();
  const form = useForm<LoanForm>({
    resolver: zodResolver(
      type === "Bank" ? bankLoanForm.schema : personalLoanForm.schema,
    ) as Resolver<LoanForm>,
    mode: "onChange",
    defaultValues: bankLoanForm.defaultValues as never,
  });

  const assetData = rawAssetData?.data ?? [];
  const accountCategories = ["CASH", "BANK"];

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { isValid, isDirty },
  } = form;

  // Fresh defaults for the picked loan type
  useEffect(() => {
    if (!type) return;
    reset(
      (type === "Bank"
        ? bankLoanForm.defaultValues
        : { ...personalLoanForm.defaultValues, date: new Date() }) as never,
    );
  }, [type, reset]);

  const handleClose = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (!open) setType(null);
  }, [open]);

  const types = [
    {
      value: "Bank",
      pre_title: "From a bank or lender",
      pre_description:
        "Personal, salary, SSS, Pag-IBIG, car, BNPL. Has a payment schedule",
      title: "Loan from a bank or lender",
      description: "Copy these from your loan papers or lender's app",
      icon: Landmark,
      note: "Fill in the amount, rate and months to see your payments.",
    },
    {
      value: "Personal-Lend",
      pre_title: "I lent money to someone",
      pre_description: "A friend or family member owes you",
      title: "Money you lent",
      description: null,
      icon: ArrowUpRight,
      note: "Lending moves money out of your account but doesn't lower your net worth. It's on hold until they pay you back.",
    },
    {
      value: "Personal-Borrow",
      pre_title: "I borrowed money from someone",
      pre_description: "You owe a friend or family member",
      title: "Money you borrowed",
      description: null,
      icon: ArrowDownLeft,
      note: "Borrowing adds money to your account, but it isn't income. Your net worth stays the same.",
    },
  ];

  const activeType = types.find((item) => item.value === type);
  const isLend = type === "Personal-Lend";
  const method = watch("method");
  const splitBy = watch("splitBy");
  const amount = Number(watch("amount")) || 0;
  const paymentTerm = Number(watch("paymentTerm")) || 0;
  const paymentAmount = Number(watch("paymentAmount")) || 0;
  const frequency = watch("frequency");
  const every = Number(watch("every")) || 0;

  // "every month", "every 2 weeks"; empty until the schedule is filled in
  const interval =
    every >= 1 && frequency
      ? every === 1
        ? ` every ${frequency}`
        : ` every ${every} ${frequency}s`
      : "";

  // What the split works out to, e.g. "4 payments of ₱1,250.00 every month"
  const splitPreview = (() => {
    if (method !== "SPLIT" || amount <= 0) return null;
    if (splitBy === "TERM") {
      if (paymentTerm < 2) return null;
      return `${paymentTerm} payments of ${formatCurrency(amount / paymentTerm)}${interval}`;
    }
    if (paymentAmount <= 0 || paymentAmount >= amount) return null;
    const count = Math.ceil(amount / paymentAmount);
    // The final payment covers whatever is left, e.g. ₱5,500 at ₱1,000 → ₱500
    const last = amount - paymentAmount * (count - 1);
    return `${count} payments of ${formatCurrency(paymentAmount)}${interval}${
      last !== paymentAmount ? `, last one ${formatCurrency(last)}` : ""
    }`;
  })();

  const noteText =
    method === "SPLIT"
      ? (splitPreview ??
        (amount > 0
          ? splitBy === "TERM"
            ? "Pick how many payments to see what each one will be."
            : "Enter how much each payment is to see how many there will be."
          : "Enter the amount to see what each payment will be."))
      : activeType?.note;

  const toggleSplitBy = () =>
    setValue("splitBy", splitBy === "TERM" ? "AMOUNT" : "TERM", {
      shouldValidate: true,
    });

  const onSubmit = () => {};

  // Shared by both forms: opens the date picker from an outline button
  // `allow` limits the picker: an upcoming payment can't be in the past, and
  // money already lent or borrowed can't be in the future
  const renderDateField = (
    label: string,
    empty: string,
    allow: "past" | "future",
  ) => (
    <FormField
      control={control}
      name="date"
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>
            {label}
            <RequiredMark />
          </FormLabel>
          <Button
            variant="outline"
            type="button"
            className={cn(
              "w-full justify-start text-left font-normal",
              !field.value && "text-muted-foreground",
            )}
            onClick={() => setOpenDate(true)}
          >
            <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
            {field.value ? moment(field.value).format(dateFormat) : empty}
          </Button>
          <DatePicker
            open={openDate}
            setOpen={setOpenDate}
            disablePast={allow === "future"}
            disableFuture={allow === "past"}
            removeTime
            field={field}
          />
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const renderTextField = (
    name: string,
    label: string,
    placeholder?: string,
    numeric = false,
  ) => (
    <FormField
      name={name as keyof LoanForm}
      control={control}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label}
            <RequiredMark />
          </FormLabel>
          <FormControl>
            <Input
              {...field}
              value={(field.value as string | number | undefined) ?? ""}
              placeholder={placeholder}
              inputMode={numeric ? "decimal" : undefined}
              autoComplete="off"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <CommonDialog
      open={open}
      setOpen={(open) => {
        if (!open) handleClose();
        else setOpen(true);
      }}
      isDirty={!!type && isDirty}
      title={
        !type ? "New loan" : isEdit ? "Edit details" : (activeType?.title ?? "")
      }
      description={
        !type
          ? "What kind of loan is this?"
          : (activeType?.description ?? undefined)
      }
      contentClassName={!type ? "sm:max-w-md" : "sm:max-w-lg"}
      icon={activeType?.icon}
    >
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5"
        >
          {!type ? (
            <div role="list" className="flex flex-col gap-3">
              {types.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setType(item.value)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-medium">
                      {item.pre_title}
                    </span>
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      {item.pre_description}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          ) : type === "Bank" ? (
            <>
              <section className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {renderTextField("title", "Loan name", "e.g. Personal loan")}
                  {renderTextField("counterparty", "Lender", "e.g. BPI")}
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {renderTextField(
                    "amount",
                    "Amount borrowed",
                    "e.g. 50,000",
                    true,
                  )}
                  {renderTextField(
                    "amountReceived",
                    "Amount received",
                    "After fees",
                    true,
                  )}
                </div>
                <AccountSelect
                  name="account"
                  label="Received in"
                  assets={assetData}
                  control={control}
                  categories={accountCategories}
                />
              </section>

              <Separator />

              <section className="flex flex-col gap-4">
                <InterestMethodSelector control={control} />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {renderTextField(
                    "interest",
                    "Interest per year (%)",
                    "e.g. 8",
                    true,
                  )}
                  {renderTextField(
                    "duration",
                    "Number of months",
                    "e.g. 12",
                    true,
                  )}
                </div>
                {renderDateField("First payment due", "Pick a date", "future")}
              </section>
            </>
          ) : (
            <>
              <section className="flex flex-col gap-4">
                {renderTextField(
                  "counterparty",
                  isLend ? "Who did you lend to?" : "Who did you borrow from?",
                  "e.g. Juan",
                )}
                {renderTextField(
                  "purpose",
                  "What was it for?",
                  "e.g. Rent, hospital bill",
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {renderTextField("amount", "Amount", "e.g. 5,000", true)}
                  {renderDateField("Date", "Pick a date", "past")}
                </div>
                <AccountSelect
                  name="account"
                  label={isLend ? "Paid from" : "Received in"}
                  assets={assetData}
                  control={control}
                  categories={accountCategories}
                />
              </section>
              <Separator />
              <PaymentMethodSelector control={control} />
              {method === "SPLIT" && (
                <section className="flex flex-col gap-2">
                  {splitBy === "AMOUNT" ? (
                    renderTextField(
                      "paymentAmount",
                      "Amount of each payment",
                      "e.g. 1,000",
                      true,
                    )
                  ) : (
                    <FormField
                      control={control}
                      name="paymentTerm"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Number of payments
                            <RequiredMark />
                          </FormLabel>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {TERM_PRESETS.map((term) => {
                              const selected = paymentTerm === term;
                              return (
                                <button
                                  key={term}
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() =>
                                    setValue("paymentTerm", term, {
                                      shouldValidate: true,
                                      shouldDirty: true,
                                    })
                                  }
                                  className={cn(
                                    "h-9 w-10 rounded-lg border text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    selected
                                      ? "border-primary bg-primary/10 font-medium text-primary"
                                      : "border-border hover:bg-muted",
                                  )}
                                >
                                  {term}
                                </button>
                              );
                            })}
                            <FormControl>
                              <Input
                                {...field}
                                value={
                                  TERM_PRESETS.includes(paymentTerm)
                                    ? ""
                                    : (field.value ?? "")
                                }
                                type="number"
                                inputMode="numeric"
                                min={2}
                                max={60}
                                step={1}
                                placeholder="Other"
                                aria-label="Other number of payments"
                                className="h-9 w-25 text-sm"
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value === ""
                                      ? null
                                      : Number(e.target.value),
                                  )
                                }
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  <button
                    type="button"
                    onClick={toggleSplitBy}
                    className="self-start text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {splitBy === "TERM"
                      ? "Set the amount of each payment instead"
                      : "Set the number of payments instead"}
                  </button>
                  {/* Both split modes need to know how often payments come */}
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <FormField
                      name="every"
                      control={control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Pay every
                            <RequiredMark />
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              type="number"
                              min={1}
                              placeholder="1"
                              className="text-sm"
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value === ""
                                    ? null
                                    : Number(e.target.value),
                                )
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      name="frequency"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <FormItem>
                          <FormLabel>
                            Period
                            <RequiredMark />
                          </FormLabel>
                          <FormControl>
                            <Select
                              value={value ?? ""}
                              onValueChange={onChange}
                            >
                              <SelectTrigger className="h-10 text-sm">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                {frequencyList.map((freq) => (
                                  <SelectItem key={freq} value={freq}>
                                    {/* "every 2" + "Weeks" reads naturally */}
                                    {freq.charAt(0).toUpperCase() +
                                      freq.slice(1) +
                                      (every > 1 ? "s" : "")}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </section>
              )}
            </>
          )}

          {type && noteText && (
            <div className="flex items-start gap-2 rounded-lg bg-muted/40 p-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <p
                aria-live="polite"
                className={cn(
                  "text-xs leading-relaxed text-muted-foreground",
                  splitPreview && "font-medium text-foreground",
                )}
              >
                {noteText}
              </p>
            </div>
          )}
        </form>

        {type && (
          <DialogFooter className="flex flex-col-reverse gap-2 border-t px-5 py-3 sm:flex-row sm:justify-between">
            {!isEdit ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setType(null)}
              >
                <ChevronLeft className="hidden sm:inline mr-1 h-4 w-4" />
                Back
              </Button>
            ) : (
              <span />
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                type="button"
                onClick={handleSubmit(onSubmit)}
                disabled={!isDirty || !isValid}
              >
                {isEdit ? "Save changes" : "Add loan"}
              </Button>
            </div>
          </DialogFooter>
        )}
      </FormProvider>
    </CommonDialog>
  );
};

const RequiredMark = () => (
  <span aria-hidden className="ml-0.5 text-destructive">
    *
  </span>
);
export default LoanDialog;
