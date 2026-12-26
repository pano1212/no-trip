import { PaymentGroup } from "../types/finance";

export const SUPPORTED_CURRENCIES = ["LAK", "THB", "USD"] as const;

export const currency = {
  format: (amount: number, currencyCode?: string) => {
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: (currencyCode || "USD").toUpperCase(),
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    } catch {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    }
  },
};

export const tripCurrencyOf = (group?: Pick<PaymentGroup, "currency">) =>
  (group?.currency || "LAK").toUpperCase();

/** Convert an amount into the trip's currency; null when no exchange rate is set. */
export function toTripAmount(
  amount: number,
  fromCurrency: string | undefined,
  group?: Pick<PaymentGroup, "currency" | "rates">,
): number | null {
  const tripCurrency = tripCurrencyOf(group);
  const from = (fromCurrency || tripCurrency).toUpperCase();
  if (from === tripCurrency) return amount;
  const rate = group?.rates?.[from];
  return rate && rate > 0 ? amount * rate : null;
}
