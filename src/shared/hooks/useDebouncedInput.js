import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Text input whose value lives somewhere else (for us: in the URL).
 * The field itself reacts to every key, but `onCommit` is called only after the user has
 * stopped typing for `delay` ms. This is the React version of RxJS debounceTime().
 */
export function useDebouncedInput(value, onCommit, delay = 300) {
  const [text, setText] = useState(value);
  const isTyping = useRef(false);

  // The value changed from outside (Back button, "Reset"): show it in the field.
  useEffect(() => {
    if (!isTyping.current) setText(value);
  }, [value]);

  useEffect(() => {
    if (!isTyping.current) return undefined;
    const timer = setTimeout(() => {
      isTyping.current = false;
      if (text !== value) onCommit(text);
    }, delay);
    return () => clearTimeout(timer); // a new key press cancels the previous timer
  }, [text, value, onCommit, delay]);

  const change = useCallback((next) => {
    isTyping.current = true;
    setText(next);
  }, []);

  return [text, change];
}
