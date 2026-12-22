export const SITE = {
  name: "HandiGo!",
  tagline: "Every home has a to-do list. Consider it handled.",
  description:
    "Book vetted local pros for plumbing, electrical, appliance and home repair work — honest pricing, on-time visits, guaranteed results.",
  email: "hello@handigo.com",
  phone: "+1 (415) 555-0134",
  phoneHref: "+14155550134",
  address: "88 Mission Street, Suite 400, San Francisco, CA 94105",
  hours: "Mon – Sat · 8:00 AM – 8:00 PM",
  emergency: "24/7 emergency callouts available",
} as const

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "How It Works", href: "/#how-it-works" },
] as const

export const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Become a Technician", href: "/about#technicians" },
  { label: "Help Center", href: "/about#faq" },
] as const

export const SERVICE_CATEGORIES = [
  {
    slug: "smartphone",
    name: "Smartphone",
    icon: "smartphone",
    blurb: "Screen, battery, charging port & software repairs",
    from: 25,
    includes: ["Screen replacement", "Battery replacement", "Charging port repair"],
  },
  {
    slug: "laptop-pc",
    name: "Laptop & PC",
    icon: "laptop",
    blurb: "Screen, keyboard, motherboard & OS support",
    from: 45,
    includes: ["Screen replacement", "Keyboard repair", "Virus removal & OS install"],
  },
  {
    slug: "ac",
    name: "AC",
    icon: "wind",
    blurb: "Servicing, gas refill & installation",
    from: 69,
    includes: ["AC tune-up & cleaning", "Gas refill", "Installation"],
  },
  {
    slug: "refrigerator",
    name: "Refrigerator",
    icon: "snowflake",
    blurb: "Cooling, defrost & compressor repair",
    from: 55,
    includes: ["Cooling issue fix", "Defrost repair", "Compressor service"],
  },
  {
    slug: "tv",
    name: "TV",
    icon: "tv",
    blurb: "Screen, panel & motherboard repair",
    from: 40,
    includes: ["Screen replacement", "Panel repair", "Motherboard service"],
  },
  {
    slug: "washing-machine",
    name: "Washing Machine",
    icon: "washing-machine",
    blurb: "Drum, motor & drainage repair",
    from: 55,
    includes: ["Drum repair", "Motor service", "Drainage fix"],
  },
  {
    slug: "electrical",
    name: "Electrical",
    icon: "zap",
    blurb: "Wiring, outlets, lighting & panels",
    from: 59,
    includes: ["Outlet & switch repair", "Lighting installation", "Safety inspections"],
  },
] as const

export const SOCIAL_LINKS = [
  { label: "HandiGo! on X", key: "x", href: "https://x.com" },
  { label: "HandiGo! on Facebook", key: "facebook", href: "https://facebook.com" },
  { label: "HandiGo! on Instagram", key: "instagram", href: "https://instagram.com" },
  { label: "HandiGo! on LinkedIn", key: "linkedin", href: "https://linkedin.com" },
] as const

export const TRUST_STATS = [
  { value: "12k+", label: "Homes cared for" },
  { value: "4.9/5", label: "Average rating" },
  { value: "45 min", label: "Fastest response" },
  { value: "100%", label: "Work guaranteed" },
] as const

export const HOW_IT_WORKS = [
  {
    step: "01",
    icon: "search",
    title: "Find a Service",
    description:
      "Search by device or browse approved repair listings with upfront starting prices and clear service modes.",
  },
  {
    step: "02",
    icon: "send",
    title: "Send a Request",
    description:
      "Share your device issue, preferred visit date and address. A verified technician confirms the job.",
  },
  {
    step: "03",
    icon: "wrench",
    title: "Technician Fixes It",
    description:
      "Your assigned technician diagnoses and repairs the device at home or at the shop, with status updates along the way.",
  },
  {
    step: "04",
    icon: "card",
    title: "Pay After Completion",
    description:
      "Nothing is charged upfront. Once the repair is marked complete, pay securely through Stripe Checkout.",
  },
] as const

export const WHY_CHOOSE_US = [
  {
    icon: "badge",
    title: "Verified Technicians",
    description:
      "Every technician is reviewed before listings go live, and every service is approved by our admin team.",
  },
  {
    icon: "shield",
    title: "Pay After Service",
    description:
      "No advance payment. You only check out after the technician has completed and marked your repair done.",
  },
  {
    icon: "wallet",
    title: "Upfront Starting Prices",
    description:
      "Compare base prices, service modes and estimated duration before you send a request. No hidden call-out fees.",
  },
  {
    icon: "check",
    title: "Tracked Every Step",
    description:
      "Follow your booking from request to completion, and keep every payment receipt in your HandiGo! dashboard.",
  },
] as const

export const PLATFORM_STATS = [
  { value: "120+", label: "Verified technicians" },
  { value: "12k+", label: "Jobs completed" },
  { value: "4.9/5", label: "Average customer rating" },
  { value: "0", label: "Paid before a repair" },
] as const

export const TESTIMONIALS = [
  {
    quote:
      "My phone screen was shattered and I had a replacement booked the same day. The technician came home, fixed it in under an hour, and I paid only after I checked the display.",
    name: "Maya Rahman",
    area: "Downtown",
    service: "Smartphone screen repair",
  },
  {
    quote:
      "The AC wasn't cooling and two other shops quoted blindly. HandiGo! showed the starting price, the technician diagnosed a gas leak, and checkout was simple after the job.",
    name: "Daniel Okafor",
    area: "Mission District",
    service: "AC tune-up & gas refill",
  },
  {
    quote:
      "Our washing machine stopped draining on a Sunday. I sent a request, got a confirmed time slot, and the repair was done without any surprise charges.",
    name: "Sofia Alvarez",
    area: "Noe Valley",
    service: "Washing machine drainage fix",
  },
] as const
