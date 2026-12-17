import { ChoicePill } from "./ChoicePill";
import { FieldError } from "./FieldError";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TuitionFormValues } from "./hooks/useTuitionForm";

const MODES = ["Online", "Offline"];
const TUITION_TYPES = ["Group batch", "1-on-1"];

type TuitionModeFieldsProps = {
  form: TuitionFormValues;
  errors: Record<string, string>;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSelectChange: (name: string, value: string | null) => void;
};

// mode, tuition type, conditional location/maxStudents
export function TuitionModeFields({
  form,
  errors,
  onChange,
  onSelectChange,
}: TuitionModeFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Mode</Label>
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((option) => (
              <ChoicePill
                key={option}
                active={form.mode === option}
                onClick={() => onSelectChange("mode", option)}
              >
                {option}
              </ChoicePill>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Tuition type</Label>
          <div className="grid grid-cols-2 gap-2">
            {TUITION_TYPES.map((option) => (
              <ChoicePill
                key={option}
                active={form.tuitionType === option}
                onClick={() => onSelectChange("tuitionType", option)}
              >
                {option}
              </ChoicePill>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {form.mode === "Offline" && (
          <div className="space-y-1.5">
            <Label htmlFor="location">Location (for Offline)</Label>
            <Input
              id="location"
              name="location"
              className="h-10"
              placeholder="e.g. Dhanmondi, Dhaka"
              value={form.location}
              onChange={onChange}
            />
            <FieldError message={errors.location} />
          </div>
        )}

        {form.tuitionType === "Group batch" && (
          <div className="space-y-1.5">
            <Label htmlFor="maxStudents">Max students in group</Label>
            <Input
              id="maxStudents"
              name="maxStudents"
              inputMode="numeric"
              className="h-10"
              placeholder="e.g. 8"
              value={form.maxStudents}
              onChange={onChange}
            />
            <FieldError message={errors.maxStudents} />
          </div>
        )}
      </div>
    </>
  );
}
