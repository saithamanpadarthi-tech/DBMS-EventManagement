import { useMemo, useState } from 'react';
import CalendarView from '../components/CalendarView';
import EventModal from '../components/EventModal';

const categoryOptions = ['All', 'Meeting', 'Workshop', 'Launch', 'Birthday', 'Personal', 'Health', 'Other'];

export default function CalendarPage({ events, addEvent, updateEvent, deleteEvent }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [activeEvent, setActiveEvent] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const normalized = `${event.title} ${event.category} ${event.description}`.toLowerCase();
      const matchesText = normalized.includes(search.toLowerCase());
      const matchesCategory = category === 'All' || event.category === category;
      return matchesText && matchesCategory;
    });
  }, [events, search, category]);

  const selectedKey = selectedDate.toISOString().slice(0, 10);
  const selectedEvents = filteredEvents.filter(event => event.date === selectedKey);

  function handleDirection(direction) {
    const nextDate = new Date(selectedDate);
    if (view === 'month') {
      nextDate.setMonth(selectedDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else if (view === 'week') {
      nextDate.setDate(selectedDate.getDate() + (direction === 'next' ? 7 : -7));
    } else {
      nextDate.setDate(selectedDate.getDate() + (direction === 'next' ? 1 : -1));
    }
    setSelectedDate(nextDate);
  }

  function handleSave(eventData) {
    if (eventData.id) {
      updateEvent(eventData);
    } else {
      addEvent(eventData);
    }
    setOpenModal(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.75fr]">
        <section className="space-y-6 rounded-[2rem] border border-slate-800 bg-slate-900 p-6 shadow-soft">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Calendar</p>
              <h1 className="mt-2 text-3xl font-semibold text-white">Explore your event schedule.</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setOpenModal(true)}
                className="rounded-3xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                Add event
              </button>
              <select
                value={view}
                onChange={e => setView(e.target.value)}
                className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
              >
                <option value="month">Monthly</option>
                <option value="week">Weekly</option>
                <option value="day">Daily</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.9fr]">
            <input
              type="search"
              placeholder="Search events"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
            />
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
            >
              {categoryOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          <CalendarView
            view={view}
            selectedDate={selectedDate}
            onDirection={handleDirection}
            onSelectDate={setSelectedDate}
            events={filteredEvents}
            searchTerm={search}
            categoryFilter={category}
          />
        </section>

        <aside className="space-y-6 rounded-[2rem] border border-slate-800 bg-slate-900 p-6 shadow-soft">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Selected day</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">{selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
          </div>
          <div className="space-y-4">
            {selectedEvents.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/50 p-6 text-center text-slate-400">No events scheduled for this day.</div>
            ) : (
              selectedEvents.map(event => (
                <div key={event.id} className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{event.title}</h3>
                      <p className="mt-2 text-sm text-slate-400">{event.category}</p>
                    </div>
                    <span className="rounded-3xl bg-slate-800 px-3 py-1 text-sm text-slate-300">{event.startTime}</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{event.description || 'No additional notes.'}</p>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => {
                        setActiveEvent(event);
                        setOpenModal(true);
                      }}
                      className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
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
        </aside>
      </div>
      <EventModal open={openModal} event={activeEvent} onClose={() => { setOpenModal(false); setActiveEvent(null); }} onSave={handleSave} />
    </div>
  );
}
