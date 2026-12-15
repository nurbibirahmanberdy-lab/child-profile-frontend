import { useEffect } from 'react';
import { useAppDispatch } from './redux';
import type { UnknownAction } from '@reduxjs/toolkit';
import type { AppThunkDispatch } from './redux';

/** Dispatches an action (usually a thunk) once when the component mounts. */
export function useLoadOnMount(factory: (dispatch: AppThunkDispatch) => unknown | UnknownAction): void {
  const dispatch = useAppDispatch();
  useEffect(() => {
    factory(dispatch);
  }, [dispatch]);
}
