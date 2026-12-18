import { useSelector } from 'react-redux';
import { useEffect, useRef, useState } from 'react';
import type { Background } from '../types/slide';
import { getActiveSlide } from '../store/selectors';
import { useAppDispatch } from '../store/hooks';
import {
	clearSlideBackground,
	setSlideBackgroundColor,
	setSlideBackgroundGradient,
} from '../store/slices/presentationSlice';
import { useSlideBackgroundImage } from '../hooks/useSlideBackgroundImage';
import { useImageInput } from '../hooks/useImageInput';
import { Button } from './Button';
import styles from './SlideBackgroundProperties.module.css';
import inputStyles from './TextInput.module.css';

type BackgroundColorInputProps = {
	value: string;
	onCommit: (color: string) => void;
	id?: string;
	className?: string;
	'aria-label'?: string;
};

function BackgroundColorInput({ value, onCommit, ...inputProps }: BackgroundColorInputProps) {
	const colorInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const input = colorInputRef.current;
		if (input) input.value = value;
	}, [value]);

	useEffect(() => {
		const input = colorInputRef.current;
		if (!input) return;

		const commitColor = () => {
			const color = input.value;
			if (color !== value) onCommit(color);
		};

		input.addEventListener('change', commitColor);
		return () => input.removeEventListener('change', commitColor);
	}, [onCommit, value]);

	return <input {...inputProps} ref={colorInputRef} type="color" defaultValue={value} />;
}

function SlideBackgroundProperties() {
	const slide = useSelector(getActiveSlide);
	const dispatch = useAppDispatch();
	const [backgroundChoice, setBackgroundChoice] = useState<Background['type'] | null>(null);
	const backgroundImageSelected = useSlideBackgroundImage(slide);
	const { inputRef, openFilePicker, handleFileChange, uploading, error, accept } = useImageInput(backgroundImageSelected);
	const selectedType = backgroundChoice ?? slide?.background.type;

	useEffect(() => {
		setBackgroundChoice(null);
	}, [slide?.id, slide?.background]);

	if (!slide) return null;
	const slideId = slide.id;

	const gradientColors = slide.background.type === 'gradient'
		? [
			slide.background.colors[0] ?? '#dff3e8',
			slide.background.colors[1] ?? '#176b58',
		]
		: ['#dff3e8', '#176b58'];
	const gradientAngle = slide.background.type === 'gradient' ? slide.background.angle ?? 0 : 0;

	function updateGradient(colorIndex: number, color: string) {
		const colors = [...gradientColors];
		colors[colorIndex] = color;
		dispatch(setSlideBackgroundGradient({ slideId, colors, angle: gradientAngle }));
	}

	function updateGradientAngle(value: number) {
		if (!Number.isFinite(value)) return;
		const angle = Math.min(360, Math.max(0, value));
		dispatch(setSlideBackgroundGradient({ slideId, colors: gradientColors, angle }));
	}

	return (
		<div className={styles.panel}>
			<label className={styles.typeChoice}>
				<strong className={styles.title}>Фон слайда</strong>
				<select
					disabled={uploading}
					value={selectedType}
					onChange={event => {
						const type = event.currentTarget.value;
						if (type === 'color' || type === 'image' || type === 'gradient') {
							setBackgroundChoice(type);
						}
					}}
				>
					<option value="none" disabled>Выберите тип фона</option>
					<option value="color">Цвет</option>
					<option value="image">Картинка</option>
					<option value="gradient">Градиент</option>
				</select>
			</label>
			{selectedType === 'color' && (
				<div className={styles.controls}>
					<label className={styles.label} htmlFor="slide-background">Цвет заливки</label>
					<BackgroundColorInput
						key={slide.id}
						id="slide-background"
						className={`${inputStyles.input} ${inputStyles.color}`}
						value={slide.background.type === 'color' ? slide.background.color : '#ffffff'}
						onCommit={color => dispatch(setSlideBackgroundColor({ slideId, color }))}
					/>
				</div>
			)}
			{selectedType === 'image' && (
				<div className={styles.controls}>
					<input
						ref={inputRef}
						className="visuallyHidden"
						type="file"
						accept={accept}
						onChange={handleFileChange}
					/>
					<Button
						disabled={uploading}
						text={uploading ? 'Загрузка…' : slide.background.type === 'image' ? 'Заменить картинку' : 'Выбрать картинку'}
						variant="quiet"
						onClick={openFilePicker}
					/>
					{error && <small role="alert">{error}</small>}
				</div>
			)}
			{selectedType === 'gradient' && (
				<div className={styles.controls}>
					{gradientColors.slice(0, 2).map((color, index) => (
						<label className={styles.gradientColor} key={index}>
							<BackgroundColorInput
								key={slide.id}
								aria-label={`Цвет градиента ${index + 1}`}
								value={color}
								onCommit={color => updateGradient(index, color)}
							/>
						</label>
					))}
					<label className={styles.angle}>
						<span className={styles.label}>Угол</span>
						<input
							type="number"
							min={0}
							max={360}
							value={gradientAngle}
							onChange={event => updateGradientAngle(Number(event.target.value))}
						/>
					</label>
				</div>
			)}
			{slide.background.type !== 'none' && (
				<Button
					disabled={uploading}
					text="Убрать фон"
					variant="quiet"
					onClick={() => dispatch(clearSlideBackground({ slideId }))}
				/>
			)}
		</div>
	);
}

export { SlideBackgroundProperties };
