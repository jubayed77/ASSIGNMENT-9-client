// Shared application types.

export type ApplicationStatus = "pending" | "accepted" | "rejected" | "approved";

export type Application = {
  _id?: string;
  id?: string;
  tuitionId?: string;
  tuitionTitle?: string;
  mentorId?: string;
  mentorName?: string;
  mentorEmail?: string;
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  studentPhone?: string;
  preferredSchedule?: string;
  learningNote?: string;
  status?: ApplicationStatus | string;
  createdAt?: string;
};

export type ApplyForm = {
  name: string;
  email: string;
  phone: string;
  preferredSchedule: string;
  learningNote: string;
};
