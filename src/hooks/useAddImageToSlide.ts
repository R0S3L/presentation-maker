import { useCallback } from 'react';
import type { Slide } from '../types/slide';
import { useAppDispatch } from '../store/hooks';
import { addImageObject } from '../store/slices/presentationSlice';

function useAddImageToSlide(slide: Slide | undefined) {
	const dispatch = useAppDispatch();
	const slideId = slide?.id;

	return useCallback((imageUrl: string) => {
		if (slideId) dispatch(addImageObject({ slideId, imageUrl, x: 200, y: 150, width: 300, height: 200 }));
	}, [dispatch, slideId]);
}

export { useAddImageToSlide };
