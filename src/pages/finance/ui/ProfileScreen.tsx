import { DownloadIcon, ResetIcon } from '@radix-ui/react-icons';
import type { ProfileScreenProps } from '../model/screen-contracts';
export function ProfileScreen(props: ProfileScreenProps) {
  const { personal, go, exportCSV, changeSituation } = props;
  return (
    <>
      <div className="page-heading">
        <h1>Tu espacio.</h1>
        <p>My-nance · Prototipo de demostración</p>
      </div>
      <div className="demo-note">
        <strong>
          {personal
            ? 'Tus datos se guardan en este navegador'
            : 'Estás explorando una demo'}
        </strong>
        <p>
          {personal
            ? 'No hay sincronización entre dispositivos. Exporta tus movimientos como respaldo.'
            : 'Los cambios se guardan en este navegador. El sueldo y los movimientos iniciales son ilustrativos.'}
        </p>
      </div>
      <button className="primary" onClick={changeSituation}>
        Configurar mi presupuesto
      </button>
      {!personal && (
        <button className="secondary" onClick={() => go('startpersonal')}>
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
      <button className="delete-btn" onClick={() => go('reset')}>
        <ResetIcon />
        Restablecer demo
      </button>
    </>
  );
}
