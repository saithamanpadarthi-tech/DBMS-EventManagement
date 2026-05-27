import { useEffect, useState } from 'react';
import { NavLink, Navigate, useParams } from 'react-router-dom';

const initialLogin = { email: '', password: '' };
const initialSignup = { fullname: '', email: '', password: '', confirmPassword: '' };

export default function AuthPage({ user, onSignIn, onSignUp }) {
  const { mode } = useParams();
  const [loginData, setLoginData] = useState(initialLogin);
  const [signupData, setSignupData] = useState(initialSignup);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setMessage('');
    setLoginData(initialLogin);
    setSignupData(initialSignup);
  }, [mode]);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleLoginChange(event) {
    const { name, value } = event.target;
    setLoginData(prev => ({ ...prev, [name]: value }));
  }

  function handleSignupChange(event) {
    const { name, value } = event.target;
    setSignupData(prev => ({ ...prev, [name]: value }));
  }

  async function handleLogin(e) {
    e.preventDefault();
    const error = onSignIn(loginData);
    if (error) return setMessage(error);
    window.location.replace('/dashboard');
  }

  async function handleSignup(e) {
    e.preventDefault();
    if (signupData.password !== signupData.confirmPassword) {
      return setMessage('Passwords must match.');
    }
    const error = onSignUp({ fullname: signupData.fullname, email: signupData.email, password: signupData.password });
    if (error) return setMessage(error);
    window.location.replace('/dashboard');
  }

  const activeStyle = 'border-slate-200 bg-slate-900 text-white';
  const inactiveStyle = 'border-transparent text-slate-400 hover:text-white';

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 rounded-[2rem] border border-slate-800 bg-slate-900/95 p-6 shadow-soft sm:p-10">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            <div className="space-y-3 text-white">
              <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Event Scheduler</p>
              <h1 className="text-4xl font-semibold sm:text-5xl">Plan your next event with clarity and speed.</h1>
              <p className="max-w-xl text-slate-400">Sign in or create an account to manage events, reminders, calendars, and profile settings with a modern responsive experience.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-950/80 p-4 text-sm text-slate-300">
                <p className="font-semibold text-white">Features</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-400">
                  <li>• Daily, weekly, and monthly calendar views</li>
                  <li>• Event creation, editing, and reminders</li>
                  <li>• Search, filter, and notification panels</li>
                  <li>• Profile and settings management</li>
                </ul>
              </div>
              <div className="rounded-3xl bg-slate-950/80 p-4 text-sm text-slate-300">
                <p className="font-semibold text-white">Quick start</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-400">
                  <li>• Use any email address to sign up</li>
                  <li>• Add or edit events instantly</li>
                  <li>• Track reminders from the dashboard</li>
                  <li>• Customize your profile details</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-800 bg-slate-950 p-6 shadow-soft">
            <div className="mb-6 flex gap-2 rounded-3xl border border-slate-800 bg-slate-900 p-2 text-sm">
              <NavLink to="/auth/login" className={({ isActive }) => `flex-1 rounded-3xl px-4 py-3 text-center ${isActive ? activeStyle : inactiveStyle}`}>
                Login
              </NavLink>
              <NavLink to="/auth/signup" className={({ isActive }) => `flex-1 rounded-3xl px-4 py-3 text-center ${isActive ? activeStyle : inactiveStyle}`}>
                Sign up
              </NavLink>
            </div>
            {message && <div className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{message}</div>}
            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4 pt-4">
                <label className="block text-sm font-medium text-slate-300">Email</label>
                <input
                  name="email"
                  type="email"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-sky-500"
                  placeholder="you@example.com"
                />
                <label className="block text-sm font-medium text-slate-300">Password</label>
                <input
                  name="password"
                  type="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-sky-500"
                  placeholder="Enter your password"
                />
                <button className="w-full rounded-3xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">Sign in</button>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-4 pt-4">
                <label className="block text-sm font-medium text-slate-300">Full name</label>
                <input
                  name="fullname"
                  value={signupData.fullname}
                  onChange={handleSignupChange}
                  className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-sky-500"
                  placeholder="Your full name"
                />
                <label className="block text-sm font-medium text-slate-300">Email</label>
                <input
                  name="email"
                  type="email"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-sky-500"
                  placeholder="you@example.com"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-slate-300">Password</label>
                  <label className="block text-sm font-medium text-slate-300">Confirm password</label>
                  <input
                    name="password"
                    type="password"
                    value={signupData.password}
                    onChange={handleSignupChange}
                    className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-sky-500"
                    placeholder="Create a password"
                  />
                  <input
                    name="confirmPassword"
                    type="password"
                    value={signupData.confirmPassword}
                    onChange={handleSignupChange}
                    className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-sky-500"
                    placeholder="Confirm password"
                  />
                </div>
                <button className="w-full rounded-3xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">Create account</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
