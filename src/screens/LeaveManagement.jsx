import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import '../styles/LeaveManagement.css';

export const LeaveManagement = () => {
  const { leaveBalances, leaveRequests, submitLeaveRequest, updateLeaveStatus, currentRole } = useApp();

  const [leaveType, setLeaveType] = useState('ANNUAL');
  const [startDate, setStartDate] = useState('2026-04-10');
  const [endDate, setEndDate] = useState('2026-04-14');
  const [reason, setReason] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitLeaveRequest({ type: leaveType, startDate, endDate, reason });
    setReason('');
  };

  return (
    <div className="page-wrapper">
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="status-dot"></span>
          <span className="font-label-caps" style={{ color: 'var(--color-secondary)' }}>
            STUDIO TALENT OPS // TIME-OFF
          </span>
        </div>
        <h1 className="font-headline-lg">Leave Requests & Time-Off Management</h1>
        <p style={{ color: 'var(--color-on-surface-variant)', fontSize: '15px' }}>
          Request sabbatical, sick, or annual time-off with automatic sprint coverage reassignment.
        </p>
      </div>

      {/* Leave Balances Grid */}
      <div className="leave-balances-grid">
        <div className="leave-balance-card">
          <div className="font-label-caps" style={{ color: 'var(--color-on-surface-variant)' }}>Annual Leave Balance</div>
          <div style={{ fontSize: '32px', fontWeight: '800', margin: '6px 0' }}>
            {leaveBalances.annualLeave.remaining} <span style={{ fontSize: '16px', fontWeight: '400', color: 'var(--color-on-surface-variant)' }}>/ {leaveBalances.annualLeave.total} days</span>
          </div>
          <div style={{ width: '100%', height: 6, backgroundColor: 'var(--color-surface-container)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ width: `${(leaveBalances.annualLeave.remaining / leaveBalances.annualLeave.total) * 100}%`, height: '100%', backgroundColor: 'var(--color-primary)' }}></div>
          </div>
        </div>

        <div className="leave-balance-card">
          <div className="font-label-caps" style={{ color: 'var(--color-on-surface-variant)' }}>Medical / Sick Leave</div>
          <div style={{ fontSize: '32px', fontWeight: '800', margin: '6px 0' }}>
            {leaveBalances.sickLeave.remaining} <span style={{ fontSize: '16px', fontWeight: '400', color: 'var(--color-on-surface-variant)' }}>/ {leaveBalances.sickLeave.total} days</span>
          </div>
          <div style={{ width: '100%', height: 6, backgroundColor: 'var(--color-surface-container)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ width: `${(leaveBalances.sickLeave.remaining / leaveBalances.sickLeave.total) * 100}%`, height: '100%', backgroundColor: '#059669' }}></div>
          </div>
        </div>

        <div className="leave-balance-card">
          <div className="font-label-caps" style={{ color: 'var(--color-on-surface-variant)' }}>Creative Sabbatical</div>
          <div style={{ fontSize: '32px', fontWeight: '800', margin: '6px 0' }}>
            {leaveBalances.sabbatical.remaining} <span style={{ fontSize: '16px', fontWeight: '400', color: 'var(--color-on-surface-variant)' }}>/ {leaveBalances.sabbatical.total} days</span>
          </div>
          <div style={{ width: '100%', height: 6, backgroundColor: 'var(--color-surface-container)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ width: `${(leaveBalances.sabbatical.remaining / leaveBalances.sabbatical.total) * 100}%`, height: '100%', backgroundColor: 'var(--color-secondary)' }}></div>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Form & Studio Blackout Schedule */}
      <div className="leave-layout-two-col">
        {/* Request Form */}
        <div className="leave-form-card">
          <h2 className="font-headline-sm" style={{ marginBottom: 'var(--space-md)' }}>Submit Time-Off Request</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <div>
              <label className="font-label-caps" style={{ display: 'block', marginBottom: 4 }}>Leave Classification</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-low)', fontSize: '14px' }}
              >
                <option value="ANNUAL">Annual Leave</option>
                <option value="SICK">Medical / Emergency</option>
                <option value="SABBATICAL">Creative Sabbatical (5 Days Full Pay)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
              <div>
                <label className="font-label-caps" style={{ display: 'block', marginBottom: 4 }}>Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-low)', fontSize: '14px' }}
                  required
                />
              </div>
              <div>
                <label className="font-label-caps" style={{ display: 'block', marginBottom: 4 }}>End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-low)', fontSize: '14px' }}
                  required
                />
              </div>
            </div>

            <div>
              <label className="font-label-caps" style={{ display: 'block', marginBottom: 4 }}>Sprint Coverage & Notes</label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Coverage planned with teammate for ongoing deliverables..."
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-low)', fontSize: '14px' }}
              />
            </div>

            <button type="submit" className="btn-secondary" style={{ width: '100%', padding: 13 }}>
              <span>Submit Leave for Admin Approval</span>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>send</span>
            </button>
          </form>
        </div>

        {/* Live Leave Requests Feed + Admin Approval */}
        <div className="blackout-card">
          <div className="font-label-caps" style={{ color: 'var(--color-secondary)' }}>
            // LIVE LEAVE QUEUE ({leaveRequests.length})
          </div>
          <h3 className="font-headline-sm" style={{ color: '#ffffff', margin: '4px 0 var(--space-md) 0' }}>
            {currentRole === 'ADMIN' ? 'Team Leave Approvals' : 'Submitted Leave Requests'}
          </h3>
          <p style={{ color: 'var(--color-primary-fixed-dim)', fontSize: '13px', marginBottom: 'var(--space-lg)' }}>
            {currentRole === 'ADMIN'
              ? 'Approve or reject incoming time-off requests from your team.'
              : 'Track approval status from Cyber Aliens Partner Admins.'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            {leaveRequests.length === 0 ? (
              <div style={{ color: 'var(--color-primary-fixed-dim)', fontSize: '13px' }}>
                No leave requests submitted yet.
              </div>
            ) : (
              leaveRequests.map((req) => (
                <div
                  key={req.id}
                  style={{
                    background: 'var(--color-tertiary-container)',
                    padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid rgba(255,255,255,0.08)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', gap: 8 }}>
                    <span>{req.employee_name} — {req.leave_type}</span>
                    <span style={{ color: req.status === 'APPROVED' ? '#10b981' : req.status === 'REJECTED' ? '#ef4444' : 'var(--color-secondary)' }}>
                      {req.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-primary-fixed-dim)', marginTop: 4 }}>
                    {req.start_date} → {req.end_date} {req.reason ? `• ${req.reason}` : ''}
                  </div>
                  {currentRole === 'ADMIN' && req.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '11px' }}
                        onClick={() => updateLeaveStatus(req.id, 'APPROVED')}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ padding: '4px 10px', fontSize: '11px', color: '#ffffff', borderColor: 'rgba(255,255,255,0.2)' }}
                        onClick={() => updateLeaveStatus(req.id, 'REJECTED')}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

