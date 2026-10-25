import { screenFields, type FinanceScreenBindings } from './screen-contracts';
export function pickFields<T, K extends keyof T>(
  value: T,
  keys: readonly K[],
): Pick<T, K> {
  return Object.fromEntries(keys.map((key) => [key, value[key]])) as Pick<T, K>;
}
type ScreenProps = {
  [Name in keyof typeof screenFields]: Pick<
    FinanceScreenBindings,
    (typeof screenFields)[Name][number]
  >;
};
export function createScreenProps(
  bindings: FinanceScreenBindings,
): ScreenProps {
  return Object.fromEntries(
    Object.entries(screenFields).map(([name, fields]) => [
      name,
      pickFields(bindings, fields),
    ]),
  ) as ScreenProps;
}
