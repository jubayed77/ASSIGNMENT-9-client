import { cn } from "@/lib/utils";
import { FieldError } from "./FieldError";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TuitionFormValues } from "./hooks/useTuitionForm";

const CLASS_DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

type TuitionScheduleFieldsProps = {
  form: TuitionFormValues;
  errors: Record<string, string>;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onToggleDay: (day: string) => void;
};

// monthlyFee, daysPerWeek, classDays, startTime, endTime
export function TuitionScheduleFields({
  form,
  errors,
  onChange,
  onToggleDay,
}: TuitionScheduleFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="monthlyFee">Monthly fee (৳ / month)</Label>
          <Input
            id="monthlyFee"
            name="monthlyFee"
            inputMode="numeric"
            className="h-10"
            placeholder="3,500"
            value={form.monthlyFee}
            onChange={onChange}
          />
          <FieldError message={errors.monthlyFee} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="daysPerWeek">Days per week</Label>
          <Input
            id="daysPerWeek"
            name="daysPerWeek"
            inputMode="numeric"
            className="h-10"
            placeholder="e.g. 3"
            value={form.daysPerWeek}
            onChange={onChange}
            readOnly
          />
          <FieldError message={errors.daysPerWeek} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Class schedule - days</Label>
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7 sm:gap-2">
          {CLASS_DAYS.map((day) => {
            const active = form.classDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleDay(day)}
                className={cn(
                  "flex min-h-11 items-center justify-center rounded-lg border text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "border-indigo-400 bg-indigo-400 text-white shadow-sm hover:bg-indigo-50 dark:bg-accent/300"
                    : "border-input bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {day}
              </button>
            );
          })}
        </div>
        <FieldError message={errors.classDays} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="startTime">Class start time</Label>
          <Input
            id="startTime"
            name="startTime"
            className="h-10"
            placeholder="6:00 PM"
            value={form.startTime}
            onChange={onChange}
          />
          <FieldError message={errors.startTime} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="endTime">Class end time</Label>
          <Input
            id="endTime"
            name="endTime"
            className="h-10"
            placeholder="7:00 PM"
            value={form.endTime}
            onChange={onChange}
          />
          <FieldError message={errors.endTime} />
        </div>
      </div>
    </>
  );
}
