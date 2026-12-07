export interface Task {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
}

export interface CurrencyQuote {
  base: string;
  target: string;
  rate: number;
  updatedAt: string;
  source: string;
}
