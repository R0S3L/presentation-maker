import { LoadState } from '../LoadState';
import { usePresentationRoute } from '../../hooks/usePresentationRoute';
import { PreviewOverlay } from '../PreviewOverlay';

export function ViewPage() {
  const { ready, error, retry } = usePresentationRoute();
  return ready ? <PreviewOverlay standalone /> : <LoadState error={error} retry={retry} home />;
}
