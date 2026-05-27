import { Badge, Button, Card, Menu, MenuItem, MenuList, MenuPopover, MenuTrigger, Text } from '@fluentui/react-components';
import { CheckmarkCircleRegular, DeleteRegular, EditRegular, MoreHorizontalRegular } from '@fluentui/react-icons';

export default function EventCard({ event, user, compact = false, canManage = true, onEdit, onDelete, onRsvp }) {
  const isParticipant = user?.role === 'participant';
  const isJoined = Boolean(user && event.attendees?.includes(user.id));

  return (
    <Card className={`event-card ${compact ? 'is-compact' : ''}`} style={{ borderLeftColor: event.color }}>
      <div className="event-card-main">
        <div>
          <div className="event-card-heading">
            <span className="event-dot" style={{ background: event.color }} />
            <Text weight="semibold">{event.title}</Text>
          </div>
          <Text size={200} className="muted-text">{event.date} at {event.startTime} - {event.endTime}</Text>
        </div>
        {canManage ? (
          <Menu>
            <MenuTrigger disableButtonEnhancement>
              <Button appearance="subtle" icon={<MoreHorizontalRegular />} aria-label={`More options for ${event.title}`} />
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                <MenuItem icon={<EditRegular />} onClick={() => onEdit(event)}>Edit</MenuItem>
                <MenuItem icon={<DeleteRegular />} onClick={() => onDelete(event.id)}>Delete</MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
        ) : isParticipant ? (
          <Button appearance={isJoined ? 'secondary' : 'primary'} icon={<CheckmarkCircleRegular />} onClick={() => onRsvp(event.id)}>
            {isJoined ? 'Joined' : 'RSVP'}
          </Button>
        ) : null}
      </div>
      {!compact && event.description && <Text size={300} className="event-card-description">{event.description}</Text>}
      <div className="event-card-meta">
        <Badge appearance="tint">{event.category}</Badge>
        <Text size={200}>{event.location || 'No location'}</Text>
        {Number(event.reminder) > 0 && <Text size={200}>{event.reminder} min reminder</Text>}
        {event.attendees?.length > 0 && <Text size={200}>{event.attendees.length} attending</Text>}
      </div>
    </Card>
  );
}
