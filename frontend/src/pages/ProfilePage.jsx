import { useState } from 'react';
import { Avatar, Button, Card, Field, Input, MessageBar, MessageBarBody, Select, Text, Title2, Title3 } from '@fluentui/react-components';
import { SaveRegular, SettingsRegular } from '@fluentui/react-icons';

const timezones = ['Asia/Kolkata', 'UTC', 'America/New_York', 'Europe/London', 'Asia/Singapore'];
const titles = ['Event Coordinator', 'Project Manager', 'Team Lead', 'Administrator', 'Guest'];
const roleLabels = { admin: 'Admin', organizer: 'Event Organizer', participant: 'Participant/User' };

export default function ProfilePage({ user, onUpdateUser }) {
  const [profile, setProfile] = useState({
    fullname: user.fullname,
    email: user.email,
    phone: user.phone || '',
    timezone: user.timezone || 'Asia/Kolkata',
    title: user.title || roleLabels[user.role] || 'Participant/User',
    password: '',
  });
  const [message, setMessage] = useState('');

  function updateField(key, value) {
    setProfile(prev => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!profile.fullname.trim() || !profile.email.trim()) {
      setMessage('Please add both your full name and email address.');
      return;
    }
    await onUpdateUser(profile);
    setMessage('Profile settings saved.');
  }

  return (
    <main className="page-layout">
      <section className="page-hero">
        <div>
          <Text size={300} weight="semibold" className="eyebrow">Settings</Text>
          <Title2 as="h1">Profile and preferences</Title2>
          <Text size={400}>Manage account details, role context, timezone, and secure access settings.</Text>
        </div>
      </section>

      <section className="profile-layout">
        <Card className="content-panel profile-panel">
          <div className="profile-identity">
            <Avatar name={user.fullname} color="colorful" size={96} />
            <div>
              <Title3>{user.fullname}</Title3>
              <Text>{user.email}</Text>
              <Text size={300}>{roleLabels[user.role]} - {profile.title}</Text>
            </div>
          </div>
          <div className="settings-list">
            <div><SettingsRegular /><Text>Calendar timezone: {profile.timezone}</Text></div>
            <div><SettingsRegular /><Text>Notifications: enabled for reminders</Text></div>
            <div><SettingsRegular /><Text>Theme: stored locally for this browser</Text></div>
          </div>
        </Card>

        <Card className="content-panel">
          <form className="settings-form" onSubmit={handleSubmit}>
            <Title3>Account details</Title3>
            {message && (
              <MessageBar intent="success">
                <MessageBarBody>{message}</MessageBarBody>
              </MessageBar>
            )}
            <div className="form-grid">
              <Field label="Full name" required>
                <Input value={profile.fullname} onChange={(_, data) => updateField('fullname', data.value)} />
              </Field>
              <Field label="Email address" required>
                <Input type="email" value={profile.email} onChange={(_, data) => updateField('email', data.value)} />
              </Field>
            </div>
            <Field label="Phone">
              <Input value={profile.phone} onChange={(_, data) => updateField('phone', data.value)} placeholder="Optional phone number" />
            </Field>
            <div className="form-grid">
              <Field label="Timezone">
                <Select value={profile.timezone} onChange={event => updateField('timezone', event.target.value)}>
                  {timezones.map(timezone => <option key={timezone}>{timezone}</option>)}
                </Select>
              </Field>
              <Field label="Title">
                <Select value={profile.title} onChange={event => updateField('title', event.target.value)}>
                  {titles.map(title => <option key={title}>{title}</option>)}
                </Select>
              </Field>
            </div>
            <Field label="New password">
              <Input type="password" value={profile.password} onChange={(_, data) => updateField('password', data.value)} placeholder="Leave blank to keep current password" />
            </Field>
            <Button appearance="primary" icon={<SaveRegular />} type="submit">Save profile</Button>
          </form>
        </Card>
      </section>
    </main>
  );
}
