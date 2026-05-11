import { Component, ViewChild, ElementRef, AfterViewChecked, OnInit } from '@angular/core';
import { Router,  RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthenticationService } from '../../../Authentication/services/authentication.service';

import { ChatService, ChatMessage } from '../../../../services/chat.service';

interface Message {
  role: 'user' | 'assistant' | 'coach';
  content: string;
}

interface Conversation {
  user_id: number;
  username: string;
  last_message: string;
  sent_at: string;
  partner_role: string;
}

@Component({
  selector: 'app-coach-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    CommonModule
  ],
  templateUrl: './coach-dashboard.component.html',
  styleUrls: ['./coach-dashboard.component.scss']
})
export class CoachDashboardComponent implements AfterViewChecked, OnInit {

  @ViewChild('chatMessages') private chatMessagesRef!: ElementRef;

  userName = '';
  profileImageUrl: string = 'https://ui-avatars.com/api/?name=Coach&background=ff8a00&color=fff&size=90';

  showMenu = false;
  showChat = false;
  userMessage = '';
  isLoading = false;
  messages: Message[] = [];
  conversations: Conversation[] = [];
  selectedCustomerChat: Conversation | null = null;

  private shouldScroll = false;

  constructor(
    public authService: AuthenticationService,
    private router: Router,
    private chatService: ChatService
  ) {}

  ngOnInit(): void {
    const savedUser = localStorage.getItem('userData') || localStorage.getItem('user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      this.userName = user.name || user.username || user.email || 'Coach';
      
      // Join coach chat using ID
      if (user.id) {
        this.chatService.joinCoachChat(user.id);
      }
    }
    const savedImage = localStorage.getItem('profileImage');
    if (savedImage) this.profileImageUrl = savedImage;

    // Load conversations
    this.chatService.getConversations().subscribe({
      next: (res) => {
        if (res.status === 'success' && res.data) {
          this.conversations = res.data;
        }
      },
      error: (err) => console.error('Error fetching conversations', err)
    });

    // Listen for incoming messages from users
    this.chatService.messages$.subscribe((msg: ChatMessage) => {
      if (msg.sent_by === 'user') {
        // Find if conversation exists, update last_message
        const convIndex = this.conversations.findIndex(c => c.user_id === msg.from_coach_id || c.user_id === msg.to_user_id);
        if (convIndex > -1) {
          this.conversations[convIndex].last_message = msg.content;
        } else {
          // You might want to fetch conversations again if it's a new user
          this.chatService.getConversations().subscribe(res => {
            if (res.status === 'success' && res.data) this.conversations = res.data;
          });
        }

        // If currently chatting with this user, append to messages
        if (this.selectedCustomerChat && (this.selectedCustomerChat.user_id === msg.to_user_id || this.selectedCustomerChat.user_id === msg.from_coach_id || this.selectedCustomerChat.user_id === msg.message_id /* just checking if it's related */)) {
          // Actually, if it's from user to coach, we'd need to verify user_id
          this.messages.push({ role: 'user', content: msg.content });
          this.shouldScroll = true;
        }
      }
    });
  }

  openCustomerChat(conversation: Conversation) {
    this.selectedCustomerChat = conversation;
    this.messages = [];
    this.showChat = true;
    this.isLoading = true;

    // Fetch chat history
    this.chatService.getChatHistory(conversation.user_id).subscribe({
      next: (res) => {
        if (res.status === 'success' && res.data) {
          this.messages = res.data.map((m: any) => ({
            role: m.sent_by === 'coach' ? 'coach' : 'user',
            content: m.content
          }));
        }
        this.isLoading = false;
        this.shouldScroll = true;
      },
      error: (err) => {
        console.error('Error fetching chat history', err);
        this.isLoading = false;
      }
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  private scrollToBottom(): void {
    try {
      const el = this.chatMessagesRef?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch {}
  }

  sendMessage() {
    if (!this.userMessage.trim() || this.isLoading || !this.selectedCustomerChat) return;

    const coachMsg = this.userMessage.trim();
    this.messages.push({ role: 'coach', content: coachMsg });
    this.userMessage = '';
    this.isLoading = true;
    this.shouldScroll = true;

    this.chatService.sendCoachMessage(this.selectedCustomerChat.user_id, coachMsg).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.shouldScroll = true;
      },
      error: (err) => {
        this.messages.push({ role: 'assistant', content: 'Failed to send message.' });
        this.isLoading = false;
        this.shouldScroll = true;
      }
    });
  }

  onEnter(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
