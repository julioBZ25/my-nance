import {
  createElement,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import {
  KeyboardInput as RuntimeKeyboardInput,
  useKeyboard,
} from '../../../mobile';

export { MobileScroll, useKeyboard } from '../../../mobile';

const textEntry =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="file"]), textarea, [contenteditable="true"]';

export function KeyboardInput(
  props: ComponentProps<typeof RuntimeKeyboardInput>,
) {
  const keyboard = useKeyboard();
  return createElement(RuntimeKeyboardInput, {
    ...props,
    onBlur: (event: FocusEvent<HTMLInputElement>) => {
      props.onBlur?.(event);
      const next = event.relatedTarget;
      if (!(next instanceof Element && next.matches(textEntry)))
        keyboard.hide();
    },
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      props.onKeyDown?.(event);
      if (event.key === 'Enter' && props.type === 'search') keyboard.hide();
    },
  });
}
