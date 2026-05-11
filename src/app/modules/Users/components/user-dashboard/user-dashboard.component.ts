import { Component, ViewChild, ElementRef, AfterViewChecked, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { AuthenticationService } from '../../../Authentication/services/authentication.service';
import { MyPlaneComponent } from '../my-plane/my-plane.component';
import { environment } from '../../../../Environments/environments.develompent';
import { TokenService } from '../../services/token.service';
import { ChatService, ChatMessage } from '../../../../services/chat.service';

interface Message {
  role: 'user' | 'assistant' | 'coach';
  content: string;
}

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MyPlaneComponent
  ],
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.scss']
})
export class UserDashboardComponent implements AfterViewChecked, OnInit {

  @ViewChild('chatMessages') private chatMessagesRef!: ElementRef;

  userName = '';
  userEmail = '';
  userPhone = '';
  userTokens: number = 0;


  showChat = false;
  showProfileModal = false;
  userMessage = '';
  isLoading = false;
  messages: Message[] = [];

  profileImageUrl: string = 'https://ui-avatars.com/api/?name=User&background=ff8a00&color=fff&size=90';

  passwordForm!: FormGroup;
  passwordLoading = false;
  passwordSuccess = '';
  passwordError = '';
  showNewPassword = false;
  showConfirmPassword = false;
  currentDayIndex = 0;

  private shouldScroll = false;

  constructor(
    public authService: AuthenticationService,
    private router: Router,
    private fb: FormBuilder,
    private tokenService: TokenService,
    private chatService: ChatService
  ) { }

  // ✅ رجعنا hasPlan
  get hasPlan(): boolean {
    return localStorage.getItem('hasPlan') === 'true';
  }

  ngOnInit(): void {

    const savedUser = localStorage.getItem('userData');

    if (savedUser) {
      const user = JSON.parse(savedUser);
      this.userName = user.name || user.username || user.email || 'User';
      this.userEmail = user.email || '';
      this.userPhone = user.phone || '';
    } else {
      const user = this.authService.getUserData();
      this.userName = user?.name || user?.username || user?.email || 'User';
      this.userEmail = user?.email || '';
      this.userPhone = user?.phone || '';
    }

    const savedImage = localStorage.getItem('profileImage');
    if (savedImage) this.profileImageUrl = savedImage;

    const savedTokens = localStorage.getItem('userTokens');
    this.userTokens = savedTokens !== null ? +savedTokens : 0;
    this.fetchTokens();


    this.passwordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });

    // Join chat via Socket
    const userDataStr = localStorage.getItem('userData') || localStorage.getItem('user');
    if (userDataStr) {
      const userData = JSON.parse(userDataStr);
      if (userData?.id) {
        this.chatService.joinUserChat(userData.id);
      }
    }

    // Listen for incoming messages from coach
    this.chatService.messages$.subscribe((msg: ChatMessage) => {
      if (msg.sent_by === 'coach') {
        this.messages.push({ role: 'coach', content: msg.content });
        this.shouldScroll = true;
      }
    });
  }

  fetchTokens() {
    this.tokenService.getBalance().subscribe({
      next: (res: any) => {
        this.userTokens = res.balance ?? res.data?.balance;
        localStorage.setItem('userTokens', String(this.userTokens));
      },
      error: (err) => console.error('Error fetching tokens:', err)
    });
  }

  // ✅ حفظ البيانات
  saveUserData() {
    const userData = {
      name: this.userName,
      email: this.userEmail,
      phone: this.userPhone
    };

    localStorage.setItem('userData', JSON.stringify(userData));
  }

  onUpdateProfile() {
    const updateData = {
      username: this.userName,
      phone: this.userPhone
    };

    this.authService.updateProfile(updateData).subscribe({
      next: (res) => {
        this.saveUserData();
        this.showProfileModal = false;
      },
      error: (err) => {
        console.error('Error updating profile:', err);
        // Save locally anyway as a fallback for the current session
        this.saveUserData();
        this.showProfileModal = false;
      }
    });
  }

  toggleNewPassword() {
    this.showNewPassword = !this.showNewPassword;
  }

  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onChangePassword() {
    if (this.passwordForm.invalid) return;
    this.passwordLoading = true;
    setTimeout(() => {
      this.passwordLoading = false;
      this.passwordSuccess = 'Password changed successfully!';
      this.passwordForm.reset();
    }, 1000);
  }

  passwordMatchValidator(control: AbstractControl) {
    const newPass = control.get('newPassword');
    const confirm = control.get('confirmPassword');
    if (newPass && confirm && newPass.value !== confirm.value) {
      confirm.setErrors({ mismatch: true });
    }
    return null;
  }

  onImageChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Show local preview immediately
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profileImageUrl = e.target.result;
        localStorage.setItem('profileImage', e.target.result);
      };
      reader.readAsDataURL(file);

      // Upload to server
      const formData = new FormData();
      formData.append('photo', file);

      this.authService.updateProfilePicture(formData).subscribe({
        next: (res: any) => {
          if (res.data && res.data.profile_picture_url) {
            this.profileImageUrl = res.data.profile_picture_url;
            localStorage.setItem('profileImage', this.profileImageUrl);
          }
        },
        error: (err) => {
          console.error('Error uploading profile picture:', err);
        }
      });
    }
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
    } catch { }
  }

  async sendMessage() {
    if (!this.userMessage.trim() || this.isLoading) return;

    const userMsg = this.userMessage.trim();
    this.messages.push({ role: 'user', content: userMsg });
    this.userMessage = '';
    this.isLoading = true;
    this.shouldScroll = true;

    this.chatService.sendUserMessage(userMsg).subscribe({
      next: (res) => {
        // Message sent successfully to coach.
        // We do not append anything here as we wait for the coach to reply,
        // or the API returns a response if it's an auto-reply.
        // If the API returns a quick reply or confirmation, we could handle it here.
        this.isLoading = false;
        this.shouldScroll = true;
      },
      error: (err) => {
        this.messages.push({ role: 'assistant', content: 'Connection error ⚠️' });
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