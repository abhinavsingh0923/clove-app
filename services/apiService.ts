import axios from "axios";
import { API_BASE_URL, ENDPOINTS } from "../constants/Api";
import { useAuthStore } from "../store/authStore";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// ─── 1. Authentication ───────────────────────────────────────────────
export const authApi = {
  login: (data: any) => api.post(ENDPOINTS.AUTH_LOGIN, data),
  register: (data: any) => api.post(ENDPOINTS.AUTH_REGISTER, data),
  socialAuth: (data: { provider: 'google' | 'apple', token: string }) => 
    api.post(ENDPOINTS.AUTH_SOCIAL, data),
  refresh: (refreshToken: string) => 
    api.post(ENDPOINTS.AUTH_REFRESH, { refresh: refreshToken }),
  logout: (refreshToken: string) => 
    api.post(ENDPOINTS.AUTH_LOGOUT, { refresh: refreshToken }),
  getProfile: () => api.get(ENDPOINTS.AUTH_PROFILE),
  updateProfile: (data: { username?: string; first_name?: string; last_name?: string }) => 
    api.patch(ENDPOINTS.AUTH_USER_PROFILE, data),
  
  // Account Management & Recovery
  changePassword: (data: any) => api.post(ENDPOINTS.AUTH_CHANGE_PASSWORD, data),
  sendResetOTP: (email: string) => api.post(ENDPOINTS.AUTH_SEND_RESET_OTP, { email }),
  verifyResetOTP: (email: string, otp: string) => 
    api.post(ENDPOINTS.AUTH_VERIFY_RESET_OTP, { email, otp }),
  resetPassword: (data: any) => api.post(ENDPOINTS.AUTH_RESET_PASSWORD, data),
  
  // Deletion Workflow
  requestDeletionOTP: (password: string) => 
    api.post(ENDPOINTS.AUTH_REQUEST_DELETION_OTP, { password }),
  deleteAccount: (otp: string) => 
    api.post(ENDPOINTS.AUTH_DELETE_ACCOUNT, { otp }),
  cancelDeletion: () => api.post(ENDPOINTS.AUTH_CANCEL_DELETION),

  // Uniqueness
  checkUsernameUnique: (username: string) => 
    api.get(ENDPOINTS.AUTH_CHECK_USERNAME(username)),
  checkEmailUnique: (email: string) => 
    api.get(ENDPOINTS.AUTH_CHECK_EMAIL(email)),
  verifyToken: (token: string) => api.post(ENDPOINTS.AUTH_VERIFY, { token }),
};

// ─── 2. Events & Participants ────────────────────────────────────────
export const eventApi = {
  listMyEvents: () => api.get(ENDPOINTS.EVENTS),
  listJoinedEvents: () => api.get(ENDPOINTS.EVENTS_GUEST),
  listUploaderEvents: () => api.get(ENDPOINTS.EVENTS_UPLOADER),
  
  getEvent: (id: string) => api.get(ENDPOINTS.EVENT_DETAIL(id)),
  createEvent: (data: any) => api.post(ENDPOINTS.EVENTS, data),
  updateEvent: (id: string, data: any) => api.patch(ENDPOINTS.EVENT_DETAIL(id), data),
  deleteEvent: (id: string) => api.delete(ENDPOINTS.EVENT_DETAIL(id)),
  
  getUploaderInviteLink: (id: string) => api.get(ENDPOINTS.UPLOADER_INVITE_LINK(id)),
  getGuestInviteLink: (id: string) => api.get(ENDPOINTS.GUEST_INVITE_LINK(id)),
  listParticipants: (eventId: string) => 
    api.get(ENDPOINTS.PARTICIPANTS(eventId)),
  updateParticipantStatus: (eventId: string, participantId: string, status: string) => 
    api.patch(ENDPOINTS.PARTICIPANT_DETAIL(eventId, participantId), { status }),
  deleteParticipant: (eventId: string, participantId: string) => 
    api.delete(ENDPOINTS.PARTICIPANT_DETAIL(eventId, participantId)),
};

// ─── 3. Media & S3 ──────────────────────────────────────────────────
export const mediaApi = {
  generateUploadUrls: (files: { filename: string, contentType: string }[], eventId?: string) => 
    api.post(ENDPOINTS.GENERATE_UPLOAD_URLS, { files, event_id: eventId }),
  getConfig: () => api.get(ENDPOINTS.S3_CONFIG),
  listMedia: (eventId?: string) => api.get(ENDPOINTS.S3_LIST(eventId)),
  deleteMedia: (keys: string[]) => api.delete(ENDPOINTS.S3_DELETE, { data: { keys } }),
  
  // Face Recognition
  registerFace: (selfieUri: string) => {
    const formData = new FormData();
    // @ts-ignore
    formData.append('selfie', {
      uri: selfieUri,
      name: 'selfie.jpg',
      type: 'image/jpeg',
    });
    return api.post(ENDPOINTS.FACE_REGISTER, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  searchFaces: (selfieUri: string) => {
    const formData = new FormData();
    // @ts-ignore
    formData.append('selfie', {
      uri: selfieUri,
      name: 'selfie.jpg',
      type: 'image/jpeg',
    });
    return api.post(ENDPOINTS.FACE_SEARCH, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  fetchGuestImages: (eventId: string, selfieUri?: string, selfieBase64?: string) => {
    if (selfieUri) {
        const formData = new FormData();
        formData.append('event_id', eventId);
        // @ts-ignore
        formData.append('selfie', {
            uri: selfieUri,
            name: 'selfie.jpg',
            type: 'image/jpeg',
        });
        return api.post(ENDPOINTS.FETCH_GUEST_IMAGES, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    }
    return api.post(ENDPOINTS.FETCH_GUEST_IMAGES, { 
      event_id: eventId, 
      selfie_base64: selfieBase64 
    });
  },
};

// ─── 4. Invitations (Public) ───────────────────────────────────────
export const inviteApi = {
  joinAsUploader: (token: string) => api.post(ENDPOINTS.JOIN_UPLOADER, { invite_token: token }),
  joinAsGuest: (token: string) => api.post(ENDPOINTS.JOIN_GUEST, { qr_token: token }),
  
  getUploaderInviteDetail: (token: string) => api.get(ENDPOINTS.INVITE_UPLOADER_DETAIL(token)),
  getGuestInviteDetail: (token: string) => api.get(ENDPOINTS.INVITE_GUEST_DETAIL(token)),
  
  registerFingerprint: (data: { invite_token: string, is_guest?: boolean }) => 
    api.post(ENDPOINTS.INVITE_FINGERPRINT, data),

  // Deferred Matching
  matchQR: (data: { clientIp: string, osFamily: string }) => 
    api.post(ENDPOINTS.QR_MATCH, data),
  matchInvite: (data: { clientIp: string, osFamily: string }) => 
    api.post(ENDPOINTS.INVITE_MATCH, data),
};

// ─── Interceptors ────────────────────────────────────────────────────

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Automatic logout on token expiry for now
      // A more complex refresh flow can be added here
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default api;
