import { useMemo, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Field,
  Input,
  Select,
  Switch,
  Textarea,
} from '@fluentui/react-components';

const categories = ['Meeting', 'Workshop', 'Launch', 'Birthday', 'Personal', 'Health', 'Other'];
const colors = ['#0f6cbd', '#6264a7', '#107c10', '#d13438', '#ca5010', '#8764b8'];

function toDateInput(date) {
  const value = date instanceof Date ? date : new Date(date);
  return Number.isNaN(value.getTime()) ? new Date().toISOString().slice(0, 10) : value.toISOString().slice(0, 10);
}

function EventModalForm({ event, selectedDate, onClose, onSave }) {
  const initialState = useMemo(
    () => ({
      title: event?.title || '',
      description: event?.description || '',
      date: event?.date || toDateInput(selectedDate),
      startTime: event?.startTime || '09:00',
      endTime: event?.endTime || '10:00',
      category: event?.category || 'Meeting',
      location: event?.location || 'Teams meeting',
      reminder: event?.reminder ?? 15,
      color: event?.color || colors[0],
    }),
    [event, selectedDate],
  );

  const [form, setForm] = useState(initialState);
  const [error, setError] = useState('');

  function updateField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  function handleSubmit() {
    if (!form.title.trim()) {
      setError('Event title is required.');
      return;
    }
    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.');
      return;
    }
    onSave({ ...event, ...form, title: form.title.trim(), description: form.description.trim(), reminder: Number(form.reminder) });
    onClose();
  }

  return (
    <DialogSurface className="event-dialog">
      <DialogBody>
        <DialogTitle>{event ? 'Edit event' : 'Create event'}</DialogTitle>
        <DialogContent>
          <div className="event-form">
            {error && <div className="inline-alert">{error}</div>}
            <Field label="Title" required>
              <Input value={form.title} onChange={(_, data) => updateField('title', data.value)} placeholder="Planning sync" />
            </Field>
            <Field label="Description">
              <Textarea value={form.description} onChange={(_, data) => updateField('description', data.value)} placeholder="Agenda, links, or preparation notes" resize="vertical" />
            </Field>
            <div className="form-grid">
              <Field label="Date" required>
                <Input type="date" value={form.date} onChange={(_, data) => updateField('date', data.value)} />
              </Field>
              <Field label="Category">
                <Select value={form.category} onChange={event => updateField('category', event.target.value)}>
                  {categories.map(category => <option key={category}>{category}</option>)}
                </Select>
              </Field>
            </div>
            <div className="form-grid">
              <Field label="Start time" required>
                <Input type="time" value={form.startTime} onChange={(_, data) => updateField('startTime', data.value)} />
              </Field>
              <Field label="End time" required>
                <Input type="time" value={form.endTime} onChange={(_, data) => updateField('endTime', data.value)} />
              </Field>
            </div>
            <div className="form-grid">
              <Field label="Location">
                <Input value={form.location} onChange={(_, data) => updateField('location', data.value)} placeholder="Teams meeting" />
              </Field>
              <Field label="Reminder">
                <Select value={String(form.reminder)} onChange={event => updateField('reminder', event.target.value)}>
                  <option value="0">No reminder</option>
                  <option value="5">5 minutes before</option>
                  <option value="15">15 minutes before</option>
                  <option value="30">30 minutes before</option>
                  <option value="60">1 hour before</option>
                </Select>
              </Field>
            </div>
            <Field label="Color">
              <div className="color-picker">
                {colors.map(color => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Use ${color}`}
                    className={form.color === color ? 'selected' : ''}
                    style={{ background: color }}
                    onClick={() => updateField('color', color)}
                  />
                ))}
              </div>
            </Field>
            <Switch checked={Number(form.reminder) > 0} onChange={(_, data) => updateField('reminder', data.checked ? 15 : 0)} label="Send reminder notification" />
          </div>
        </DialogContent>
        <DialogActions>
          <Button appearance="secondary" onClick={onClose}>Cancel</Button>
          <Button appearance="primary" onClick={handleSubmit}>{event ? 'Save changes' : 'Create event'}</Button>
        </DialogActions>
      </DialogBody>
    </DialogSurface>
  );
}

export default function EventModal({ open, event, selectedDate, onClose, onSave }) {
  const formKey = `${event?.id || 'new'}-${toDateInput(selectedDate)}-${open}`;

  return (
    <Dialog open={open} onOpenChange={(_, data) => !data.open && onClose()}>
      <EventModalForm key={formKey} event={event} selectedDate={selectedDate} onClose={onClose} onSave={onSave} />
    </Dialog>
  );
}
