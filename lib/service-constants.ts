export const SERVICE_CATEGORIES = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
] as const

/** Canonical kebab-case service modes used across forms, URLs and records. */
export const SERVICE_MODES = ["home-visit", "shop-drop-off"] as const

export const SERVICE_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
] as const

export function isServiceCategory(value: string) {
  return (SERVICE_CATEGORIES as readonly string[]).includes(value)
}

export function isServiceMode(value: string) {
  return (SERVICE_MODES as readonly string[]).includes(value)
}
