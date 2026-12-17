// Shared rating types.

export type RatingItem = {
  _id?: string;
  tuitionId?: string;
  rating?: number;
  comment?: string;
  reviewerName?: string;
  reviewerEmail?: string;
  reviewerId?: string;
  createdAt?: string;
};

export type RatingSummary = {
  avgRating: number;
  count: number;
};
