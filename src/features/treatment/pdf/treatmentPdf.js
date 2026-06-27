/* Client-side prescription printout.
   Uses a popup window + `window.print()`. The user can "Save as PDF" from the
   print dialog. No heavy PDF library needed; the browser already has the fonts
   (Tajawal/Cairo for Arabic, Inter for Latin), so RTL/LTR Just Works.
*/

import { formatDate } from '../../../utils/formatters';

export function buildTreatmentHtml({ patient, branch, encounterDate, items, version, lang }) {
  const isAr = lang === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';
  const T = isAr ? ARABIC : ENGLISH;
  const branchLabel = branch
    ? isAr ? (branch.name_ar || branch.name_en) : (branch.name_en || branch.name_ar)
    : '';
  const today = formatDate(new Date().toISOString(), lang);
  const encDate = encounterDate ? formatDate(encounterDate, lang) : today;
  const fullName = patient?.full_name || [patient?.name_1, patient?.name_2, patient?.name_3, patient?.name_4, patient?.name_5].filter(Boolean).join(' ');

  const rows = (items || [])
    .filter((it) => it && (it.name || it.name_snapshot))
    .map((it, i) => {
      const name = it.name || it.name_snapshot;
      return `
      <tr>
        <td class="num">${i + 1}</td>
        <td class="name">${escapeHtml(name)}</td>
        <td>${escapeHtml(it.dose || '')}</td>
        <td>${escapeHtml(it.frequency || '')}</td>
        <td>${escapeHtml(it.duration || '')}</td>
        <td>${escapeHtml(it.instructions || '')}</td>
      </tr>`;
    })
    .join('');

  return `<!doctype html>
<html dir="${dir}" lang="${lang}">
<head>
<meta charset="utf-8" />
<title>${T.titleTag} — ${escapeHtml(fullName)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" crossorigin />
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0;
    font-family: ${isAr ? "'Tajawal', 'Cairo', 'IBM Plex Sans Arabic', sans-serif" : "'Inter', system-ui, sans-serif"};
    color: #0f172a;
    background: #fff;
    font-size: 13px;
    line-height: 1.5;
  }
  .sheet {
    max-width: 720px;
    margin: 0 auto;
    padding: 32px 36px;
  }
  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 16px;
    border-bottom: 3px solid #0e7490;
    margin-bottom: 18px;
  }
  .head-brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .brand-mark {
    width: 44px; height: 44px;
    background: linear-gradient(135deg, #06b6d4, #0e7490);
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-weight: 800;
    font-size: 22px;
  }
  .brand-text {
    display: flex; flex-direction: column;
  }
  .brand-title {
    font-size: 16px; font-weight: 700; color: #0f172a;
    margin: 0;
  }
  .brand-sub {
    font-size: 11px; color: #64748b;
    margin: 2px 0 0;
    text-transform: uppercase; letter-spacing: 0.05em;
  }
  .head-meta {
    text-align: ${isAr ? 'left' : 'right'};
    font-size: 11px;
    color: #475569;
  }
  .head-meta strong { font-size: 13px; color: #0f172a; }
  .head-meta div { margin-bottom: 2px; }

  .title-band {
    background: linear-gradient(135deg, #ecfeff, #fff);
    border: 1px solid #a5f3fc;
    border-radius: 12px;
    padding: 14px 16px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .title-band h1 {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    color: #0e7490;
    letter-spacing: -0.01em;
  }
  .title-band .rx-badge {
    background: #0e7490;
    color: #fff;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .patient {
    background: #f8fafc;
    border: 1px solid #e5e9f0;
    border-radius: 10px;
    padding: 12px 14px;
    margin-bottom: 16px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px 14px;
  }
  .patient dt {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #94a3b8;
    margin-bottom: 2px;
  }
  .patient dd {
    margin: 0;
    font-size: 13px;
    color: #0f172a;
    font-weight: 600;
  }
  .code {
    font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
    background: #ecfeff;
    color: #155e75;
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 11px;
    letter-spacing: 0.02em;
  }

  table.rx {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 20px;
  }
  table.rx th {
    background: #f1f5f9;
    color: #475569;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    text-align: ${isAr ? 'right' : 'left'};
    padding: 10px 12px;
    border-bottom: 2px solid #cbd5e1;
  }
  table.rx td {
    padding: 12px;
    border-bottom: 1px solid #e5e9f0;
    vertical-align: top;
    font-size: 13px;
  }
  table.rx td.num {
    width: 30px;
    color: #94a3b8;
    font-weight: 600;
    text-align: center;
  }
  table.rx td.name {
    font-weight: 700;
    color: #0e7490;
  }
  table.rx tbody tr:last-child td { border-bottom: none; }

  .foot {
    margin-top: 32px;
    display: flex;
    justify-content: space-between;
    gap: 24px;
    padding-top: 16px;
    border-top: 1px dashed #cbd5e1;
    font-size: 11px;
    color: #64748b;
  }
  .signature {
    text-align: ${isAr ? 'left' : 'right'};
  }
  .signature-line {
    width: 180px;
    border-bottom: 1.5px solid #475569;
    height: 36px;
    margin-bottom: 4px;
  }

  @media print {
    .actions { display: none !important; }
    .sheet { padding: 14mm 12mm; max-width: none; }
  }
  .actions {
    text-align: center;
    margin-bottom: 16px;
    display: flex;
    justify-content: center;
    gap: 8px;
  }
  .actions button {
    padding: 8px 14px;
    border: none;
    border-radius: 8px;
    background: #0e7490;
    color: #fff;
    font-family: inherit;
    font-weight: 600;
    cursor: pointer;
    font-size: 13px;
  }
  .actions button.ghost {
    background: transparent;
    color: #475569;
    border: 1px solid #cbd5e1;
  }
</style>
</head>
<body>
<div class="sheet">
  <div class="actions">
    <button onclick="window.print()">${T.btnPrint}</button>
    <button class="ghost" onclick="window.close()">${T.btnClose}</button>
  </div>

  <header class="head">
    <div class="head-brand">
      <div class="brand-mark">${isAr ? 'ع' : 'Rx'}</div>
      <div class="brand-text">
        <p class="brand-title">${T.clinicName}</p>
        <p class="brand-sub">${T.branchLabel}: ${escapeHtml(branchLabel || '—')}</p>
      </div>
    </div>
    <div class="head-meta">
      <div><strong>${T.issuedOn}:</strong> ${escapeHtml(today)}</div>
      <div>${T.visitDate}: ${escapeHtml(encDate)}</div>
      ${version ? `<div>${T.version} <strong>v${version}</strong></div>` : ''}
    </div>
  </header>

  <div class="title-band">
    <h1>${T.prescription}</h1>
    <span class="rx-badge">${T.rxBadge}</span>
  </div>

  <dl class="patient">
    <div><dt>${T.patientName}</dt><dd>${escapeHtml(fullName)}</dd></div>
    ${patient?.code ? `<div><dt>${T.code}</dt><dd><span class="code">${escapeHtml(patient.code)}</span></dd></div>` : ''}
    ${patient?.primary_phone ? `<div><dt>${T.phone}</dt><dd dir="ltr">${escapeHtml(patient.primary_phone)}</dd></div>` : ''}
    ${patient?.gender ? `<div><dt>${T.gender}</dt><dd>${patient.gender === 'male' ? T.male : T.female}</dd></div>` : ''}
  </dl>

  <table class="rx">
    <thead>
      <tr>
        <th>#</th>
        <th>${T.medication}</th>
        <th>${T.dose}</th>
        <th>${T.frequency}</th>
        <th>${T.duration}</th>
        <th>${T.instructions}</th>
      </tr>
    </thead>
    <tbody>
      ${rows || `<tr><td colspan="6" style="text-align:center;color:#94a3b8;padding:24px">${T.noItems}</td></tr>`}
    </tbody>
  </table>

  <footer class="foot">
    <div>
      <div><strong>${T.notes}:</strong> ${T.footNote}</div>
    </div>
    <div class="signature">
      <div class="signature-line"></div>
      <div>${T.doctorSignature}</div>
    </div>
  </footer>
</div>
</body>
</html>`;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function openPrintWindow(html, autoPrint = false) {
  const win = window.open('', '_blank', 'width=820,height=900');
  if (!win) {
    throw new Error('popup_blocked');
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  if (autoPrint) {
    // Wait for fonts to load before triggering print so RTL renders correctly.
    win.addEventListener('load', () => {
      setTimeout(() => {
        try { win.focus(); win.print(); } catch { /* ignore */ }
      }, 400);
    });
  }
}

export async function downloadTreatmentPdf(opts) {
  const html = buildTreatmentHtml(opts);
  openPrintWindow(html, true);
}

export function printTreatment(opts) {
  const html = buildTreatmentHtml(opts);
  openPrintWindow(html, true);
}

const ENGLISH = {
  titleTag: 'Prescription',
  clinicName: 'Clinic EMR',
  branchLabel: 'Branch',
  issuedOn: 'Issued',
  visitDate: 'Visit date',
  version: 'Version',
  prescription: 'Prescription',
  rxBadge: 'Rx',
  patientName: 'Patient',
  code: 'Code',
  phone: 'Phone',
  gender: 'Gender',
  male: 'Male',
  female: 'Female',
  medication: 'Medication',
  dose: 'Dose',
  frequency: 'Frequency',
  duration: 'Duration',
  instructions: 'Instructions',
  noItems: 'No items prescribed.',
  notes: 'Notes',
  footNote: 'Take medications exactly as prescribed. Contact the clinic if any side effects occur.',
  doctorSignature: 'Doctor signature',
  btnPrint: 'Print / Save as PDF',
  btnClose: 'Close',
};

const ARABIC = {
  titleTag: 'وصفة طبية',
  clinicName: 'نظام إدارة العيادة',
  branchLabel: 'الفرع',
  issuedOn: 'تاريخ الإصدار',
  visitDate: 'تاريخ الزيارة',
  version: 'الإصدار',
  prescription: 'وصفة طبية',
  rxBadge: 'وصفة',
  patientName: 'المريض',
  code: 'الكود',
  phone: 'الهاتف',
  gender: 'النوع',
  male: 'ذكر',
  female: 'أنثى',
  medication: 'الدواء',
  dose: 'الجرعة',
  frequency: 'التكرار',
  duration: 'المدة',
  instructions: 'تعليمات',
  noItems: 'لا توجد عناصر مُوصَفة.',
  notes: 'ملاحظات',
  footNote: 'يُرجى تناول الدواء كما وُصف بالضبط، والتواصل مع العيادة عند ظهور أي أعراض جانبية.',
  doctorSignature: 'توقيع الطبيب',
  btnPrint: 'طباعة / حفظ كـ PDF',
  btnClose: 'إغلاق',
};
