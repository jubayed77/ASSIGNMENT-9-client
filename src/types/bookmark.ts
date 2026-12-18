// Shared bookmark/saved-tuition types.

export type BookmarkTuition = {
  _id?: string;
  id?: string;
  title?: string;
  subject?: string;
  classLevel?: string;
  mode?: string;
  tuitionType?: string;
  location?: string;
  monthlyFee?: number | null;
  mentorName?: string;
  mentorEmail?: string;
  image?: string;
  bannerImage?: string;
  description?: string;
  createdAt?: string;
};

export type BookmarkList = {
  plan: string;
  limit: number | null;
  used: number;
  isPremium: boolean;
  tuitions: BookmarkTuition[];
};

export type BookmarkState = {
  email: string | null;
  status: "idle" | "loading" | "ready" | "error";
  ids: string[];
  tuitions: BookmarkTuition[];
  plan: string;
  limit: number | null;
  used: number;
  isPremium: boolean;
  error: string | null;
};

export type SavedTuition = {
  id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: string;
  location: string;
  monthlyFee: number | null;
  mentorName: string;
  bannerImage: string;
  savedAt: string;
};
