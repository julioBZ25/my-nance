import {
  ReaderIcon,
  LightningBoltIcon,
  HeartIcon,
} from '@radix-ui/react-icons';
import {
  ForkKnifeIcon,
  BusIcon,
  MartiniIcon,
  PiggyBankIcon,
  HouseIcon,
  TrendUpIcon,
} from '@phosphor-icons/react';
const icons = [
  ForkKnifeIcon,
  BusIcon,
  MartiniIcon,
  LightningBoltIcon,
  HeartIcon,
  PiggyBankIcon,
  HouseIcon,
  TrendUpIcon,
];
export const categoryIcons = { home: 6, income: 7, saving: 5 } as const;
export function CategoryIcon({ n = 0 }: { n?: number }) {
  const I = icons[n] || ReaderIcon;
  return <I />;
}
