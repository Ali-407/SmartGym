import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../Environments/environments.develompent';

export interface ChatMessage {
  message_id?: number;
  from_coach_id?: number;
  to_user_id?: number;
  content: string;
  sent_at?: string;
  read_flag?: boolean;
  sent_by: 'user' | 'coach' | 'system';
  assigned_coach_id?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private socket!: Socket;

  // Observable for incoming messages
  private messagesSubject = new Subject<ChatMessage>();
  public messages$ = this.messagesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initSocket();
  }

  private initSocket() {
    // Determine the base URL for the socket (removing /api if it exists)
    const apiUrl = environment.apiUrl;
    const socketUrl = apiUrl.replace(/\/api\/?$/, ''); // Fallback heuristic if it includes /api

    // Initialize socket connection
    this.socket = io(socketUrl, {
      auth: {
        token: localStorage.getItem('token') || ''
      },
      query: {
        token: localStorage.getItem('token') || ''
      }
    });

    // Listen to incoming message events
    this.socket.on('chat:message', (msg: ChatMessage) => {
      this.messagesSubject.next(msg);
    });

    this.socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err);
    });
  }

  // Socket Events
  joinUserChat(userId: number) {
    if (this.socket) {
      this.socket.emit('chat:join', userId);
    }
  }

  joinCoachChat(coachId: number) {
    if (this.socket) {
      this.socket.emit('coach:join', coachId);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  private getHeaders() {
    const token = localStorage.getItem('token') || '';
    return { Authorization: `Bearer ${token}` };
  }

  // REST API Endpoints
  sendUserMessage(content: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/chat/user-send`, { content }, { headers: this.getHeaders() });
  }

  // Coach Endpoints
  getConversations(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/chat/conversations`, { headers: this.getHeaders() });
  }

  getChatHistory(userId: number): Observable<any> {
    return this.http.get(`${environment.apiUrl}/chat/history?userId=${userId}`, { headers: this.getHeaders() });
  }

  sendCoachMessage(toUserId: number, content: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/chat/send`, { 
      toUserId: toUserId,
      content: content 
    }, { headers: this.getHeaders() });
  }
}
