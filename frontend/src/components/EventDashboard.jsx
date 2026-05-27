import React, { useEffect, useMemo, useState } from 'react';
import './EventDashboard.css';
import { apibaseurl, callApi } from '../lib';

const initialEvent = {
    title: '',
    description: '',
    location: '',
    interest: '',
    start_at: '',
    end_at: ''
};

const EventDashboard = () => {
    const [events, setEvents] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [formData, setFormData] = useState(initialEvent);
    const [filter, setFilter] = useState('');
    const [message, setMessage] = useState('');
    const [isProgress, setIsProgress] = useState(false);

    useEffect(() => {
        loadEvents();
        loadRegistrations();
    }, []);

    const token = localStorage.getItem('token');
    if (!token) {
        return <div className='event-dashboard'>Please sign in to manage events.</div>;
    }

    const registeredEventIds = useMemo(() => registrations.map((r) => r.event?.id), [registrations]);
    const groupedEvents = useMemo(() => {
        const groups = {};
        events.forEach((event) => {
            const dateKey = event.start_at?.slice(0, 10) || 'Unscheduled';
            groups[dateKey] = groups[dateKey] || [];
            groups[dateKey].push(event);
        });
        return groups;
    }, [events]);

    function apiCall(method, url, data, handler) {
        setIsProgress(true);
        callApi(method, url, data, null, handler, token);
    }

    function loadEvents(interest = filter) {
        const url = `${apibaseurl}/eventservice/events${interest ? `?interest=${encodeURIComponent(interest)}` : ''}`;
        apiCall('GET', url, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) {
                setEvents(res.events || []);
                setMessage('');
            } else {
                setMessage(res.message || 'Unable to load events');
            }
        });
    }

    function loadRegistrations() {
        apiCall('GET', `${apibaseurl}/eventservice/events/registrations`, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) {
                setRegistrations(res.registrations || []);
            } else {
                setMessage(res.message || 'Unable to load your registrations');
            }
        });
    }

    function handleInput(event) {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }

    function validateEvent() {
        if (!formData.title.trim()) return 'Event title is required';
        if (!formData.start_at) return 'Start date and time are required';
        if (!formData.end_at) return 'End date and time are required';
        if (new Date(formData.start_at) >= new Date(formData.end_at)) return 'End time must be after start time';
        return '';
    }

    function createEvent() {
        const error = validateEvent();
        if (error) {
            setMessage(error);
            return;
        }
        apiCall('POST', `${apibaseurl}/eventservice/events`, {
            ...formData,
            start_at: new Date(formData.start_at).toISOString(),
            end_at: new Date(formData.end_at).toISOString()
        }, (res) => {
            setIsProgress(false);
            if (res.code === 200) {
                setMessage('Event created successfully');
                setFormData(initialEvent);
                loadEvents();
            } else {
                setMessage(res.message || 'Unable to create event');
            }
        });
    }

    function registerEvent(eventId) {
        apiCall('POST', `${apibaseurl}/eventservice/events/${eventId}/register`, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) {
                setMessage('You have been registered for the event');
                loadRegistrations();
            } else {
                setMessage(res.message || 'Unable to register for this event');
            }
        });
    }

    return (
        <div className='event-dashboard'>
            <div className='event-header'>
                <div>
                    <h2>Event Scheduler</h2>
                    <p>Plan events, discover interest-based sessions, and register with conflict-aware scheduling.</p>
                </div>
                <div className='event-filter'>
                    <input
                        type='text'
                        placeholder='Discover by interest or keyword'
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                    <button onClick={() => loadEvents()}>Search</button>
                </div>
            </div>

            <div className='event-grid'>
                <div className='event-panel'>
                    <div className='panel-title'>Create Event</div>
                    <div className='panel-body'>
                        <label>Title</label>
                        <input name='title' value={formData.title} onChange={handleInput} />

                        <label>Description</label>
                        <textarea name='description' value={formData.description} onChange={handleInput} />

                        <label>Location</label>
                        <input name='location' value={formData.location} onChange={handleInput} />

                        <label>Interests (comma separated)</label>
                        <input name='interest' value={formData.interest} onChange={handleInput} />

                        <div className='datetime-row'>
                            <div>
                                <label>Start</label>
                                <input type='datetime-local' name='start_at' value={formData.start_at} onChange={handleInput} />
                            </div>
                            <div>
                                <label>End</label>
                                <input type='datetime-local' name='end_at' value={formData.end_at} onChange={handleInput} />
                            </div>
                        </div>

                        <button className='primary' onClick={createEvent}>Create Event</button>
                        {message && <div className='message'>{message}</div>}
                    </div>
                </div>

                <div className='event-panel event-list-panel'>
                    <div className='panel-title'>Upcoming Events</div>
                    <div className='panel-body'>
                        {Object.keys(groupedEvents).length === 0 && <div className='empty-state'>No events found.</div>}
                        {Object.entries(groupedEvents).map(([date, dayEvents]) => (
                            <div key={date} className='day-group'>
                                <div className='day-label'>{new Date(date).toLocaleDateString()}</div>
                                {dayEvents.map((event) => (
                                    <div className='event-card' key={event.id}>
                                        <div className='event-details'>
                                            <div className='event-title'>{event.title}</div>
                                            <div className='event-meta'>
                                                {new Date(event.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(event.end_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            <div className='event-meta'>{event.location || 'No location'} · {event.interest || 'General'}</div>
                                            <div className='event-description'>{event.description}</div>
                                        </div>
                                        <button
                                            className={registeredEventIds.includes(event.id) ? 'secondary disabled' : 'primary'}
                                            disabled={registeredEventIds.includes(event.id)}
                                            onClick={() => registerEvent(event.id)}
                                        >
                                            {registeredEventIds.includes(event.id) ? 'Registered' : 'Register'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className='event-panel registration-panel'>
                <div className='panel-title'>My Schedule</div>
                <div className='panel-body'>
                    {registrations.length === 0 && <div className='empty-state'>No registered events yet.</div>}
                    {registrations.map((registration) => (
                        <div key={registration.id} className='registration-card'>
                            <div>
                                <div className='event-title'>{registration.event?.title}</div>
                                <div className='event-meta'>{registration.event?.interest || 'General'} · {registration.event?.location || 'No location'}</div>
                            </div>
                            <div className='event-meta'>Registered on {new Date(registration.registered_at).toLocaleDateString()}</div>
                        </div>
                    ))}
                </div>
            </div>

            {isProgress && <div className='spinner'>Loading...</div>}
        </div>
    );
};

export default EventDashboard;
