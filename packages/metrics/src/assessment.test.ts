import { describe, expect, it } from 'vitest';
import { assess, linearProjection } from './assessment';

const up = { higherIsBetter: true, tolerance: { kind: 'relative' as const, amount: 0.05 } };
const down = { higherIsBetter: false, tolerance: { kind: 'absolute' as const, amount: 0.01 } };

describe('assess', () => {
  it('acima da meta é bom quando subir é bom', () => {
    expect(assess(105, 100, up)).toBe('bom');
    expect(assess(100, 100, up)).toBe('bom');
  });
  it('dentro da tolerância relativa é perto', () => {
    expect(assess(96, 100, up)).toBe('perto');
    expect(assess(95, 100, up)).toBe('perto');
    expect(assess(94.9, 100, up)).toBe('atencao');
  });
  it('CMV: abaixo da meta é bom, até 1 p.p. acima é perto, além disso atenção', () => {
    expect(assess(0.29, 0.3, down)).toBe('bom');
    expect(assess(0.305, 0.3, down)).toBe('perto');
    expect(assess(0.334, 0.3, down)).toBe('atencao');
  });
  it('sem valor ou sem meta é informação insuficiente', () => {
    expect(assess(null, 0.3, down)).toBe('insuficiente');
    expect(assess(0.3, null, down)).toBe('insuficiente');
  });
});

describe('linearProjection', () => {
  it('projeta o ritmo atual para o período inteiro', () => {
    expect(linearProjection(80_000, 8, 31)).toBe(310_000);
  });
  it('sem dias decorridos não projeta', () => {
    expect(linearProjection(0, 0, 31)).toBeNull();
  });
});
