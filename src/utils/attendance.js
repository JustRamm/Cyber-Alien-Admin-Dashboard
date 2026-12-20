// Studio Schedule: Monday–Friday, 9:00 AM
// 8:30 AM – 9:30 AM => ON_TIME
// Before 8:30 AM     => TOO_EARLY
// After 9:30 AM      => LATE

export function evaluatePunctualityFromMinutes(totalMinutes, dayOfWeek = new Date().getDay()) {
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return { code: 'WEEKEND', label: 'Weekend Shift', color: '#6366f1' };
  }
  const EARLY_LIMIT = 8 * 60 + 30; // 08:30 (510)
  const LATE_LIMIT = 9 * 60 + 30;  // 09:30 (570)

  if (totalMinutes < EARLY_LIMIT) {
    return { code: 'TOO_EARLY', label: 'Too Early', color: '#0284c7' };
  }
  if (totalMinutes <= LATE_LIMIT) {
    return { code: 'ON_TIME', label: 'On Time', color: '#059669' };
  }
  return { code: 'LATE', label: 'Late', color: '#dc2626' };
}

export function evaluateClockInNow(date = new Date()) {
  const mins = date.getHours() * 60 + date.getMinutes();
  return evaluatePunctualityFromMinutes(mins, date.getDay());
}

export function evaluateClockInTimeString(timeStr) {
  if (!timeStr || timeStr === '--') {
    return { code: 'NOT_CLOCKED_IN', label: 'Not Clocked In', color: '#6b7280' };
  }
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) {
    return { code: 'ON_TIME', label: 'On Time', color: '#059669' };
  }
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;

  return evaluatePunctualityFromMinutes(hours * 60 + mins, new Date().getDay());
}
