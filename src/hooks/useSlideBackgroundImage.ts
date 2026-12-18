import { useCallback } from 'react';
import { useAppDispatch } from '../store/hooks';
import { setSlideBackgroundImage } from '../store/slices/presentationSlice';
import type { Slide } from '../types/slide';

function useSlideBackgroundImage(slide: Slide | undefined) {
	const dispatch = useAppDispatch();
	const slideId = slide?.id;

	return useCallback((file: File) => {
		if (!slideId) return;
		if (!file.type.startsWith('image/')) {
			console.error('Unsupported background file type.', file.type);
			return;
		}

		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result !== 'string') {
				console.error('Failed to read background image as a data URL.', reader.error);
				return;
			}

			dispatch(setSlideBackgroundImage({ slideId, imageUrl: reader.result }));
		};
		reader.onerror = () => {
			console.error('Failed to read background image file.', reader.error);
		};
		reader.readAsDataURL(file);
	}, [dispatch, slideId]);
}

export { useSlideBackgroundImage };
