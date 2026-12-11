import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, test } from 'vitest';
import { createPresentation } from '../functions/presentationFunc';
import {
  beginHistoryTransaction,
  endHistoryTransaction,
  presentationWithHistory,
  redo,
  undo,
} from '../store/slices/history';
import {
  addSlide,
  addTextObject,
  moveObjects,
  moveSlide,
  setPresentation,
  setPreviewMode,
  updatePresentationName,
} from '../store/slices/presentationSlice';
import { getActiveSlide, getCanRedo, getCanUndo } from '../store/slices/selectors';

function createTestStore() {
  const store = configureStore({ reducer: { presentation: presentationWithHistory } });
  store.dispatch(setPresentation(createPresentation('Initial')));
  return store;
}

describe('Redux history', () => {
  test('undo restores the previous presentation and redo restores the change', () => {
    const { dispatch, getState } = createTestStore();
    dispatch(updatePresentationName('Updated'));
    expect(getCanUndo(getState())).toBe(true);

    dispatch(undo());
    expect(getState().presentation.presentation?.name).toBe('Initial');
    expect(getCanUndo(getState())).toBe(false);
    expect(getCanRedo(getState())).toBe(true);

    dispatch(redo());
    expect(getState().presentation.presentation?.name).toBe('Updated');
    expect(getCanRedo(getState())).toBe(false);
  });

  test('preview keeps redo available and a new edit clears it', () => {
    const { dispatch, getState } = createTestStore();
    dispatch(updatePresentationName('First change'));
    dispatch(undo());
    dispatch(setPreviewMode(true));
    dispatch(setPreviewMode(false));
    expect(getCanRedo(getState())).toBe(true);

    dispatch(updatePresentationName('Second change'));
    expect(getState().presentation.presentation?.name).toBe('Second change');
    expect(getCanRedo(getState())).toBe(false);
  });

  test('groups multiple drag updates into one undo and redo step', () => {
    const { dispatch, getState } = createTestStore();
    const slideId = getActiveSlide(getState())!.id;
    dispatch(addTextObject({
      slideId, content: 'Text', x: 0, y: 0, width: 100, height: 40,
      fontFamily: 'Arial', fontSize: 20, fontColor: '#000000',
    }));
    const activeObject = () => getActiveSlide(getState())!.objects[0];
    const objectId = activeObject().id;
    const initialDepth = getState().presentation.past.length;

    dispatch(beginHistoryTransaction());
    dispatch(moveObjects({ slideId, positions: [{ objectId, x: 10, y: 10 }] }));
    dispatch(moveObjects({ slideId, positions: [{ objectId, x: 20, y: 20 }] }));
    expect(getCanUndo(getState())).toBe(false);
    dispatch(endHistoryTransaction());
    expect(getState().presentation.past).toHaveLength(initialDepth + 1);

    dispatch(undo());
    expect(activeObject().x_coord).toBe(0);
    dispatch(redo());
    expect(activeObject().x_coord).toBe(20);
  });

  test('slide order can be undone and loading a presentation resets history', () => {
    const { dispatch, getState } = createTestStore();
    dispatch(addSlide({ slideName: 'Second' }));
    const slideId = getActiveSlide(getState())!.id;
    const order = () => getState().presentation.presentation?.slides.map(slide => slide.name);
    dispatch(moveSlide({ slideId, newIndex: 0 }));
    expect(order()).toEqual(['Second', 'Title']);
    dispatch(undo());
    expect(order()).toEqual(['Title', 'Second']);
    dispatch(redo());
    expect(order()).toEqual(['Second', 'Title']);
    dispatch(undo());
    dispatch(setPresentation(createPresentation('New')));
    expect(getCanUndo(getState())).toBe(false);
    expect(getCanRedo(getState())).toBe(false);
  });
});
