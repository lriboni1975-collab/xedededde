export interface PricePoint {
  date: string;
  price: number;
}

export interface AmazonDeal {
  id: string;
  title: string;
  price: string;
  numericPrice: number;
  originalPrice?: string;
  discount: string;
  imageUrl: string;
  url: string;
  category: string;
  priceHistory: PricePoint[];
}

export interface AppState {
  isAuthenticated: boolean;
  deals: AmazonDeal[];
  loading: boolean;
  error: string | null;
}
