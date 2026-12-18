import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation';

export const undo = createAction('history/undo');
export const redo = createAction('history/redo');
export const beginHistoryTransaction = createAction('history/beginTransaction');
export const endHistoryTransaction = createAction('history/endTransaction');

export interface HistoryState {
  past: Presentation[];
  future: Presentation[];
  transactionStart: Presentation | null;
  lastSaved: Presentation | null;
}

const initialState: HistoryState = { past: [], future: [], transactionStart: null, lastSaved: null };

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    reset: () => initialState,
    // Снимок сервера не должен дублировать локальный шаг отмены или стирать redo.
    pushHistory: (state, { payload }: PayloadAction<Presentation>) => {
      state.lastSaved = payload;
    },
    record: (state, { payload }: PayloadAction<Presentation>) => {
      state.past.push(payload);
      state.future = [];
    },
    startTransaction: (state, { payload }: PayloadAction<Presentation>) => {
      state.transactionStart = payload;
    },
    finishTransaction: (state, { payload }: PayloadAction<boolean>) => {
      if (payload && state.transactionStart) {
        state.past.push(state.transactionStart);
        state.future = [];
      }
      state.transactionStart = null;
    },
    stepBack: (state, { payload }: PayloadAction<Presentation>) => {
      state.past.pop();
      state.future.unshift(payload);
    },
    stepForward: (state, { payload }: PayloadAction<Presentation>) => {
      state.future.shift();
      state.past.push(payload);
    },
  },
});

export const historyActions = historySlice.actions;
export const { reset: clearHistory, pushHistory } = historyActions;
export default historySlice.reducer;
