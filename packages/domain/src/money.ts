/**
 * Valores monetários são sempre inteiros em centavos (BRL).
 * Nunca usar ponto flutuante para somar dinheiro.
 */
export type Cents = number & { readonly __brand: 'Cents' };

export function cents(value: number): Cents {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Valor em centavos inválido: ${value}`);
  }
  return value as Cents;
}

export function sumCents(values: readonly Cents[]): Cents {
  let total = 0;
  for (const v of values) total += v;
  return cents(total);
}

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatBRL(value: Cents): string {
  return BRL.format(value / 100);
}

/**
 * Converte texto no formato brasileiro ("1.234,56", "R$ -10,00") para centavos.
 * Usado na importação de relatórios.
 */
export function parseBRL(text: string): Cents {
  const cleaned = text.replace(/R\$\s?/g, '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
  if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) {
    throw new Error(`Valor monetário não reconhecido: "${text}"`);
  }
  const [intPart, decPart = ''] = cleaned.split('.');
  const negative = intPart!.startsWith('-');
  const abs = Math.abs(Number(intPart)) * 100 + Number(decPart.padEnd(2, '0'));
  return cents(negative ? -abs : abs);
}
