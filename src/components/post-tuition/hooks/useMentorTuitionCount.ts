import { useEffect, useState } from "react";

import { fetchMentorTuitions } from "@/lib/action";

type UseMentorTuitionCountArgs = {
  userId?: string;
  userEmail?: string;
};

// mentor-এর নিজের tuition কতগুলো আছে সেটা আনে
export function useMentorTuitionCount({
  userId,
  userEmail,
}: UseMentorTuitionCountArgs) {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCount() {
      if (!userId && !userEmail) {
        setLoading(false);
        return;
      }
      try {
        // Own tuitions only (server enforces by token; params are fallback)
        const data: unknown = await fetchMentorTuitions({
          mentorEmail: userEmail ?? "",
          mentorId: userId ?? "",
        });
        const list = Array.isArray(data) ? (data as Array<Record<string, unknown>>) : [];
        const mine = list.filter((t) => {
          const mentorId = t["mentorId"] ?? t["tutorId"];
          const mentorEmail = t["mentorEmail"] ?? t["tutorEmail"];
          const sameId = userId && mentorId && String(mentorId) === String(userId);
          const sameEmail =
            userEmail &&
            mentorEmail &&
            String(mentorEmail).toLowerCase() === String(userEmail).toLowerCase();
          return Boolean(sameId || sameEmail);
        });
        setCount(mine.length);
      } catch (error) {
        console.error("Failed to load tuition count:", error);
        setCount(0);
      } finally {
        setLoading(false);
      }
    }

    void loadCount();
  }, [userId, userEmail]);

  return { count, loading };
}
