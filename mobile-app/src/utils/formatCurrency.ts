export function formatCurrency(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) return '₹0';
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function calculateDealerSavings(retailPrice: number, dealerPrice: number): number {
  if (!retailPrice || !dealerPrice || retailPrice <= dealerPrice) return 0;
  return Math.round(((retailPrice - dealerPrice) / retailPrice) * 100);
}
