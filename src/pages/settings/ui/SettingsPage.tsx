import { financeViews } from '../../../shared/config/navigation';
import { DownloadIcon, ResetIcon } from '@radix-ui/react-icons';
import type { SettingsPageProps } from '../model/props';
export function SettingsPage(props: SettingsPageProps) {
  const { personal, go, exportCSV, changeSituation, cloud } = props;
  return (
    <>
      <div className="page-heading">
        <h1>Tu espacio.</h1>
        <p>
          My-nance ·{' '}
          {props.storagePanel || cloud
            ? 'Tu cuenta'
            : 'Prototipo de demostración'}
        </p>
      </div>
      {props.storagePanel}
      {!props.storagePanel && (
        <div className="demo-note">
          <strong>
            {cloud
              ? 'Datos de tu cuenta'
              : personal
                ? 'Tus datos se guardan en este navegador'
                : 'Estás explorando una demo'}
          </strong>
          <p>
            {cloud
              ? 'Los cambios se sincronizan cuando hay conexión. Revisa el estado antes de cerrar.'
              : personal
                ? 'No hay sincronización entre dispositivos. Exporta tus movimientos como respaldo.'
                : 'Los cambios se guardan en este navegador. El sueldo y los movimientos iniciales son ilustrativos.'}
          </p>
        </div>
      )}
      <button className="primary" onClick={changeSituation}>
        Configurar mi presupuesto
      </button>
      {!cloud && !personal && (
        <button
          className="secondary"
          onClick={() => go(financeViews.personalStart)}
        >
          Empezar con mis datos
        </button>
      )}
      <button className="secondary" onClick={exportCSV}>
        <DownloadIcon />
        Exportar movimientos CSV
      </button>
      <p className="hint">
        Para probar otro mes, selecciónalo desde el inicio. Los presupuestos
        anteriores permanecen guardados.
      </p>
      {!cloud && !personal && (
        <button
          className="delete-btn"
          onClick={() => go(financeViews.resetDemo)}
        >
          <ResetIcon />
          Restablecer demo
        </button>
      )}
    </>
  );
}
