import { useEffect, useState } from 'react';

const defaultEvent = {
  title: '',
  date: '',
  startTime: '',
  endTime: '',
  category: 'Meeting',
  description: '',
  reminder: 15,
};

const categories = ['Meeting', 'Workshop', 'Launch', 'Birthday', 'Personal', 'Health', 'Other'];
const reminders = [5, 15, 30, 60];

export default function EventModal({ open, event, onClose, onSave }) {
  const [form, setForm] = useState(defaultEvent);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm(
      event
        ? {
            title: event.title,
            date: event.date,
            startTime: event.startTime,
            endTime: event.endTime,
            category: event.category,
            description: event.description,
            reminder: event.reminder ?? 15,
          }
        : defaultEvent,
    );
  }, [event, open]);

  if (!open) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.date || !form.startTime || !form.endTime) {
      setError('Please complete the title, date, and time fields.');
      return;
    }
    if (form.startTime >= form.endTime) {
      setError('End time must come after start time.');
      return;
    }
    onSave({ ...event, ...form, reminder: Number(form.reminder) });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-8">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-soft">
        <div className="flex items-center justify-between gap-4 pb-4 text-white">
          <div>
            <h2 className="text-2xl font-semibold">{event ? 'Edit Event' : 'Create Event'}</h2>
            <p className="text-sm text-slate-400">Manage the details and reminders for your schedule.</p>
          </div>
          <button onClick={onClose} className="rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700">
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="space-y-1 text-sm text-slate-300">
              Title
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white focus:border-sky-500 focus:outline-none"
                placeholder="Event name"
              />
            </label>
            <label className="space-y-1 text-sm text-slate-300">
              Category
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white focus:border-sky-500 focus:outline-none"
              >
                {categories.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1 text-sm text-slate-300">
              Date
              <input
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-sm text-slate-300">
              Start time
              <input
                name="startTime"
                type="time"
                value={form.startTime}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-sm text-slate-300">
              End time
              <input
                name="endTime"
                type="time"
                value={form.endTime}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </label>
          </div>

          <label className="space-y-1 text-sm text-slate-300">
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white focus:border-sky-500 focus:outline-none"
              placeholder="Add a description or any details."
            />
          </label>

          <label className="space-y-1 text-sm text-slate-300">
            Reminder
            <select
              name="reminder"
              value={form.reminder}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white focus:border-sky-500 focus:outline-none"
            >
              {reminders.map(minutes => (
                <option key={minutes} value={minutes}>
                  {minutes} minutes before
                </option>
              ))}
            </select>
          </label>

          {error && <p className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
          <button className="rounded-3xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
            {event ? 'Update Event' : 'Save Event'}
          </button>
        </form>
      </div>
    </div>
  );
}
