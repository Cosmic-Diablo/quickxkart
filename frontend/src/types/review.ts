export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ReviewImage {
  id: number;
  reviewId: number;
  cloudinaryId: string;
  url: string;
}

export interface Review {
  id: number;
  productId: number;
  userId: number;
  rating: number; // 1..5
  title: string | null;
  comment: string | null;
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
  images?: ReviewImage[];
  user?: {
    id: number;
    name: string;
  };
}

export interface CreateReviewInput {
  productId: number;
  orderItemId: number;
  rating: number;
  title?: string;
  comment?: string;
}
