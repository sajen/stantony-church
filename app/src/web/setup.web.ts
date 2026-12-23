// Website start-up: React Native's Alert does nothing in a browser, so confirmations
// ("Delete this event?") use the browser's own confirm / alert boxes.
import { Alert, type AlertButton } from 'react-native';

Alert.alert = (title: string, message?: string, buttons?: AlertButton[]) => {
  const text = [title, message].filter(Boolean).join('\n\n');
  const list = buttons || [];
  const cancel = list.find((b) => b.style === 'cancel');
  const action = list.filter((b) => b.style !== 'cancel');
  if (!cancel || action.length === 0) {
    window.alert(text);
    (action[0] || cancel)?.onPress?.();
    return;
  }
  if (window.confirm(text)) action[action.length - 1].onPress?.();
  else cancel.onPress?.();
};
