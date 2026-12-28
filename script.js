const WEB_APP_URL =
  'https://script.google.com/macros/s/AKfycbyOnxQqelRC93Xmx61AHsmX3XsB6u3qKK_LtY0miKigHQGwH2fz75Ho1hxy8YoYYsYWQQ/exec';

const SECOND_TERM_URL =
  'https://script.google.com/macros/s/AKfycbxpI3U7ALN14G51CRLJXx-hntoHv-DyGFui8AG8vCQt3ML4OHbIP_PpI-lvwxMlBr96/exec';

let allStudents = [];
let secondTermMap = new Map();

const subjects = [
  { name: 'BENGALI', fm: 'FMB', written: 'WTB', oral: 'OLB' },
  { name: 'ENGLISH', fm: 'FME', written: 'WTE', oral: 'OLE' },
  { name: 'MATHEMATICS', fm: 'FMM', written: 'WTM', oral: 'OLM' },
  { name: 'HINDI', fm: 'FMHN', written: 'WTHN', oral: 'OLHN' },
  { name: 'COMPUTER', fm: 'FMCM', written: 'WTCM', oral: 'OLCM' },
  { name: 'GK', fm: 'FMGK', written: 'WTGK', oral: 'OLGK' },
  { name: 'EVS', fm: 'FMEV', written: 'WTEV', oral: 'OLEV' },
  { name: 'LSC', fm: 'FMLSC', written: 'WTLSC', oral: 'OLLSC' },
  { name: 'PSC', fm: 'FMPSC', written: 'WTPSC', oral: 'OLPSC' },
  { name: 'BENG RHYM', fm: 'FMRYMB', written: 'WTRYMB', oral: 'OLRYMB' },
  { name: 'ENG RHYM', fm: 'FMRYME', written: 'WTRYME', oral: 'OLRYME' },
  { name: 'HISTORY', fm: 'FMHS', written: 'WTHS', oral: 'OLHS' },
  { name: 'GEOGRAPHY', fm: 'FMG', written: 'WTG', oral: 'OLG' }
];

const CLASS_ORDER = [
  'NUR_A', 'NUR_B', 'LKG_A', 'LKG_B', 'UKG_A', 'UKG_B',
  'I (A)', 'I (B)', 'II (Two)', 'III (Three)', 'IV (Four)',
  'V (Five)', 'VI (Six)', 'VII (Seven)', 'VIII (Eight)',
  'IX (Nine)', 'X (Ten)'
];

function normKey(v) {
  return String(v ?? '').trim().toUpperCase().replace(/\s+/g, ' ');
}

function classSortIndex(cls) {
  const idx = CLASS_ORDER.indexOf(cls);
  return idx === -1 ? CLASS_ORDER.length + 1 : idx;
}

function safeNum(val) {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

async function fetchJson(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const sep = url.includes('?') ? '&' : '?';
    const response = await fetch(`${url}${sep}t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return Array.isArray(data) ? data : (data.data || data.students || data.rows || []);
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildSecondTermMap(rows) {
  const map = new Map();
  rows.forEach(r => {
    const cls = normKey(r.CLASS ?? r.class);
    const roll = String(r.ROLL ?? r.roll ?? '').trim();
    const id = normKey(r.I_D ?? r.id);
    if (cls && roll) map.set(`${cls}__${roll}`, r);
    if (id) map.set(`ID__${id}`, r);
  });
  return map;
}

function get2ndTermRecord(student) {
  const cls = normKey(student.CLASS);
  const roll = String(student.ROLL ?? '').trim();
  const id = normKey(student.I_D);
  return secondTermMap.get(`${cls}__${roll}`) || secondTermMap.get(`ID__${id}`) || null;
}

window.onload = async () => {
  const loaderWrap = document.getElementById('loaderWrap');
  const errorBox = document.getElementById('errorBox');
  const classSelect = document.getElementById('classSelect');
  const stuSelect = document.getElementById('studentSelect');
  const viewBtn = document.getElementById('viewResultBtn');

  try {
    const [mainRows, secondRows] = await Promise.all([
      fetchJson(WEB_APP_URL),
      fetchJson(SECOND_TERM_URL).catch(() => [])
    ]);

    allStudents = mainRows;
    secondTermMap = buildSecondTermMap(secondRows);

    loaderWrap.classList.add('hidden');
    classSelect.disabled = false;
    stuSelect.disabled = false;
    viewBtn.disabled = false;

    loadClassDropdown();
  } catch (err) {
    console.error('API Error:', err);
    loaderWrap.classList.add('hidden');
    errorBox.classList.remove('hidden');
    errorBox.innerHTML = '<div>Failed to Load Result Data. Please check Google Apps Script permissions (Must be set to "Anyone").</div>';
  }
};

function loadClassDropdown() {
  const classSelect = document.getElementById('classSelect');
  classSelect.innerHTML = '<option value="">CLASS_SEC</option>';

  const classes = [...new Set(allStudents.map(s => s.CLASS).filter(Boolean))];
  classes.sort((a, b) => {
    const diff = classSortIndex(a) - classSortIndex(b);
    return diff !== 0 ? diff : String(a).localeCompare(String(b));
  });

  classes.forEach(cls => {
    const option = document.createElement('option');
    option.value = cls;
    option.textContent = cls;
    classSelect.appendChild(option);
  });
}

document.getElementById('classSelect').addEventListener('change', function () {
  const cls = this.value;

  const signatureMap = {
    'NUR_A': 'nura.png', 'NUR_B': 'nurb.png',
    'LKG_A': 'lkga.png', 'LKG_B': 'lkgb.png',
    'UKG_A': 'ukga.png', 'UKG_B': 'ukgb.png',
    'I (A)': 'ia.png', 'I (B)': 'ib.png',
    'II (Two)': 'iia.png', 'III (Three)': 'iiia.png',
    'IV (Four)': 'iva.png', 'V (Five)': 'va.png',
    'VI (Six)': 'via.png', 'VII (Seven)': 'viia.png',
    'VIII (Eight)': 'viiia.png', 'IX (Nine)': 'jagatinfras.png',
    'X (Ten)': 'jagatinfras.png'
  };

  const signImg = document.getElementById('classTeacherSign');
  if (signImg) {
    if (cls && signatureMap[cls]) {
      signImg.src = `Images/${signatureMap[cls]}`;
      signImg.style.display = 'block';
    } else {
      signImg.style.display = 'none';
    }
  }

  const studentSelect = document.getElementById('studentSelect');
  studentSelect.innerHTML = '<option value="">STUDENTS_NAME</option>';

  if (!cls) return;

  const students = allStudents.filter(s => String(s.CLASS) === String(cls));
  students.sort((a, b) => safeNum(a.ROLL) - safeNum(b.ROLL));

  students.forEach(student => {
    const option = document.createElement('option');
    option.value = student.I_D;
    option.textContent = student.STUDENTS_NAME || 'Unknown';
    studentSelect.appendChild(option);
  });
});

document.getElementById('viewResultBtn').addEventListener('click', showResult);

function showResult() {
  const id = document.getElementById('studentSelect').value;
  if (!id) {
    alert('Please select a student.');
    return;
  }

  const student = allStudents.find(s => String(s.I_D) === String(id));
  if (!student) {
    alert('No result found.');
    return;
  }

  renderResult(student);

  document.querySelector('.portal-container').classList.add('hidden');
  const resultWrapper = document.getElementById('resultWrapper');
  resultWrapper.classList.remove('hidden');
  resultWrapper.classList.add('animate-pop');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function searchAgain() {
  const resultWrapper = document.getElementById('resultWrapper');
  resultWrapper.classList.add('hidden');
  resultWrapper.classList.remove('animate-pop');
  document.querySelector('.portal-container').classList.remove('hidden');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getGrade(percent) {
  const p = Number(percent);
  if (p >= 90) return 'AA';
  if (p >= 80) return 'A+';
  if (p >= 60) return 'A';
  if (p >= 45) return 'B+';
  if (p >= 35) return 'B';
  if (p >= 25) return 'C';
  return 'D';
}

function getFmBreakdown(fm, writtenVal, studentClass, subject) {
  if (fm === 100) return { written: 90, oral: 10 };
  if (fm === 25) return { written: '', oral: 25 };

  if (fm === 50) {
    const gkClasses = ['NUR_A', 'NUR_B', 'LKG_A', 'LKG_B'];
    if (gkClasses.includes(studentClass) && subject === 'GK') {
      return { written: '', oral: 50 };
    }

    const hindiClasses = ['UKG_A', 'UKG_B', 'I (A)', 'I (B)'];
    if (hindiClasses.includes(studentClass) && (subject === 'HN' || subject === 'HINDI')) {
      return { written: 40, oral: 10 };
    }

    return { written: 45, oral: 5 };
  }

  return { written: fm, oral: 0 };
}

function getStudentTotal(s) {
  let total = 0;
  subjects.forEach(sub => {
    const fm = safeNum(s[sub.fm]);
    if (fm > 0) total += safeNum(s[sub.written]) + safeNum(s[sub.oral]);
  });
  return total;
}

function calculateRankFromTotals(entries, targetId) {
  const sorted = [...entries].sort((a, b) => b.totalMarks - a.totalMarks);
  let rank = 1;
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i].totalMarks < sorted[i - 1].totalMarks) rank = i + 1;
    if (String(sorted[i].id) === String(targetId)) return rank;
  }
  return '-';
}

function renderResult(student) {
  document.getElementById('studentName').innerText = student.STUDENTS_NAME || '';
  document.getElementById('fatherName').innerText = student.FATHERS_NAME || '';
  document.getElementById('studentClass').innerText = student.CLASS || '';
  document.getElementById('rollNumber').innerText = student.ROLL || '';

  const tbody = document.getElementById('subjectTableBody');
  let grandFullMarks = 0;
  let grandObtained = 0;
  let hasFailed = false;
  let rowsHtml = '';

  subjects.forEach(sub => {
    const fm = safeNum(student[sub.fm]);
    if (fm <= 0) return;

    const obtainedWritten = safeNum(student[sub.written]);
    const obtainedOral = safeNum(student[sub.oral]);
    const total = obtainedWritten + obtainedOral;
    const percentage = fm > 0 ? (total / fm) * 100 : 0;
    const grade = getGrade(percentage);

    if (grade === 'D') hasFailed = true;

    grandFullMarks += fm;
    grandObtained += total;

    const writtenDisplay = obtainedWritten === 0 ? '-' : obtainedWritten;
    const oralDisplay = obtainedOral === 0 ? '-' : obtainedOral;
    const fmStructure = getFmBreakdown(fm, student[sub.written], student.CLASS, sub.name);

    rowsHtml += `
      <tr>
        <td><b>${sub.name}</b></td>
        <td>${fmStructure.written}</td>
        <td>${fmStructure.oral}</td>
        <td>${fm}</td>
        <td class="spacer-col"></td>
        <td><b>${writtenDisplay}</b></td>
        <td><b>${oralDisplay}</b></td>
        <td><b>${total}</b></td>
        <td><b>${Math.round(percentage)}%</b></td>
        <td><b>${grade}</b></td>
      </tr>
    `;
  });

  tbody.innerHTML = rowsHtml;

  const grandPercentage = grandFullMarks > 0 ? (grandObtained / grandFullMarks) * 100 : 0;
  const grandGrade = getGrade(grandPercentage);

  const classStudents = allStudents.filter(s => String(s.CLASS) === String(student.CLASS));
  const rank3 = calculateRankFromTotals(
    classStudents.map(s => ({ id: s.I_D, totalMarks: getStudentTotal(s) })),
    student.I_D
  );

  const artVal = student.ART || student.Art || 'A<sup>+</sup>';
  document.getElementById('artGrade').innerHTML = `<b>${artVal}</b>`;
  document.getElementById('grandFullMarks').innerText = grandFullMarks;
  document.getElementById('grandTotal').innerHTML = `<b>${grandObtained}</b>`;
  document.getElementById('grandPercentage').innerHTML = `<b>${grandPercentage.toFixed(2)}%</b>`;
  document.getElementById('grandResult').innerHTML = `<b>${hasFailed ? 'SUPPL.' : 'Pass'}</b>`;
  document.getElementById('grandGrade').innerHTML = `<b>${grandGrade}</b>`;
  document.getElementById('grandRank').innerHTML = `<b>${formatOrdinal(rank3)}</b>`;

  // 2nd Term integration
  const st2 = get2ndTermRecord(student);
  const fm2 = safeNum(st2?.FM);
  const obt2 = safeNum(st2?.GTT);
  const pct2 = st2?.PCGTT !== undefined && st2?.PCGTT !== ''
    ? safeNum(st2.PCGTT)
    : (fm2 > 0 ? (obt2 / fm2) * 100 : 0);
  const grd2 = String(st2?.GDGTT || '').trim() || (obt2 > 0 ? getGrade(pct2) : '-');
  const rnk2 = obt2 > 0 ? String(st2?.ORD || st2?.RNK || '-').trim() : '-';
  const res2 = obt2 > 0 && pct2 >= 25 ? 'Pass' : 'SUPPL.';
  const art2 = String(st2?.WRKED || '-').trim() || '-';

  document.getElementById('secondArt').innerHTML = `<b>${art2}</b>`;
  document.getElementById('secondFM').innerText = fm2;
  document.getElementById('secondObt').innerHTML = `<b>${obt2}</b>`;
  document.getElementById('secondPct').innerHTML = `<b>${pct2.toFixed(2)}%</b>`;
  document.getElementById('secondRes').innerHTML = `<b>${st2 ? res2 : '-'}</b>`;
  document.getElementById('secondGrd').innerHTML = `<b>${grd2}</b>`;
  document.getElementById('secondRnk').innerHTML = `<b>${formatOrdinal(rnk2)}</b>`;

  // Combined (2nd + 3rd)
  const annualFM = fm2 + grandFullMarks;
  const annualObt = obt2 + grandObtained;
  const annualPct = annualFM > 0 ? (annualObt / annualFM) * 100 : 0;
  const annualGrd = annualObt > 0 ? getGrade(annualPct) : '-';
  const annualRes = annualObt > 0 && annualPct >= 25 && !hasFailed ? 'Pass' : 'SUPPL.';

  const annualRank = calculateRankFromTotals(
    classStudents.map(s => {
      const r2 = get2ndTermRecord(s);
      return { id: s.I_D, totalMarks: safeNum(r2?.GTT) + getStudentTotal(s) };
    }),
    student.I_D
  );

  document.getElementById('annualArt').innerHTML = `<b>${artVal}</b>`;
  document.getElementById('annualFM').innerText = annualFM;
  document.getElementById('annualObt').innerHTML = `<b>${annualObt}</b>`;
  document.getElementById('annualPct').innerHTML = `<b>${annualPct.toFixed(2)}%</b>`;
  document.getElementById('annualRes').innerHTML = `<b>${annualRes}</b>`;
  document.getElementById('annualGrd').innerHTML = `<b>${annualGrd}</b>`;
  document.getElementById('annualRank').innerHTML = `<b>${formatOrdinal(annualRank)}</b>`;
}

function formatOrdinal(value) {
  const n = parseInt(value, 10);
  if (isNaN(n) || value === '' || value === '-') return value || '-';

  const lastTwo = n % 100;
  const lastOne = n % 10;

  if (lastTwo >= 11 && lastTwo <= 13) return n + '<sup>th</sup>';
  if (lastOne === 1) return n + '<sup>st</sup>';
  if (lastOne === 2) return n + '<sup>nd</sup>';
  if (lastOne === 3) return n + '<sup>rd</sup>';
  return n + '<sup>th</sup>';
}

function downloadPDF() {
  const element = document.getElementById('marksheet');
  const studentName = document.getElementById('studentName').innerText || 'Student';

  const opt = {
    margin: 0,
    filename: 'Result_' + studentName + '.pdf',
    image: { type: 'jpeg', quality: 1 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  html2pdf().set(opt).from(element).save();
}