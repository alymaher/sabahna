import { LocalNotifications } from '@capacitor/local-notifications';
import { getTodayQuote } from './quotes.js';

const NOTIF_ID = 1001;

export async function requestPermission() {
  const perm = await LocalNotifications.checkPermissions();
  if (perm.display !== 'granted') {
    const req = await LocalNotifications.requestPermissions();
    return req.display === 'granted';
  }
  return true;
}

// hour: 0-23, minute: 0-59. بيعمل إشعار متكرر كل يوم في نفس المعاد
export async function scheduleDailyNotification(hour, minute) {
  const granted = await requestPermission();
  if (!granted) {
    throw new Error('مفيش صلاحية إشعارات');
  }

  // نلغي أي إشعار قديم قبل ما نجدول واحد جديد
  await cancelDailyNotification();

  await LocalNotifications.schedule({
    notifications: [
      {
        id: NOTIF_ID,
        title: 'صباح الخير 🌅',
        body: getTodayQuote(),
        schedule: {
          on: { hour, minute },
          allowWhileIdle: true,
        },
        smallIcon: 'ic_stat_sun',
        channelId: 'daily-motivation',
      },
    ],
  });
}

// إشعار فوري بعد 5 ثواني، عشان نتأكد إن الجهاز بيقدر يستقبل إشعارات أصلا
export async function sendTestNotification() {
  const granted = await requestPermission();
  if (!granted) {
    throw new Error('مفيش صلاحية إشعارات');
  }
  await LocalNotifications.schedule({
    notifications: [
      {
        id: 9999,
        title: 'تجربة 🔔',
        body: 'لو وصلك ده، يبقى الإشعارات شغالة تمام على جهازك',
        schedule: { at: new Date(Date.now() + 5000) },
        smallIcon: 'ic_stat_sun',
        channelId: 'daily-motivation',
      },
    ],
  });
}

export async function cancelDailyNotification() {
  try {
    await LocalNotifications.cancel({ notifications: [{ id: NOTIF_ID }] });
  } catch (e) {
    // مفيش إشعار متجدول أصلا، مش مشكلة
  }
}

export async function ensureChannel() {
  try {
    await LocalNotifications.createChannel({
      id: 'daily-motivation',
      name: 'تحفيز الصبح',
      description: 'إشعار يومي بعبارة تحفيزية',
      importance: 5,
      visibility: 1,
    });
  } catch (e) {
    // مش كل المنصات بتدعم القنوات (زي iOS)، اتجاهل بهدوء
  }
}
