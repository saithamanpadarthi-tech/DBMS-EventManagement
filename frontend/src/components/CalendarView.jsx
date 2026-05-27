const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function formatDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function getMonthCells(selectedDate) {
  const firstOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  const start = new Date(firstOfMonth);
  start.setDate(firstOfMonth.getDate() - firstOfMonth.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const cellDate = new Date(start);
    cellDate.setDate(start.getDate() + index);
    return cellDate;
  });
}

function getWeekDays(selectedDate) {
  const start = new Date(selectedDate);
  start.setDate(selectedDate.getDate() - selectedDate.getDay());
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

export default function CalendarView({
  view,
  selectedDate,
  onDirection,
  onSelectDate,
  events,
  searchTerm,
  categoryFilter,
}) {
  const eventMap = events.reduce((map, event) => {
    const key = event.date;
    map[key] = map[key] ? [...map[key], event] : [event];
    return map;
  }, {});

  const filteredEvents = events.filter(event => {
    const normalized = `${event.title} ${event.category} ${event.description}`.toLowerCase();
    const matchText = !searchTerm || normalized.includes(searchTerm.toLowerCase());
    const matchCategory = categoryFilter === 'All' || event.category === categoryFilter;
    return matchText && matchCategory;
  });

  function renderMonthView() {
    const cells = getMonthCells(selectedDate);
    return (
      <div className="grid gap-2 rounded-3xl border border-slate-800 bg-slate-900 p-4">
        <div className="grid grid-cols-7 gap-2 text-center text-xs uppercase tracking-[0.24em] text-slate-500">
          {dayNames.map(day => (
            <div key={day} className="py-2">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {cells.map(date => {
            const sameMonth = date.getMonth() === selectedDate.getMonth();
            const key = formatDateKey(date);
            const dayEvents = eventMap[key] || [];
            return (
              <button
                type="button"
                key={key}
                onClick={() => onSelectDate(date)}
                className={`group flex h-28 flex-col justify-between rounded-3xl border p-3 text-left transition ${
                  sameMonth ? 'border-slate-800 bg-slate-950' : 'border-transparent bg-slate-900/80 text-slate-500'
                } hover:border-slate-700 hover:bg-slate-800`}
              >
                <div className="flex items-center justify-between text-sm">
                  <span className={sameMonth ? 'text-white' : 'text-slate-500'}>{date.getDate()}</span>
                  {formatDateKey(date) === formatDateKey(new Date()) && (
                    <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-950">
                      Today
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {dayEvents.slice(0, 3).map(event => (
                    <span key={event.id} className="rounded-full bg-slate-800 px-2 py-1 text-[11px] text-slate-300">
                      {event.category}
                    </span>
                  ))}
                  {dayEvents.length > 3 && (
                    <span className="text-xs text-slate-400">+{dayEvents.length - 3}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function renderWeekView() {
    const days = getWeekDays(selectedDate);
    return (
      <div className="grid gap-2 rounded-3xl border border-slate-800 bg-slate-900 p-4">
        <div className="grid grid-cols-7 gap-2 text-sm text-slate-300">
          {days.map(date => {
            const key = formatDateKey(date);
            const items = eventMap[key] || [];
            return (
              <button
                type="button"
                key={key}
                onClick={() => onSelectDate(date)}
                className="group rounded-3xl border border-slate-800 bg-slate-950 p-4 text-left transition hover:border-slate-700 hover:bg-slate-800"
              >
                <div className="text-xs uppercase tracking-[0.24em] text-slate-500">{dayNames[date.getDay()]}</div>
                <div className="mt-3 text-xl font-semibold text-white">{date.getDate()}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {items.slice(0, 2).map(item => (
                    <span key={item.id} className="rounded-full bg-slate-800 px-2 py-1 text-[11px] text-slate-300">
                      {item.title}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function renderDayView() {
    const dayKey = formatDateKey(selectedDate);
    const items = eventMap[dayKey] || [];
    return (
      <div className="grid gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-4">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Day schedule</p>
          <h3 className="text-2xl font-semibold text-white">{selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
        </div>
        {items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/60 px-6 py-14 text-center text-slate-400">
            No events on this day.
          </div>
        ) : (
          <div className="grid gap-4">
            {items.map(event => (
              <div key={event.id} className="rounded-3xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-500">{event.category}</p>
                    <h4 className="mt-2 text-lg font-semibold text-white">{event.title}</h4>
                  </div>
                  <span className="rounded-full bg-sky-500/15 px-3 py-1 text-sm text-sky-200">
                    {event.startTime} - {event.endTime}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-300">{event.description || 'No description added.'}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Calendar overview</p>
            <h2 className="text-2xl font-semibold text-white">
              {monthNames[selectedDate.getMonth()]} {selectedDate.getFullYear()}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onDirection('prev')}
              className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => onDirection('next')}
              className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
            >
              Next
            </button>
          </div>
        </div>
      </div>
      {view === 'month' && renderMonthView()}
      {view === 'week' && renderWeekView()}
      {view === 'day' && renderDayView()}
    </div>
  );
}
