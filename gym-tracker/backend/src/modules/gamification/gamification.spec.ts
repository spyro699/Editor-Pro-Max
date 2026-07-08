import { nextStreak, xpForLevel } from './gamification.module';

describe('nextStreak', () => {
  const day = (s: string) => new Date(`${s}T12:00:00Z`);

  it('primer entreno inicia racha en 1', () => {
    expect(nextStreak(0, null, day('2026-07-08'), 1)).toEqual({ streak: 1, freezesLeft: 1 });
  });

  it('entrenar dos veces el mismo día no suma', () => {
    expect(nextStreak(5, day('2026-07-08'), day('2026-07-08'), 1).streak).toBe(5);
  });

  it('día consecutivo suma', () => {
    expect(nextStreak(5, day('2026-07-07'), day('2026-07-08'), 1).streak).toBe(6);
  });

  it('hueco de 1 día consume protector y mantiene la racha', () => {
    expect(nextStreak(5, day('2026-07-06'), day('2026-07-08'), 1)).toEqual({
      streak: 6,
      freezesLeft: 0,
    });
  });

  it('hueco de 1 día sin protector reinicia', () => {
    expect(nextStreak(5, day('2026-07-06'), day('2026-07-08'), 0).streak).toBe(1);
  });

  it('hueco mayor reinicia aunque haya protector', () => {
    expect(nextStreak(30, day('2026-07-01'), day('2026-07-08'), 3).streak).toBe(1);
  });
});

describe('xpForLevel', () => {
  it('crece linealmente', () => {
    expect(xpForLevel(1)).toBe(100);
    expect(xpForLevel(10)).toBe(550);
  });
});
