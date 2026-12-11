import type { Slide } from '../types/slide';
import { useAppDispatch } from '../store/hooks';
import { addTextObject } from '../store/slices/presentationSlice';
import { useAddImageToSlide } from '../hooks/useAddImageToSlide';
import { useImageInput } from '../hooks/useImageInput';
import { useTextDraft } from '../hooks/useTextDraft';
import { Button } from './Button';
import { TextInput } from './TextInput';
import styles from './SlideElementsPanel.module.css';

type SlideElementsPanelProps = {
	slide: Slide;
};

function SlideElementsPanel({ slide }: SlideElementsPanelProps) {
	const dispatch = useAppDispatch();
	const addImage = useAddImageToSlide(slide);
	const { inputRef: imageInput, openFilePicker, handleFileChange } = useImageInput(addImage);
	const { text, setText, clearText } = useTextDraft();

	function addText() {
		const content = text.trim();
		if (!content) return;
		dispatch(addTextObject({
			slideId: slide.id, content, x: 48, y: 48, width: 360, height: 64,
			fontFamily: 'Arial', fontSize: 28, fontColor: '#172a2a',
		}));
		clearText();
	}

	return (
		<aside className={styles.panel}>
			<div className={styles.panelHeading}><h2>Добавить элемент</h2></div>
			<section className={styles.section}>
				<h3>Текст</h3>
				<TextInput value={text} placeholder="Введите текст" onChange={setText} />
				<Button text="Добавить текст" onClick={addText} />
			</section>
			<section className={styles.section}>
				<h3>Изображение</h3>
				<input
					ref={imageInput}
					className="visuallyHidden"
					type="file"
					accept="image/*"
					onChange={handleFileChange}
				/>
				<Button text="Добавить изображение" onClick={openFilePicker} />
			</section>
		</aside>
	);
}

export { SlideElementsPanel };
