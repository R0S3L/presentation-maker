import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../store/hooks';
import { redo, undo } from '../store/slices/history';
import { getCanRedo, getCanUndo } from '../store/slices/selectors';

function useHistoryUI() {
	const dispatch = useAppDispatch();
	const canUndo = useSelector(getCanUndo);
	const canRedo = useSelector(getCanRedo);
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

	return {
		canUndo,
		canRedo,
		onUndo,
		onRedo,
	};
}

export { useHistoryUI };
