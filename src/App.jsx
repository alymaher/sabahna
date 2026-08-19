import { useEffect, useMemo, useState } from 'react';
import { Preferences } from '@capacitor/preferences';
import { getTodayQuote } from './quotes.js';
import { getSkyStyle } from './sky.js';
import { ensureChannel, scheduleDailyNotification, cancelDailyNotification, sendTestNotification } from './notifications.js';

const STORAGE_KEY = 'sabahna-settings';

function pad(n) {
  return n.toString().padStart(2, '0');
}

export default function App() {
  const [hour, setHour] = useState(7);
  const [minute, setMinute] = useState(0);
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const quote = useMemo(() => getTodayQuote(), []);
  const sky = useMemo(() => getSkyStyle(hour, minute), [hour, minute]);

  useEffect(() => {
    ensureChannel();
    (async () => {
      const { value } = await Preferences.get({ key: STORAGE_KEY });
      if (value) {
        const saved = JSON.parse(value);
        setHour(saved.hour ?? 7);
        setMinute(saved.minute ?? 0);
        setEnabled(saved.enabled ?? false);
      }
    })();
  }, []);

  async function persist(next) {
    await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(next) });
  }

  async function handleTimeChange(e) {
    const [h, m] = e.target.value.split(':').map(Number);
    setHour(h);
    setMinute(m);
    if (enabled) {
      await applySchedule(h, m, true);
    } else {
      await persist({ hour: h, minute: m, enabled });
    }
  }

  async function applySchedule(h, m, on) {
    setLoading(true);
    setStatus('');
    try {
      if (on) {
        await scheduleDailyNotification(h, m);
        setStatus(`تمام، هيوصلك إشعار كل يوم الساعة ${pad(h)}:${pad(m)}`);
      } else {
        await cancelDailyNotification();
        setStatus('الإشعار اليومي متوقف دلوقتي');
      }
      await persist({ hour: h, minute: m, enabled: on });
      setEnabled(on);
    } catch (err) {
      setStatus('محتاجين إذن الإشعارات عشان نقدر نبعتلك. افتح إعدادات الأبليكيشن وفعّله.');
    } finally {
      setLoading(false);
    }
  }

  function toggle() {
    applySchedule(hour, minute, !enabled);
  }

  async function testNow() {
    setLoading(true);
    setStatus('');
    try {
      await sendTestNotification();
      setStatus('استنى 5 ثواني... لو مفيش حاجة وصلت، المشكلة في إعدادات الموبايل مش في الأبليكيشن');
    } catch (err) {
      setStatus('محتاجين إذن الإشعارات عشان نجرب. افتح إعدادات الأبليكيشن وفعّله.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app" style={{ background: sky.background }}>
      <div className="sky-canvas">
        <div className="sun" style={{ bottom: sky.sunBottom, background: sky.sunColor }} />
        <div className="horizon" />
      </div>

      <div className="content">
        <div className="eyebrow">صباحنا</div>
        <h1 className="title">ابدأ يومك بعبارة تستاهلها</h1>

        <div className="quote-card">
          <div className="quote-label">عبارة النهاردة</div>
          <div className="quote-text">{quote}</div>
        </div>

        <div className="panel">
          <h2>معاد الإشعار</h2>
          <div className="time-row">
            <input
              className="time-input"
              type="time"
              value={`${pad(hour)}:${pad(minute)}`}
              onChange={handleTimeChange}
            />
          </div>

          <div className="toggle-row">
            <span className="toggle-label">تفعيل الإشعار اليومي</span>
            <button
              className={`switch ${enabled ? 'on' : ''}`}
              onClick={toggle}
              disabled={loading}
              aria-label="تفعيل أو إيقاف الإشعار"
            />
          </div>

          {status && <div className="status-text">{status}</div>}

          <button className="btn" style={{ marginTop: 14, background: 'transparent', border: '1px solid rgba(36,27,46,0.2)', color: 'var(--ink)', boxShadow: 'none' }} onClick={testNow} disabled={loading}>
            جرب الإشعار دلوقتي (بعد 5 ثواني)
          </button>
        </div>

        <div className="footnote">هيوصلك إشعار واحد كل يوم في المعاد ده، تقدر تغيره وقت ما تحب</div>
      </div>
    </div>
  );
}
