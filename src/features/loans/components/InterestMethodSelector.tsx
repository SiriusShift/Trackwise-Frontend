import { cn } from "@/lib/utils";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/shared/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import { Bell, Zap } from "lucide-react";

type Method = "ADD_ON" | "REDUCING_BALANCE" | "FLAT_FEE" | "NONE";

const OPTIONS = [
  {
    value: "ADD_ON" as Method,
    label: "Same interest every month",
    description:
      "Interest is based on the full amount you borrowed, so it doesn't go down as you pay. Most bank personal loans and card installments work this way.",
  },
  {
    value: "REDUCING_BALANCE" as Method,
    label: "Interest gets smaller as I pay",
    description:
      "Interest is charged only on what you still owe. SSS, Pag-IBIG, car and housing loans usually work this way.",
  },
  {
    value: "FLAT_FEE" as Method,
    label: "Just a fee, no interest",
    description:
      "You pay a fixed fee on top of the amount, spread across the payments. Common with GGives, SPayLater and BNPL plans.",
  },
  {
    value: "NONE" as Method,
    label: "No interest",
    description:
      "You pay back exactly what you borrowed, split into equal payments.",
  },
];

export const InterestMethodSelector = ({ control }: { control: any }) => (
  <FormField
    control={control}
    name="behaviour"
    render={({ field: { onChange, value } }) => (
      <FormItem>
        <div className="space-y-2">
            <p className="text-sm font-medium">How is interest charged?</p>
          <FormControl>
            <RadioGroup
              value={value}
              onValueChange={onChange}
              className="flex flex-col gap-3"
            >
              {OPTIONS.map(({ value: opt, label, description }) => {
                const selected = value === opt;
                const id = `interest-method-${opt}`;
                return (
                  <label
                    key={opt}
                    htmlFor={id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-2 text-left transition-all duration-200",
                      selected
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                        : "border-border bg-background hover:border-primary/40 hover:bg-muted/40",
                    )}
                  >
                    <RadioGroupItem value={opt} id={id} className="mt-0.5 h-4 w-4" />
                    <div className="flex flex-col">
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-xs leading-relaxed text-muted-foreground mt-1">
                        {description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </RadioGroup>
          </FormControl>
          <FormMessage />
        </div>
      </FormItem>
    )}
  />
);
