import {
  addDays, cents, localDate, weekday,
  type Customer, type LocalDate, type Payment, type Reservation, type Room, type Sale, type StayNight,
} from '@estacao/domain';
import { mulberry32 } from './random';

/**
 * Dados SIMULADOS. Todo registro sai com sourceSystem = 'mock' e prefixo "SIM-" no identificador.
 * Reproduz padrões plausíveis de uma pousada serrana com restaurante (fins de semana fortes,
 * inverno e São João mais cheios), mas não representa a realidade da Estação.
 */
export interface MockDataset {
  rooms: Room[];
  customers: Customer[];
  reservations: Reservation[];
  stayNights: StayNight[];
  sales: Sale[];
  payments: Payment[];
}

export interface MockOptions {
  seed?: number;
  /** Último dia gerado (inclusive). */
  until: LocalDate;
  months?: number;
  roomCount?: number;
}

const SIM = 'SIM-';
const trace = (id: string) => ({ sourceSystem: 'mock' as const, sourceId: `${SIM}${id}` });

/** Peso sazonal por mês (1 = jan). Inverno e junho (São João) mais fortes. */
const SEASON = [0.75, 0.85, 0.7, 0.75, 0.9, 1.25, 1.2, 1.05, 0.9, 0.85, 0.9, 1.0];

export function generateMockDataset(options: MockOptions): MockDataset {
  const rand = mulberry32(options.seed ?? 20261208);
  const roomCount = options.roomCount ?? 12;
  const months = options.months ?? 24;
  const end = addDays(options.until, 1);
  const [ey, em] = end.split('-').map(Number);
  const startDate = new Date(Date.UTC(ey!, em! - 1 - months, 1));
  const start = localDate(startDate.toISOString().slice(0, 10));

  const rooms: Room[] = Array.from({ length: roomCount }, (_, i) => ({
    ...trace(`QUARTO-${i + 1}`),
    code: String(101 + i),
    roomType: i < 8 ? 'Standard' : 'Suíte',
    active: true,
  }));

  const customers: Customer[] = Array.from({ length: 900 }, (_, i) => ({
    ...trace(`CLIENTE-${i + 1}`),
    name: `Cliente simulado ${i + 1}`,
    birthDate: localDate(`19${60 + Math.floor(rand() * 40)}-${String(1 + Math.floor(rand() * 12)).padStart(2, '0')}-${String(1 + Math.floor(rand() * 28)).padStart(2, '0')}`),
  }));
  const pickCustomer = () => customers[Math.floor(rand() ** 1.6 * customers.length)]!.sourceId;

  const reservations: Reservation[] = [];
  const stayNights: StayNight[] = [];
  const sales: Sale[] = [];
  const payments: Payment[] = [];
  const occupiedUntil = new Map<string, LocalDate>();

  let resSeq = 0;
  let saleSeq = 0;
  for (let day = start; day < end; day = addDays(day, 1)) {
    const month = Number(day.slice(5, 7));
    const dow = weekday(day);
    const weekend = dow === 5 || dow === 6;
    const season = SEASON[month - 1]!;

    // Pousada: chegadas do dia
    const arrivalsExpected = (weekend ? 3.2 : 0.9) * season;
    const arrivals = Math.floor(arrivalsExpected + rand());
    for (let a = 0; a < arrivals; a++) {
      const room = rooms.find((r) => (occupiedUntil.get(r.sourceId) ?? start) <= day);
      if (!room) break;
      const nights = 1 + Math.floor(rand() * (weekend ? 2 : 3));
      const checkOut = addDays(day, nights);
      const id = `RES-${++resSeq}`;
      const cancelled = rand() < 0.06;
      const customerSourceId = pickCustomer();
      reservations.push({
        ...trace(id), customerSourceId, checkIn: day, checkOut,
        status: cancelled ? 'cancelada' : checkOut <= end ? 'finalizada' : 'confirmada',
        channel: rand() < 0.55 ? 'Direto' : rand() < 0.7 ? 'Booking' : 'Telefone',
        createdOn: addDays(day, -Math.floor(rand() * 40)),
      });
      if (cancelled) continue;
      occupiedUntil.set(room.sourceId, checkOut);
      const base = room.roomType === 'Suíte' ? 620_00 : 420_00;
      let stayTotal = 0;
      let lastNight = day;
      for (let n = 0; n < nights; n++) {
        const date = addDays(day, n);
        if (date >= end) break;
        const nightWeekend = [5, 6].includes(weekday(date));
        const amount = Math.round(base * (nightWeekend ? 1.15 : 0.9) * (0.92 + rand() * 0.16));
        stayNights.push({ ...trace(`${id}-N${n + 1}`), reservationSourceId: `${SIM}${id}`, roomSourceId: room.sourceId, date, amount: cents(amount) });
        stayTotal += amount;
        lastNight = date;
      }
      // Conta da hospedagem reconhecida na última diária
      sales.push({ ...trace(`CONTA-HOSP-${id}`), unit: 'pousada', date: lastNight, total: cents(stayTotal), customerSourceId, cancelled: false });
    }

    // Restaurante: contas do dia
    const checks = Math.floor((weekend ? 70 : 28) * season * (0.85 + rand() * 0.3));
    for (let c = 0; c < checks; c++) {
      const covers = 1 + Math.floor(rand() * 4);
      const total = Math.round(covers * (68_00 + rand() * 45_00));
      sales.push({
        ...trace(`COMANDA-${++saleSeq}`), unit: 'restaurante', date: day, total: cents(total), covers,
        customerSourceId: rand() < 0.35 ? pickCustomer() : undefined, cancelled: rand() < 0.01,
      });
    }

    // Pagamentos: mercadorias às terças e sextas, despesas fixas no dia 5
    if (dow === 2 || dow === 5) {
      payments.push({
        ...trace(`PAG-MERC-${day}`), unit: 'restaurante', paidOn: day,
        amount: cents(Math.round((weekend ? 9_500_00 : 6_800_00) * season * (0.85 + rand() * 0.35))),
        categoryCode: 'MERCADORIAS', supplierSourceId: `${SIM}FORNECEDOR-${1 + Math.floor(rand() * 8)}`,
        documentNumber: `NF-${Math.floor(rand() * 900000 + 100000)}`,
      });
    }
    if (day.endsWith('-05')) {
      const fixed: [string, 'pousada' | 'restaurante', number][] = [
        ['FOLHA', 'pousada', 38_000_00], ['FOLHA', 'restaurante', 31_000_00],
        ['ENERGIA', 'pousada', 6_200_00], ['ENERGIA', 'restaurante', 4_100_00],
        ['ALUGUEL', 'restaurante', 9_000_00],
      ];
      for (const [cat, unit, amount] of fixed) {
        payments.push({ ...trace(`PAG-${cat}-${unit}-${day}`), unit, paidOn: day, amount: cents(Math.round(amount * (0.95 + rand() * 0.1))), categoryCode: cat });
      }
    }
  }

  return { rooms, customers, reservations, stayNights, sales, payments };
}
