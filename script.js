const WEB_APP_URL =
  'https://script.google.com/macros/s/AKfycbyiDr4VgkHxsAOw-sOIE-soh471fH8tY8hZXPGHtVz6U2KAgglLog6wfviNgspOXCuE/exec';

let allStudents = [];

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

function classSortIndex(cls) {
  const idx = CLASS_ORDER.indexOf(String(cls || '').trim());
  return idx === -1 ? CLASS_ORDER.length + 1 : idx;
}

function safeNum(val) {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function pickField(obj, keys) {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
      return obj[k];
    }
  }
  return '';
}

function extractRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  if (payload && Array.isArray(payload.students)) return payload.students;
  if (payload && Array.isArray(payload.rows)) return payload.rows;
  return [];
}

window.onload = async () => {
  const loaderWrap = document.getElementById('loaderWrap');
  const errorBox = document.getElementById('errorBox');
  const classSelect = document.getElementById('classSelect');
  const stuSelect = document.getElementById('studentSelect');
  const viewBtn = document.getElementById('viewResultBtn');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(`${WEB_APP_URL}?t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const raw = await response.json();
    allStudents = extractRows(raw).map((row, index) => ({
      ...row,
      I_D: pickField(row, ['I_D', 'ID', 'id']) || `${pickField(row, ['CLASS', 'class'])}_${pickField(row, ['ROLL', 'roll'])}_${index}`,
      CLASS: String(pickField(row, ['CLASS', 'class'])).trim(),
      ROLL: String(pickField(row, ['ROLL', 'roll'])).trim(),
      STUDENTS_NAME: String(pickField(row, ['STUDENTS_NAME', 'NAME', 'name'])).trim(),
      FATHERS_NAME: String(pickField(row, ['FATHERS_NAME', 'GUARDIAN_NAME', 'father'])).trim()
    }));

    if (!allStudents.length) throw new Error('Empty JSON rows');

    loaderWrap.classList.add('hidden');
    classSelect.disabled = false;
    stuSelect.disabled = false;
    viewBtn.disabled = false;

    loadClassDropdown();
  } catch (err) {
    clearTimeout(timeoutId);
    console.error('API Error:', err);
    loaderWrap.classList.add('hidden');
    errorBox.classList.remove('hidden');
    errorBox.innerHTML = `<div>Failed to Load Result Data.<br><small>${err && err.message ? err.message : 'Check JSON response'}</small></div>`;
  }
};

function loadClassDropdown() {
  const classSelect = document.getElementById('classSelect');
  classSelect.innerHTML = '<option value="">CLASS_SEC</option>';

  const classes = [...new Set(allStudents.map(s => s.CLASS).filter(Boolean))];
  classes.sort((a, b) => {
    const diff = classSortIndex(a) - classSortIndex(b);
    return diff !== 0 ? diff : a.localeCompare(b);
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

  const students = allStudents
    .filter(s => s.CLASS === cls)
    .sort((a, b) => safeNum(a.ROLL) - safeNum(b.ROLL));

  students.forEach(student => {
    const option = document.createElement('option');
    option.value = student.I_D;
    option.textContent = student.STUDENTS_NAME || `Roll ${student.ROLL}`;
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

function getFmBreakdown(fm, studentClass, subject) {
  if (fm === 100) return { written: 90, oral: 10 };
  if (fm === 25) return { written: '', oral: 25 };
  if (fm === 50) {
    if (['NUR_A', 'NUR_B', 'LKG_A', 'LKG_B'].includes(studentClass) && subject === 'GK') {
      return { written: '', oral: 50 };
    }
    if (['UKG_A', 'UKG_B', 'I (A)', 'I (B)'].includes(studentClass) && subject === 'HINDI') {
      return { written: 40, oral: 10 };
    }
    return { written: 45, oral: 5 };
  }
  return { written: fm, oral: 0 };
}

function calculateRank(cls, studentId) {
  const classStudents = allStudents
    .filter(s => s.CLASS === cls)
    .map(s => {
      const gtt = safeNum(pickField(s, ['GTT', 'gtt']));
      if (gtt > 0) return { id: s.I_D, totalMarks: gtt };
      let total = 0;
      subjects.forEach(sub => {
        if (safeNum(s[sub.fm]) > 0) {
          total += safeNum(s[sub.written]) + safeNum(s[sub.oral]);
        }
      });
      return { id: s.I_D, totalMarks: total };
    })
    .sort((a, b) => b.totalMarks - a.totalMarks);

  let rank = 1;
  for (let i = 0; i < classStudents.length; i++) {
    if (i > 0 && classStudents[i].totalMarks < classStudents[i - 1].totalMarks) {
      rank = i + 1;
    }
    if (String(classStudents[i].id) === String(studentId)) return rank;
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
    const percentage = (total / fm) * 100;
    const grade = getGrade(percentage);
    if (grade === 'D') hasFailed = true;

    grandFullMarks += fm;
    grandObtained += total;

    const fmStructure = getFmBreakdown(fm, student.CLASS, sub.name);
    rowsHtml += `
      <tr>
        <td><b>${sub.name}</b></td>
        <td>${fmStructure.written}</td>
        <td>${fmStructure.oral}</td>
        <td>${fm}</td>
        <td class="spacer-col"></td>
        <td><b>${obtainedWritten === 0 ? '-' : obtainedWritten}</b></td>
        <td><b>${obtainedOral === 0 ? '-' : obtainedOral}</b></td>
        <td><b>${total}</b></td>
        <td><b>${Math.round(percentage)}%</b></td>
        <td><b>${grade}</b></td>
      </tr>
    `;
  });

  tbody.innerHTML = rowsHtml;

  const sheetFM = safeNum(pickField(student, ['FM', 'fm']));
  const sheetObt = safeNum(pickField(student, ['GTT', 'gtt']));
  const finalFM = sheetFM > 0 ? sheetFM : grandFullMarks;
  const finalObt = sheetObt > 0 ? sheetObt : grandObtained;
  const pctRaw = pickField(student, ['PCGTT', 'pcgtt']);
  const finalPct = pctRaw !== '' ? safeNum(pctRaw) : (finalFM > 0 ? (finalObt / finalFM) * 100 : 0);
  const finalGrade = String(pickField(student, ['GDGTT', 'gdgtt']) || getGrade(finalPct)).trim();
  const sheetRank = String(pickField(student, ['ORD', 'RNK', 'ord', 'rnk']) || '').trim();
  const finalRank = sheetRank || calculateRank(student.CLASS, student.I_D);
  const artVal = String(pickField(student, ['WRKED', 'ART', 'Art']) || 'A<sup>+</sup>').trim();

  document.getElementById('artGrade').innerHTML = `<b>${artVal}</b>`;
  document.getElementById('grandFullMarks').innerText = finalFM;
  document.getElementById('grandTotal').innerHTML = `<b>${finalObt}</b>`;
  document.getElementById('grandPercentage').innerHTML = `<b>${finalPct.toFixed(2)}%</b>`;
  document.getElementById('grandResult').innerHTML = `<b>${hasFailed ? 'SUPPL.' : 'Pass'}</b>`;
  document.getElementById('grandGrade').innerHTML = `<b>${finalGrade}</b>`;
  document.getElementById('grandRank').innerHTML = `<b>${formatOrdinal(finalRank)}</b>`;
}

function formatOrdinal(value) {
  const n = parseInt(value, 10);
  if (isNaN(n) || value === '' || value === '-') return value;
  const lastTwo = n % 100;
  const lastOne = n % 10;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}<sup>th</sup>`;
  if (lastOne === 1) return `${n}<sup>st</sup>`;
  if (lastOne === 2) return `${n}<sup>nd</sup>`;
  if (lastOne === 3) return `${n}<sup>rd</sup>`;
  return `${n}<sup>th</sup>`;
}

function downloadPDF() {
  const element = document.getElementById('marksheet');
  const studentName = document.getElementById('studentName').innerText || 'Student';
  html2pdf().set({
    margin: 0,
    filename: `Result_2nd_Term_${studentName}.pdf`,
    image: { type: 'jpeg', quality: 1 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }).from(element).save();
}
```[cite: 1, 2, 4, 5, 6]

GitHub-এ `script.js` রিপ্লেস করে হার্ড রিফ্রেশ (`Ctrl+Shift+R`) দিলেই 2nd Term-এর ড্রপডাউন ও মার্কশিট উঠে আসবে[cite: 2, 4]।
