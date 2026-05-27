import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { FluentProvider, teamsDarkTheme, teamsLightTheme } from '@fluentui/react-components';
import AuthPage from './AuthPage.jsx';
import CalendarPage from './CalendarPage.jsx';
import DashboardPage from './DashboardPage.jsx';
import EventModal from './EventModal.jsx';
import NavBar from './components/NavBar.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import { apibaseurl } from './lib.js';
import './App.css';

const STORAGE_KEYS = {
  session: 'event-scheduler-session',
  theme: 'event-scheduler-theme',
};

const ROLE_LABELS = {
  1: 'Admin',
  2: 'Event Organizer',
  3: 'Participant/User',
};

const FRONTEND_TO_BACKEND_ROLE = {
  admin: 1,
  organizer: 2,
  participant: 3,
};

const ROLE_PERMISSIONS = {
  admin: ['manage_users', 'manage_all_events', 'approve_organizers', 'analytics', 'settings'],
  organizer: ['manage_own_events', 'manage_attendees', 'schedule_reminders'],
  participant: ['view_events', 'rsvp_events', 'manage_profile'],
};

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEYS.session));
    if (!session?.token || session.source !== 'backend') {
      localStorage.removeItem(STORAGE_KEYS.session);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const response = await fetch(`${apibaseurl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Token: token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : {};
  if (!response.ok) {
    throw new Error(data.detail || data.message || 'Backend request failed.');
  }
  return data;
}

function normalizeRole(role) {
  const numericRole = Number(role);
  if (numericRole === 1) return 'admin';
  if (numericRole === 2) return 'organizer';
  return 'participant';
}

function normalizeStatus(status) {
  const numericStatus = Number(status);
  if (numericStatus === 0) return 'pending';
  if (numericStatus === 2) return 'blocked';
  return 'active';
}

function toUser(data, token) {
  const role = normalizeRole(data.role);
  return {
    id: data.email,
    fullname: data.fullname || data.email,
    email: data.email,
    phone: data.phone || '',
    role,
    status: normalizeStatus(data.status),
    title: data.rolename || ROLE_LABELS[data.role] || ROLE_LABELS[3],
    timezone: 'Asia/Kolkata',
    token,
    source: 'backend',
  };
}

function normalizeBackendUser(user) {
  const role = normalizeRole(user.role);
  return {
    id: user.id,
    fullname: user.fullname,
    email: user.email,
    phone: user.phone,
    role,
    status: normalizeStatus(user.status),
    title: ROLE_LABELS[user.role] || ROLE_LABELS[3],
  };
}

function toDateInput(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
}

function toTimeInput(value) {
  return value ? new Date(value).toTimeString().slice(0, 5) : '09:00';
}

function normalizeEvent(event, currentUserId, registrations = []) {
  const attendees = registrations
    .filter(registration => Number(registration.event_id) === Number(event.id))
    .map(registration => registration.user_email);

  return {
    id: event.id,
    ownerId: event.created_by,
    organizerName: event.created_by,
    title: event.title,
    description: event.description || '',
    date: toDateInput(event.start_at),
    startTime: toTimeInput(event.start_at),
    endTime: toTimeInput(event.end_at),
    category: event.interest || 'Meeting',
    location: event.location || 'Teams meeting',
    reminder: 15,
    color: '#0f6cbd',
    visibility: 'public',
    attendees: attendees.includes(currentUserId) ? [currentUserId] : attendees,
    raw: event,
  };
}

function toEventPayload(eventData) {
  return {
    title: eventData.title,
    description: eventData.description || null,
    location: eventData.location || null,
    interest: eventData.category || 'Meeting',
    start_at: `${eventData.date}T${eventData.startTime}:00`,
    end_at: `${eventData.date}T${eventData.endTime}:00`,
  };
}

export default function App() {
  const [themeMode, setThemeMode] = useState(() => localStorage.getItem(STORAGE_KEYS.theme) || 'light');
  const [user, setUser] = useState(() => readSession());
  const [events, setEvents] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [modalState, setModalState] = useState({ open: false, event: null, date: new Date() });
  const [loadError, setLoadError] = useState('');

  const isDark = themeMode === 'dark';
  const permissions = user ? ROLE_PERMISSIONS[user.role] || [] : [];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.theme, themeMode);
    document.documentElement.dataset.theme = themeMode;
  }, [themeMode]);

  const userEvents = useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin') return events;
    return events.filter(event => event.ownerId === user.email || event.visibility === 'public');
  }, [events, user]);

  const loadDatabaseData = useCallback(async (activeUser = user) => {
    if (!activeUser?.token) return;
    try {
      setLoadError('');
      const eventsResponse = await apiRequest('/eventservice/events', { token: activeUser.token });
      const registrationsResponse = activeUser.role === 'participant'
        ? await apiRequest('/eventservice/events/registrations', { token: activeUser.token })
        : { registrations: [] };

      const registrations = registrationsResponse.registrations || [];
      setEvents((eventsResponse.events || []).map(event => normalizeEvent(event, activeUser.email, registrations)));

      if (activeUser.role === 'admin') {
        const usersResponse = await apiRequest('/authservice/getallusers/1/100', { token: activeUser.token });
        setAccounts((usersResponse.users || []).map(normalizeBackendUser));
      } else {
        setAccounts([]);
      }
    } catch (error) {
      if (error.message.toLowerCase().includes('invalid token') || error.message.toLowerCase().includes('unauthorized')) {
        handleSignOut();
      }
      setLoadError(error.message);
    }
  }, [user]);

  useEffect(() => {
    if (!user?.token) return;
    loadDatabaseData(user);
  }, [loadDatabaseData, user]);

  async function handleSignUp({ fullname, email, password, role }) {
    try {
      const response = await apiRequest('/authservice/signup', {
        method: 'POST',
        body: {
          fullname,
          phone: '',
          email,
          password,
          retypepassword: password,
          role: FRONTEND_TO_BACKEND_ROLE[role] || 3,
        },
      });

      if (response.code !== 200) return response.message || 'Unable to create account.';
      if ((FRONTEND_TO_BACKEND_ROLE[role] || 3) === 2) {
        return 'Organizer account created. Please wait for admin approval before signing in.';
      }
      return handleSignIn({ email, password });
    } catch (error) {
      return error.message;
    }
  }

  async function handleSignIn({ email, password }) {
    try {
      const response = await apiRequest('/authservice/signin', {
        method: 'POST',
        body: { username: email, password },
      });

      if (response.code !== 200 || !response.jwt) return response.message || 'Email or password is incorrect.';

      const info = await apiRequest('/authservice/uinfo', { token: response.jwt });
      if (info.code !== 200) return info.message || 'Unable to load user information.';

      const signedInUser = toUser(info, response.jwt);
      setUser(signedInUser);
      localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(signedInUser));
      await loadDatabaseData(signedInUser);
      return '';
    } catch (error) {
      return error.message;
    }
  }

  function handleSignOut() {
    setUser(null);
    setEvents([]);
    setAccounts([]);
    localStorage.removeItem(STORAGE_KEYS.session);
  }

  async function handleSaveEvent(eventData) {
    if (!user?.token || user.role === 'participant') return;
    try {
      const isEdit = Boolean(eventData.id);
      await apiRequest(`/eventservice/events${isEdit ? `/${eventData.id}` : ''}`, {
        method: isEdit ? 'PUT' : 'POST',
        token: user.token,
        body: toEventPayload(eventData),
      });
      await loadDatabaseData();
    } catch (error) {
      setLoadError(error.message);
    }
  }

  async function handleDeleteEvent(eventId) {
    if (!user?.token) return;
    try {
      await apiRequest(`/eventservice/events/${eventId}`, { method: 'DELETE', token: user.token });
      await loadDatabaseData();
    } catch (error) {
      setLoadError(error.message);
    }
  }

  async function handleRsvpEvent(eventId) {
    if (!user?.token) return;
    try {
      await apiRequest(`/eventservice/events/${eventId}/register`, { method: 'POST', token: user.token });
      await loadDatabaseData();
    } catch (error) {
      setLoadError(error.message);
    }
  }

  async function handleApproveOrganizer(accountId) {
    if (!user?.token) return;
    try {
      await apiRequest(`/authservice/approve-organizer/${accountId}`, { method: 'PUT', token: user.token });
      await loadDatabaseData();
    } catch (error) {
      setLoadError(error.message);
    }
  }

  async function handleDeleteUser(accountId) {
    if (!user?.token) return;
    try {
      await apiRequest(`/authservice/deleteuser/${accountId}`, { method: 'DELETE', token: user.token });
      await loadDatabaseData();
    } catch (error) {
      setLoadError(error.message);
    }
  }

  async function handleUpdateUser(updatedData) {
    if (!user?.token) return;
    try {
      const response = await apiRequest('/authservice/updateprofile', {
        method: 'PUT',
        token: user.token,
        body: {
          fullname: updatedData.fullname,
          phone: updatedData.phone || '',
          email: updatedData.email,
          password: updatedData.password || undefined,
          role: FRONTEND_TO_BACKEND_ROLE[user.role] || 3,
          status: user.status === 'blocked' ? 2 : user.status === 'pending' ? 0 : 1,
        },
      });

      if (response.code !== 200) {
        setLoadError(response.message || 'Unable to update profile.');
        return;
      }

      const updatedUser = {
        ...user,
        fullname: updatedData.fullname.trim(),
        phone: updatedData.phone || '',
        email: updatedData.email.trim().toLowerCase(),
        timezone: updatedData.timezone,
        title: updatedData.title || user.title,
        token: response.jwt || user.token,
        source: 'backend',
      };
      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(updatedUser));
      await loadDatabaseData(updatedUser);
    } catch (error) {
      setLoadError(error.message);
    }
  }

  function openEventModal(event = null, date = new Date()) {
    setModalState({ open: true, event, date });
  }

  function closeEventModal() {
    setModalState({ open: false, event: null, date: new Date() });
  }

  return (
    <FluentProvider theme={isDark ? teamsDarkTheme : teamsLightTheme}>
      <div className={`scheduler-shell ${isDark ? 'is-dark' : 'is-light'}`}>
        {user && (
          <NavBar
            user={user}
            isDark={isDark}
            onLogout={handleSignOut}
            onToggleTheme={() => setThemeMode(prev => (prev === 'dark' ? 'light' : 'dark'))}
            onCreateEvent={user.role === 'participant' ? null : () => openEventModal()}
          />
        )}

        {loadError && user && <div className="app-error">{loadError}</div>}

        <Routes>
          <Route path="/auth/:mode" element={<AuthPage user={user} onSignIn={handleSignIn} onSignUp={handleSignUp} />} />
          <Route
            path="/dashboard"
            element={
              user ? (
                <DashboardPage
                  user={user}
                  accounts={accounts}
                  events={userEvents}
                  permissions={permissions}
                  onCreateEvent={user.role === 'participant' ? null : () => openEventModal()}
                  onEditEvent={openEventModal}
                  onDeleteEvent={handleDeleteEvent}
                  onApproveOrganizer={handleApproveOrganizer}
                  onDeleteUser={handleDeleteUser}
                  onRsvpEvent={handleRsvpEvent}
                />
              ) : (
                <Navigate to="/auth/login" replace />
              )
            }
          />
          <Route
            path="/calendar"
            element={
              user ? (
                <CalendarPage
                  user={user}
                  events={userEvents}
                  onCreateEvent={user.role === 'participant' ? null : openEventModal}
                  onEditEvent={openEventModal}
                  onDeleteEvent={handleDeleteEvent}
                  onRsvpEvent={handleRsvpEvent}
                />
              ) : (
                <Navigate to="/auth/login" replace />
              )
            }
          />
          <Route path="/profile" element={user ? <ProfilePage user={user} onUpdateUser={handleUpdateUser} isDark={isDark} /> : <Navigate to="/auth/login" replace />} />
          <Route path="/" element={<Navigate to={user ? '/dashboard' : '/auth/login'} replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <EventModal
          open={modalState.open}
          event={modalState.event}
          selectedDate={modalState.date}
          onClose={closeEventModal}
          onSave={handleSaveEvent}
        />
      </div>
    </FluentProvider>
  );
}
