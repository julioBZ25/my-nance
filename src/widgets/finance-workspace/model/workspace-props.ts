import type { createPageProps } from './page-props';
import type { createFlowProps } from './flow-props';
export type ScreenProps = ReturnType<typeof createPageProps> &
  ReturnType<typeof createFlowProps>;
