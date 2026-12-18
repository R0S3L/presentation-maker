import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../store/hooks';
import { clearSelection, removeObjects, selectObject, toggleSelectObject } from '../store/slices/presentationSlice';
import { getSelectedObjectIds } from '../store/selectors';

function useSlideSelection(activeSlideId: string | undefined) {
	const dispatch = useAppDispatch();
	const selectedObjectIds = useSelector(getSelectedObjectIds);

	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent) {
			if (event.key !== 'Delete' && event.key !== 'Backspace') return;
			if (!activeSlideId || selectedObjectIds.length === 0) return;

			const target = event.target;
			if (
				target instanceof HTMLElement
				&& (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
			) {
				return;
			}

			event.preventDefault();
			dispatch(removeObjects({ slideId: activeSlideId, objectIds: selectedObjectIds }));
		}

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [activeSlideId, dispatch, selectedObjectIds]);

	return {
		selectedObjectIds,
		selectObject: (objectId: string, shiftKey: boolean) =>
			dispatch(shiftKey ? toggleSelectObject(objectId) : selectObject(objectId)),
		clearSelection: () => dispatch(clearSelection()),
	};
}

export { useSlideSelection };
