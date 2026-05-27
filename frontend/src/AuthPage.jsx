import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button, Card, Checkbox, Field, Input, MessageBar, MessageBarBody, Radio, RadioGroup, Text, Title1 } from '@fluentui/react-components';
import { CalendarLtrRegular, LockClosedRegular, MailRegular, PersonRegular } from '@fluentui/react-icons';

const initialLogin = { email: '', password: '' };
const initialSignup = { fullname: '', email: '', password: '', confirmPassword: '', role: 'participant' };

export default function AuthPage({ user, onSignIn, onSignUp }) {
  const { mode } = useParams();
  const navigate = useNavigate();
  const normalizedMode = mode === 'signup' ? 'register' : mode;
  const isValidMode = normalizedMode === 'login' || normalizedMode === 'register';
  const isSignup = normalizedMode === 'register';
  const [loginData, setLoginData] = useState(initialLogin);
  const [signupData, setSignupData] = useState(initialSignup);
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;
  if (!isValidMode) return <Navigate to="/auth/login" replace />;

  function resetAuthState() {
    setLoginData(initialLogin);
    setSignupData(initialSignup);
    setMessage('');
    setShowPassword(false);
  }

  async function handleLogin(event) {
    event.preventDefault();
    setIsSubmitting(true);
    const error = await onSignIn(loginData);
    setIsSubmitting(false);
    if (error) {
      setMessage(error);
      return;
    }
    navigate('/dashboard');
  }

  async function handleSignup(event) {
    event.preventDefault();
    if (signupData.password !== signupData.confirmPassword) {
      setMessage('Passwords must match.');
      return;
    }
    setIsSubmitting(true);
    const error = await onSignUp(signupData);
    setIsSubmitting(false);
    if (error) {
      setMessage(error);
      return;
    }
    navigate('/dashboard');
  }

  const form = isSignup ? signupData : loginData;
  const setForm = isSignup ? setSignupData : setLoginData;

  function updateField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  return (
    <main className="auth-layout">
      <section className="auth-hero" aria-label="Event scheduler overview">
        <div className="brand-lockup">
          <span className="brand-mark"><CalendarLtrRegular /></span>
          <span>Deepak Event Management</span>
        </div>
        <Title1 as="h1">Schedule work, people, and reminders with Microsoft-style clarity.</Title1>
        <Text size={400}>
          A responsive calendar workspace with dashboard metrics, searchable events, reminders, profile settings, and Teams-inspired navigation.
        </Text>
        <div className="auth-preview">
          <div className="preview-toolbar">
            <span />
            <span />
            <span />
          </div>
          <div className="preview-grid">
            <div className="preview-main">
              <div className="preview-row strong" />
              <div className="preview-calendar">
                {Array.from({ length: 28 }, (_, index) => (
                  <span key={index} className={index === 10 || index === 17 || index === 23 ? 'active' : ''} />
                ))}
              </div>
            </div>
            <div className="preview-side">
              <div />
              <div />
              <div />
            </div>
          </div>
        </div>
      </section>

      <Card className="auth-card">
        <div className="auth-card-header">
          <Text weight="semibold" size={500}>{isSignup ? 'Create account' : 'Sign in'}</Text>
          <Text size={300}>{isSignup ? 'Start coordinating your calendar.' : 'Welcome back to your schedule.'}</Text>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <Link className={!isSignup ? 'active' : ''} to="/auth/login" onClick={resetAuthState}>Sign in</Link>
          <Link className={isSignup ? 'active' : ''} to="/auth/register" onClick={resetAuthState}>Register</Link>
        </div>

        {message && (
          <MessageBar intent="error">
            <MessageBarBody>{message}</MessageBarBody>
          </MessageBar>
        )}

        <form className="auth-form" onSubmit={isSignup ? handleSignup : handleLogin}>
          {isSignup && (
            <Field label="Full name" required>
              <Input required autoComplete="name" contentBefore={<PersonRegular />} value={form.fullname} onChange={(_, data) => updateField('fullname', data.value)} placeholder="Avery Stone" />
            </Field>
          )}
          <Field label="Email" required>
            <Input required type="email" autoComplete="email" contentBefore={<MailRegular />} value={form.email} onChange={(_, data) => updateField('email', data.value)} placeholder="avery@contoso.com" />
          </Field>
          <Field label="Password" required>
            <Input required type={showPassword ? 'text' : 'password'} autoComplete={isSignup ? 'new-password' : 'current-password'} contentBefore={<LockClosedRegular />} value={form.password} onChange={(_, data) => updateField('password', data.value)} placeholder="Enter password" />
          </Field>
          {isSignup && (
            <Field label="Confirm password" required>
              <Input required type={showPassword ? 'text' : 'password'} autoComplete="new-password" contentBefore={<LockClosedRegular />} value={form.confirmPassword} onChange={(_, data) => updateField('confirmPassword', data.value)} placeholder="Confirm password" />
            </Field>
          )}
          {isSignup && (
            <Field label="Role" required>
              <RadioGroup value={form.role} onChange={(_, data) => updateField('role', data.value)} className="role-picker">
                <Radio value="participant" label="Participant/User" />
                <Radio value="organizer" label="Event Organizer" />
                <Radio value="admin" label="Admin" />
              </RadioGroup>
            </Field>
          )}
          <Checkbox checked={showPassword} onChange={(_, data) => setShowPassword(Boolean(data.checked))} label="Show password" />
          <Button appearance="primary" type="submit" size="large" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'}
          </Button>
        </form>
      </Card>
    </main>
  );
}
