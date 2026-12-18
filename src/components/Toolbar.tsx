import { useSelector } from 'react-redux';
import type { Presentation } from '../types/presentation';
import { getActiveSlide, getCanRedo, getCanUndo, getPresentation } from '../store/selectors';
import { redo, undo } from '../store/slices/historySlice';
import { savePresentation } from '../functions/presentationFunc';
import { isAuthenticated, logout } from '../services/auth';
import { useAppDispatch } from '../store/hooks';
import { addSlide, setPreviewMode, updatePresentationName } from '../store/slices/presentationSlice';
import { useAddImageToSlide } from '../hooks/useAddImageToSlide';
import { useImageInput } from '../hooks/useImageInput';
import { usePdfExport } from '../hooks/usePdfExport';
import { Button } from './Button';
import { TextInput } from './TextInput';
import styles from './Toolbar.module.css';

function Toolbar() {
	const dispatch = useAppDispatch();
	const presentation = useSelector(getPresentation);
	const activeSlide = useSelector(getActiveSlide);
	const canUndo = useSelector(getCanUndo);
	const canRedo = useSelector(getCanRedo);
	const addImage = useAddImageToSlide(activeSlide);
	const { inputRef: imageInput, openFilePicker, handleFileChange } = useImageInput(addImage);
	const { exportToPdf, isExporting, error: exportError } = usePdfExport();

	if (!presentation) return null;

	function handleLogout() {
		logout();
		window.location.replace('/login');
	}

	function save(presentation: Presentation) {
		const blob = new Blob([savePresentation(presentation)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `${presentation.name || 'presentation'}.json`;
		link.click();
		URL.revokeObjectURL(url);
	}

	return (
		<header className={styles.toolbar}>
			<div className={styles.presentationTitle}>
				<span className={styles.eyebrow}>ПРЕЗЕНТАЦИЯ</span>
				<TextInput
					variant="title"
					value={presentation.name}
					placeholder="Название презентации"
					onChange={name => dispatch(updatePresentationName(name))}
				/>
			</div>
			<div className={styles.actions}>
				<Button text="↩" variant="secondary" onClick={() => dispatch(undo())} disabled={!canUndo} />
				<Button text="↪" variant="secondary" onClick={() => dispatch(redo())} disabled={!canRedo} />
				<Button text="＋ Слайд" variant="secondary" onClick={() => dispatch(addSlide({ slideName: 'Новый слайд' }))} />
				<input
					ref={imageInput}
					className="visuallyHidden"
					type="file"
					accept="image/*"
					onChange={handleFileChange}
				/>
				<Button text="Сохранить" variant="secondary" onClick={() => save(presentation)} />
				<Button
					text={isExporting ? 'Экспорт PDF…' : 'Экспорт PDF'}
					variant="secondary"
					onClick={() => void exportToPdf(presentation)}
					disabled={isExporting}
				/>
				<Button text="Предпросмотр" variant="primary" onClick={() => dispatch(setPreviewMode(true))} />
				{isAuthenticated() && (
					<Button text="Выйти" variant="secondary" onClick={handleLogout} />
				)}
			</div>
			{exportError && <p className={styles.exportError} role="alert">{exportError}</p>}
		</header>
	);
}

export { Toolbar };
