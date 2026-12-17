import { FieldError } from "./FieldError";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TuitionFormValues } from "./hooks/useTuitionForm";

const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "English", "Programming"];
const CLASS_LEVELS = ["Class 6-8", "SSC", "HSC", "Admission", "University"];

type TuitionBasicsFieldsProps = {
  form: TuitionFormValues;
  errors: Record<string, string>;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSelectChange: (name: string, value: string | null) => void;
};

// title, subject, classLevel fields
export function TuitionBasicsFields({
  form,
  errors,
  onChange,
  onSelectChange,
}: TuitionBasicsFieldsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="title">Tuition title</Label>
        <Input
          id="title"
          name="title"
          className="h-10"
          placeholder="e.g. HSC Higher Math Batch"
          value={form.title}
          onChange={onChange}
        />
        <FieldError message={errors.title} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Subject</Label>
          <Select
            value={form.subject}
            onValueChange={(v) => onSelectChange("subject", v)}
          >
            <SelectTrigger className="h-10 w-full">
              <SelectValue placeholder="Select subject *" />
            </SelectTrigger>
            <SelectContent>
              {SUBJECTS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError message={errors.subject} />
        </div>

        <div className="space-y-1.5">
          <Label>Class level</Label>
          <Select
            value={form.classLevel}
            onValueChange={(v) => onSelectChange("classLevel", v)}
          >
            <SelectTrigger className="h-10 w-full">
              <SelectValue placeholder="Select class level *" />
            </SelectTrigger>
            <SelectContent>
              {CLASS_LEVELS.map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError message={errors.classLevel} />
        </div>
      </div>
    </>
  );
}
