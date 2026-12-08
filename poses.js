/* Hand poses per sign (first pass, traced from the chart).
   Fine-tune any letter with the editor: open index.html?edit=1
   Keys: i,m,r,p = finger bend (0-100) | si,sm,sr,sp = finger spread
         tx,ty,tz,t1,t2 = thumb | hx,hy,hz = whole-hand rotation (degrees) */
(function () {
  const TUCK = { tz: 60, tx: 60, t1: 30, t2: 20 };          // thumb folded across the palm
  const FIST = { i: 100, m: 100, r: 100, p: 100 };
  const letters = {
    "ا": { ...FIST, tz: 35 },
    "ب": { m: 100, r: 100, p: 100, ...TUCK },
    "ت": { r: 100, p: 100, ...TUCK },
    "ث": { p: 100, ...TUCK },
    "ج": { ...FIST, ...TUCK },
    "ح": { ...FIST, tz: 20, tx: 30, t1: 30 },
    "خ": { hz: 90, tz: 10, tx: 20 },
    "د": { hz: 90, i: 40, m: 40, r: 40, p: 40, tx: 40, t1: 20, t2: 20 },
    "ذ": { hz: 90, i: 15, m: 15, r: 15, p: 15, tx: 25, t1: 10 },
    "ر": { hz: 25, i: 55, m: 55, r: 55, p: 55, tx: 40, t1: 40, t2: 20 },
    "ز": { hz: 15, i: 25, m: 25, r: 25, p: 25, tx: 40, tz: 40, t1: 20 },
    "س": { i: 10, m: 10, r: 10, p: 10, tz: 20 },
    "ش": { si: 14, sm: 5, sr: -5, sp: -14, tz: 10 },
    "ص": { ...FIST, tz: 25, tx: 20, t1: 20 },
    "ض": { ...FIST, tz: -30 },
    "ط": { hz: 25, i: 10, m: 100, r: 100, p: 100, tx: 40, t1: 30, t2: 20 },
    "ظ": { hz: 12, i: 0, m: 60, r: 100, p: 100, tz: -20, tx: 20 },
    "ع": { hz: 90, ...FIST, tz: 20 },
    "غ": { hz: -80, i: 0, m: 40, r: 100, p: 100, tz: -20 },
    "ف": { i: 70, m: 100, r: 100, p: 100, tx: 50, tz: 20, t1: 30, t2: 30 },
    "ق": { i: 85, m: 100, r: 100, p: 100, ...TUCK },
    "ك": { tx: 50, tz: 60, t1: 30 },
    "ل": { m: 100, r: 100, p: 100, tz: -60 },
    "م": { ...FIST, tz: 55, tx: 55, t1: 50, t2: 30 },
    "ن": { i: 60, m: 100, r: 100, p: 100, tx: 40, t1: 40, t2: 20 },
    "ه": { i: 70, m: 70, r: 70, p: 70, tx: 50, t1: 40, t2: 30 },
    "و": { hz: 80, i: 60, m: 60, r: 60, p: 60, tx: 30, t1: 20 },
    "ي": { i: 100, m: 100, r: 100, p: 0, hz: 10, tz: -60 },
    "ء": { r: 100, p: 100, si: 10, sm: -10, ...TUCK },
    "ؤ": { hz: 85, i: 70, m: 70, r: 70, p: 70, tz: -40 }
  };
  letters["أ"] = letters["ا"];   // your site labels alif as أ
  window.SIGN_POSES = { letters, days: {} };
})();
