import { describe, expect, it } from 'vitest';
import { scopeCoverage, sourceStatus, type UnitSource } from './coverage';

const pousadaHits: UnitSource = { unit: 'pousada', sourceSystem: 'hits_mcp', dataUntil: '2026-12-08', lastSyncAt: new Date('2026-12-09T12:00:00Z'), status: 'atualizado' };
const restauranteSemFonte: UnitSource = { unit: 'restaurante', sourceSystem: null, dataUntil: null, lastSyncAt: null, status: 'sem_fonte' };

describe('scopeCoverage', () => {
  it('libera a pousada com dados até o fim do período', () => {
    expect(scopeCoverage('pousada', [pousadaHits, restauranteSemFonte], '2026-12-08').complete).toBe(true);
  });
  it('bloqueia o Geral quando o restaurante não tem fonte', () => {
    const c = scopeCoverage('geral', [pousadaHits, restauranteSemFonte], '2026-12-08');
    expect(c.complete).toBe(false);
    expect(c.missing).toEqual(['restaurante']);
  });
  it('bloqueia quando os dados não chegam ao fim do período', () => {
    expect(scopeCoverage('pousada', [pousadaHits], '2026-12-09').missing).toEqual(['pousada']);
  });
  it('nunca soma dados simulados com reais', () => {
    const restSim: UnitSource = { unit: 'restaurante', sourceSystem: 'mock', dataUntil: '2026-12-08', lastSyncAt: null, status: 'simulado' };
    const c = scopeCoverage('geral', [pousadaHits, restSim], '2026-12-08');
    expect(c.complete).toBe(false);
    expect(c.mixesSimulatedAndReal).toBe(true);
  });
  it('libera o Geral quando as duas operações são simuladas', () => {
    const sim = (unit: 'pousada' | 'restaurante'): UnitSource => ({ unit, sourceSystem: 'mock', dataUntil: '2026-12-08', lastSyncAt: null, status: 'simulado' });
    expect(scopeCoverage('geral', [sim('pousada'), sim('restaurante')], '2026-12-08').complete).toBe(true);
  });
});

describe('sourceStatus', () => {
  const now = new Date('2026-12-09T15:00:00Z');
  it('marca como desatualizado depois de 3 horas', () => {
    expect(sourceStatus({ ...pousadaHits, lastSyncAt: new Date('2026-12-09T11:00:00Z') }, now)).toBe('desatualizado');
  });
  it('marca sem fonte quando não há origem', () => {
    expect(sourceStatus(restauranteSemFonte, now)).toBe('sem_fonte');
  });
});
