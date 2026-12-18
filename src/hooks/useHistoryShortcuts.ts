import { useCallback, useEffect } from 'react';
import { useAppDispatch } from '../store/hooks';
import { redo, undo } from '../store/slices/historySlice';

function useHistoryShortcuts() {
	const dispatch = useAppDispatch();
	const onUndo = useCallback(() => dispatch(undo()), [dispatch]);
	const onRedo = useCallback(() => dispatch(redo()), [dispatch]);

	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent) {
			if (!(event.ctrlKey || event.metaKey)) return;

			const target = event.target;
			if (
				target instanceof HTMLElement
				&& (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
			) {
				return;
			}

			if (event.key.toLowerCase() === 'z') {
				event.preventDefault();
				if (event.shiftKey) onRedo();
				else onUndo();
			} else if (event.key.toLowerCase() === 'y') {
				event.preventDefault();
				onRedo();
			}
		}

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [onRedo, onUndo]);
}

export { useHistoryShortcuts };
