import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation';
import type { Slide } from '../../types/slide';
import { updatePresentationName as renamePresentation } from '../../functions/presentationFunc';
import * as slides from '../../functions/slideFunc';
import * as objects from '../../functions/objectsFunc';

export interface PresentationState {
  presentation: Presentation | null;
  selectedObjectIds: string[];
  isPreviewMode: boolean;
}

const initialState: PresentationState = {
  presentation: null,
  selectedObjectIds: [],
  isPreviewMode: false,
};

type SlideTarget = { slideId: string };
type ObjectTarget = SlideTarget & { objectId: string };
type Position = { x: number; y: number };
type Size = { width: number; height: number };
type TextStyle = { fontFamily: string; fontSize: number; fontColor: string };

function updatePresentation(
  state: PresentationState,
  update: (presentation: Presentation) => Presentation,
) {
  const previous = state.presentation;
  if (!previous) return;

  const next = update(previous);
  if (next === previous) return;

  state.presentation = next;
  if (next.activeSlideId !== previous.activeSlideId) state.selectedObjectIds = [];
}

function updateSlide(
  state: PresentationState,
  slideId: string,
  update: (slide: Slide) => Slide,
) {
  updatePresentation(state, presentation => {
    if (!presentation.slides.some(slide => slide.id === slideId)) return presentation;
    return slides.updateSlide(presentation, slideId, update);
  });
}

const presentationSlice = createSlice({
  name: 'presentation',
  initialState,
  reducers: {
    setPresentation: (state, { payload }: PayloadAction<Presentation>) => {
      state.presentation = payload;
      state.selectedObjectIds = [];
    },
    setActiveSlide: (state, { payload }: PayloadAction<string>) => {
      updatePresentation(state, presentation => slides.setActiveSlide(presentation, payload));
    },
    selectObject: (state, { payload }: PayloadAction<string>) => {
      state.selectedObjectIds = [payload];
    },
    toggleSelectObject: (state, { payload }: PayloadAction<string>) => {
      const index = state.selectedObjectIds.indexOf(payload);
      if (index === -1) state.selectedObjectIds.push(payload);
      else state.selectedObjectIds.splice(index, 1);
    },
    clearSelection: state => {
      state.selectedObjectIds = [];
    },
    setPreviewMode: (state, { payload }: PayloadAction<boolean>) => {
      state.isPreviewMode = payload;
      if (payload) state.selectedObjectIds = [];
    },
    updatePresentationName: (state, { payload }: PayloadAction<string>) => {
      updatePresentation(state, presentation => renamePresentation(presentation, payload));
    },
    addSlide: (state, { payload }: PayloadAction<{ slideName?: string }>) => {
      updatePresentation(state, presentation => slides.addSlide(presentation, payload.slideName));
    },
    removeSlides: (state, { payload }: PayloadAction<{ slideIds: string[] }>) => {
      updatePresentation(state, presentation => slides.removeSlides(presentation, payload.slideIds));
    },
    moveSlide: (state, { payload }: PayloadAction<SlideTarget & { newIndex: number }>) => {
      updatePresentation(state, presentation => slides.moveSlide(presentation, payload.slideId, payload.newIndex));
    },
    duplicateSlide: (state, { payload }: PayloadAction<SlideTarget>) => {
      updatePresentation(state, presentation => slides.duplicateSlide(presentation, payload.slideId));
    },
    addTextObject: (state, { payload }: PayloadAction<SlideTarget & Position & Size & TextStyle & { content: string }>) => {
      const { slideId, content, x, y, width, height, fontFamily, fontSize, fontColor } = payload;
      updateSlide(state, slideId, slide =>
        objects.addTextObject(slide, content, x, y, width, height, fontFamily, fontSize, fontColor),
      );
    },
    addImageObject: (state, { payload }: PayloadAction<SlideTarget & Position & Size & { imageUrl: string }>) => {
      const { slideId, imageUrl, x, y, width, height } = payload;
      updateSlide(state, slideId, slide => objects.addImageObject(slide, imageUrl, x, y, width, height));
    },
    removeObject: (state, { payload }: PayloadAction<ObjectTarget>) => {
      const { slideId, objectId } = payload;
      updateSlide(state, slideId, slide => objects.removeObject(slide, objectId));
      if (state.presentation?.activeSlideId === slideId) {
        state.selectedObjectIds = state.selectedObjectIds.filter(id => id !== objectId);
      }
    },
    removeObjects: (state, { payload }: PayloadAction<SlideTarget & { objectIds: string[] }>) => {
      const { slideId, objectIds } = payload;
      updateSlide(state, slideId, slide =>
        objectIds.reduce((updatedSlide, objectId) => objects.removeObject(updatedSlide, objectId), slide),
      );
      if (state.presentation?.activeSlideId === slideId) {
        state.selectedObjectIds = state.selectedObjectIds.filter(id => !objectIds.includes(id));
      }
    },
    moveObject: (state, { payload }: PayloadAction<ObjectTarget & Position>) => {
      const { slideId, objectId, x, y } = payload;
      updateSlide(state, slideId, slide => objects.moveObject(slide, objectId, x, y));
    },
    moveObjects: (state, { payload }: PayloadAction<SlideTarget & { positions: (Position & { objectId: string })[] }>) => {
      const { slideId, positions } = payload;
      updateSlide(state, slideId, slide =>
        positions.reduce(
          (updatedSlide, { objectId, x, y }) => objects.moveObject(updatedSlide, objectId, x, y),
          slide,
        ),
      );
    },
    resizeObject: (state, { payload }: PayloadAction<ObjectTarget & Size>) => {
      const { slideId, objectId, width, height } = payload;
      updateSlide(state, slideId, slide => objects.resizeObject(slide, objectId, width, height));
    },
    updateTextObjectStyle: (state, { payload }: PayloadAction<ObjectTarget & TextStyle>) => {
      const { slideId, objectId, fontFamily, fontSize, fontColor } = payload;
      updateSlide(state, slideId, slide => objects.updateTextObjectStyle(slide, objectId, fontFamily, fontSize, fontColor));
    },
    setSlideBackgroundColor: (state, { payload }: PayloadAction<SlideTarget & { color: string }>) => {
      updateSlide(state, payload.slideId, slide => slides.setSlideBackgroundColor(slide, payload.color));
    },
    setSlideBackgroundImage: (state, { payload }: PayloadAction<SlideTarget & { imageUrl: string }>) => {
      updateSlide(state, payload.slideId, slide => slides.setSlideBackgroundImage(slide, payload.imageUrl));
    },
    setSlideBackgroundGradient: (state, { payload }: PayloadAction<SlideTarget & { colors: string[]; angle?: number }>) => {
      updateSlide(state, payload.slideId, slide => slides.setSlideBackgroundGradient(slide, payload.colors, payload.angle));
    },
    clearSlideBackground: (state, { payload }: PayloadAction<SlideTarget>) => {
      updateSlide(state, payload.slideId, slides.clearSlideBackground);
    },
  },
});

export const {
  setPresentation,
  setActiveSlide,
  selectObject,
  toggleSelectObject,
  clearSelection,
  setPreviewMode,
  updatePresentationName,
  addSlide,
  removeSlides,
  moveSlide,
  duplicateSlide,
  addTextObject,
  addImageObject,
  removeObject,
  removeObjects,
  moveObject,
  moveObjects,
  resizeObject,
  updateTextObjectStyle,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
} = presentationSlice.actions;

export default presentationSlice.reducer;
