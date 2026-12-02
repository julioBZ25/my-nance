import { CloudApplication } from './CloudApplication';
import { UpdateBanner } from './UpdateBanner';

export function WebApplication() {
  return (
    <>
      <UpdateBanner />
      <CloudApplication />
    </>
  );
}
