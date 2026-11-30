export interface Article {
  id: string;
  title: string;
  description: string;
  price: string;
  shippingCost: string;
  category: string;
  status: string;
  rejectionReason?: string | null;
  createdAt: string;
}

export interface ArticlePage {
  items: Article[];
  nextCursor: string | null;
}

export interface ArticleInput {
  title: string;
  description: string;
  price: number;
  shippingCost: number;
  category: string;
}
