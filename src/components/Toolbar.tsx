import { useSelector } from 'react-redux';
import { ExportButton } from './ExportButton';
import { getCanRedo, getCanUndo, getPresentation } from '../store/selectors';
import { redo, undo } from '../store/slices/historySlice';
import { ImportButton } from './ImportButton';
import { Link, useNavigate } from 'react-router-dom';
import type { SaveStatus } from '../hooks/useAutoSave';
import { LogoutButton } from './LogoutButton';
import { useAppDispatch } from '../store/hooks';
import { addSlide, setPreviewMode, updatePresentationName } from '../store/slices/presentationSlice';
import { usePdfExport } from '../hooks/usePdfExport';
import { Button } from './Button';
import { TextInput } from './TextInput';
import styles from './Toolbar.module.css';

const statusMessages: Record<SaveStatus, string> = {
	idle: 'Не сохранено',
	saving: 'Сохранение…',
	saved: 'Сохранено',
	error: 'Ошибка сохранения',
};

function Toolbar({ onSave, status, beforeLeave, notify }: {
	notify: (message: string, type: 'success' | 'error') => void;
	onSave: () => void;
	status: SaveStatus;
	beforeLeave: () => Promise<boolean>;
}) {
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const presentation = useSelector(getPresentation);
	const canUndo = useSelector(getCanUndo);
	const canRedo = useSelector(getCanRedo);
	const { exportToPdf, isExporting, error: exportError } = usePdfExport();

	if (!presentation) return null;

	return (
		<header className={styles.toolbar}>
			<div className={styles.presentationTitle}>
				<Link className={styles.eyebrow} to="/" onClick={async event => {
					if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
					event.preventDefault();
					if (await beforeLeave()) navigate('/');
				}}>← Мои презентации</Link>
				<TextInput
					variant="title"
					value={presentation.name}
					placeholder="Название презентации"
					onChange={name => dispatch(updatePresentationName(name))}
				/>
				<span className={styles.status} data-status={status} role="status">{statusMessages[status]}</span>
			</div>
			<div className={styles.actions}>
				<Button text="↩" variant="secondary" onClick={() => dispatch(undo())} disabled={!canUndo} />
				<Button text="↪" variant="secondary" onClick={() => dispatch(redo())} disabled={!canRedo} />
				<Button text="＋ Слайд" variant="secondary" onClick={() => dispatch(addSlide({ slideName: 'Новый слайд' }))} />
				<Button text={status === 'error' ? 'Повторить' : 'Сохранить'} variant="secondary" onClick={onSave} disabled={status === 'saving' || status === 'saved'} />
				<ExportButton presentation={presentation} notify={notify} />
				<ImportButton beforeLeave={beforeLeave} onError={message => notify(message, 'error')} />
				<Button
					text={isExporting ? 'Экспорт PDF…' : 'Экспорт PDF'}
					variant="secondary"
					onClick={() => void exportToPdf(presentation)}
					disabled={isExporting}
				/>
				<Button text="Предпросмотр" variant="primary" onClick={() => dispatch(setPreviewMode(true))} />
				<LogoutButton beforeLeave={beforeLeave} />
			</div>
			{exportError && <p className={styles.exportError} role="alert">{exportError}</p>}
		</header>
	);
}

export { Toolbar };
