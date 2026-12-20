import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { evaluateClockInTimeString } from '../utils/attendance';
import '../styles/AttendanceTimesheets.css';

export const AttendanceTimesheets = () => {
  const navigate = useNavigate();
  const { currentUser, dailyWorkLogs, setClockInModalOpen } = useApp();

  const myLogs = dailyWorkLogs.filter(l => l.employeeId === currentUser.id);
  const totalHours = myLogs.reduce((acc, l) => acc + (Number(l.hoursLogged) || 0), 0);

  const logsToDisplay = [
    {
      date: 'Current Shift',
      in: currentUser.clockInTime || '--',
      out: currentUser.clockOutTime || '--',
      hours: `${myLogs[0]?.hoursLogged ?? 0}h`,
      hub: currentUser.hub || 'Cyber Aliens HQ, Kochi',
      status: evaluateClockInTimeString(currentUser.clockInTime).label.toUpperCase()
    },
    ...myLogs.map(l => ({
      date: l.date,
      in: currentUser.clockInTime || '--',
      out: l.time || '--',
      hours: `${l.hoursLogged}h`,
      hub: l.accomplishments,
      status: 'LOGGED'
    }))
  ];

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 'var(--space-xl)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="status-dot"></span>
            <span className="font-label-caps" style={{ color: 'var(--color-secondary)' }}>
              SPECIALIST HARDWARE LEDGER
            </span>
          </div>
          <h1 className="font-headline-lg">My Attendance & Timesheet Logs</h1>
          <p style={{ color: 'var(--color-on-surface-variant)', fontSize: '15px' }}>
            Sprint Week 12 punch records with cryptographic beacon and geofence stamps.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => setClockInModalOpen(true)}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>edit_calendar</span>
          <span>Live Clock-In / Verify GPS</span>
        </button>
      </div>

      {/* KPI Bar */}
      <div className="timesheet-kpi-bar">
        <div className="timesheet-kpi-card">
          <div className="font-label-caps" style={{ color: 'var(--color-on-surface-variant)' }}>Bi-Weekly Total</div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: 4 }}>76.5 hrs</div>
          <div style={{ fontSize: '12px', color: '#059669', marginTop: 2 }}>+4.2h overtime banked</div>
        </div>
        <div className="timesheet-kpi-card">
          <div className="font-label-caps" style={{ color: 'var(--color-on-surface-variant)' }}>On-Time Rating</div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: 4 }}>{currentUser.onTimeRate}</div>
          <div style={{ fontSize: '12px', color: 'var(--color-secondary)', marginTop: 2 }}>Punctuality index high</div>
        </div>
        <div className="timesheet-kpi-card">
          <div className="font-label-caps" style={{ color: 'var(--color-on-surface-variant)' }}>Approved Hub</div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: 4 }}>{currentUser.node || 'KOCHI HQ'}</div>
          <div style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', marginTop: 2 }}>150m perimeter radius</div>
        </div>
      </div>

      {/* Timesheet Data Table */}
      <div className="timesheet-card-monolith">
        <div className="ledger-table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Date / Work Session</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Total Session</th>
                <th>Verified Hub / Geofence</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {logsToDisplay.map((log, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: '700', color: 'var(--color-on-surface)' }}>{log.date}</td>
                  <td>{log.in}</td>
                  <td>{log.out}</td>
                  <td><strong>{log.hours}</strong></td>
                  <td>{log.hub}</td>
                  <td>
                    <span className="accuracy-pill">
                      <span className="status-dot"></span>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => navigate('/portal/profile')}
                      title="View profile & KPIs"
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>receipt_long</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

