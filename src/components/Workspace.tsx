import { useSelector } from 'react-redux';
import { useAppDispatch } from '../store/hooks';
import { removeObject } from '../store/slices/presentationSlice';
import { getActiveSlide } from '../store/selectors';
import { useObjectDrag } from '../hooks/useObjectDrag';
import { useObjectResize } from '../hooks/useObjectResize';
import { useSlideSelection } from '../hooks/useSlideSelection';
import { SlidePreview } from './SlidePreview';
import { SlideProperties } from './SlideProperties';
import { SlideBackgroundProperties } from './SlideBackgroundProperties';
import { SlideElementsPanel } from './SlideElementsPanel';
import styles from './Workspace.module.css';

function Workspace() {
	const dispatch = useAppDispatch();
	const slide = useSelector(getActiveSlide);
	const { selectedObjectIds, selectObject, clearSelection } = useSlideSelection(slide?.id);
	const { startDrag, shouldIgnoreClick } = useObjectDrag(slide, selectedObjectIds);
	const { startResize } = useObjectResize(slide);
	if (!slide) {
		return <section className={`${styles.workspace} ${styles.empty}`}><p>Создайте слайд, чтобы начать работу</p></section>;
	}

	return (
		<section className={styles.workspace}>
			<div className={styles.canvasArea}>
				<div className={styles.canvasMeta}><span>СЛАЙД</span><strong>{slide.name}</strong></div>
				<SlidePreview
					slide={slide}
					selectedObjectIds={selectedObjectIds}
					onObjectClick={(objectId, shiftKey) => {
						if (shouldIgnoreClick()) return;
						selectObject(objectId, shiftKey);
					}}
					onObjectMouseDown={startDrag}
					onObjectResizeMouseDown={startResize}
					onCanvasClick={clearSelection}
					onDeleteObject={objectId => dispatch(removeObject({ slideId: slide.id, objectId }))}
				/>
			</div>
			<div className={styles.sidePanels}>
				<SlideBackgroundProperties />
				<SlideElementsPanel />
				<SlideProperties />
			</div>
		</section>
	);
}

export { Workspace };
