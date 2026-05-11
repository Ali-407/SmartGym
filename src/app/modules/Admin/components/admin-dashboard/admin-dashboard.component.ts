import { Component, ViewChild, ElementRef, AfterViewChecked, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthenticationService } from '../../../Authentication/services/authentication.service';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  joinDate: string;
  membershipType: string;
  inBodyStatus: 'on-track' | 'off-track' | 'no-data';
  lastVisit: string;
  weight: number;
  muscleMass: number;
  bodyFat: number;
  targetWeight: number;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    CommonModule
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements AfterViewChecked, OnInit {

  @ViewChild('chatMessages') private chatMessagesRef!: ElementRef;

  userName = '';
  profileImageUrl: string = 'https://ui-avatars.com/api/?name=Admin&background=ff8a00&color=fff&size=90';

  showMenu = false;
  showChat = false;
  userMessage = '';
  isLoading = false;
  messages: Message[] = [];
  selectedCustomerChat: Customer | null = null;

  searchQuery = '';
  selectedFilter = 'All';

  private shouldScroll = false;

  // Mock stats
  totalMembers = 247;
  activeToday = 38;
  totalRevenue = 125000;
  tokensUsedToday = 156;

  // Token analytics — last 7 days
  tokenUsageData = [
    { day: 'Sat', value: 120 },
    { day: 'Sun', value: 95 },
    { day: 'Mon', value: 156 },
    { day: 'Tue', value: 132 },
    { day: 'Wed', value: 178 },
    { day: 'Thu', value: 145 },
    { day: 'Fri', value: 160 }
  ];

  topTokenUsers = [
    { name: 'Ahmed Hassan', tokens: 45, machine: 'Treadmill' },
    { name: 'Sara Mohamed', tokens: 38, machine: 'Leg Press' },
    { name: 'Omar Ali', tokens: 32, machine: 'Bench Press' },
    { name: 'Nour Ibrahim', tokens: 28, machine: 'Cable Machine' },
    { name: 'Youssef Khaled', tokens: 25, machine: 'Smith Machine' }
  ];

  get maxTokenValue(): number {
    return Math.max(...this.tokenUsageData.map(d => d.value));
  }

  // Mock customers
  customers: Customer[] = [
    { id: 1, name: 'Ahmed Hassan', email: 'ahmed@mail.com', phone: '01012345678', joinDate: '2026-01-15', membershipType: 'Premium', inBodyStatus: 'on-track', lastVisit: '2026-05-08', weight: 82, muscleMass: 38, bodyFat: 18, targetWeight: 78 },
    { id: 2, name: 'Sara Mohamed', email: 'sara@mail.com', phone: '01198765432', joinDate: '2026-02-20', membershipType: 'Standard', inBodyStatus: 'off-track', lastVisit: '2026-05-07', weight: 65, muscleMass: 26, bodyFat: 28, targetWeight: 58 },
    { id: 3, name: 'Omar Ali', email: 'omar@mail.com', phone: '01234567890', joinDate: '2026-03-10', membershipType: 'Premium', inBodyStatus: 'on-track', lastVisit: '2026-05-08', weight: 90, muscleMass: 42, bodyFat: 15, targetWeight: 88 },
    { id: 4, name: 'Nour Ibrahim', email: 'nour@mail.com', phone: '01056789012', joinDate: '2026-01-05', membershipType: 'VIP', inBodyStatus: 'no-data', lastVisit: '2026-05-05', weight: 70, muscleMass: 30, bodyFat: 22, targetWeight: 65 },
    { id: 5, name: 'Youssef Khaled', email: 'youssef@mail.com', phone: '01112345678', joinDate: '2026-04-01', membershipType: 'Standard', inBodyStatus: 'on-track', lastVisit: '2026-05-08', weight: 78, muscleMass: 35, bodyFat: 20, targetWeight: 75 },
    { id: 6, name: 'Mona Adel', email: 'mona@mail.com', phone: '01098765432', joinDate: '2026-02-14', membershipType: 'Premium', inBodyStatus: 'off-track', lastVisit: '2026-05-06', weight: 72, muscleMass: 28, bodyFat: 30, targetWeight: 62 },
    { id: 7, name: 'Khaled Samir', email: 'khaled@mail.com', phone: '01567890123', joinDate: '2026-03-22', membershipType: 'VIP', inBodyStatus: 'on-track', lastVisit: '2026-05-08', weight: 95, muscleMass: 45, bodyFat: 14, targetWeight: 92 },
    { id: 8, name: 'Fatma Nasser', email: 'fatma@mail.com', phone: '01234567891', joinDate: '2026-04-10', membershipType: 'Standard', inBodyStatus: 'no-data', lastVisit: '2026-05-03', weight: 60, muscleMass: 24, bodyFat: 25, targetWeight: 55 }
  ];

  expandedCustomerId: number | null = null;

  get filteredCustomers(): Customer[] {
    return this.customers.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                            c.email.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesFilter = this.selectedFilter === 'All' || c.inBodyStatus === this.selectedFilter;
      return matchesSearch && matchesFilter;
    });
  }

  constructor(
    public authService: AuthenticationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const savedUser = localStorage.getItem('userData');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      this.userName = user.name || user.username || user.email || 'Admin';
    }

    const savedImage = localStorage.getItem('profileImage');
    if (savedImage) this.profileImageUrl = savedImage;
  }

  toggleCustomer(id: number) {
    this.expandedCustomerId = this.expandedCustomerId === id ? null : id;
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'on-track': return '✅ On Track';
      case 'off-track': return '⚠️ Off Track';
      case 'no-data': return '❌ No Data';
      default: return status;
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'on-track': return 'status-on-track';
      case 'off-track': return 'status-off-track';
      case 'no-data': return 'status-no-data';
      default: return '';
    }
  }

  // Chat with customer
  openCustomerChat(customer: Customer) {
    this.selectedCustomerChat = customer;
    this.messages = [];
    this.showChat = true;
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
    if (!this.userMessage.trim() || this.isLoading) return;

    const userMsg = this.userMessage.trim();
    this.messages.push({ role: 'user', content: userMsg });
    this.userMessage = '';
    this.isLoading = true;
    this.shouldScroll = true;

    // Mock reply after 1 second
    setTimeout(() => {
      this.messages.push({
        role: 'assistant',
        content: `Thanks for your message! This is a mock reply. In production, this will connect to the real chat system with ${this.selectedCustomerChat?.name || 'the customer'}.`
      });
      this.isLoading = false;
      this.shouldScroll = true;
    }, 1000);
  }

  onEnter(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
