/* hand-ui.js - connects the 3D hand to the site, plus a pose editor (open the site with ?edit=1) */
(function () {
  const stage = document.getElementById('stage');
  const handCanvas = document.getElementById('hand-canvas');
  const note = document.getElementById('hand-note');
  const editor = document.getElementById('editor');
  const isEdit = new URLSearchParams(location.search).has('edit');

  const ok = Hand3D.init(handCanvas);
  if (!ok) {
    note.hidden = false;
    note.textContent = 'تعذّر تحميل مكتبة الـ 3D (تأكد من الاتصال بالإنترنت).';
  }

  //  view modes: image / 3d / both 
  const modeBtns = document.querySelectorAll('.view-btn');
  function setMode(mode) {
    stage.dataset.mode = mode;
    modeBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    Hand3D.setVisible(mode !== 'image');
  }
  modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  setMode('both');

  //  poses 
  let drafts = {};
  try { drafts = JSON.parse(localStorage.getItem('signPoseDrafts') || '{}'); } catch (e) { }
  const saved = () => window.SIGN_POSES || { letters: {}, days: {} };

  let section = 'letters', item = null;
  const keyOf = () => section + ':' + item.label;
  function storedPose() {
    if (!item) return null;
    return drafts[keyOf()] || (saved()[section] || {})[item.label] || null;
  }

  function syncSliders() {
    if (!isEdit) return;
    editor.querySelectorAll('input[type=range]').forEach(r => {
      r.value = Hand3D.get(r.dataset.key) || 0;
      r.nextElementSibling.textContent = Math.round(r.value);
    });
  }

  window.onSignSelected = function (sec, it) {
    section = sec;
    item = it;
    const p = storedPose();
    Hand3D.setPose(p || {});
    note.hidden = !it || !!p;
    if (it && !p) note.textContent = 'لا دي صعبه عليا اعملها روح شوفها في حته تانيه 😂';
    syncSliders();
    if (isEdit) editor.querySelector('.ed-title').textContent = it ? 'تعديل: ' + it.label : 'اختار إشارة للتعديل';
  };

  //  editor 
  if (isEdit) {
    editor.hidden = false;
    const box = editor.querySelector('.ed-sliders');
    Hand3D.KEYS.forEach(([key, label, min, max]) => {
      const row = document.createElement('label');
      row.className = 'ed-row';
      row.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="1" value="0" data-key="${key}"><output>0</output>`;
      const r = row.querySelector('input');
      r.addEventListener('input', () => {
        Hand3D.set(key, r.value);
        r.nextElementSibling.textContent = r.value;
      });
      box.appendChild(row);
    });

    const presets = editor.querySelector('.ed-presets');
    Object.entries(Hand3D.PRESETS).forEach(([name, pose]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ed-btn'; b.textContent = name;
      b.addEventListener('click', () => { Hand3D.setPose(pose); setTimeout(syncSliders, 400); });
      presets.appendChild(b);
    });

    editor.querySelector('#ed-save').addEventListener('click', () => {
      if (!item) return;
      drafts[keyOf()] = Hand3D.getPose();
      localStorage.setItem('signPoseDrafts', JSON.stringify(drafts));
      note.hidden = true;
      flash('تم الحفظ ✓');
    });
    editor.querySelector('#ed-clear').addEventListener('click', () => {
      if (!item) return;
      delete drafts[keyOf()];
      localStorage.setItem('signPoseDrafts', JSON.stringify(drafts));
      Hand3D.setPose({});
      syncSliders();
    });
    editor.querySelector('#ed-copy').addEventListener('click', async () => {
      const all = JSON.parse(JSON.stringify(saved()));
      all.letters = all.letters || {}; all.days = all.days || {};
      Object.entries(drafts).forEach(([k, v]) => {
        const [sec, ...rest] = k.split(':');
        all[sec][rest.join(':')] = v;
      });
      const text = 'window.SIGN_POSES = ' + JSON.stringify(all, null, 2) + ';\n';
      try { await navigator.clipboard.writeText(text); flash('تم النسخ - الصقه في poses.js'); }
      catch (e) { prompt('انسخ الكود ده والصقه في poses.js', text); }
    });

    function flash(msg) {
      const s = editor.querySelector('.ed-status');
      s.textContent = msg;
      setTimeout(() => (s.textContent = ''), 2500);
    }
  }
})();
