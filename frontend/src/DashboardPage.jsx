import { useMemo, useState } from 'react';
import { Badge, Button, Card, Field, Input, Select, Text, Title2, Title3 } from '@fluentui/react-components';
import { AddRegular, AlertRegular, CalendarAgendaRegular, CheckmarkRegular, FilterRegular, SearchRegular } from '@fluentui/react-icons';
import EventCard from './EventCard.jsx';

const categories = ['All', 'Meeting', 'Workshop', 'Launch', 'Birthday', 'Personal', 'Health', 'Other'];
const roleLabels = { admin: 'Admin', organizer: 'Event Organizer', participant: 'Participant/User' };

function eventDateTime(event) {
  return new Date(`${event.date}T${event.startTime}`);
}

function canManageEvent(user, event) {
  return user.role === 'admin' || event.ownerId === user.id;
}

export default function DashboardPage({
  user,
  accounts,
  events,
  permissions,
  onCreateEvent,
  onEditEvent,
  onDeleteEvent,
  onApproveOrganizer,
  onDeleteUser,
  onRsvpEvent,
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const now = new Date();
  const filteredEvents = useMemo(() => {
    return events
      .filter(event => {
        const searchText = `${event.title} ${event.description} ${event.category} ${event.location}`.toLowerCase();
        return searchText.includes(search.toLowerCase()) && (category === 'All' || event.category === category);
      })
      .sort((a, b) => eventDateTime(a) - eventDateTime(b));
  }, [category, events, search]);

  const upcomingEvents = filteredEvents.filter(event => eventDateTime(event) >= now).slice(0, 6);
  const todayEvents = events.filter(event => event.date === now.toISOString().slice(0, 10));
  const joinedEvents = events.filter(event => event.attendees?.includes(user.id));
  const pendingOrganizers = accounts.filter(account => account.role === 'organizer' && account.status === 'pending');
  const reminders = events
    .filter(event => Number(event.reminder) > 0 && eventDateTime(event) >= now)
    .sort((a, b) => eventDateTime(a) - eventDateTime(b))
    .slice(0, 4);

  const roleIntro = {
    admin: 'Manage users, approve organizers, audit events, and review system activity.',
    organizer: user.status === 'pending'
      ? 'Your organizer account is pending admin approval. You can preview events while waiting.'
      : 'Create events, schedule meetings, manage reminders, and monitor attendees.',
    participant: 'Explore events, RSVP to sessions, receive reminders, and manage your availability.',
  };

  const stats = user.role === 'admin'
    ? [
        { label: 'Users', value: accounts.length, detail: 'Registered accounts' },
        { label: 'Events', value: events.length, detail: 'System-wide schedule' },
        { label: 'Pending approvals', value: pendingOrganizers.length, detail: 'Organizer requests' },
      ]
    : user.role === 'organizer'
      ? [
          { label: 'My events', value: events.filter(event => event.ownerId === user.id).length, detail: 'Created by you' },
          { label: 'Today', value: todayEvents.length, detail: 'Events on your agenda' },
          { label: 'Attendees', value: events.reduce((total, event) => total + (event.attendees?.length || 0), 0), detail: 'RSVPs received' },
        ]
      : [
          { label: 'Available events', value: events.length, detail: 'Open to RSVP' },
          { label: 'Joined', value: joinedEvents.length, detail: 'Your calendar' },
          { label: 'Reminders', value: reminders.length, detail: 'Upcoming alerts' },
        ];

  return (
    <main className="page-layout">
      <section className="page-hero">
        <div>
          <Text size={300} weight="semibold" className="eyebrow">{roleLabels[user.role]} Dashboard</Text>
          <Title2 as="h1">Welcome back, {user.fullname.split(' ')[0]}.</Title2>
          <Text size={400}>{roleIntro[user.role]}</Text>
        </div>
        {onCreateEvent && user.status !== 'pending' && (
          <Button appearance="primary" size="large" icon={<AddRegular />} onClick={onCreateEvent}>New event</Button>
        )}
      </section>

      <section className="stat-grid">
        {stats.map(stat => (
          <Card className="metric-card" key={stat.label}>
            <Text size={300}>{stat.label}</Text>
            <strong>{stat.value}</strong>
            <Text size={200}>{stat.detail}</Text>
          </Card>
        ))}
      </section>

      <section className="dashboard-grid">
        <Card className="content-panel main-panel">
          <div className="panel-heading">
            <div>
              <Title3>{user.role === 'participant' ? 'Discover events' : 'Event operations'}</Title3>
              <Text size={300}>{user.role === 'participant' ? 'Search events and RSVP from your participant dashboard.' : 'Search, filter, edit, and remove authorized events.'}</Text>
            </div>
            <div className="panel-controls">
              <Field>
                <Input contentBefore={<SearchRegular />} placeholder="Search events" value={search} onChange={(_, data) => setSearch(data.value)} />
              </Field>
              <Select value={category} onChange={event => setCategory(event.target.value)} aria-label="Filter by category">
                {categories.map(item => <option key={item}>{item}</option>)}
              </Select>
            </div>
          </div>

          <div className="event-list">
            {upcomingEvents.length === 0 ? (
              <div className="empty-state">
                <FilterRegular />
                <Text>No events match your current filters.</Text>
              </div>
            ) : (
              upcomingEvents.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  user={user}
                  canManage={canManageEvent(user, event)}
                  onEdit={onEditEvent}
                  onDelete={onDeleteEvent}
                  onRsvp={onRsvpEvent}
                />
              ))
            )}
          </div>
        </Card>

        <aside className="side-stack">
          {user.role === 'admin' && (
            <Card className="content-panel">
              <div className="panel-heading compact">
                <Title3>Organizer approvals</Title3>
                <CheckmarkRegular />
              </div>
              <div className="admin-list">
                {pendingOrganizers.length === 0 ? (
                  <Text size={300}>No organizers are waiting for approval.</Text>
                ) : (
                  pendingOrganizers.map(account => (
                    <div className="admin-row" key={account.id}>
                      <div>
                        <Text weight="semibold">{account.fullname}</Text>
                        <Text size={200}>{account.email}</Text>
                      </div>
                      <Button appearance="primary" onClick={() => onApproveOrganizer(account.id)}>Approve</Button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}

          {user.role === 'admin' && (
            <Card className="content-panel">
              <div className="panel-heading compact">
                <Title3>User management</Title3>
                <Badge appearance="tint">{accounts.length}</Badge>
              </div>
              <div className="admin-list">
                {accounts.map(account => (
                  <div className="admin-row" key={account.id}>
                    <div>
                      <Text weight="semibold">{account.fullname}</Text>
                      <Text size={200}>{roleLabels[account.role]} - {account.status || 'active'}</Text>
                    </div>
                    {account.id !== user.id && <Button appearance="secondary" onClick={() => onDeleteUser(account.id)}>Delete</Button>}
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card className="content-panel">
            <div className="panel-heading compact">
              <Title3>Notifications</Title3>
              <AlertRegular />
            </div>
            <div className="notification-list">
              {reminders.length === 0 ? (
                <Text size={300}>No reminder notifications are pending.</Text>
              ) : (
                reminders.map(event => (
                  <div className="notification-item" key={event.id}>
                    <span style={{ background: event.color }} />
                    <div>
                      <Text weight="semibold">{event.title}</Text>
                      <Text size={200}>{event.reminder} min before, {event.date} at {event.startTime}</Text>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="content-panel">
            <div className="panel-heading compact">
              <Title3>Access</Title3>
              <CalendarAgendaRegular />
            </div>
            <div className="profile-summary">
              <Text weight="semibold">{user.fullname}</Text>
              <Text size={300}>{user.email}</Text>
              <Badge appearance="tint">{roleLabels[user.role]}</Badge>
              <Text size={200}>{permissions.join(', ')}</Text>
            </div>
          </Card>
        </aside>
      </section>
    </main>
  );
}
