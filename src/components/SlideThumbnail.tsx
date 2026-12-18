import type { Presentation } from '../types/presentation';
import { SlidePreview } from './SlidePreview';
import styles from './SlideThumbnail.module.css';

export function SlideThumbnail({ presentation }: { presentation: Presentation }) {
  const { slides, activeSlideId } = presentation;
  const slide = slides.find(item => item.id === activeSlideId) ?? slides[0];

  return (
    <div className={styles.frame}>
      {slide ? <SlidePreview slide={slide} variant="thumbnail" /> : <span>Нет слайдов</span>}
      {slides.length > 1 && (
        <span className={styles.count} aria-label={'Всего слайдов: ' + slides.length}>
          +{slides.length - 1}
        </span>
      )}
    </div>
  );
}
