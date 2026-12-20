import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

// Auth Screens
import { PlatformLogin } from '../screens/PlatformLogin';
import { SignUp } from '../screens/SignUp';
import { ResetPassword } from '../screens/ResetPassword';
import { FirstLoginSetup } from '../screens/FirstLoginSetup';

// Admin Core Screens
import { AdminMissionControl } from '../screens/AdminMissionControl';
import { StudioOperationsDashboard } from '../screens/StudioOperationsDashboard';
import { AttendanceGeolocationCommand } from '../screens/AttendanceGeolocationCommand';
import { PersonnelDirectory } from '../screens/PersonnelDirectory';
import { EmployeeDetailControl } from '../screens/EmployeeDetailControl';

// Specialist Portal Screens
import { EmployeeHomeClockIn } from '../screens/EmployeeHomeClockIn';
import { AttendanceTimesheets } from '../screens/AttendanceTimesheets';
import { LeaveManagement } from '../screens/LeaveManagement';
import { EmployeeProfileKPIs } from '../screens/EmployeeProfileKPIs';
import { TasksSprintBoard } from '../screens/TasksSprintBoard';
import { ProjectChatrooms } from '../screens/ProjectChatrooms';
import { NotificationsCenter } from '../screens/NotificationsCenter';

export const AppRoutes = () => {
  const { isAuthenticated, authLoading, currentRole } = useApp();

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-sans)', color: 'var(--color-on-surface-variant)' }}>
        Authenticating Cyber Aliens Session...
      </div>
    );
  }

  const defaultLanding = currentRole === 'ADMIN' ? '/admin/mission-control' : '/portal/home';

  const requireAuth = (element) => (isAuthenticated ? element : <Navigate to="/login" replace />);
  const requireAdmin = (element) =>
    !isAuthenticated ? <Navigate to="/login" replace /> :
    currentRole === 'ADMIN' ? element : <Navigate to="/portal/home" replace />;

  return (
    <Routes>
      {/* Root & Defaults */}
      <Route path="/" element={<Navigate to={isAuthenticated ? defaultLanding : '/login'} replace />} />
      <Route path="/admin" element={<Navigate to="/admin/mission-control" replace />} />
      <Route path="/portal" element={<Navigate to="/portal/home" replace />} />

      {/* Authentication */}
      <Route path="/login" element={isAuthenticated ? <Navigate to={defaultLanding} replace /> : <PlatformLogin />} />
      <Route path="/signup" element={isAuthenticated ? <Navigate to={defaultLanding} replace /> : <SignUp />} />
      <Route path="/first-login" element={<Navigate to="/signup" replace />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/setup-wizard" element={requireAuth(<FirstLoginSetup />)} />

      {/* Command Suite (Partner Admin Core) */}
      <Route path="/admin/mission-control" element={requireAdmin(<AdminMissionControl />)} />
      <Route path="/admin/operations" element={requireAuth(<StudioOperationsDashboard />)} />
      <Route path="/admin/attendance" element={requireAdmin(<AttendanceGeolocationCommand />)} />
      <Route path="/admin/personnel" element={requireAuth(<PersonnelDirectory />)} />
      <Route path="/admin/employee/:id" element={requireAuth(<EmployeeDetailControl />)} />

      {/* Specialist Workspace (Portal) */}
      <Route path="/portal/home" element={requireAuth(<EmployeeHomeClockIn />)} />
      <Route path="/portal/attendance" element={requireAuth(<AttendanceTimesheets />)} />
      <Route path="/portal/leaves" element={requireAuth(<LeaveManagement />)} />
      <Route path="/portal/profile" element={requireAuth(<EmployeeProfileKPIs />)} />
      <Route path="/portal/tasks" element={requireAuth(<TasksSprintBoard />)} />
      <Route path="/portal/discussions" element={requireAuth(<ProjectChatrooms />)} />
      <Route path="/portal/chatrooms" element={<Navigate to="/portal/discussions" replace />} />
      <Route path="/admin/discussions" element={requireAuth(<ProjectChatrooms />)} />
      <Route path="/discussions" element={requireAuth(<ProjectChatrooms />)} />

      {/* Notifications Center */}
      <Route path="/notifications" element={requireAuth(<NotificationsCenter />)} />
      <Route path="/admin/notifications" element={requireAuth(<NotificationsCenter />)} />
      <Route path="/portal/notifications" element={requireAuth(<NotificationsCenter />)} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to={isAuthenticated ? defaultLanding : '/login'} replace />} />
    </Routes>
  );
};
