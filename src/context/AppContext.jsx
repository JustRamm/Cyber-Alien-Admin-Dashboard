import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { evaluateClockInNow } from '../utils/attendance';

const AppContext = createContext(null);

const DEFAULT_USER_PLACEHOLDER = {
  id: null,
  code: 'CA-000',
  name: 'Guest User',
  email: '',
  title: 'Studio Member',
  role: 'DEVELOPER',
  partnerFocus: null,
  roleCategory: 'Software & Automation',
  node: 'KOCHI HQ',
  hub: 'Cyber Aliens HQ, Kochi',
  level: 'SPECIALIST',
  avatar: '',
  status: 'ACTIVE_ONLINE',
  geofenceStatus: 'INSIDE_PERIMETER',
  currentDistanceMeters: 25,
  accuracyVariance: '± 3.0m',
  clockInTime: '--',
  clockOutTime: '--',
  activeSprint: '42Souls Automation Suite',
  workloadPercent: 70,
  onTimeRate: '100%',
  verified: true,
  skills: [],
  kpis: { sprintVelocity: 90, codeQuality: 92, mentorshipHours: 10, innovationIndex: 88 }
};

function mapProfileRow(row) {
  if (!row) return DEFAULT_USER_PLACEHOLDER;
  return {
    id: row.id,
    code: row.code || 'CA-001',
    name: row.name,
    email: row.email,
    title: row.title,
    role: row.role,
    partnerFocus: row.partner_focus,
    isPartnerAdmin: row.is_partner_admin,
    roleCategory: row.role_category,
    node: row.node,
    hub: row.hub,
    level: row.level,
    avatar: row.avatar || '',
    status: row.status,
    geofenceStatus: row.geofence_status,
    currentDistanceMeters: row.current_distance_meters,
    accuracyVariance: row.accuracy_variance,
    clockInTime: row.clock_in_time || '--',
    clockOutTime: row.clock_out_time || '--',
    activeSprint: row.active_sprint || '42Souls Automation Suite',
    workloadPercent: row.workload_percent ?? 70,
    onTimeRate: row.on_time_rate || '100%',
    verified: row.verified ?? true,
    skills: row.skills || [],
    lastLat: row.last_lat ?? null,
    lastLng: row.last_lng ?? null,
    kpis: row.kpis || DEFAULT_USER_PLACEHOLDER.kpis
  };
}

function mapProjectRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    client: row.client,
    discipline: row.discipline,
    leads: row.leads || [],
    progressPercent: row.progress_percent ?? 0,
    etaDate: row.eta_date || 'TBD',
    status: row.status,
    health: row.health,
    budgetUSD: row.budget_display || '₹2.5L',
    description: row.description || '',
    createdAt: row.created_at
  };
}

function mapTaskRow(row) {
  return {
    id: row.id,
    title: row.title,
    projectId: row.project_id,
    project: row.project_title,
    assignedToId: row.assigned_to_id,
    assignedTo: row.assigned_to_name,
    roleTag: row.role_tag,
    status: row.status,
    priority: row.priority,
    estimateHours: Number(row.estimate_hours) || 6,
    loggedHours: Number(row.logged_hours) || 0,
    description: row.description || ''
  };
}

function mapInquiryRow(row) {
  return {
    id: row.id,
    company: row.company,
    projectScope: row.project_scope,
    email: row.email,
    budgetTier: row.budget_tier,
    urgency: row.urgency,
    status: row.status,
    assignedPartner: row.assigned_partner_name || 'Unassigned',
    receivedAt: row.created_at ? new Date(row.created_at).toLocaleDateString() : 'Recently',
    createdAt: row.created_at
  };
}

function mapWorkLogRow(row) {
  return {
    id: row.id,
    employeeId: row.employee_id,
    employeeName: row.employee_name,
    role: row.role,
    roleTitle: row.role_title,
    date: row.created_at ? new Date(row.created_at).toLocaleDateString() : 'Today',
    time: row.created_at ? new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--',
    hoursLogged: Number(row.hours_logged) || 8,
    accomplishments: row.accomplishments,
    tasksWorkedOn: row.tasks_worked_on || [],
    blockers: row.blockers || 'None.'
  };
}

function parseLakhsOrNumber(str) {
  if (!str) return 0;
  const num = parseFloat(String(str).replace(/[^0-9.]/g, ''));
  if (Number.isNaN(num)) return 0;
  return String(str).toUpperCase().includes('L') ? num : num / 100000;
}

function formatLakhs(val) {
  return `₹${val.toFixed(1)}L`;
}

export const AppProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(DEFAULT_USER_PLACEHOLDER);
  const [currentRole, setCurrentRole] = useState('DEVELOPER');
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [projectChats, setProjectChats] = useState({});
  const [dailyWorkLogs, setDailyWorkLogs] = useState([]);
  const [latencyMs, setLatencyMs] = useState(0);

  // Modals & UI state
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInModalOpen, setClockInModalOpen] = useState(false);
  const [isClockOutModalOpen, setIsClockOutModalOpen] = useState(false);
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToastMessage({ message, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  }, []);

  const loadWorkspaceData = useCallback(async (userId) => {
    if (!userId) return;
    try {
      const t0 = performance.now();
      const [
        profilesRes,
        projectsRes,
        tasksRes,
        inquiriesRes,
        logsRes,
        leavesRes,
        messagesRes,
        notifsRes
      ] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: true }),
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('tasks').select('*').order('created_at', { ascending: false }),
        supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
        supabase.from('daily_work_logs').select('*').order('created_at', { ascending: false }),
        supabase.from('leave_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('project_messages').select('*').order('created_at', { ascending: true }),
        supabase.from('notifications').select('*').order('created_at', { ascending: false })
      ]);
      setLatencyMs(Math.max(1, Math.round(performance.now() - t0)));

      if (profilesRes.data) {
        const mappedProfiles = profilesRes.data.map(mapProfileRow);
        setEmployees(mappedProfiles);
        const me = mappedProfiles.find(p => p.id === userId);
        if (me) {
          setCurrentUser(me);
          setCurrentRole(me.role);
          setIsClockedIn(me.clockInTime && me.clockInTime !== '--' && me.clockOutTime === '--');
        }
      }

      if (projectsRes.data) setProjects(projectsRes.data.map(mapProjectRow));
      if (tasksRes.data) setTasks(tasksRes.data.map(mapTaskRow));
      if (inquiriesRes.data) setInquiries(inquiriesRes.data.map(mapInquiryRow));
      if (logsRes.data) setDailyWorkLogs(logsRes.data.map(mapWorkLogRow));
      if (leavesRes.data) setLeaveRequests(leavesRes.data);

      if (messagesRes.data) {
        const grouped = {};
        for (const msg of messagesRes.data) {
          if (!grouped[msg.project_id]) grouped[msg.project_id] = [];
          grouped[msg.project_id].push({
            id: msg.id,
            senderId: msg.sender_id,
            senderName: msg.sender_name,
            role: msg.role,
            roleTitle: msg.role_title,
            avatar: msg.avatar || '',
            timestamp: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            text: msg.text,
            taskId: msg.task_id,
            taskTitle: msg.task_title
          });
        }
        setProjectChats(grouped);
      }

      if (notifsRes.data) {
        setNotifications(
          notifsRes.data.map(n => ({
            id: n.id,
            category: n.category,
            title: n.title,
            description: n.description,
            timestamp: new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            unread: n.unread,
            severity: n.severity,
            icon: n.icon,
            actionRoute: n.action_route
          }))
        );
      }
    } catch (err) {
      console.error('Error loading workspace data:', err);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data: { session: activeSession } }) => {
      if (!mounted) return;
      setSession(activeSession);
      if (activeSession?.user) {
        loadWorkspaceData(activeSession.user.id).finally(() => setAuthLoading(false));
      } else {
        setAuthLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        loadWorkspaceData(nextSession.user.id);
      } else {
        setCurrentUser(DEFAULT_USER_PLACEHOLDER);
        setCurrentRole('DEVELOPER');
        setEmployees([]);
        setProjects([]);
        setTasks([]);
        setInquiries([]);
        setProjectChats({});
        setNotifications([]);
        setDailyWorkLogs([]);
        setLeaveRequests([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadWorkspaceData]);

  // Real Supabase Auth Actions
  const loginWithEmail = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      showToast(error.message, 'error');
      return { error };
    }
    if (data.user) {
      await loadWorkspaceData(data.user.id);
      showToast(`Signed in as ${data.user.email}`, 'success');
    }
    return { data, error: null };
  };

  const uploadAvatarBlob = async (blob, userId) => {
    if (!blob || !userId) return null;
    const filePath = `${userId}/avatar-${Date.now()}.jpg`;
    const { error: uploadErr } = await supabase.storage
      .from('avatars')
      .upload(filePath, blob, { contentType: 'image/jpeg', upsert: true });
    if (uploadErr) {
      console.error('Avatar upload error:', uploadErr.message);
      return null;
    }
    const { data: pub } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return pub?.publicUrl || null;
  };

  const signUpWithProfile = async ({ fullName, email, password, roleTitle, accountRole = 'DEVELOPER', roleCategory, node, hub, skills, avatar, avatarBlob }) => {
    const skillArray = Array.isArray(skills)
      ? skills
      : (skills || 'Web Design, Automation').split(',').map(s => s.trim()).filter(Boolean);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: fullName,
          title: roleTitle || 'Studio Specialist',
          role: accountRole,
          role_category: roleCategory || 'Software & Automation',
          node: node || 'KOCHI HQ',
          hub: hub || 'Cyber Aliens HQ, Kochi',
          avatar: avatar || '',
          skills: skillArray
        }
      }
    });

    if (error) {
      showToast(error.message, 'error');
      return { error };
    }

    let activeSession = data.session;
    let activeUser = data.user;

    if (!activeSession) {
      const signInRes = await supabase.auth.signInWithPassword({ email, password });
      if (!signInRes.error && signInRes.data?.session) {
        activeSession = signInRes.data.session;
        activeUser = signInRes.data.user;
      }
    }

    if (activeSession && activeUser) {
      if (avatarBlob) {
        const publicUrl = await uploadAvatarBlob(avatarBlob, activeUser.id);
        if (publicUrl) {
          await supabase.from('profiles').update({ avatar: publicUrl }).eq('id', activeUser.id);
        }
      }
      await loadWorkspaceData(activeUser.id);
      showToast(`Account & profile created for ${fullName}!`, 'success');
      return { data: { ...data, session: activeSession, user: activeUser }, error: null };
    }

    showToast('Account created! Please sign in.', 'info');
    return { data, error: null };
  };

  const updateMyProfile = async (updates) => {
    if (!currentUser?.id) return false;
    const { error } = await supabase.from('profiles').update(updates).eq('id', currentUser.id);
    if (error) {
      showToast(error.message, 'error');
      return false;
    }
    await loadWorkspaceData(currentUser.id);
    showToast('Profile updated!', 'success');
    return true;
  };

  const updateEmployeeProfile = async (empId, updates, successMsg = 'Employee profile updated!') => {
    if (!empId) return false;
    const { error } = await supabase.from('profiles').update(updates).eq('id', empId);
    if (error) {
      showToast(error.message, 'error');
      return false;
    }
    await loadWorkspaceData(currentUser.id);
    showToast(successMsg, 'success');
    return true;
  };

  const refreshWorkspace = async () => {
    if (!currentUser?.id) return;
    await loadWorkspaceData(currentUser.id);
    showToast('Workspace telemetry synced with Supabase.', 'success');
  };

  const resetPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    });
    if (error) {
      showToast(error.message, 'error');
      return { error };
    }
    showToast(`Password reset link sent to ${email}`, 'success');
    return { error: null };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setIsClockedIn(false);
    showToast('Signed out of Cyber Aliens Portal.', 'info');
  };

  const createNotification = useCallback(async ({ category, title, description, severity = 'NORMAL', icon = 'notifications', actionRoute = '/admin/mission-control', userId = null }) => {
    await supabase.from('notifications').insert({
      user_id: userId,
      category,
      title,
      description,
      unread: true,
      severity,
      icon,
      action_route: actionRoute
    });
  }, []);

  // Partner Admin: Provision new team/partner account without overwriting current session
  const addEmployee = async (newEmpData) => {
    const email = (newEmpData.email || '').trim();
    const password = newEmpData.password || 'CyberAliens#2026';
    const accountRole = newEmpData.accountRole || 'DEVELOPER';
    const skillArray = (newEmpData.skills || 'Web Design, Automation').split(',').map(s => s.trim()).filter(Boolean);

    if (!email) {
      showToast('Work email is required to provision an account.', 'error');
      return null;
    }

    const tempClient = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { data, error } = await tempClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: newEmpData.name,
          title: newEmpData.title || 'Studio Specialist',
          role: accountRole,
          partner_focus: accountRole === 'ADMIN' ? (newEmpData.partnerFocus || null) : null,
          role_category: newEmpData.roleCategory || 'Software & Automation',
          node: newEmpData.node || 'KOCHI HQ',
          hub: newEmpData.hub || 'Cyber Aliens HQ, Kochi',
          skills: skillArray
        }
      }
    });

    if (error) {
      showToast(error.message, 'error');
      return null;
    }

    await createNotification({
      category: 'PERSONNEL',
      title: `New Account Provisioned: ${newEmpData.name}`,
      description: `${currentUser.name} added ${newEmpData.name} (${accountRole}) to Cyber Aliens.`,
      severity: 'NORMAL',
      icon: 'person_add',
      actionRoute: '/admin/personnel'
    });
    await loadWorkspaceData(currentUser.id);
    showToast(`Account provisioned for ${newEmpData.name} (${email})`, 'success');
    return data.user;
  };

  // Clock In / Out
  const handleClockIn = async (locationData = { distance: 25, accuracy: '± 3.0m' }) => {
    if (!currentUser?.id) return;
    const now = new Date();
    const nowTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const punctuality = evaluateClockInNow(now);

    await Promise.all([
      supabase.from('attendance_logs').insert({
        employee_id: currentUser.id,
        event_type: 'CLOCK_IN',
        distance_meters: locationData.distance,
        accuracy: locationData.accuracy,
        geofence_status: locationData.distance <= 150 ? 'INSIDE_PERIMETER' : 'REMOTE_APPROVED'
      }),
      supabase.from('profiles').update({
        clock_in_time: nowTime,
        clock_out_time: '--',
        geofence_status: locationData.distance <= 150 ? 'INSIDE_PERIMETER' : 'REMOTE_APPROVED',
        current_distance_meters: locationData.distance,
        accuracy_variance: locationData.accuracy || '± 5m',
        last_lat: locationData.lat ?? null,
        last_lng: locationData.lng ?? null,
        status: 'ACTIVE_ONLINE'
      }).eq('id', currentUser.id)
    ]);

    if (punctuality.code === 'LATE') {
      await createNotification({
        category: 'ATTENDANCE',
        title: `Late Clock-In: ${currentUser.name}`,
        description: `${currentUser.name} clocked in at ${nowTime} (after 9:30 AM cutoff).`,
        severity: 'HIGH',
        icon: 'schedule',
        actionRoute: '/admin/attendance'
      });
    }

    setIsClockedIn(true);
    await loadWorkspaceData(currentUser.id);
    showToast(
      `Clocked in at ${nowTime} — ${punctuality.label} (Mon–Fri 8:30–9:30 AM window)`,
      punctuality.code === 'LATE' ? 'error' : 'success'
    );
    setClockInModalOpen(false);
  };

  const handleClockOut = async () => {
    if (!currentUser?.id) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    await Promise.all([
      supabase.from('attendance_logs').insert({
        employee_id: currentUser.id,
        event_type: 'CLOCK_OUT',
        distance_meters: currentUser.currentDistanceMeters,
        accuracy: currentUser.accuracyVariance,
        geofence_status: currentUser.geofenceStatus
      }),
      supabase.from('profiles').update({ clock_out_time: nowTime }).eq('id', currentUser.id)
    ]);

    setIsClockedIn(false);
    await loadWorkspaceData(currentUser.id);
    showToast(`Clocked out at ${nowTime}.`, 'info');
  };

  // Projects CRUD
  const addProject = async (newProjData) => {
    const { data, error } = await supabase
      .from('projects')
      .insert({
        title: newProjData.title,
        client: newProjData.client || 'Commercial Client',
        discipline: newProjData.discipline || 'Platform Development',
        leads: Array.isArray(newProjData.leads) && newProjData.leads.length > 0 ? newProjData.leads : [currentUser.name],
        progress_percent: Number(newProjData.progressPercent) || 10,
        eta_date: newProjData.etaDate || 'TBD',
        status: newProjData.status || 'IN_PROGRESS',
        health: newProjData.health || 'OPTIMAL',
        budget_display: newProjData.budgetUSD || '₹2.5L',
        description: newProjData.description || '',
        owner_id: currentUser.id
      })
      .select()
      .single();

    if (error) {
      showToast(error.message, 'error');
      return null;
    }
    await createNotification({
      category: 'SPRINT',
      title: `New Project Created: ${data.title}`,
      description: `${currentUser.name} created project "${data.title}" for ${data.client}.`,
      severity: 'NORMAL',
      icon: 'folder_open',
      actionRoute: `/portal/discussions?project=${data.id}`
    });
    await loadWorkspaceData(currentUser.id);
    showToast(`Project created: "${data.title}"`, 'success');
    return mapProjectRow(data);
  };

  const deleteProject = async (projectId) => {
    const { error } = await supabase.from('projects').delete().eq('id', projectId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setProjects(prev => prev.filter(p => p.id !== projectId));
    showToast('Project deleted', 'info');
  };

  // Tasks CRUD
  const addTask = async (newTaskData) => {
    const matchingProj = projects.find(p => p.title === newTaskData.project || p.id === newTaskData.projectId);
    const matchingAssignee = employees.find(e => e.name === newTaskData.assignedTo || e.id === newTaskData.assignedToId);

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        title: newTaskData.title,
        project_id: matchingProj?.id || null,
        project_title: matchingProj?.title || newTaskData.project || 'General',
        assigned_to_id: matchingAssignee?.id || currentUser.id,
        assigned_to_name: matchingAssignee?.name || newTaskData.assignedTo || currentUser.name,
        role_tag: matchingAssignee?.role || currentRole,
        status: newTaskData.status || 'BACKLOG',
        priority: newTaskData.priority || 'NORMAL',
        estimate_hours: Number(newTaskData.estimateHours) || 6,
        logged_hours: 0,
        description: newTaskData.description || '',
        created_by: currentUser.id
      })
      .select()
      .single();

    if (error) {
      showToast(error.message, 'error');
      return null;
    }
    await createNotification({
      category: 'SPRINT',
      title: `Task Assigned: ${data.title}`,
      description: `${currentUser.name} assigned "${data.title}" to ${data.assigned_to_name}.`,
      severity: data.priority === 'CRITICAL' ? 'HIGH' : 'NORMAL',
      icon: 'task_alt',
      actionRoute: '/portal/tasks',
      userId: matchingAssignee?.id || null
    });
    await loadWorkspaceData(currentUser.id);
    showToast(`Task assigned: "${data.title}"`, 'success');
    return mapTaskRow(data);
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    const { error } = await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setTasks(prev => prev.map(t => (t.id === taskId ? { ...t, status: newStatus } : t)));
    showToast(`Task moved to ${newStatus}`, 'info');
  };

  const deleteTask = async (taskId) => {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setTasks(prev => prev.filter(t => t.id !== taskId));
    showToast('Task deleted', 'info');
  };

  // Inquiries
  const updateInquiryStatus = async (inquiryId, newStatus) => {
    const { error } = await supabase.from('inquiries').update({ status: newStatus }).eq('id', inquiryId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setInquiries(prev => prev.map(i => (i.id === inquiryId ? { ...i, status: newStatus } : i)));
    showToast(`Inquiry updated to ${newStatus}`, 'info');
  };

  // Chatrooms
  const addProjectMessage = async (projectId, messageText, taskId = null) => {
    if (!messageText || !messageText.trim() || !currentUser?.id) return;
    const linkedTask = taskId ? tasks.find(t => t.id === taskId) : null;

    const { error } = await supabase.from('project_messages').insert({
      project_id: projectId,
      sender_id: currentUser.id,
      sender_name: currentUser.name,
      role: currentRole,
      role_title: currentUser.title,
      avatar: currentUser.avatar,
      text: messageText,
      task_id: taskId || null,
      task_title: linkedTask ? linkedTask.title : null
    });

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadWorkspaceData(currentUser.id);
  };

  // Daily Work Logs
  const submitDailyWorkLog = async (logData) => {
    if (!currentUser?.id) return;
    const { error } = await supabase.from('daily_work_logs').insert({
      employee_id: currentUser.id,
      employee_name: currentUser.name,
      role: currentRole,
      role_title: currentUser.title,
      hours_logged: Number(logData.hoursLogged) || 8,
      accomplishments: logData.accomplishments || 'Progressed assigned sprint milestones.',
      tasks_worked_on: logData.tasksWorkedOn || [],
      blockers: logData.blockers || 'None.'
    });

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await handleClockOut();
    setIsClockOutModalOpen(false);
    showToast(`Daily shift log submitted for ${currentUser.name}`, 'success');
  };

  // Leave Requests
  const submitLeaveRequest = async (leaveReq) => {
    if (!currentUser?.id) return;
    const { error } = await supabase.from('leave_requests').insert({
      employee_id: currentUser.id,
      employee_name: currentUser.name,
      leave_type: leaveReq.type,
      start_date: leaveReq.startDate,
      end_date: leaveReq.endDate,
      reason: leaveReq.reason || '',
      status: 'PENDING'
    });
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await createNotification({
      category: 'PERSONNEL',
      title: `Leave Request: ${currentUser.name}`,
      description: `${currentUser.name} requested ${leaveReq.type} (${leaveReq.startDate} to ${leaveReq.endDate}).`,
      severity: 'NORMAL',
      icon: 'event',
      actionRoute: '/portal/leaves'
    });
    await loadWorkspaceData(currentUser.id);
    showToast(`Leave request submitted (${leaveReq.startDate} to ${leaveReq.endDate})`, 'success');
  };

  const updateLeaveStatus = async (leaveId, status) => {
    const { error } = await supabase
      .from('leave_requests')
      .update({ status, reviewed_by: currentUser.id })
      .eq('id', leaveId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await createNotification({
      category: 'PERSONNEL',
      title: `Leave Request ${status}`,
      description: `${currentUser.name} marked leave request as ${status}.`,
      severity: 'NORMAL',
      icon: 'event_available',
      actionRoute: '/portal/leaves'
    });
    await loadWorkspaceData(currentUser.id);
    showToast(`Leave request ${status.toLowerCase()}`, 'info');
  };

  // Notifications
  const unreadNotificationsCount = notifications.filter(n => n.unread).length;

  const markNotificationAsRead = async (id) => {
    await supabase.from('notifications').update({ unread: false }).eq('id', id);
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, unread: false } : n)));
  };

  const markAllNotificationsAsRead = async () => {
    await supabase.from('notifications').update({ unread: false }).eq('unread', true);
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    showToast('All notifications marked as read', 'info');
  };

  const clearAllNotifications = async () => {
    await supabase.from('notifications').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    setNotifications([]);
    showToast('Notifications cleared', 'info');
  };

  // Computed Leave Balances from approved leave_requests
  const myApprovedLeaves = leaveRequests.filter(
    l => l.employee_id === currentUser?.id && l.status === 'APPROVED'
  );
  const calcUsedDays = (typeKey) =>
    myApprovedLeaves
      .filter(l => (l.leave_type || '').toUpperCase().includes(typeKey))
      .reduce((sum, l) => {
        const start = new Date(l.start_date);
        const end = new Date(l.end_date);
        const diff = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
        return sum + (Number.isNaN(diff) ? 1 : diff);
      }, 0);

  const annualUsed = calcUsedDays('ANNUAL');
  const sickUsed = calcUsedDays('SICK');
  const sabbaticalUsed = calcUsedDays('SABBATICAL');

  const leaveBalances = {
    annualLeave: { total: 20, used: annualUsed, remaining: Math.max(0, 20 - annualUsed) },
    sickLeave: { total: 10, used: sickUsed, remaining: Math.max(0, 10 - sickUsed) },
    sabbatical: { total: 5, used: sabbaticalUsed, remaining: Math.max(0, 5 - sabbaticalUsed) }
  };

  // Computed Studio Stats from live DB
  const totalEmployees = employees.length;
  const clockedInCount = employees.filter(e => e.clockInTime && e.clockInTime !== '--' && e.clockOutTime === '--').length;
  const occupancyRate = totalEmployees > 0 ? Math.round((clockedInCount / totalEmployees) * 100) : 0;
  const remoteSyncCount = employees.filter(e => e.geofenceStatus === 'REMOTE_APPROVED').length;
  const completedTasksCount = tasks.filter(t => t.status === 'DONE').length;
  const tasksCompletionRate = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  const totalRevenueL = projects.reduce((acc, p) => acc + parseLakhsOrNumber(p.budgetUSD), 0);
  const impactRevenueL = projects
    .filter(p => (p.client || '').toLowerCase().includes('mind empowered'))
    .reduce((acc, p) => acc + parseLakhsOrNumber(p.budgetUSD), 0);
  const totalPipelineL = inquiries.reduce((acc, i) => acc + parseLakhsOrNumber(i.budgetTier), 0);

  const studioStats = {
    clockedInCount,
    totalEmployees,
    occupancyRate,
    remoteSyncCount,
    tasksDueToday: tasks.filter(t => t.status !== 'DONE').length,
    tasksCompletionRate,
    criticalPathItems: tasks.filter(t => t.priority === 'CRITICAL' && t.status !== 'DONE').length,
    newBookingsCount: inquiries.length,
    pipelineValue: totalPipelineL > 0 ? formatLakhs(totalPipelineL) : '₹0.0L',
    activeProjectsCount: projects.length,
    overdueTasksCount: tasks.filter(t => t.priority === 'CRITICAL' && t.status === 'BACKLOG').length,
    revenueUSD: totalRevenueL > 0 ? formatLakhs(totalRevenueL) : '₹0.0L',
    revenueChangePercent: `${projects.length} Active`,
    velocityScore: `${tasksCompletionRate}%`,
    socialImpactUSD: impactRevenueL > 0 ? formatLakhs(impactRevenueL) : '₹0.0L',
    geofenceRadiusMeters: 150,
    hubLat: 9.9312,
    hubLng: 76.2673,
    hubName: 'Cyber Aliens HQ, Kochi, Kerala',
    cluster: 'IN-KOCHI-CA01',
    latencyMs
  };

  const partnerFocus = currentUser?.partnerFocus || null;
  const currentPreset = {
    roleTitle: currentUser.title,
    roleBadge: currentUser.level,
    partnerFocus,
    defaultRoute: currentRole === 'ADMIN' ? '/admin/mission-control' : '/portal/home'
  };

  const canAssignTasks = currentRole === 'ADMIN';
  const canDeleteTasks = currentRole === 'ADMIN';
  const canCreateProjects = currentRole === 'ADMIN' || currentRole === 'BD_EXEC';
  const canDeleteProjects = currentRole === 'ADMIN';
  const canManagePersonnel = currentRole === 'ADMIN';
  const canManageAccounts = currentRole === 'ADMIN';
  const canEditProposals = currentRole === 'ADMIN' || currentRole === 'BD_EXEC';

  return (
    <AppContext.Provider
      value={{
        session,
        authLoading,
        isAuthenticated: Boolean(session),
        currentUser,
        setCurrentUser,
        currentRole,
        setCurrentRole,
        partnerFocus,
        currentPreset,
        loginWithEmail,
        signUpWithProfile,
        updateMyProfile,
        updateEmployeeProfile,
        refreshWorkspace,
        resetPassword,
        logout,
        studioStats,
        employees,
        addEmployee,
        projects,
        addProject,
        deleteProject,
        inquiries,
        updateInquiryStatus,
        tasks,
        addTask,
        updateTaskStatus,
        deleteTask,
        projectChats,
        addProjectMessage,
        dailyWorkLogs,
        submitDailyWorkLog,
        leaveRequests,
        submitLeaveRequest,
        updateLeaveStatus,
        leaveBalances,
        notifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearAllNotifications,
        isClockedIn,
        handleClockIn,
        handleClockOut,
        clockInModalOpen,
        setClockInModalOpen,
        isClockOutModalOpen,
        setIsClockOutModalOpen,
        isSidebarMobileOpen,
        setIsSidebarMobileOpen,
        isNewTaskModalOpen,
        setIsNewTaskModalOpen,
        isNewProjectModalOpen,
        setIsNewProjectModalOpen,
        canAssignTasks,
        canDeleteTasks,
        canCreateProjects,
        canDeleteProjects,
        canManagePersonnel,
        canManageAccounts,
        canEditProposals,
        toastMessage,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
