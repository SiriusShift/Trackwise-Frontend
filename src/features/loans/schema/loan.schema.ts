import {
  numberField,
  optionalDate,
  optionalNumber,
  optionalString,
  requiredDate,
  requiredNumber,
  requiredObject,
  requiredString,
  requireFields,
  requireScheduleFields,
} from "@/shared/schema/fields";
import z from "zod";

export const bankLoanForm = {
  schema: z
    .object({
      counterparty: requiredString("Name is required"),
      title: requiredString("Title is required"),
      amount: numberField(requiredNumber("Amount is required")),
      amountReceived: optionalString,
      account: requiredObject("Account is required"),
      firstPayment: requiredDate("Date is required"),
      behaviour: optionalString,
      fee: optionalNumber,
      // Not asked for (and not required) when there's no interest
      interest: numberField(z.number().nullish()),
      duration: numberField(requiredNumber("Duration is required")),
    })
    .superRefine((data, ctx) => {
      if (
        (data.behaviour === "ADD_ON" ||
          data.behaviour === "REDUCING_BALANCE") &&
        data.interest == null
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["interest"],
          message: "Interest % is required",
        });
      }
      if (data.behaviour === "FLAT_FEE") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fee"],
          message: "Fee is required",
        });
      }
    }),
  defaultValues: {
    counterparty: "",
    title: "",
    amount: "",
    amountReceived: "",
    account: null,
    firstPayment: null,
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
      method: z.enum(["ANYTIME", "ONCE", "SPLIT"], {
        required_error: "Payment method is required",
        invalid_type_error: "Payment method is required",
      }),
      splitBy: z.enum(["TERM", "AMOUNT"]).nullish(), // only for SPLIT
      paymentAmount: numberField(z.number().positive().nullish()),
      paymentTerm: numberField(z.number().int().nullish()),
      frequency: optionalString,
      every: optionalNumber,
      firstPayment: optionalDate, // only for ONCE
      dueDate: optionalDate, // only for ONCE
    })
    // Keep the other schedule fields (repeatBy, weekday, daysOfMonth...)
    .passthrough()
    .superRefine((data, ctx) => {
      const issue = (path: string, message: string) =>
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });
      if (data.method === "ONCE") {
        requireFields(data, ctx, { dueDate: "Due date is required" });
      }
      // Payment details only matter when the loan is split up
      if (data.method !== "SPLIT") return;

      if (!data.splitBy) {
        issue("splitBy", "Choose how to split the loan");
        return;
      }
      if (data.splitBy === "TERM") {
        const term = data.paymentTerm;
        if (term == null)
          issue("paymentTerm", "Number of payments is required");
        else if (term < 2 || term > 60)
          issue("paymentTerm", "Enter between 2 and 60 payments");
        requireFields(data, ctx, {
          firstPayment: "First payment date is required",
        });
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
    // splitBy: "TERM",
    // paymentAmount: "",
    // paymentTerm: 2,
    // Most split loans are paid monthly
    // every: 1,
    // frequency: "month",
  },
};

export type BankLoanForm = z.infer<typeof bankLoanForm.schema>;
export type PersonalLoanForm = z.infer<typeof personalLoanForm.schema>;
