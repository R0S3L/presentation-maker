import { useSelector } from 'react-redux';
import { getPresentation } from '../store/selectors';
import { useAppDispatch } from '../store/hooks';
import { moveSlide, removeSlides, setActiveSlide } from '../store/slices/presentationSlice';
import { SlidePreview } from './SlidePreview';
import styles from './SlideList.module.css';

function SlideList() {
	const presentation = useSelector(getPresentation);
	const dispatch = useAppDispatch();
	if (!presentation) return null;

	const activeIndex = presentation.slides.findIndex(slide => slide.id === presentation.activeSlideId);
	return (
		<aside className={styles.slideList} aria-label="Слайды презентации">
			<div className={styles.panelHeading}>
				<h2>Слайды</h2>
				<span className={styles.slideCount}>{presentation.slides.length}</span>
			</div>
			{presentation.slides.length > 1 && activeIndex >= 0 && (
				<div className={styles.orderControls} role="group" aria-label="Порядок слайдов">
					<button
						type="button"
						aria-label="Переместить выбранный слайд выше"
						disabled={activeIndex === 0}
						onClick={() => dispatch(moveSlide({ slideId: presentation.activeSlideId, newIndex: activeIndex - 1 }))}
					>↑</button>
					<button
						type="button"
						aria-label="Переместить выбранный слайд ниже"
						disabled={activeIndex === presentation.slides.length - 1}
						onClick={() => dispatch(moveSlide({ slideId: presentation.activeSlideId, newIndex: activeIndex + 1 }))}
					>↓</button>
				</div>
			)}
			<div className={styles.items}>
				{presentation.slides.map((slide, index) => (
					<button
						className={`${styles.item}${slide.id === presentation.activeSlideId ? ` ${styles.active}` : ''}`}
						key={slide.id}
						type="button"
						aria-current={slide.id === presentation.activeSlideId ? 'true' : undefined}
						onClick={() => dispatch(setActiveSlide(slide.id))}
						onContextMenu={event => {
							event.preventDefault();
							if (window.confirm(`Удалить слайд «${slide.name}»?`)) {
								dispatch(removeSlides({ slideIds: [slide.id] }));
							}
						}}
					>
						<span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
						<span className={styles.thumbnail}><SlidePreview slide={slide} variant="thumbnail" /></span>
						<span className={styles.name}>{slide.name}</span>
					</button>
				))}
				{presentation.slides.length === 0 && <p className={styles.emptyMessage}>Добавьте первый слайд</p>}
			</div>
		</aside>
	);
}

export { SlideList };
