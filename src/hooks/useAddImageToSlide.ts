import { useCallback } from 'react';
import type { Slide } from '../types/slide';
import { useAppDispatch } from '../store/hooks';
import { addImageObject } from '../store/slices/presentationSlice';

function useAddImageToSlide(slide: Slide | undefined) {
	const dispatch = useAppDispatch();
	const slideId = slide?.id;

	const addImage = useCallback((file: File) => {
		if (!slideId) return;

		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result !== 'string') {
				console.error('Failed to read image file as a data URL.', reader.error);
				return;
			}

			dispatch(addImageObject({ slideId, imageUrl: reader.result, x: 200, y: 150, width: 300, height: 200 }));
		};
		reader.onerror = () => {
			console.error('Failed to read image file.', reader.error);
		};
		reader.readAsDataURL(file);
	}, [dispatch, slideId]);

	return addImage;
}

export { useAddImageToSlide };
