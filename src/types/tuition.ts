// Shared tuition types.

export type Tuition = {
  _id?: string;
  id?: string;
  title?: string;
  subject?: string;
  classLevel?: string;
  mode?: string;
  tuitionType?: string;
  location?: string;
  maxStudents?: number | null;
  monthlyFee?: number | null;
  daysPerWeek?: number | null;
  classDays?: string[];
  startTime?: string;
  endTime?: string;
  description?: string;
  image?: string;
  bannerImage?: string;
  mentorName?: string;
  mentorEmail?: string;
  mentorId?: string;
  approvalStatus?: string;
  isActive?: boolean;
  createdAt?: string;
};

export type LoadState = "loading" | "success" | "error" | "not-found";
