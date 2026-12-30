export type MasterclassStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "SOLD_OUT"
  | "COMPLETED"
  | "ARCHIVED";

export type MasterclassFormat = "IN_PERSON" | "ONLINE" | "HYBRID";

export type CurrencyCode = "XAF" | "XOF" | "EUR" | "USD";

export type RegistrationStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED";

export type PaymentProvider =
  | "SANDBOX_MOCK"
  | "FAPSHI"
  | "MONEYFUSION"
  | "DIRECT_MOMO";

export type PaymentStatus =
  | "INITIATED"
  | "PENDING"
  | "AWAITING_VERIFICATION"
  | "SUCCEEDED"
  | "FAILED"
  | "REFUNDED";

export type TicketPassStatus = "VALID" | "USED" | "REVOKED";

export type AdminRole = "SUPER_ADMIN" | "CHECKIN_STAFF";

export interface ProgramItem {
  timeSlot: string;
  moduleTitle: string;
  details: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SpeakerHighlight {
  icon: string;
  label: string;
  value: string;
}
