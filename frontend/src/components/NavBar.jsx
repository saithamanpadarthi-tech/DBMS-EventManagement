import { NavLink } from 'react-router-dom';
import { Avatar, Button, Menu, MenuItem, MenuList, MenuPopover, MenuTrigger, Text } from '@fluentui/react-components';
import {
  AddRegular,
  CalendarLtrRegular,
  CalendarMonthRegular,
  HomeRegular,
  PersonSettingsRegular,
  SignOutRegular,
  WeatherMoonRegular,
  WeatherSunnyRegular,
} from '@fluentui/react-icons';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: <HomeRegular /> },
  { to: '/calendar', label: 'Calendar', icon: <CalendarMonthRegular /> },
  { to: '/profile', label: 'Profile', icon: <PersonSettingsRegular /> },
];

export default function NavBar({ user, isDark, onToggleTheme, onLogout, onCreateEvent }) {
  return (
    <header className="app-nav">
      <div className="nav-brand">
        <span className="brand-mark"><CalendarLtrRegular /></span>
        <div>
          <Text weight="semibold">EventFlow</Text>
          <Text size={200}>Microsoft Fluent scheduler</Text>
        </div>
      </div>

      <nav className="nav-links" aria-label="Primary navigation">
        {links.map(link => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? 'active' : '')}>
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="nav-actions">
        {onCreateEvent && <Button appearance="primary" icon={<AddRegular />} onClick={onCreateEvent}>New</Button>}
        <Button appearance="subtle" icon={isDark ? <WeatherSunnyRegular /> : <WeatherMoonRegular />} onClick={onToggleTheme} aria-label="Toggle theme" />
        <Menu>
          <MenuTrigger disableButtonEnhancement>
            <Button appearance="subtle" className="avatar-button">
              <Avatar name={user.fullname} color="colorful" />
            </Button>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem disabled>{user.fullname}</MenuItem>
              <MenuItem icon={<PersonSettingsRegular />}>Profile settings</MenuItem>
              <MenuItem icon={<SignOutRegular />} onClick={onLogout}>Sign out</MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
      </div>
    </header>
  );
}
