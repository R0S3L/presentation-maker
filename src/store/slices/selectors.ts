import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../index';

export const getPresentation = (state: RootState) => state.presentation.presentation;
export const getIsPreviewMode = (state: RootState) => state.presentation.isPreviewMode;
export const getSelectedObjectIds = (state: RootState) => state.presentation.selectedObjectIds;
export const getCanUndo = (state: RootState) => !state.presentation.transactionStart && state.presentation.past.length > 0;
export const getCanRedo = (state: RootState) => !state.presentation.transactionStart && state.presentation.future.length > 0;

export const getActiveSlide = createSelector(
  [getPresentation],
  presentation => presentation?.slides.find(slide => slide.id === presentation.activeSlideId),
);
