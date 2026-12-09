import {
  numberField,
  optionalString,
  requiredDate,
  requiredNumber,
  requiredObject,
  requiredString,
  requireScheduleFields,
  scheduleDefaults,
} from "@/shared/schema/fields";
import z from "zod";

export const bankLoanForm = {
  schema: z.object({
    counterparty: requiredString("Name is required"),
    title: requiredString("Title is required"),
    amount: numberField(requiredNumber("Amount is required")),
    amountReceived: numberField(requiredNumber("Amount received is required")),
    account: requiredObject("Account is required"),
    date: requiredDate("Date is required"),
    behaviour: optionalString,
    interest: numberField(requiredNumber("Interest % is required")),
    duration: numberField(requiredNumber("Duration is required")),
  }),
  defaultValues: {
    counterparty: "",
    title: "",
    amount: "",
    amountReceived: "",
    account: null,
    date: null,
    behaviour: "ADD_ON",
    interest: "",
    duration: "",
  },
};

// How a SPLIT loan is divided: by number of payments, or by a fixed amount each
export type SplitBy = "TERM" | "AMOUNT";

export const personalLoanForm = {
  schema: z
    .object({
      counterparty: requiredString("Name is required"),
      purpose: requiredString("Purpose is required"),
      amount: numberField(
        requiredNumber("Amount is required").positive(
          "Amount must be greater than 0",
        ),
      ),
      account: requiredObject("Account is required"),
      date: requiredDate("Date is required"),
      method: requiredString("Choose when it will be paid back"),
      splitBy: z.enum(["TERM", "AMOUNT"]),
      paymentAmount: numberField(z.number().positive().nullish()),
      paymentTerm: numberField(z.number().int().nullish()),
      // Payment schedule, shared with transactions (see RepeatBySection)
      frequency: optionalString,
      every: optionalString,
    })
    // Keep the other schedule fields (repeatBy, weekday, daysOfMonth...)
    .passthrough()
    .superRefine((data, ctx) => {
      // Payment details only matter when the loan is split up
      if (data.method !== "SPLIT") return;
      const issue = (path: string, message: string) =>
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

      if (data.splitBy === "TERM") {
        const term = data.paymentTerm;
        if (term == null) issue("paymentTerm", "Number of payments is required");
        else if (term < 2 || term > 60)
          issue("paymentTerm", "Enter between 2 and 60 payments");
      } else {
        const each = data.paymentAmount;
        if (each == null) issue("paymentAmount", "Payment amount is required");
        else if (each >= data.amount)
          issue("paymentAmount", "Must be less than the total amount");
      }

      requireScheduleFields(data, ctx, { frequencyRequired: true });
    }),
  defaultValues: {
    counterparty: "",
    purpose: "",
    amount: "",
    account: null,
    // Set to today when the form opens, see LoanDialog
    date: null,
    method: null,
    splitBy: "TERM",
    paymentAmount: "",
    paymentTerm: 2,
    ...scheduleDefaults,
    // Most split loans are paid monthly
    every: 1,
    frequency: "month",
  },
};

export type BankLoanForm = z.infer<typeof bankLoanForm.schema>;
export type PersonalLoanForm = z.infer<typeof personalLoanForm.schema>;
