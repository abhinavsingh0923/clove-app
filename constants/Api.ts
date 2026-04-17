export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8000/api";

// Switch to true to use mock data instead of real API calls (locally toggleable)
export const USE_MOCK_DATA = false;

export const ENDPOINTS = {
  // ─── Authentication ─────────────────────────────────────────────
  AUTH_LOGIN: `/auth/login/`,
  AUTH_REGISTER: `/auth/register/`,
  AUTH_SOCIAL: `/auth/social/`,
  AUTH_REFRESH: `/auth/refresh/`,
  AUTH_LOGOUT: `/auth/logout/`,
  AUTH_PROFILE: `/auth/profile/`,
  AUTH_USER_PROFILE: `/auth/user-profile/`,
  
  // Password & Recovery
  AUTH_CHANGE_PASSWORD: `/auth/changepassword/`,
  AUTH_SEND_RESET_OTP: `/auth/send-reset-password-otp/`,
  AUTH_VERIFY_RESET_OTP: `/auth/verify-reset-password-otp/`,
  AUTH_RESET_PASSWORD: `/auth/reset-password-with-otp/`,
  
  // Deletion
  AUTH_REQUEST_DELETION_OTP: `/auth/request-account-deletion-otp/`,
  AUTH_DELETE_ACCOUNT: `/auth/delete-account/`,
  AUTH_CANCEL_DELETION: `/auth/cancel-account-deletion/`,
  AUTH_VERIFY: `/auth/token/verify/`,

  // Uniqueness Checks
  AUTH_CHECK_USERNAME: (u: string) => `/auth/check-username-unique/?username=${u}`,
  AUTH_CHECK_EMAIL: (e: string) => `/auth/check-email-unique/?email=${e}`,

  // ─── Events & Participants ──────────────────────────────────────
  EVENTS: `/events/`,
  EVENTS_GUEST: `/events/guest/`,
  EVENTS_UPLOADER: `/events/uploader/`,
  EVENT_DETAIL: (id: string) => `/events/${id}/`,
  
  // Joins
  JOIN_UPLOADER: `/events/join-uploader/`,
  JOIN_GUEST: `/events/join-guest/`,
  
  // Management
  UPLOADER_INVITE_LINK: (id: string) => `/events/${id}/uploader-invite-link/`,
  GUEST_INVITE_LINK: (id: string) => `/events/${id}/guest-invite-link/`,
  PARTICIPANTS: (id: string) => `/events/${id}/participants/`,
  PARTICIPANT_DETAIL: (eventId: string, partId: string) => `/events/${eventId}/participants/${partId}/`,

  // ─── Media & S3 ──────────────────────────────────────────────────
  GENERATE_UPLOAD_URLS: `/generate-upload-urls/`,
  S3_CONFIG: `/config/s3/`,
  S3_LIST: (eventId?: string) => eventId ? `/s3/list/?event_id=${eventId}` : `/s3/list/`,
  S3_DELETE: `/s3/delete/`,

  // ─── Face Recognition ───────────────────────────────────────────
  FACE_REGISTER: `/face/register/`,
  FACE_SEARCH: `/face/search/`,
  FETCH_GUEST_IMAGES: `/fetch-guest-images/`,

  // ─── Invitations (Public) ───────────────────────────────────────
  INVITE_UPLOADER_DETAIL: (token: string) => `/invite/uploader-detail/${token}/`,
  INVITE_GUEST_DETAIL: (token: string) => `/invite/guest-detail/${token}/`,
  INVITE_FINGERPRINT: `/invite/fingerprint/`,
  

  // Deferred Deep Linking
  QR_MATCH: `/qr-match/`,
  INVITE_MATCH: `/invite-match/`,
};

export type EventType = 'wedding' | 'party';
export type UploaderMode = 'selective' | 'open';
export type UploaderStatus = 'pending' | 'approved' | 'rejected';
export type EventStatus = 'active' | 'completed' | 'upcoming';
export type UserRole = 'host' | 'uploader' | 'guest';

export interface CloveEvent {
  id: string;
  name: string;
  date: string;
  event_type: EventType;
  uploader_mode: UploaderMode;
  photo_count: number;
  uploader_count: number;
  guest_count: number;
  cover_photo: string | null;
  role: UserRole;
  status: EventStatus;
  my_photo_count?: number;
  pending_uploader_count?: number;
  invite_link?: string;
  description?: string;
  location?: string;
}

export interface Uploader {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  status: UploaderStatus;
  joined_at: string;
  photo_count: number;
}

export interface EventPhoto {
  id: string;
  s3_key: string;
  url: string;
  uploader_name: string;
  uploaded_at: string;
  width: number;
  height: number;
}

