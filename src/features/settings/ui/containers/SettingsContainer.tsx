import { useAppDispatch, useAppSelector } from '@/shared/hooks';
import { Card } from '@/shared/ui';
import { simulateErrorsChanged, themeChanged, type SettingsState, type Theme } from '../../model/settingsSlice';
import { selectSimulateErrors, selectTheme } from '../../model/selectors';
import { SettingsForm } from '../presenters/SettingsForm';

type State = { settings: SettingsState };

export function SettingsContainer() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector<State, Theme>(selectTheme);
  const simulateErrors = useAppSelector<State, boolean>(selectSimulateErrors);

  return (
    <>
      <h1 className="page-title">Settings</h1>
      <Card>
        <SettingsForm
          theme={theme}
          simulateErrors={simulateErrors}
          onThemeChange={(t) => dispatch(themeChanged(t))}
          onSimulateErrorsChange={(v) => dispatch(simulateErrorsChanged(v))}
        />
      </Card>
    </>
  );
}
