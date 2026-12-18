import { createAsyncThunk, createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit';
import { ClientResponseError } from 'pocketbase';
import { ZodError } from 'zod';
import {
  getPresentations, getPresentation, savePresentation, deletePresentation,
  type PresentationRecord,
} from '../../services/presentation';
import type { Presentation } from '../../types/presentation';

const serverThunk = createAsyncThunk.withTypes<{ rejectValue: string }>();

export const fetchPresentations = serverThunk('server/fetchPresentations', async (_, { rejectWithValue }) => {
  try {
    return await getPresentations();
  } catch {
    return rejectWithValue('Не удалось загрузить презентации. Проверьте подключение.');
  }
});

export const fetchPresentation = serverThunk('server/fetchPresentation', async (id: string, { rejectWithValue }) => {
  try {
    return await getPresentation(id);
  } catch {
    return rejectWithValue('Не удалось открыть презентацию. Проверьте ссылку и доступ.');
  }
});

function saveError(error: unknown): string {
  if (error instanceof ZodError) {
    return error.issues.some(issue => issue.path[0] === 'name')
      ? 'Укажите название длиной от 1 до 200 символов.'
      : 'Данные презентации не прошли проверку.';
  }
  if (error instanceof ClientResponseError) {
    if (error.status === 0) return 'Нет связи с сервером. Проверьте подключение.';
    if (error.status === 401 || error.status === 403) return 'Нет доступа к сохранению. Проверьте авторизацию.';
    if (error.status === 404) return 'Презентация удалена или недоступна.';
  }
  return 'Не удалось сохранить презентацию. Попробуйте ещё раз.';
}

export const createPresentationAsync = serverThunk(
  'server/createPresentation',
  async (presentation: Presentation, { rejectWithValue }) => {
    try {
      return await savePresentation(presentation);
    } catch (error) {
      return rejectWithValue(saveError(error));
    }
  },
);

export const savePresentationAsync = serverThunk(
  'server/savePresentation',
  async ({ presentation, recordId }: { presentation: Presentation; recordId: string }, { rejectWithValue }) => {
    try {
      return await savePresentation(presentation, recordId);
    } catch (error) {
      return rejectWithValue(saveError(error));
    }
  },
);

export const removePresentationAsync = serverThunk('server/removePresentation', async (id: string, { rejectWithValue }) => {
  try {
    await deletePresentation(id);
    return id;
  } catch {
    return rejectWithValue('Не удалось удалить презентацию. Попробуйте ещё раз.');
  }
});

export interface ServerState {
  status: 'idle' | 'loading' | 'saving' | 'error';
  error: string | null;
  requestId: string | null;
  records: PresentationRecord[] | null;
}

const initialState: ServerState = { status: 'idle', error: null, requestId: null, records: null };
const requests = [fetchPresentations, fetchPresentation, createPresentationAsync, savePresentationAsync, removePresentationAsync] as const;

const serverSlice = createSlice({
  name: 'server',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
      if (state.status === 'error') state.status = 'idle';
    },
    resetServer: () => initialState,
  },
  extraReducers: builder => {
    builder
      .addCase(fetchPresentations.fulfilled, (state, action) => {
        if (state.requestId === action.meta.requestId) state.records = action.payload;
      })
      .addCase(removePresentationAsync.fulfilled, (state, action) => {
        if (state.requestId === action.meta.requestId && state.records) {
          state.records = state.records.filter(record => record.id !== action.payload);
        }
      })
      .addMatcher(isPending(...requests), (state, action) => {
        state.requestId = action.meta.requestId;
        state.error = null;
        state.status = fetchPresentation.pending.match(action) || fetchPresentations.pending.match(action)
          ? 'loading' : 'saving';
      })
      .addMatcher(isFulfilled(...requests), (state, action) => {
        // Поздний ответ с предыдущей страницы не меняет статус нового запроса.
        if (state.requestId !== action.meta.requestId) return;
        state.requestId = null;
        state.status = 'idle';
      })
      .addMatcher(isRejected(...requests), (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.requestId = null;
        state.status = action.meta.aborted ? 'idle' : 'error';
        state.error = action.meta.aborted ? null : action.payload ?? 'Ошибка запроса';
      });
  },
});

export const { clearError, resetServer } = serverSlice.actions;
export default serverSlice.reducer;
