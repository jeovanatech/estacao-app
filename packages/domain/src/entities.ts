import type { Cents } from './money';
import type { LocalDate } from './time';
import type { BusinessUnit } from './units';

/**
 * Entidades normalizadas do domínio. Não conhecem o formato do HITS.
 * Todo registro vindo de fonte externa carrega `SourceTrace`.
 */
export type SourceSystem = 'mock' | 'hits_mcp' | 'hits_api' | 'hits_file' | 'hits_browser' | 'app';

export interface SourceTrace {
  sourceSystem: SourceSystem;
  /** Identificador do registro na origem. */
  sourceId: string;
  /** Última atualização informada pela origem, quando existir. */
  sourceUpdatedAt?: Date;
}

export interface Room extends SourceTrace {
  code: string;
  roomType: string;
  active: boolean;
}

export type ReservationStatus = 'confirmada' | 'hospedado' | 'finalizada' | 'cancelada' | 'no_show';

export interface Reservation extends SourceTrace {
  customerSourceId?: string;
  checkIn: LocalDate;
  /** Data de saída (exclusiva para contagem de diárias). */
  checkOut: LocalDate;
  status: ReservationStatus;
  channel?: string;
  createdOn: LocalDate;
}

/** Uma diária vendida, com o valor efetivo após descontos. */
export interface StayNight extends SourceTrace {
  reservationSourceId: string;
  roomSourceId: string;
  date: LocalDate;
  amount: Cents;
}

/** Conta/comanda fechada no PDV ou na hospedagem. */
export interface Sale extends SourceTrace {
  unit: BusinessUnit;
  date: LocalDate;
  total: Cents;
  /** Número de pessoas atendidas, quando informado. */
  covers?: number;
  customerSourceId?: string;
  cancelled: boolean;
}

/** Pagamento efetivamente realizado (saída de caixa). */
export interface Payment extends SourceTrace {
  unit: BusinessUnit;
  paidOn: LocalDate;
  amount: Cents;
  categoryCode: string;
  supplierSourceId?: string;
  documentNumber?: string;
}

export interface Customer extends SourceTrace {
  name: string;
  birthDate?: LocalDate;
  firstSeenOn?: LocalDate;
}
