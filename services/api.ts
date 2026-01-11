
import { ChatSession, MessageType, ChatMessage } from '../types/chat.types';

const BASE_URL = 'http://localhost:5000/api';

export const api = {
  /**
   * Fetches an existing session or creates a new one.
   */
  async getSession(id: string): Promise<ChatSession> {
    const response = await fetch(`${BASE_URL}/session?sessionId=${id}`);
    if (response.status === 404) {
      return this.createSession();
    }
    if (!response.ok) throw new Error('Failed to fetch session');
    return await response.json();
  },

  /**
   * Explicitly creates a new session.
   */
  async createSession(): Promise<ChatSession> {
    const response = await fetch(`${BASE_URL}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    if (!response.ok) throw new Error('Failed to create session');
    return await response.json();
  },
/**
 * Uploads media to /api/media/upload and returns the file URL.
 */
async uploadMedia(sessionId: string, mediaData: string | Blob, mediaType: 'ID_DOCUMENT' | 'SELFIE' | 'AUDIO'): Promise<string> {
  const formData = new FormData();
  
  let fileToUpload: Blob;
  try {
    if (typeof mediaData === 'string' && (mediaData.startsWith('data:') || mediaData.startsWith('blob:'))) {
      const res = await fetch(mediaData);
      fileToUpload = await res.blob();
    } else if (mediaData instanceof Blob) {
      fileToUpload = mediaData;
    } else {
      throw new Error("Invalid media data format");
    }
  } catch (e) {
    console.error("Blob conversion error:", e);
    throw e;
  }

  formData.append('file', fileToUpload);
  formData.append('sessionId', sessionId);
  formData.append('mediaType', mediaType);

  const response = await fetch(`${BASE_URL}/media/upload`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Media upload failed');
  }
  
  const result = await response.json();
  
  if (!result.success || !result.data?.url) {
    throw new Error("Server did not return a media URL");
  }
  
  return result.data.url; // ← Changed from result.url to result.data.url
},

  /**
   * Sends a message to the backend and returns the updated session.
   */
  async sendMessage(sessionId: string, type: MessageType, content: string): Promise<ChatSession> {
    const response = await fetch(`${BASE_URL}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, type, content })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to send message');
    }
    
    const result = await response.json();
    if (result && result.sessionId && Array.isArray(result.messages)) {
      return result;
    }
    return this.getSession(sessionId);
  }
};
