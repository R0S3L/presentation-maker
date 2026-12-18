import { useEffect, useState } from 'react';
import type { Presentation } from '../types/presentation';

function usePreviewNavigation(presentation: Presentation | null, onClose: () => void, enabled: boolean, startAtFirst = false) {
	const slideCount = presentation?.slides.length ?? 0;
	const lastIndex = Math.max(slideCount - 1, 0);
	const [slideIndex, setSlideIndex] = useState(() => startAtFirst ? 0 : Math.max(
		presentation?.slides.findIndex(slide => slide.id === presentation.activeSlideId) ?? 0, 0,
	));

	useEffect(() => {
		if (!enabled) return;

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === 'Escape') onClose();
			if (event.key === 'ArrowLeft') setSlideIndex(index => Math.max(index - 1, 0));
			if (event.key === 'ArrowRight' || event.key === ' ') {
				event.preventDefault();
				setSlideIndex(index => Math.min(index + 1, lastIndex));
			}
		}

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [enabled, onClose, lastIndex]);

	return {
		slideIndex,
		goToPrevious: () => setSlideIndex(index => Math.max(index - 1, 0)),
		goToNext: () => setSlideIndex(index => Math.min(index + 1, lastIndex)),
	};
}

export { usePreviewNavigation };
