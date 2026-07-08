import { detectPrs, epley1Rm, sessionVolume } from './pr-calculator';

const noBests = { maxWeightKg: 0, maxReps: 0, maxVolumeKg: 0, maxE1rm: 0 };

describe('epley1Rm', () => {
  it('devuelve el peso para 1 rep', () => {
    expect(epley1Rm(100, 1)).toBe(100);
  });

  it('calcula Epley para reps > 1', () => {
    expect(epley1Rm(100, 5)).toBeCloseTo(116.7, 1);
  });

  it('acota reps a 12 para evitar PRs falsos en series largas', () => {
    expect(epley1Rm(50, 30)).toBe(epley1Rm(50, 12));
  });

  it('devuelve 0 para entradas inválidas', () => {
    expect(epley1Rm(0, 5)).toBe(0);
    expect(epley1Rm(100, 0)).toBe(0);
  });
});

describe('detectPrs', () => {
  it('la primera serie válida genera los 4 tipos de PR', () => {
    const prs = detectPrs({ weightKg: 80, reps: 8, setType: 'NORMAL' }, noBests);
    expect(prs.map((p) => p.kind).sort()).toEqual(['E1RM', 'REPS', 'VOLUME', 'WEIGHT']);
  });

  it('las series de calentamiento nunca puntúan', () => {
    expect(detectPrs({ weightKg: 200, reps: 10, setType: 'WARMUP' }, noBests)).toEqual([]);
  });

  it('igualar el récord no es PR (debe superarlo)', () => {
    const bests = { maxWeightKg: 100, maxReps: 8, maxVolumeKg: 800, maxE1rm: 126.7 };
    const prs = detectPrs({ weightKg: 100, reps: 8, setType: 'NORMAL' }, bests);
    expect(prs).toEqual([]);
  });

  it('detecta PR de e1RM sin PR de peso (más reps con menos peso)', () => {
    const bests = { maxWeightKg: 100, maxReps: 3, maxVolumeKg: 300, maxE1rm: 105 };
    const prs = detectPrs({ weightKg: 95, reps: 8, setType: 'NORMAL' }, bests);
    const kinds = prs.map((p) => p.kind);
    expect(kinds).toContain('E1RM');
    expect(kinds).not.toContain('WEIGHT');
  });
});

describe('sessionVolume', () => {
  it('suma peso×reps excluyendo calentamientos', () => {
    expect(
      sessionVolume([
        { weightKg: 60, reps: 10, setType: 'WARMUP' },
        { weightKg: 100, reps: 5, setType: 'NORMAL' },
        { weightKg: 100, reps: 5, setType: 'NORMAL' },
      ]),
    ).toBe(1000);
  });
});
