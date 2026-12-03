import { formatDate } from './formatters';

/**
 * Generates and downloads a clean, formatted HTML Offer Letter
 * using the approved candidate, company, and job details.
 */
export const downloadOfferLetter = ({ candidateName, candidateEmail, job, company, application }) => {
  const today = formatDate(new Date());
  const companyName = company?.name || 'HireSphere Partner Company';
  const roleTitle = job?.title || 'Selected Position';
  const salary = job?.salaryRange || 'As discussed';
  const location = job?.location || company?.location || 'Company Office';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Offer Letter - ${candidateName}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1e293b; max-width: 760px; margin: 40px auto; line-height: 1.6; padding: 32px; border: 1px solid #cbd5e1; }
    .header { border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-size: 24px; font-weight: bold; color: #1e3a8a; }
    .badge { background: #dcfce7; color: #166534; padding: 6px 12px; border-radius: 6px; font-weight: bold; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    td { padding: 10px; border: 1px solid #e2e8f0; }
    td.label { font-weight: bold; width: 35%; background: #f8fafc; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 13px; color: #64748b; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">${companyName}</div>
      <div>${company?.location || ''}</div>
    </div>
    <div class="badge">OFFER OF EMPLOYMENT</div>
  </div>

  <p><strong>Date:</strong> ${today}</p>
  <p><strong>To:</strong> ${candidateName} (${candidateEmail || ''})</p>

  <p>Dear <strong>${candidateName}</strong>,</p>
  <p>We are pleased to offer you the position of <strong>${roleTitle}</strong> at <strong>${companyName}</strong> following your successful evaluation through our HireSphere recruitment process.</p>

  <table>
    <tr><td class="label">Position</td><td>${roleTitle}</td></tr>
    <tr><td class="label">Employment Type</td><td>${job?.jobType || 'Full-Time'}</td></tr>
    <tr><td class="label">Work Location</td><td>${location}</td></tr>
    <tr><td class="label">Compensation</td><td>${salary}</td></tr>
    <tr><td class="label">Application Reference</td><td>${application?._id || 'N/A'}</td></tr>
    <tr><td class="label">Selection Date</td><td>${formatDate(application?.finalDecision?.decidedAt || application?.lastUpdated)}</td></tr>
  </table>

  <p>${application?.finalDecision?.remarks ? `<strong>Remarks:</strong> ${application.finalDecision.remarks}` : ''}</p>
  <p>Please reply to confirm your acceptance of this offer. We look forward to welcoming you to our team!</p>

  <p style="margin-top: 32px;">Sincerely,<br/><strong>Hiring Team</strong><br/>${companyName}</p>

  <div class="footer">
    Generated via HireSphere Applicant Tracking System. You can print or save this page as PDF using your browser (Ctrl+P).
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Offer-Letter-${roleTitle.replace(/[^a-zA-Z0-9]/g, '-')}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
