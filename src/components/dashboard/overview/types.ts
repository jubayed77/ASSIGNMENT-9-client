/** API shapes used by the role-based overview pages. */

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

/** One row from GET /payments (admin sees all, users see their own). */
export type ApiPayment = {
  _id?: string;
  amount?: number | string;
  currency?: string;
  status?: string;
  payment_status?: string;
  paymentStatus?: string;
};

/** The signed-in user details the overview components need. */
export type OverviewUser = {
  id: string;
  name: string;
  email: string;
  premium?: boolean | null;
};

/** One summary card. */
export type OverviewStat = {
  label: string;
  value: string;
};
