const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatPrice(value: number) {
  return priceFormatter.format(Number.isFinite(value) ? value : 0)
}
