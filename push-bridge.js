import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

let listenersReady = false;

async function installListeners() {
  if (listenersReady) return;
  await PushNotifications.addListener('registration', token => {
    window.dispatchEvent(new CustomEvent('kerekasztal-push-token', {
      detail: { value: token.value }
    }));
  });
  await PushNotifications.addListener('registrationError', error => {
    window.dispatchEvent(new CustomEvent('kerekasztal-push-error', {
      detail: error && (error.error || error.message) ? (error.error || error.message) : 'Firebase regisztrációs hiba'
    }));
  });
  await PushNotifications.addListener('pushNotificationReceived', notification => {
    window.dispatchEvent(new CustomEvent('kerekasztal-push-received', {
      detail: { title: notification.title || '', body: notification.body || '' }
    }));
  });
  await PushNotifications.addListener('pushNotificationActionPerformed', action => {
    window.dispatchEvent(new CustomEvent('kerekasztal-push-opened', {
      detail: { actionId: action.actionId || '', notification: action.notification || {} }
    }));
  });
  listenersReady = true;
}

window.KerekasztalPush = {
  async register() {
    if (!Capacitor.isNativePlatform()) {
      return { granted: false, reason: 'A push értesítések csak a telepített Android APK-ban aktiválhatók.' };
    }
    await installListeners();
    let permission = await PushNotifications.checkPermissions();
    if (permission.receive !== 'granted') {
      permission = await PushNotifications.requestPermissions();
    }
    if (permission.receive !== 'granted') {
      return { granted: false, reason: 'Az Android értesítési engedélyt nem adtad meg.' };
    }
    await PushNotifications.register();
    return { granted: true };
  }
};
