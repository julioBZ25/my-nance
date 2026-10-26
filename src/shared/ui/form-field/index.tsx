import { KeyboardInput } from '../mobile';
export const field = (
  label: string,
  value: string,
  onChange: (v: string) => void,
  type = 'text',
) => (
  <label className="field">
    {label}
    <KeyboardInput
      value={value}
      onChange={(e) => onChange(e.target.value)}
      type={type}
      step={type === 'number' ? '0.01' : undefined}
    />
  </label>
);
