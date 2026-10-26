import type { ComponentType } from 'react';
import type { createPageProps } from './page-props';
type PageProps = ReturnType<typeof createPageProps>;
export type FinanceViews = {
  [Name in keyof PageProps]: ComponentType<PageProps[Name]>;
};
