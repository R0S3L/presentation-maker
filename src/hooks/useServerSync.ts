import { useCallback } from 'react';
import { useAppDispatch } from '../store/hooks';
import { createPresentationAsync, savePresentationAsync } from '../store/slices/serverSlice';
import type { Presentation } from '../types/presentation';

export function useServerSync() {
  const dispatch = useAppDispatch();
  return useCallback((presentation: Presentation, recordId?: string) => {
    // Только ID записи PocketBase отличает обновление от первого сохранения.
    return recordId
      ? dispatch(savePresentationAsync({ presentation, recordId })).unwrap()
      : dispatch(createPresentationAsync(presentation)).unwrap();
  }, [dispatch]);
}
