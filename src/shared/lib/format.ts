export const cents = (n: number) =>
  Math.round((n + Number.EPSILON) * 100) / 100;

export const toCents = (n: number) => Math.round((n + Number.EPSILON) * 100);

export const fromCents = (value: number) => value / 100 || 0;

export const validDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(date + 'T12:00:00Z')) &&
  new Date(date + 'T12:00:00Z').toISOString().slice(0, 10) === date;

export const money = (v: number) => {
  const absolute = Math.abs(v);
  const text = absolute.toLocaleString('es-PE', {
    minimumFractionDigits: absolute % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return (v < 0 ? '− ' : '') + 'S/ ' + text;
};

export const todayDate = () => new Date().toLocaleDateString('en-CA');

export const monthName = (m: string) =>
  new Date(m + '-02T12:00:00').toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric',
  });

export const monthTitle = (m: string) => {
  const name = monthName(m);
  return name.charAt(0).toUpperCase() + name.slice(1);
};

export const shiftMonth = (month: string, delta: number) => {
  const [year, index] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, index - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
};
