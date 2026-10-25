import { ArrowRightIcon } from '@radix-ui/react-icons';
import type { SituationScreenProps } from '../model/screen-contracts';
export function SituationScreen(props: SituationScreenProps) {
  const { mode, chooseMode, startSetup } = props;
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">TU PUNTO DE PARTIDA</span>
        <h1>Empecemos por ti.</h1>
        <p>¿Recibes un sueldo mensual fijo?</p>
      </div>
      <div role="radiogroup" aria-label="Situación de ingresos">
        {[
          [
            'salary',
            'Sí, tengo un sueldo fijo',
            'Organizaré mis gastos con mi sueldo.',
          ],
          [
            'balance',
            'No tengo un sueldo fijo',
            'Empezaré con el dinero que tengo.',
          ],
        ].map(([value, title, subtitle]) => (
          <label
            key={value}
            className={'situation-choice ' + (mode === value ? 'selected' : '')}
          >
            <input
              type="radio"
              name="situation"
              value={value}
              checked={mode === value}
              onChange={() => chooseMode(value as 'salary' | 'balance')}
            />
            <span>
              {title}
              <small>{subtitle}</small>
            </span>
          </label>
        ))}
      </div>
      <p className="hint">Puedes cambiar tu situación cuando lo necesites.</p>
      <button className="primary" onClick={startSetup}>
        Continuar <ArrowRightIcon />
      </button>
    </>
  );
}
