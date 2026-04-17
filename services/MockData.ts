/**
 * Mock Data Service
 * Used when USE_MOCK_DATA = true in Api.ts.
 * Provides realistic fake data for all Clove screens during development.
 */

import { CloveEvent, Uploader, EventPhoto } from '../constants/Api';

// ─── Mock Current User ─────────────────────────────────────────────────────

export const MOCK_USER = {
  id: 'u1',
  name: 'Aryan Singh',
  email: 'aryan@clove.app',
  avatar: null,
  has_selfie: true,
};

// ─── Mock Events ──────────────────────────────────────────────────────────

export const MOCK_EVENTS: CloveEvent[] = [
  {
    id: 'evt_001',
    name: 'Priya & Rahul Wedding',
    date: '2026-04-15',
    event_type: 'wedding',
    uploader_mode: 'selective',
    photo_count: 847,
    uploader_count: 3,
    guest_count: 245,
    cover_photo: null,
    role: 'host',
    status: 'upcoming',
    pending_uploader_count: 1,
    invite_link: 'https://clove.app/invite/abc123',
  },
  {
    id: 'evt_002',
    name: 'New Year Bash 2026',
    date: '2026-01-01',
    event_type: 'party',
    uploader_mode: 'open',
    photo_count: 312,
    uploader_count: 0,
    guest_count: 89,
    cover_photo: null,
    role: 'host',
    status: 'completed',
  },
  {
    id: 'evt_003',
    name: 'Ananya\'s Birthday Bash',
    date: '2026-03-22',
    event_type: 'party',
    uploader_mode: 'open',
    photo_count: 156,
    uploader_count: 0,
    guest_count: 34,
    cover_photo: null,
    role: 'guest',
    status: 'completed',
    my_photo_count: 12,
  },
  {
    id: 'evt_004',
    name: 'Dev & Shreya Reception',
    date: '2026-05-20',
    event_type: 'wedding',
    uploader_mode: 'selective',
    photo_count: 0,
    uploader_count: 0,
    guest_count: 300,
    cover_photo: null,
    role: 'host',
    status: 'upcoming',
    pending_uploader_count: 2,
    invite_link: 'https://clove.app/invite/xyz789',
  },
  {
    id: 'evt_005',
    name: 'Rohan\'s Farewell Party',
    date: '2026-02-14',
    event_type: 'party',
    uploader_mode: 'open',
    photo_count: 74,
    uploader_count: 0,
    guest_count: 22,
    cover_photo: null,
    role: 'guest',
    status: 'completed',
    my_photo_count: 5,
  },
  {
    id: 'evt_006',
    name: 'Corporate Gala 2026',
    date: '2026-06-12',
    event_type: 'party',
    uploader_mode: 'selective',
    photo_count: 45,
    uploader_count: 2,
    guest_count: 500,
    cover_photo: null,
    role: 'uploader',
    status: 'upcoming',
  },
];

export const MOCK_HOSTED_EVENTS = MOCK_EVENTS.filter(e => e.role === 'host');
export const MOCK_ATTENDED_EVENTS = MOCK_EVENTS.filter(e => e.role === 'guest');
export const MOCK_UPLOADER_EVENTS = MOCK_EVENTS.filter(e => e.role === 'uploader');

// ─── Mock Uploaders ───────────────────────────────────────────────────────

export const MOCK_UPLOADERS: Record<string, Uploader[]> = {
  evt_001: [
    {
      id: 'u2',
      name: 'Kavya Photography',
      email: 'kavya@studio.in',
      avatar: null,
      status: 'approved',
      joined_at: '2026-04-01T10:00:00Z',
      photo_count: 342,
    },
    {
      id: 'u3',
      name: 'Vikram Lens',
      email: 'vikram@lens.co',
      avatar: null,
      status: 'approved',
      joined_at: '2026-04-01T11:30:00Z',
      photo_count: 505,
    },
    {
      id: 'u4',
      name: 'Meena Clicks',
      email: 'meena@clicks.com',
      avatar: null,
      status: 'pending',
      joined_at: '2026-04-02T09:00:00Z',
      photo_count: 0,
    },
  ],
  evt_004: [
    {
      id: 'u5',
      name: 'Rahul Studio',
      email: 'rahul@studio.in',
      avatar: null,
      status: 'pending',
      joined_at: '2026-05-10T08:00:00Z',
      photo_count: 0,
    },
    {
      id: 'u6',
      name: 'Asha Captures',
      email: 'asha@cap.com',
      avatar: null,
      status: 'pending',
      joined_at: '2026-05-11T09:30:00Z',
      photo_count: 0,
    },
  ],
};

// ─── Mock Invite Details ──────────────────────────────────────────────────

export const MOCK_INVITES: Record<string, { event: CloveEvent; token: string }> = {
  abc123: {
    token: 'abc123',
    event: MOCK_EVENTS[0],
  },
  xyz789: {
    token: 'xyz789',
    event: MOCK_EVENTS[3],
  },
};

// ─── Mock Photos ──────────────────────────────────────────────────────────

// Placeholder colored blocks since no real S3 images available
const PHOTO_COLORS = [
  '#1e1b4b', '#312e81', '#4c1d95', '#831843',
  '#1e3a5f', '#064e3b', '#422006', '#1a1a2e',
];

export function getMockPhotos(eventId: string, count: number = 20): EventPhoto[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `photo_${eventId}_${i}`,
    s3_key: `events/${eventId}/photo_${i}.jpg`,
    url: `https://picsum.photos/seed/${eventId}${i}/400/600`,
    uploader_name: i % 3 === 0 ? 'Kavya Photography' : i % 3 === 1 ? 'Vikram Lens' : 'Aryan Singh',
    uploaded_at: new Date(Date.now() - i * 3600000).toISOString(),
    width: 400,
    height: 600,
  }));
}

export function getMockMyPhotos(eventId: string, count: number = 8): EventPhoto[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `myphoto_${eventId}_${i}`,
    s3_key: `events/${eventId}/match_${i}.jpg`,
    url: `https://picsum.photos/seed/me${eventId}${i}/400/600`,
    uploader_name: 'Face Match',
    uploaded_at: new Date(Date.now() - i * 7200000).toISOString(),
    width: 400,
    height: 600,
  }));
}
// ─── Mock Notifications ──────────────────────────────────────────────────

// The Notification interface is now imported from ../constants/Api

export const MOCK_NOTIFICATIONS: any[] = [
  {
    id: 'n1',
    type: 'photo',
    title: 'New Photos Found!',
    message: 'We found 12 new photos of you from Priya & Rahul Wedding.',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    is_read: false,
    extra_data: { eventId: 'evt_001' }
  },
  {
    id: 'n2',
    type: 'uploader',
    title: 'Uploader Request',
    message: 'Meena Clicks has requested to join Dev & Shreya Reception.',
    timestamp: new Date(Date.now() - 1000 * 3600 * 2).toISOString(),
    created_at: new Date(Date.now() - 1000 * 3600 * 2).toISOString(),
    is_read: false,
    extra_data: { eventId: 'evt_004' }
  },
  {
    id: 'n3',
    type: 'invite',
    title: 'Event Invitation',
    message: 'You have been invited to join Ananya\'s Birthday Bash.',
    timestamp: new Date(Date.now() - 1000 * 3600 * 24).toISOString(),
    created_at: new Date(Date.now() - 1000 * 3600 * 24).toISOString(),
    is_read: true,
    extra_data: { eventId: 'evt_003' }
  },
  {
    id: 'n4',
    type: 'system',
    title: 'App Updated',
    message: 'Project Clove v1.1 is now available with premium calendar pickers!',
    timestamp: new Date(Date.now() - 1000 * 3600 * 48).toISOString(),
    created_at: new Date(Date.now() - 1000 * 3600 * 48).toISOString(),
    is_read: true
  }
];
