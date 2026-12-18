import { useCallback } from 'react';
import { useAppDispatch } from '../store/hooks';
import { setSlideBackgroundImage } from '../store/slices/presentationSlice';
import type { Slide } from '../types/slide';

function useSlideBackgroundImage(slide: Slide | undefined) {
	const dispatch = useAppDispatch();
	const slideId = slide?.id;

	return useCallback((imageUrl: string) => {
		if (slideId) dispatch(setSlideBackgroundImage({ slideId, imageUrl }));
	}, [dispatch, slideId]);
}

export { useSlideBackgroundImage };
