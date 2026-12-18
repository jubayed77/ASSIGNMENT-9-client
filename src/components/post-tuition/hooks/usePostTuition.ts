import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createMentorTuition } from "@/lib/action";
import type { TuitionFormValues } from "./useTuitionForm";

type UsePostTuitionArgs = {
  form: TuitionFormValues;
  validate: () => boolean;
  limitReached: boolean;
  mentorId?: string;
  mentorName?: string;
  mentorEmail?: string;
};

// submit logic (limit check + create tuition)
export function usePostTuition({
  form,
  validate,
  limitReached,
  mentorId,
  mentorName,
  mentorEmail,
}: UsePostTuitionArgs) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (limitReached) {
      toast.error("Your free post limit is finished.", {
        description: "If you want to post more tuitions, please pay and upgrade to Premium.",
      });
      router.push("/pricing");
      return;
    }

    const valid = validate();
    if (!form.image || !form.image.trim()) {
      toast.error("Image upload failed", {
        description: "Please upload a valid banner image before posting.",
      });
      return;
    }
    if (!valid) return;

    setIsSubmitting(true);

    try {
      const payload = {
        ...form,
        image: form.image,
        mentorId: mentorId ?? "",
        mentorName: mentorName ?? "",
        mentorEmail: (mentorEmail ?? "").toLowerCase(),
        location: form.mode === "Offline" ? form.location : "",
        maxStudents: form.maxStudents ? Number(form.maxStudents) : null,
        monthlyFee: Number(form.monthlyFee),
        daysPerWeek: Number(form.daysPerWeek),
        approvalStatus: "pending",
        isActive: true,
        createdAt: new Date().toISOString(),
      };

      // Verify image URL is present in the submitted payload.
      console.log("[post-tuition] payload:", payload);

      await createMentorTuition(payload);

      toast.success("Tuition posted", {
        description: "Your tuition listing has been submitted for review.",
      });
      router.push("/dashboard/my-tuitions?status=pending");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Something went wrong. Please try again.";
      // console.error দিলে Next.js dev overlay দেখায়, তাই শুধু message দেখাচ্ছি
      console.warn("Post tuition error:", message);
      toast.error("Failed to post tuition", {
        description: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return { isSubmitting, handleSubmit, router };
}
