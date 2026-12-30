import { CreateMasterclassInput } from "@/domain/validators/masterclass.schema";

export type { CreateMasterclassInput };

export interface CompleteMasterclassInput {
  recapSummary: string;
  attendeesCountActual: number;
  satisfactionRate: number;
}
