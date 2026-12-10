import { cn } from "@/lib/utils";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/shared/components/ui/form";
export type Method = "ANYTIME" | "ONCE" | "SPLIT";

const OPTIONS = [
  {
    value: "ANYTIME" as Method,
    label: "Anytime",
    description: "No set date",
  },
  {
    value: "ONCE" as Method,
    label: "One date",
    description: "Paid in full on a date",
  },
  {
    value: "SPLIT" as Method,
    label: "Split up",
    description: "In a few payments",
  },
];

export const PaymentMethodSelector = ({ control }: { control: any }) => (
  <FormField
    control={control}
    name="method"
    render={({ field: { onChange, value } }) => (
      <FormItem>
        <div className="space-y-3">
          <p className="text-sm font-medium">When will it be paid back?</p>
          <FormControl>
            <div role="radiogroup" className="grid grid-cols-3 gap-2">
              {OPTIONS.map(({ value: opt, label, description }) => {
                const selected = value === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange(opt)}
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-3 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-primary bg-primary/20 ring-2 ring-primary/20"
                        : "border-border bg-background hover:border-primary/40 hover:bg-muted/40",
                    )}
                  >
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs leading-snug text-muted-foreground">
                      {description}
                    </p>
                  </button>
                );
              })}
            </div>
          </FormControl>
          <FormMessage />
        </div>
      </FormItem>
    )}
  />
);
