export const cents = (n: number) =>
  Math.round((n + Number.EPSILON) * 100) / 100;

export const validDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(date + 'T12:00:00Z')) &&
  new Date(date + 'T12:00:00Z').toISOString().slice(0, 10) === date;

export const money = (v: number) =>
  'S/ ' +
  v.toLocaleString('es-PE', {
    minimumFractionDigits: v % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  });

export const todayDate = () => new Date().toLocaleDateString('en-CA');

export const monthName = (m: string) =>
  new Date(m + '-02T12:00:00').toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric',
  });
