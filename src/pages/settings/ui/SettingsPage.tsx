import { financeViews } from '../../../shared/config/navigation';
import { DownloadIcon, ResetIcon, UploadIcon } from '@radix-ui/react-icons';
import type { SettingsPageProps } from '../model/props';
import { buildInfo, formatBuildInfo } from '../../../shared/config/build-info';
export function SettingsPage(props: SettingsPageProps) {
  const {
    personal,
    go,
    exportCSV,
    exportBackup,
    importBackup,
    changeSituation,
    cloud,
  } = props;
  return (
    <>
      <div className="page-heading">
        <h1>{props.storagePanel ? 'Mi perfil' : 'Tu espacio.'}</h1>
        {!props.storagePanel && (
          <p>My-nance · {cloud ? 'Tu cuenta' : 'Prototipo de demostración'}</p>
        )}
      </div>
      {props.storagePanel && (
        <section className="profile-section">
          <h2>Almacenamiento</h2>
          {props.storagePanel}
        </section>
      )}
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
      {!props.storagePanel && (
        <button className="primary" onClick={changeSituation}>
          Configurar mi presupuesto
        </button>
      )}
      {!cloud && !personal && (
        <button
          className="secondary"
          onClick={() => go(financeViews.personalStart)}
        >
          Empezar con mis datos
        </button>
      )}
      <section className={props.storagePanel ? 'profile-section' : undefined}>
        {props.storagePanel && (
          <>
            <h2>Datos</h2>
            <p className="hint">
              Descarga tus movimientos en CSV o un respaldo completo para
              restaurarlo después.
            </p>
          </>
        )}
        <button className="secondary" onClick={exportCSV}>
          <DownloadIcon />
          Exportar movimientos CSV
        </button>
        <button className="secondary" onClick={exportBackup}>
          <DownloadIcon />
          Descargar respaldo completo
        </button>
        <label className="secondary file-button">
          <UploadIcon />
          Restaurar respaldo
          <input
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void importBackup(file);
            }}
          />
        </label>
        <p className="hint">
          El respaldo incluye presupuestos y movimientos, no borradores.
          Restaurarlo reemplaza todos tus datos actuales.
        </p>
      </section>
      {props.accountPanel && (
        <section className="profile-section">
          <h2>Cuenta</h2>
          {props.accountPanel}
        </section>
      )}
      {!cloud && !personal && (
        <button
          className="delete-btn"
          onClick={() => go(financeViews.resetDemo)}
        >
          <ResetIcon />
          Restablecer demo
        </button>
      )}
      {buildInfo && <p className="app-version">{formatBuildInfo(buildInfo)}</p>}
    </>
  );
}
