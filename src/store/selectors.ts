import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';

export const getPresentation = (state: RootState) => state.presentation.presentation;
export const hasPresentation = (state: RootState) => state.presentation.presentation !== null;
export const getIsPreviewMode = (state: RootState) => state.presentation.isPreviewMode;
export const getSelectedObjectIds = (state: RootState) => state.presentation.selectedObjectIds;
export const getCanUndo = (state: RootState) => !state.history.transactionStart && state.history.past.length > 0;
export const getCanRedo = (state: RootState) => !state.history.transactionStart && state.history.future.length > 0;

export const getActiveSlide = createSelector(
  [getPresentation],
  presentation => presentation?.slides.find(slide => slide.id === presentation.activeSlideId),
);

export const getSelectedObject = createSelector(
  [getActiveSlide, getSelectedObjectIds],
  (slide, ids) => ids.length === 1 ? slide?.objects.find(object => object.id === ids[0]) : undefined,
);
