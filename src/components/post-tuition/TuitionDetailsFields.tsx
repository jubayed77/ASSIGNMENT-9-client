import { FieldError } from "./FieldError";
import { BannerImageUploader } from "./BannerImageUploader";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { TuitionFormValues } from "./hooks/useTuitionForm";

type TuitionDetailsFieldsProps = {
  form: TuitionFormValues;
  errors: Record<string, string>;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBannerChange: (url: string) => void;
};

// description + banner image uploader
export function TuitionDetailsFields({
  form,
  errors,
  onChange,
  onBannerChange,
}: TuitionDetailsFieldsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          className="min-h-24"
          placeholder="Describe the syllabus, teaching style and who this batch is for..."
          value={form.description}
          onChange={onChange}
        />
        <FieldError message={errors.description} />
      </div>

      <div className="space-y-1.5">
        <Label>Banner image</Label>
        <BannerImageUploader
          value={form.bannerImage}
          onChange={onBannerChange}
          error={errors.bannerImage}
        />
      </div>
    </>
  );
}
