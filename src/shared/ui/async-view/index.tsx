import {
  Component,
  Suspense,
  useLayoutEffect,
  useRef,
  type PropsWithChildren,
} from 'react';
class ViewLoadBoundary extends Component<
  PropsWithChildren,
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <section role="alert" className="empty">
          <h1>No pudimos abrir esta vista.</h1>
          <p>Vuelve a cargar para intentarlo de nuevo.</p>
          <button
            className="secondary"
            onClick={() => window.location.reload()}
          >
            Volver a cargar
          </button>
        </section>
      );
    return this.props.children;
  }
}
function LoadedView({ children }: PropsWithChildren) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const heading = ref.current?.querySelector<HTMLElement>('h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, []);
  return (
    <div ref={ref} style={{ display: 'contents' }}>
      {children}
    </div>
  );
}
export function AsyncView({ children }: PropsWithChildren) {
  return (
    <ViewLoadBoundary>
      <Suspense fallback={<p role="status">Cargando vista…</p>}>
        <LoadedView>{children}</LoadedView>
      </Suspense>
    </ViewLoadBoundary>
  );
}
