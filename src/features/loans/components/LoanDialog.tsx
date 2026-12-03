import CommonDialog from "@/shared/components/dialog/CommonDialog";
import { Button } from "@/shared/components/ui/button";
import { commonDialogProps } from "@/shared/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDownLeft, ArrowUpRight, Landmark } from "lucide-react";
import { useState } from "react";
import { FormProvider, Resolver, useForm } from "react-hook-form";
import { LoanForm, loanForm } from "../schema/loan.schema";
import { LoanData } from "../types/loans.types";

interface LoanDialogProps extends commonDialogProps {
  onSaved?: (loan: LoanData) => void;
  // null creates a new loan
  loan: LoanData | null;
}

const LoanDialog = ({ open, setOpen, loan }: LoanDialogProps) => {
  const isEdit = loan != null;
  const [type, setType] = useState(null);

  const form = useForm<LoanForm>({
    resolver: zodResolver(loanForm.schema) as Resolver<LoanForm>,
  });

  const types = [
    {
      pre_title: "From a bank or lender",
      pre_description:
        "Personal, salary, SSS, Pag-IBIG, car, BNPL. Has a payment schedule",
      title: "Loan from a bank or lender",
      description: "Copy these from your loan papers or lender's app",
      icon: Landmark,
    },
    {
      pre_title: "I lent money to someone",
      pre_description: "A friend or family member owes you",
      title: "Money you lent",
      description: null,

      icon: ArrowUpRight,
    },
    {
      pre_title: "From a bank or lender",
      pre_description: "You owe a friend or family member",
      title: "Money you borrowed",
      description: null,
      icon: ArrowDownLeft,
    },
  ];

  const { handleSubmit, watch, controller } = form;
  const onSubmit = () => {};
  return (
    <CommonDialog
      open={open}
      setOpen={setOpen}
      title={!type ? "New loan" : isEdit ? "Edit details " : types[type].title}
      contentClassName={!type && `w-md`}
    >
      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col p-4"
        >
          {!type && (
            <>
              <div className="flex flex-col gap-2">
                {types.map((type) => (
                  <div className="border rounded-xl border-border p-2 flex flex-row gap-2 cursor-pointer" onClick={() => setType(type.)}>
                    <div>
                      <type.icon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      {" "}
                      <span className="text-sm">{type.pre_title}</span>
                      <span className="text-sm text-muted-foreground">
                        {type.pre_description}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2 mt-3">
                <Button variant="outline">Cancel</Button>
              </div>
            </>
          )}
        </form>
      </FormProvider>
    </CommonDialog>
  );
};

export default LoanDialog;
