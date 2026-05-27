import { useMemo, useState } from 'react';
import { Button, Card, Input, Select, Text, Title2, Title3 } from '@fluentui/react-components';
import { AddRegular, CalendarMonthRegular, ChevronLeftRegular, ChevronRightRegular, SearchRegular } from '@fluentui/react-icons';
import EventCard from './EventCard.jsx';

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const categories = ['All', 'Meeting', 'Workshop', 'Launch', 'Birthday', 'Personal', 'Health', 'Other'];

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function getMonthCells(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDay.getDay(); i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(new Date(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function getWeekCells(date) {
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());
  return Array.from({ length: 7 }, (_, index) => {
    const next = new Date(start);
    next.setDate(start.getDate() + index);
    return next;
  });
}

function canManageEvent(user, event) {
  return user.role === 'admin' || event.ownerId === user.id;
}

export default function CalendarPage({ user, events, onCreateEvent, onEditEvent, onDeleteEvent, onRsvpEvent }) {
  const [view, setView] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const searchText = `${event.title} ${event.description} ${event.category} ${event.location}`.toLowerCase();
      return searchText.includes(search.toLowerCase()) && (category === 'All' || event.category === category);
    });
  }, [category, events, search]);

  const eventMap = useMemo(() => {
    return filteredEvents.reduce((map, event) => {
      map[event.date] = map[event.date] || [];
      map[event.date].push(event);
      return map;
    }, {});
  }, [filteredEvents]);

  const cells = view === 'week' ? getWeekCells(selectedDate) : getMonthCells(currentDate);
  const selectedEvents = (eventMap[dateKey(selectedDate)] || []).sort((a, b) => a.startTime.localeCompare(b.startTime));
  const heading = view === 'week'
    ? `Week of ${cells[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
    : currentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  function shift(direction) {
    const delta = direction === 'next' ? 1 : -1;
    if (view === 'week') {
      const next = new Date(selectedDate);
      next.setDate(selectedDate.getDate() + delta * 7);
      setSelectedDate(next);
      setCurrentDate(next);
      return;
    }
    const next = new Date(currentDate);
    next.setMonth(currentDate.getMonth() + delta);
    setCurrentDate(next);
  }

  function selectDate(date) {
    setSelectedDate(date);
    setCurrentDate(date);
  }

  return (
    <main className="page-layout">
      <section className="page-hero">
        <div>
          <Text size={300} weight="semibold" className="eyebrow">Calendar</Text>
          <Title2 as="h1">{heading}</Title2>
          <Text size={400}>Switch between month and week views, filter events, and edit your schedule without leaving the calendar.</Text>
        </div>
        {onCreateEvent && user.status !== 'pending' && (
          <Button appearance="primary" size="large" icon={<AddRegular />} onClick={() => onCreateEvent(null, selectedDate)}>New event</Button>
        )}
      </section>

      <section className="calendar-layout">
        <Card className="content-panel calendar-panel">
          <div className="calendar-toolbar">
            <div className="calendar-nav">
              <Button appearance="subtle" icon={<ChevronLeftRegular />} onClick={() => shift('previous')} aria-label="Previous period" />
              <Button appearance="secondary" onClick={() => selectDate(new Date())}>Today</Button>
              <Button appearance="subtle" icon={<ChevronRightRegular />} onClick={() => shift('next')} aria-label="Next period" />
            </div>
            <div className="panel-controls">
              <Input contentBefore={<SearchRegular />} placeholder="Search calendar" value={search} onChange={(_, data) => setSearch(data.value)} />
              <Select value={category} onChange={event => setCategory(event.target.value)} aria-label="Category filter">
                {categories.map(item => <option key={item}>{item}</option>)}
              </Select>
              <Select value={view} onChange={event => setView(event.target.value)} aria-label="Calendar view">
                <option value="month">Month</option>
                <option value="week">Week</option>
              </Select>
            </div>
          </div>

          <div className={`calendar-grid ${view === 'week' ? 'week-view' : ''}`}>
            {dayNames.map(day => <div className="day-heading" key={day}>{day}</div>)}
            {cells.map((date, index) => {
              const key = date ? dateKey(date) : `blank-${index}`;
              const dayEvents = date ? eventMap[key] || [] : [];
              const isSelected = date && dateKey(date) === dateKey(selectedDate);
              const isToday = date && dateKey(date) === dateKey(new Date());
              return (
                <button
                  type="button"
                  key={key}
                  className={`calendar-cell ${!date ? 'empty' : ''} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                  onClick={() => date && selectDate(date)}
                  disabled={!date}
                >
                  {date && (
                    <>
                      <span className="cell-date">{date.getDate()}</span>
                      <div className="cell-events">
                        {dayEvents.slice(0, view === 'week' ? 4 : 2).map(event => (
                          <span key={event.id} style={{ borderLeftColor: event.color }}>{event.title}</span>
                        ))}
                        {dayEvents.length > (view === 'week' ? 4 : 2) && <em>+{dayEvents.length - (view === 'week' ? 4 : 2)} more</em>}
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        <aside className="side-stack">
          <Card className="content-panel">
            <div className="panel-heading compact">
              <div>
                <Title3>{selectedDate.toLocaleDateString(undefined, { weekday: 'long' })}</Title3>
                <Text size={300}>{selectedDate.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</Text>
              </div>
              <CalendarMonthRegular />
            </div>
            {onCreateEvent && user.status !== 'pending' && (
              <Button appearance="primary" icon={<AddRegular />} onClick={() => onCreateEvent(null, selectedDate)}>Add to this day</Button>
            )}
            <div className="event-list compact-list">
              {selectedEvents.length === 0 ? (
                <div className="empty-state"><Text>No events scheduled for this day.</Text></div>
              ) : (
                selectedEvents.map(event => (
                  <EventCard
                    key={event.id}
                    event={event}
                    user={user}
                    compact
                    canManage={canManageEvent(user, event)}
                    onEdit={onEditEvent}
                    onDelete={onDeleteEvent}
                    onRsvp={onRsvpEvent}
                  />
                ))
              )}
            </div>
          </Card>
        </aside>
      </section>
    </main>
  );
}
