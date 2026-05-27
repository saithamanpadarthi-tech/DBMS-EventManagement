import { useMemo, useState } from 'react';
import EventModal from '../components/EventModal';

const categoryColors = {
  Meeting: 'bg-sky-500/15 text-sky-300',
  Workshop: 'bg-violet-500/15 text-violet-300',
  Launch: 'bg-emerald-500/15 text-emerald-300',
  Birthday: 'bg-amber-500/15 text-amber-300',
  Personal: 'bg-rose-500/15 text-rose-300',
  Health: 'bg-emerald-500/15 text-emerald-300',
  Other: 'bg-slate-700/15 text-slate-300',
};

export default function DashboardPage({ user, events, addEvent, updateEvent, deleteEvent }) {
  const [activeEvent, setActiveEvent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const stats = useMemo(() => {
    const total = events.length;
    const upcoming = events.filter(event => {
      const eventDate = new Date(`${event.date}T${event.startTime}`);
      const delta = eventDate - new Date();
      return delta >= 0 && delta <= 1000 * 60 * 60 * 24;
    }).length;
    const categories = [...new Set(events.map(event => event.category))].length;
    return { total, upcoming, categories };
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const matchesText = `${event.title} ${event.category} ${event.description}`.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || event.category === categoryFilter;
      return matchesText && matchesCategory;
    });
  }, [events, search, categoryFilter]);

  const upcomingEvents = useMemo(
    () =>
      events
        .filter(event => {
          const eventDate = new Date(`${event.date}T${event.startTime}`);
          const delta = eventDate - new Date();
          return delta >= 0 && delta <= 1000 * 60 * 60 * 24;
        })
        .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)),
    [events],
  );

  function openCreate() {
    setActiveEvent(null);
    setIsModalOpen(true);
  }

  function openEdit(event) {
    setActiveEvent(event);
    setIsModalOpen(true);
  }

  function handleSave(eventData) {
    if (eventData.id) {
      updateEvent(eventData);
    } else {
      addEvent(eventData);
    }
    setIsModalOpen(false);
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-4 xl:grid-cols-[1.25fr_0.9fr]">
        <section className="rounded-[2rem] border border-slate-800 bg-slate-900 p-6 shadow-soft">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Dashboard</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Welcome back, {user.fullname.split(' ')[0]}.</h1>
              <p className="mt-2 max-w-2xl text-slate-400">Track your upcoming plans, organize events, and keep reminders on schedule.</p>
            </div>
            <button
              onClick={openCreate}
              className="inline-flex items-center justify-center rounded-3xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              Add new event
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">Total events</p>
              <p className="mt-3 text-3xl font-semibold text-white">{stats.total}</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">Events in next 24h</p>
              <p className="mt-3 text-3xl font-semibold text-white">{stats.upcoming}</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">Categories active</p>
              <p className="mt-3 text-3xl font-semibold text-white">{stats.categories}</p>
            </div>
          </div>
        </section>

        <aside className="space-y-6 rounded-[2rem] border border-slate-800 bg-slate-900 p-6 shadow-soft">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Notifications</p>
            <h2 className="text-xl font-semibold text-white">Upcoming reminders</h2>
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/50 p-6 text-slate-400">No reminders scheduled for the next 24 hours.</div>
          ) : (
            <div className="space-y-4">
              {upcomingEvents.map(event => (
                <div key={event.id} className="rounded-3xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm uppercase tracking-[0.24em] text-slate-500">{event.category}</p>
                      <h3 className="mt-2 text-lg font-semibold text-white">{event.title}</h3>
                    </div>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">{event.reminder} min</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{event.date} · {event.startTime} - {event.endTime}</p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      <section className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-900 p-6 shadow-soft">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Events</p>
              <h2 className="text-2xl font-semibold text-white">All events</h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="search"
                placeholder="Search events"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="min-w-[220px] rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
              />
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
              >
                <option>All</option>
                <option>Meeting</option>
                <option>Workshop</option>
                <option>Launch</option>
                <option>Birthday</option>
                <option>Personal</option>
                <option>Health</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {filteredEvents.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/50 p-10 text-center text-slate-400">No matching events yet. Add a new event to see it here.</div>
            ) : (
              filteredEvents.map(event => (
                <div key={event.id} className="rounded-[1.75rem] border border-slate-800 bg-slate-950 p-5 transition hover:border-slate-700">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${categoryColors[event.category] ?? 'bg-slate-800 text-slate-300'}`}>
                        {event.category}
                      </span>
                      <h3 className="mt-3 text-xl font-semibold text-white">{event.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-400">{event.description || 'No description provided.'}</p>
                    </div>
                    <div className="space-y-3 text-right">
                      <p className="text-sm text-slate-400">{event.date}</p>
                      <p className="text-sm text-slate-400">{event.startTime} - {event.endTime}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={() => openEdit(event)}
                      className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-700 hover:bg-slate-800"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteEvent(event.id)}
                      className="rounded-3xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <aside className="space-y-6 rounded-[2rem] border border-slate-800 bg-slate-900 p-6 shadow-soft">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Your preferences</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">Profile overview</h2>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5 space-y-4">
            <div>
              <p className="text-sm text-slate-400">Name</p>
              <p className="mt-2 text-lg font-semibold text-white">{user.fullname}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Email</p>
              <p className="mt-2 text-lg font-semibold text-white">{user.email}</p>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Quick actions</p>
            <div className="mt-4 space-y-3">
              <button onClick={openCreate} className="w-full rounded-3xl bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700">Create a new reminder</button>
              <button onClick={openCreate} className="w-full rounded-3xl border border-slate-800 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700">Add event to calendar</button>
            </div>
          </div>
        </aside>
      </section>
      <EventModal open={isModalOpen} event={activeEvent} onClose={() => setIsModalOpen(false)} onSave={handleSave} />
    </div>
  );
}
