import { useDispatch, useSelector } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';

/**
 * Typed hooks that do NOT depend on the concrete RootState.
 * Every feature types its own selectors against the slice it owns,
 * so shared code never imports from the app layer.
 */
// `any` for the extra argument: each thunk declares only the slice of services it needs,
// and the concrete store provides all of them.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AppThunkDispatch = ThunkDispatch<unknown, any, UnknownAction>;

export const useAppDispatch = () => useDispatch<AppThunkDispatch>();

export function useAppSelector<TState, TSelected>(selector: (state: TState) => TSelected): TSelected {
  return useSelector<TState, TSelected>(selector);
}
