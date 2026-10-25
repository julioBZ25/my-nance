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
} from '@phosphor-icons/react';
const icons = [
  ForkKnifeIcon,
  BusIcon,
  MartiniIcon,
  LightningBoltIcon,
  HeartIcon,
  PiggyBankIcon,
];
export function CategoryIcon({ n = 0 }: { n?: number }) {
  const I = icons[n] || ReaderIcon;
  return <I />;
}
