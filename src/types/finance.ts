export type PaymentGroupType = "month" | "trip";
export type PaymentGroupStatus = "active" | "deleted";

export type Trip = {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  color: string;
}

export type PaymentGroup = {
  id: string;
  type: PaymentGroupType;
  name: string;
  budget: number;
  startDate?: string;
  endDate?: string;
  imageUrl?: string;
  currency?: string;
  /** Units of trip currency per 1 unit of the keyed currency, e.g. { THB: 650 } on a LAK trip. */
  rates?: Partial<Record<string, number>>;
  status?: PaymentGroupStatus;
  userId?: string;
  createdAt?: unknown;
};

export const isActivePaymentGroup = (group: PaymentGroup) => group.status !== "deleted";

export type Payment = {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  category?: string;
  currency?: string;
  paidBy: string;
  date?: string;
  checkIn?: string;
  checkOut?: string;
  note: string;
  userId?: string;
  createdAt?: unknown;
};

export type PaymentGroupWithTotal = PaymentGroup & {
  total: number;
};

export type NewPaymentGroup = Omit<PaymentGroup, "id" | "createdAt">;
export type NewPayment = Omit<Payment, "id" | "createdAt">;

export type Listener<T> = (items: T[]) => void;
