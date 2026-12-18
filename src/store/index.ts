import serverReducer, {
  createPresentationAsync, removePresentationAsync, savePresentationAsync,
} from './slices/serverSlice';
import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit';
import presentationReducer, { setPresentation } from './slices/presentationSlice';
import historyReducer, {
  beginHistoryTransaction, clearHistory, endHistoryTransaction, historyActions, pushHistory, redo, undo,
} from './slices/historySlice';

const reducer = combineReducers({
  presentation: presentationReducer,
  history: historyReducer,
  server: serverReducer,
});

type State = ReturnType<typeof reducer>;

export function rootReducer(state: State | undefined, action: UnknownAction): State {
  const next = reducer(state, action);
  if (setPresentation.match(action)) {
    return reducer(next, clearHistory());
  }

  if (removePresentationAsync.fulfilled.match(action) && state?.server.requestId === action.meta.requestId) {
    return reducer(next, clearHistory());
  }

  if (createPresentationAsync.fulfilled.match(action) || savePresentationAsync.fulfilled.match(action)) {
    if (state?.server.requestId !== action.meta.requestId) return next;
    const snapshot = createPresentationAsync.fulfilled.match(action)
      ? action.meta.arg : action.meta.arg.presentation;
    return snapshot.id === state.presentation.presentation?.id
      ? reducer(next, pushHistory(snapshot)) : next;
  }

  const current = state?.presentation.presentation;
  if (!state || !current) return next;

  const { transactionStart, past, future } = state.history;
  if (beginHistoryTransaction.match(action)) {
    return transactionStart ? next : reducer(next, historyActions.startTransaction(current));
  }
  if (endHistoryTransaction.match(action)) {
    return transactionStart
      ? reducer(next, historyActions.finishTransaction(transactionStart !== current))
      : next;
  }
  if (undo.match(action) || redo.match(action)) {
    if (transactionStart) return next;
    const goingBack = undo.match(action);
    const snapshot = goingBack ? past[past.length - 1] : future[0];
    if (!snapshot) return next;

    const restored = reducer(next, setPresentation(snapshot));
    return reducer(restored, goingBack ? historyActions.stepBack(current) : historyActions.stepForward(current));
  }
  if (next.presentation.presentation !== current && !transactionStart) {
    return reducer(next, historyActions.record(current));
  }
  return next;
}

export const store = configureStore({ reducer: rootReducer });

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
