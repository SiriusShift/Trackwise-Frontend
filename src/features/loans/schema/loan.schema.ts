import { requiredString } from "@/shared/schema/fields";
import z from "zod";

export const loanForm = {
  schema: z.object({
    name: requiredString("Name is required").max(
      100,
      "Name must be 100 characters or less",
    ),
    type: requiredString("Type is required"),
    direction: requiredString("Direction is required"),
  }),
};

export type LoanForm = z.infer<typeof loanForm.schema>;
