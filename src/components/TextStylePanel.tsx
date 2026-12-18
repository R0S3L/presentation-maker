import { useSelector } from 'react-redux';
import { getActiveSlide, getSelectedObject } from '../store/selectors';
import { useAppDispatch } from '../store/hooks';
import { updateTextObjectStyle } from '../store/slices/presentationSlice';
import { Button } from './Button';
import styles from './TextStylePanel.module.css';

const fontFamilies = ['Arial', 'Georgia', 'Times New Roman', 'Verdana', 'Courier New'];

function TextStylePanel() {
	const dispatch = useAppDispatch();
	const slide = useSelector(getActiveSlide);
	const textObject = useSelector(getSelectedObject);
	if (!slide || !textObject || !('content' in textObject)) return null;

	const { id: slideId } = slide;
	const { id: objectId, fontFamily, fontSize, contentColor: fontColor } = textObject;

	function applyStyle(nextFontFamily: string, nextFontSize: number, nextFontColor: string) {
		dispatch(updateTextObjectStyle({
			slideId,
			objectId,
			fontFamily: nextFontFamily,
			fontSize: nextFontSize,
			fontColor: nextFontColor,
		}));
	}

	function changeFontFamily(value: string) {
		applyStyle(value, fontSize, fontColor);
	}

	function changeFontSize(value: number) {
		if (!Number.isFinite(value)) return;
		const nextFontSize = Math.min(200, Math.max(8, value));
		applyStyle(fontFamily, nextFontSize, fontColor);
	}

	function changeFontColor(value: string) {
		applyStyle(fontFamily, fontSize, value);
	}

	return (
		<section className={styles.section}>
			<h3>Свойства текста</h3>
			<label className={styles.field}>
				<span>Шрифт</span>
				<select
					className={styles.control}
					value={fontFamily}
					onChange={event => changeFontFamily(event.target.value)}
				>
					{fontFamilies.map(font => <option key={font} value={font}>{font}</option>)}
					{!fontFamilies.includes(fontFamily) && <option value={fontFamily}>{fontFamily}</option>}
				</select>
			</label>
			<label className={styles.field}>
				<span>Размер (8–200)</span>
				<span className={styles.sizeControls}>
					<Button
						text="−"
						variant="quiet"
						onClick={() => changeFontSize(fontSize - 1)}
						disabled={fontSize <= 8}
					/>
					<input
						className={styles.control}
						type="number"
						min={8}
						max={200}
						value={fontSize}
						onChange={event => changeFontSize(Number(event.target.value))}
					/>
					<Button
						text="+"
						variant="quiet"
						onClick={() => changeFontSize(fontSize + 1)}
						disabled={fontSize >= 200}
					/>
				</span>
			</label>
			<label className={styles.field}>
				<span>Цвет текста</span>
				<input
					className={`${styles.control} ${styles.color}`}
					type="color"
					value={fontColor}
					onChange={event => changeFontColor(event.target.value)}
				/>
			</label>
		</section>
	);
}

export { TextStylePanel };
