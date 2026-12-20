export const pricingPlans = [
  {
    name: "Free",
    description: "For personal use.",
    monthly: 0,
    yearly: 0,
    cta: "Get started",
    features: ["50 links per month", "Basic analytics", "Short links"],
  },
  {
    name: "Pro",
    description: "For regular use.",
    monthly: 0,
    yearly: 0,
    cta: "Get started",
    popular: true,
    features: ["Unlimited links", "Full analytics", "Expiry and click limits"],
  },
  {
    name: "Business",
    description: "For teams.",
    monthly: 0,
    yearly: 0,
    cta: "Get started",
    features: ["Everything in Pro", "Team members", "Priority support"],
  },
];

export const faqs = [
  {
    question: "Do I need an account to shorten a link?",
    answer:
      "You can create a short link right away. Sign in to manage your links, edit them, and view analytics in one dashboard.",
  },
  {
    question: "Can I choose a custom short name?",
    answer:
      "Yes. When creating a link, add a custom name to make it easy to recognize. If you leave it blank, snip generates one for you.",
  },
  {
    question: "Can I edit or pause a link later?",
    answer:
      "Yes. From the dashboard you can edit the destination URL, short name, title, tags, expiry, and click limit. You can also pause, resume, or delete a link anytime.",
  },
  {
    question: "Do links expire?",
    answer:
      "Only when you set an expiry date or click limit. Otherwise your link stays active until you pause or delete it.",
  },
  {
    question: "What analytics can I see?",
    answer:
      "You can track total clicks, clicks over time, top-performing links, countries, and activity patterns in the analytics view.",
  },
  {
    question: "Can I download a QR code for my link?",
    answer:
      "Yes. Open the QR option next to a link in your dashboard to preview it, download it as a PNG, or share it.",
  },
];
