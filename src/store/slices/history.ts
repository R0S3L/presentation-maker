import { createAction, type UnknownAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation';
import presentationReducer, { setPresentation } from './presentationSlice';

export const undo = createAction('history/undo');
export const redo = createAction('history/redo');
export const beginHistoryTransaction = createAction('history/beginTransaction');
export const endHistoryTransaction = createAction('history/endTransaction');

const initialState = {
  ...presentationReducer(undefined, { type: 'history/init' }),
  past: [] as Presentation[],
  future: [] as Presentation[],
  transactionStart: null as Presentation | null,
};

type State = typeof initialState;

export function presentationWithHistory(state: State = initialState, action: UnknownAction): State {
  const { presentation, past, future, transactionStart } = state;
  const next = presentationReducer(state, action);

  if (setPresentation.match(action)) {
    return { ...next, past: [], future: [], transactionStart: null };
  }

  if (!presentation) return next === state ? state : { ...state, ...next };

  if (beginHistoryTransaction.match(action)) {
    return transactionStart ? state : { ...state, transactionStart: presentation };
  }
  if (endHistoryTransaction.match(action)) {
    if (!transactionStart) return state;
    if (transactionStart === presentation) return { ...state, transactionStart: null };
    return { ...state, past: [...past, transactionStart], future: [], transactionStart: null };
  }
  if (undo.match(action)) {
    if (transactionStart || !past.length) return state;
    return {
      ...state,
      presentation: past[past.length - 1],
      selectedObjectIds: [],
      past: past.slice(0, -1),
      future: [presentation, ...future],
    };
  }
  if (redo.match(action)) {
    if (transactionStart || !future.length) return state;
    return {
      ...state,
      presentation: future[0],
      selectedObjectIds: [],
      past: [...past, presentation],
      future: future.slice(1),
    };
  }

  if (next === state) return state;
  if (next.presentation === presentation || transactionStart) return { ...state, ...next };
  return { ...state, ...next, past: [...past, presentation], future: [] };
}
