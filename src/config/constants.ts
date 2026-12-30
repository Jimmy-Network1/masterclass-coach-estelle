export const ADMIN_COOKIE_NAME = "mc_admin_token";
export const FACEBOOK_PAGE_URL = "https://www.facebook.com/estellesidoniengo";

export function formatMoney(amount: number, currency: string = "XAF"): string {
  const formattedNumber = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(amount);

  if (currency === "XAF" || currency === "XOF") {
    return `${formattedNumber} FCFA`;
  }
  if (currency === "EUR") {
    return `${formattedNumber} €`;
  }
  if (currency === "USD") {
    return `${formattedNumber} $`;
  }
  return `${formattedNumber} ${currency}`;
}

export function formatDateFr(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Douala",
  }).format(d);
}

export function formatShortDateFr(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Douala",
  }).format(d);
}

export function formatTimeFr(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Douala",
  })
    .format(d)
    .replace(":", "h");
}

export function buildWhatsAppUrl(phoneRaw: string, message: string): string {
  const digits = phoneRaw.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
