import type { Theme } from '../../model/settingsSlice';

interface SettingsFormProps {
  theme: Theme;
  simulateErrors: boolean;
  onThemeChange: (theme: Theme) => void;
  onSimulateErrorsChange: (value: boolean) => void;
}

export function SettingsForm({ theme, simulateErrors, onThemeChange, onSimulateErrorsChange }: SettingsFormProps) {
  return (
    <div className="form">
      <label>
        Theme
        <select value={theme} onChange={(e) => onThemeChange(e.target.value as Theme)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <label className="checkbox">
        <input type="checkbox" checked={simulateErrors} onChange={(e) => onSimulateErrorsChange(e.target.checked)} />
        Simulate API failures (demo of error handling)
      </label>
    </div>
  );
}
