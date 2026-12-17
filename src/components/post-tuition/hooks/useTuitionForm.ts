import { useState, type ChangeEvent } from "react";

export type TuitionFormValues = {
  title: string;
  subject: string;
  classLevel: string;
  mode: string;
  tuitionType: string;
  location: string;
  maxStudents: string;
  monthlyFee: string;
  daysPerWeek: string;
  classDays: string[];
  startTime: string;
  endTime: string;
  description: string;
  bannerImage: string;
};

const initialForm: TuitionFormValues = {
  title: "",
  subject: "",
  classLevel: "",
  mode: "Online",
  tuitionType: "Group batch",
  location: "",
  maxStudents: "",
  monthlyFee: "",
  daysPerWeek: "",
  classDays: [],
  startTime: "",
  endTime: "",
  description: "",
  bannerImage: "",
};

// form state + handlers + validation
export function useTuitionForm() {
  const [form, setForm] = useState<TuitionFormValues>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // একটা field update করার helper
  function updateField(name: keyof TuitionFormValues, value: string | string[]) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // input/textarea change handler
  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // select/pill change handler
  function handleSelectChange(name: string, value: string | null) {
    if (value === null) return;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // day toggle করে daysPerWeek auto-sync করে
  function toggleDay(day: string) {
    setForm((prev) => {
      const next = prev.classDays.includes(day)
        ? prev.classDays.filter((d) => d !== day)
        : [...prev.classDays, day];
      return { ...prev, classDays: next, daysPerWeek: String(next.length) };
    });
  }

  // validation (আগের rule একই, bannerImage upload required)
  function validate() {
    const e: Record<string, string> = {};

    if (form.title.trim().length < 5)
      e.title = "Title must be at least 5 characters.";
    if (!form.subject) e.subject = "Please select a subject.";
    if (!form.classLevel) e.classLevel = "Please select a class level.";
    if (form.mode === "Offline" && !form.location.trim())
      e.location = "Location is required for offline tuition.";
    if (form.tuitionType === "Group batch" && Number(form.maxStudents) < 1)
      e.maxStudents = "Max students is required for group batch.";
    if (Number(form.monthlyFee) < 500)
      e.monthlyFee = "Monthly fee must be at least 500.";
    if (form.classDays.length === 0)
      e.classDays = "Select at least one class day.";
    if (Number(form.daysPerWeek) < 1 || Number(form.daysPerWeek) > 7)
      e.daysPerWeek = "Days per week must be between 1 and 7.";
    if (Number(form.daysPerWeek) !== form.classDays.length)
      e.daysPerWeek = "Days per week must match selected class days.";
    if (!form.startTime) e.startTime = "Class start time is required.";
    if (!form.endTime) e.endTime = "Class end time is required.";
    if (form.description.trim().length < 20)
      e.description = "Description must be at least 20 characters.";
    if (!form.bannerImage) e.bannerImage = "Upload a banner image.";

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  return {
    form,
    errors,
    setErrors,
    updateField,
    handleChange,
    handleSelectChange,
    toggleDay,
    validate,
  };
}
