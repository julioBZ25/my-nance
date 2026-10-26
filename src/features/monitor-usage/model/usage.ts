export type FinanceUsage = {
  user_writes: number;
  user_limit: number;
  total_writes: number;
  total_limit: number;
  daily_writes: number;
  daily_limit: number;
  state_bytes: number;
  state_limit: number;
  database_bytes: number;
  database_reference: number;
};
export function usageLevel(used: number, limit: number) {
  const percent = limit > 0 ? Math.floor((used * 100) / limit) : 0;
  return {
    percent,
    level:
      percent >= 100
        ? 'blocked'
        : percent >= 95
          ? 'critical'
          : percent >= 85
            ? 'high'
            : percent >= 70
              ? 'warning'
              : 'normal',
  } as const;
}
export function validateUsage(value: unknown): asserts value is FinanceUsage {
  const names = [
    'user_writes',
    'user_limit',
    'total_writes',
    'total_limit',
    'daily_writes',
    'daily_limit',
    'state_bytes',
    'state_limit',
    'database_bytes',
    'database_reference',
  ];
  if (
    !value ||
    typeof value !== 'object' ||
    !names.every(
      (name) =>
        typeof (value as Record<string, unknown>)[name] === 'number' &&
        Number.isFinite((value as Record<string, number>)[name]) &&
        (value as Record<string, number>)[name] >= 0,
    )
  )
    throw new Error('Métricas de uso inválidas.');
}
