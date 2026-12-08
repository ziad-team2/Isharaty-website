const data = {
  letters: [{ "label": "ج", "file": "letter_r1_c1_ج.png" }, { "label": "ث", "file": "letter_r1_c2_ث.png" }, { "label": "ت", "file": "letter_r1_c3_ت.png" }, { "label": "ب", "file": "letter_r1_c4_ب.png" }, { "label": "أ", "file": "letter_r1_c5_أ.png" }, { "label": "ر", "file": "letter_r2_c1_ر.png" }, { "label": "ذ", "file": "letter_r2_c2_ذ.png" }, { "label": "د", "file": "letter_r2_c3_د.png" }, { "label": "خ", "file": "letter_r2_c4_خ.png" }, { "label": "ح", "file": "letter_r2_c5_ح.png" }, { "label": "ض", "file": "letter_r3_c1_ض.png" }, { "label": "ص", "file": "letter_r3_c2_ص.png" }, { "label": "ش", "file": "letter_r3_c3_ش.png" }, { "label": "س", "file": "letter_r3_c4_س.png" }, { "label": "ز", "file": "letter_r3_c5_ز.png" }, { "label": "ف", "file": "letter_r4_c1_ف.png" }, { "label": "غ", "file": "letter_r4_c2_غ.png" }, { "label": "ع", "file": "letter_r4_c3_ع.png" }, { "label": "ظ", "file": "letter_r4_c4_ظ.png" }, { "label": "ط", "file": "letter_r4_c5_ط.png" }, { "label": "ن", "file": "letter_r5_c1_ن.png" }, { "label": "م", "file": "letter_r5_c2_م.png" }, { "label": "ل", "file": "letter_r5_c3_ل.png" }, { "label": "ك", "file": "letter_r5_c4_ك.png" }, { "label": "ق", "file": "letter_r5_c5_ق.png" }, { "label": "لا", "file": "letter_r6_c1_لا.png" }, { "label": "ة", "file": "letter_r6_c2_ة.png" }, { "label": "ي", "file": "letter_r6_c3_ي.png" }, { "label": "و", "file": "letter_r6_c4_و.png" }, { "label": "ه", "file": "letter_r6_c5_ه.png" }],
  days: [{ "label": "السبت", "file": "السبت.png" }, { "label": "الأحد", "file": "الاحد.png" }, { "label": "الإثنين", "file": "الاثنين.png" }, { "label": "الثلاثاء", "file": "الثلاثاء.png" }, { "label": "الأربعاء", "file": "الاربعاء.png" }, { "label": "الخميس", "file": "الخميس.png" }, { "label": "الجمعة", "file": "الجمعة.png" }]
};

const choices = document.getElementById('choices');
const search = document.getElementById('search');
const title = document.getElementById('selected-title');
const image = document.getElementById('sign-image');
const empty = document.getElementById('empty-state');
const listTitle = document.getElementById('list-title');
const itemKind = document.getElementById('item-kind');
let currentSection = 'letters';
let activeLabel = '';

function showItem(item) {
  activeLabel = item.label;
  title.textContent = item.label;
  image.src = `images/${currentSection}/${item.file}`;
  image.alt = `صورة إشارة ${item.label}`;
  image.hidden = false;
  empty.hidden = true;
  if (window.onSignSelected) window.onSignSelected(currentSection, item);
  document.querySelectorAll('.choice').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.label === item.label);
  });
}

function renderChoices() {
  const term = search.value.trim();
  const items = data[currentSection].filter(item => item.label.includes(term));
  choices.innerHTML = '';
  items.forEach(item => {
    const button = document.createElement('button');
    button.className = 'choice' + (item.label === activeLabel ? ' active' : '');
    button.textContent = item.label;
    button.dataset.label = item.label;
    button.type = 'button';
    button.addEventListener('click', () => showItem(item));
    choices.appendChild(button);
  });
}

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    currentSection = tab.dataset.section;
    activeLabel = '';
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
    listTitle.textContent = currentSection === 'letters' ? 'اختار حرف' : 'اختار يوم';
    itemKind.textContent = currentSection === 'letters' ? 'حرف' : 'يوم';
    title.textContent = currentSection === 'letters' ? 'اختار حرف من القائمة' : 'اختار يوم من القائمة';
    image.hidden = true;
    empty.hidden = false;
    if (window.onSignSelected) window.onSignSelected(currentSection, null);
    search.value = '';
    renderChoices();
  });
});
search.addEventListener('input', renderChoices);
renderChoices();
