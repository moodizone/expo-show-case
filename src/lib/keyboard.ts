import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return open;
}

/**
 * The space a footer keeps free for the navigation bar. None while the keyboard is open: that covers the
 * bar, and Android can count the keyboard as part of the inset, on top of what KeyboardAvoidingView adds.
 */
export function useBottomSpace() {
  const { bottom } = useSafeAreaInsets();
  return useKeyboardOpen() ? 0 : bottom;
}
