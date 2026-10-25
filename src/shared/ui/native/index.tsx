import type { InputHTMLAttributes, PropsWithChildren } from 'react';

export function MobileScroll({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) {
  return <div className={`native-scroll ${className ?? ''}`}>{children}</div>;
}
export function KeyboardInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} />;
}
const keyboard = {
  hide() {
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  },
};
export function useKeyboard() {
  return keyboard;
}
