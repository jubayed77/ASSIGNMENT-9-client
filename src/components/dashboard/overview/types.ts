
export type ApiUser = {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  premium?: boolean;
  createdAt?: string;
};

export type ApiTuition = {
  _id?: string;
  id?: string;
  title?: string;
  mentorId?: string;
  mentorName?: string;
  mentorEmail?: string;
  monthlyFee?: number | null;
  approvalStatus?: "pending" | "approved" | "rejected";
  createdAt?: string;
};

export type ApiApplication = {
  _id?: string;
  id?: string;
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  mentorId?: string;
  mentorName?: string;
  mentorEmail?: string;
  tuitionId?: string;
  tuitionTitle?: string;
  status?: "pending" | "accepted" | "rejected" | "approved";
  createdAt?: string;
};

export type ApiPayment = {
  _id?: string;
  amount?: number | string;
  currency?: string;
  status?: string;
  payment_status?: string;
  paymentStatus?: string;
};

export type OverviewUser = {
  id: string;
  name: string;
  email: string;
  premium?: boolean | null;
};

export type OverviewStat = {
  label: string;
  value: string;
};
