from fastapi import APIRouter, Header, HTTPException, Query, Depends
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional

from database import get_db
from db_models import Event, EventRegistration
from models.schemas import EventCreateSchema
import httpx

router = APIRouter(prefix="/eventservice")

SPRING_URL = "http://localhost:8080/"
ROLE_ADMIN = 1
ROLE_ORGANIZER = 2
ROLE_PARTICIPANT = 3
STATUS_ACTIVE = 1

async def get_current_user(token: str):
    async with httpx.AsyncClient() as client:
        response = await client.get(SPRING_URL + "user/uinfo", headers={"Token": token})
    data = response.json()
    if data.get("code") != 200:
        raise HTTPException(status_code=401, detail=data.get("message", "Invalid token"))

    email = data.get("email")
    role = data.get("role")
    status = data.get("status")
    if not email or role is None:
        raise HTTPException(status_code=401, detail="Unable to resolve user email")
    return {"email": email, "role": int(role), "status": int(status)}


def require_event_manager(user: dict):
    if user["status"] != STATUS_ACTIVE:
        raise HTTPException(status_code=403, detail="Account is not active")
    if user["role"] not in (ROLE_ADMIN, ROLE_ORGANIZER):
        raise HTTPException(status_code=403, detail="Only admins and organizers can manage events")


def can_manage_event(user: dict, event: Event):
    return user["role"] == ROLE_ADMIN or (user["role"] == ROLE_ORGANIZER and event.created_by == user["email"])


def event_to_dict(event: Event):
    return {
        "id": event.id,
        "title": event.title,
        "description": event.description,
        "location": event.location,
        "interest": event.interest,
        "start_at": event.start_at.isoformat() if event.start_at else None,
        "end_at": event.end_at.isoformat() if event.end_at else None,
        "created_by": event.created_by,
        "created_at": event.created_at.isoformat() if event.created_at else None,
        "updated_at": event.updated_at.isoformat() if event.updated_at else None,
    }


def registration_to_dict(registration: EventRegistration, event: Optional[Event] = None):
    result = {
        "id": registration.id,
        "event_id": registration.event_id,
        "user_email": registration.user_email,
        "registered_at": registration.registered_at.isoformat() if registration.registered_at else None,
    }
    if event:
        result["event"] = event_to_dict(event)
    return result


@router.post("/events")
async def create_event(event: EventCreateSchema, Token: str = Header(...), db: Session = Depends(get_db)):
    user = await get_current_user(Token)
    require_event_manager(user)
    if event.start_at >= event.end_at:
        raise HTTPException(status_code=400, detail="Event end time must be after start time")

    new_event = Event(
        title=event.title.strip(),
        description=event.description.strip() if event.description else None,
        location=event.location.strip() if event.location else None,
        interest=event.interest.strip() if event.interest else None,
        start_at=event.start_at,
        end_at=event.end_at,
        created_by=user["email"],
    )
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    return {"code": 200, "message": "Event created successfully", "event": event_to_dict(new_event)}


@router.get("/events")
async def list_events(interest: Optional[str] = Query(None), db: Session = Depends(get_db)):
    query = db.query(Event)
    if interest:
        search = f"%{interest.strip().lower()}%"
        query = query.filter(Event.interest.ilike(search) | Event.title.ilike(search) | Event.description.ilike(search))
    events = query.order_by(Event.start_at.asc()).all()
    return {"code": 200, "events": [event_to_dict(event) for event in events]}


@router.get("/events/registrations")
async def my_registrations(Token: str = Header(...), db: Session = Depends(get_db)):
    user = await get_current_user(Token)
    user_email = user["email"]
    registrations = db.query(EventRegistration).filter(EventRegistration.user_email == user_email).order_by(EventRegistration.registered_at.desc()).all()
    results = []
    for registration in registrations:
        event = db.query(Event).filter(Event.id == registration.event_id).first()
        results.append(registration_to_dict(registration, event))
    return {"code": 200, "registrations": results}


@router.get("/events/{event_id}")
async def get_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"code": 200, "event": event_to_dict(event)}


@router.put("/events/{event_id}")
async def update_event(event_id: int, event_data: EventCreateSchema, Token: str = Header(...), db: Session = Depends(get_db)):
    user = await get_current_user(Token)
    require_event_manager(user)
    event = db.query(Event).filter(Event.id == event_id).first()
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    if not can_manage_event(user, event):
        raise HTTPException(status_code=403, detail="You can edit only your own events")
    if event_data.start_at >= event_data.end_at:
        raise HTTPException(status_code=400, detail="Event end time must be after start time")

    event.title = event_data.title.strip()
    event.description = event_data.description.strip() if event_data.description else None
    event.location = event_data.location.strip() if event_data.location else None
    event.interest = event_data.interest.strip() if event_data.interest else None
    event.start_at = event_data.start_at
    event.end_at = event_data.end_at
    event.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(event)
    return {"code": 200, "message": "Event updated successfully", "event": event_to_dict(event)}


@router.delete("/events/{event_id}")
async def delete_event(event_id: int, Token: str = Header(...), db: Session = Depends(get_db)):
    user = await get_current_user(Token)
    require_event_manager(user)
    event = db.query(Event).filter(Event.id == event_id).first()
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    if not can_manage_event(user, event):
        raise HTTPException(status_code=403, detail="You can delete only your own events")

    db.query(EventRegistration).filter(EventRegistration.event_id == event_id).delete()
    db.delete(event)
    db.commit()
    return {"code": 200, "message": "Event deleted successfully"}


@router.post("/events/{event_id}/register")
async def register_event(event_id: int, Token: str = Header(...), db: Session = Depends(get_db)):
    user = await get_current_user(Token)
    if user["role"] != ROLE_PARTICIPANT:
        raise HTTPException(status_code=403, detail="Only participants can RSVP to events")
    user_email = user["email"]
    event = db.query(Event).filter(Event.id == event_id).first()
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    existing = db.query(EventRegistration).filter(
        EventRegistration.event_id == event_id,
        EventRegistration.user_email == user_email
    ).first()
    if existing:
        return {"code": 409, "message": "You are already registered for this event"}

    overlap = db.query(EventRegistration).join(Event, EventRegistration.event_id == Event.id).filter(
        EventRegistration.user_email == user_email,
        Event.id != event_id,
        Event.start_at < event.end_at,
        Event.end_at > event.start_at
    ).first()
    if overlap:
        return {"code": 409, "message": "Schedule conflict: you already have a registered event during this time"}

    registration = EventRegistration(event_id=event_id, user_email=user_email)
    db.add(registration)
    db.commit()
    db.refresh(registration)

    return {"code": 200, "message": "Registered successfully", "registration": registration_to_dict(registration, event)}
