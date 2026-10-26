export interface WelcomeScreenProps {
  cloud: boolean;
  startPersonalConfiguration: () => void;
  startDemo: () => void;
}

export function WelcomeScreen(props: WelcomeScreenProps) {
  const { startPersonalConfiguration, startDemo, cloud } = props;
  return (
    <div className="empty">
      <h1>Tu dinero, a tu manera.</h1>
      <p>
        Organiza tus gastos con sueldo fijo o con el dinero que tienes
        disponible.
      </p>
      <button className="primary" onClick={startPersonalConfiguration}>
        Configurar mi presupuesto
      </button>
      {!cloud && (
        <button className="secondary" onClick={startDemo}>
          Explorar demo
        </button>
      )}
    </div>
  );
}
