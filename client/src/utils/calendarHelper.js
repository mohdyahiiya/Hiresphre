/**
 * Generates an .ics calendar file download and a Google Calendar quick-add URL
 * for scheduled interviews without requiring external OAuth API keys.
 */
const toICSDate = (dateStr, timeStr = '10:00') => {
  const base = new Date(dateStr);
  const [hours = '10', minutes = '00'] = String(timeStr).split(':');
  base.setHours(parseInt(hours, 10) || 10, parseInt(minutes, 10) || 0, 0, 0);
  return base.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

export const downloadInterviewICS = (interview) => {
  const start = toICSDate(interview.date, interview.time);
  const endDate = new Date(interview.date);
  const [hours = '10', minutes = '00'] = String(interview.time || '10:00').split(':');
  endDate.setHours((parseInt(hours, 10) || 10) + 1, parseInt(minutes, 10) || 0, 0, 0);
  const end = endDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const title = `Interview: ${interview.jobId?.title || 'Role'} (${interview.roundTitle || `Round ${interview.round}`})`;
  const location = interview.meetingLink || interview.location || 'Online / TBD';
  const description = `Interviewer: ${interview.interviewerName || 'Recruiter'} | Type: ${interview.interviewType}`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HireSphere ATS//Interview Calendar//EN',
    'BEGIN:VEVENT',
    `UID:${interview._id}@hiresphere`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `HireSphere-Interview-Round-${interview.round || 1}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const getGoogleCalendarUrl = (interview) => {
  const start = toICSDate(interview.date, interview.time);
  const endDate = new Date(interview.date);
  const [hours = '10', minutes = '00'] = String(interview.time || '10:00').split(':');
  endDate.setHours((parseInt(hours, 10) || 10) + 1, parseInt(minutes, 10) || 0, 0, 0);
  const end = endDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `HireSphere Interview - ${interview.jobId?.title || 'Position'}`,
    dates: `${start}/${end}`,
    details: `Round ${interview.round || 1}: ${interview.roundTitle || ''}\nInterviewer: ${
      interview.interviewerName || ''
    }\nType: ${interview.interviewType}`,
    location: interview.meetingLink || interview.location || '',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};
