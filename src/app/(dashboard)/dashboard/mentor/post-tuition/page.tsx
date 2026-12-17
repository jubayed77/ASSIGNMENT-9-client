"use client";

import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { RoleGuard } from "@/components/RoleGuard";
import {
  FREE_MENTOR_TUITION_LIMIT,
  canPostTuition,
  isPremium,
} from "@/lib/planLimits";
import { TuitionPostForm } from "@/components/post-tuition/TuitionPostForm";
import { useMentorTuitionCount } from "@/components/post-tuition/hooks/useMentorTuitionCount";
import { useTuitionForm } from "@/components/post-tuition/hooks/useTuitionForm";
import { usePostTuition } from "@/components/post-tuition/hooks/usePostTuition";

// mentor tuition post page content
function PostTuitionContent() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const premium = isPremium(user);
  const { count, loading } = useMentorTuitionCount({
    userId: user?.id,
    userEmail: user?.email,
  });

  const isLoading = isPending || loading;
  const limitReached = !isLoading && !canPostTuition(user, count);

  const { form, errors, handleChange, handleSelectChange, toggleDay, validate, updateField } =
    useTuitionForm();

  const { isSubmitting, handleSubmit } = usePostTuition({
    form,
    validate,
    limitReached,
    mentorId: user?.id,
    mentorName: user?.name,
    mentorEmail: user?.email,
  });

  return (
    <TuitionPostForm
      form={form}
      errors={errors}
      isSubmitting={isSubmitting}
      isLoading={isLoading}
      isPremium={premium}
      count={count}
      limit={FREE_MENTOR_TUITION_LIMIT}
      limitReached={limitReached}
      onSubmit={handleSubmit}
      onCancel={() => router.push("/dashboard/my-tuitions")}
      onUpgrade={() => router.push("/pricing")}
      onChange={handleChange}
      onSelectChange={handleSelectChange}
      onToggleDay={toggleDay}
      onBannerChange={(url) => updateField("bannerImage", url)}
    />
  );
}

export default function PostTuitionPage() {
  return (
    <RoleGuard allowed={["mentor"]}>
      <PostTuitionContent />
    </RoleGuard>
  );
}
