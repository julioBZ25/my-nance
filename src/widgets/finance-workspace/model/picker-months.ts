import { shiftMonth } from '../../../shared/lib';

export function pickerMonths(
  configured: string[],
  selected: string,
  today: string,
): string[] {
  const first = [...configured, selected, today].sort()[0];
  const last = [...configured, selected, shiftMonth(today, 3)].sort().at(-1)!;
  const months: string[] = [];
  for (let month = first; month <= last; month = shiftMonth(month, 1))
    months.push(month);
  return months;
}
