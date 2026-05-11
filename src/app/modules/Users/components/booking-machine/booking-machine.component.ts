import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { trigger, transition, style, animate } from '@angular/animations';
import { environment } from '../../../../Environments/environments.develompent';

interface Machine {
  id: number;
  name: string;
  description: string;
  image: string;
  tokenPerMinute: number;
}

interface BookedSlot {
  from: string;
  to: string;
}

interface BookingSummary {
  machine: {
    name: string;
    image: string;
  };
  date: string;
  time: string;
  machineName: string;
  day: string;
  from: string;
  to: string;
  durationMinutes: number;
  totalTokens: number;
  status: string;
}

@Component({
  selector: 'app-booking-machine',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-machine.component.html',
  styleUrls: ['./booking-machine.component.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0 }))
      ])
    ]),
    trigger('popIn', [
      transition(':enter', [
        style({ transform: 'scale(0.8) translateY(20px)', opacity: 0 }),
        animate('400ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ transform: 'scale(1) translateY(0)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'scale(0.9) translateY(10px)', opacity: 0 }))
      ])
    ]),
    trigger('toastSlideIn', [
      transition(':enter', [
        style({ transform: 'translate(-50%, 40px)', opacity: 0 }),
        animate('400ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ transform: 'translate(-50%, 0)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translate(-50%, 20px)', opacity: 0 }))
      ])
    ])
  ]
})

export class BookingMachineComponent implements OnInit {

  machines: Machine[] = [
    {
      id: 1,
      name: 'Treadmill',
      description: 'Used for cardio and running',
      image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Treadmill-gym.jpg?width=1200',
      tokenPerMinute: 1
    },
    {
      id: 2,
      name: 'Bench Press',
      description: 'Chest strength training',
      image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Bench%20press%20Machine.jpg?width=1200',
      tokenPerMinute: 1
    },
    {
      id: 3,
      name: 'Leg Press',
      description: 'Lower body workout',
      image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Leg%20Press%20Machine.jpg?width=1200',
      tokenPerMinute: 1
    },
    {
      id: 4,
      name: 'Lat Pulldown',
      description: 'Back and lats strengthening exercise',
      image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Lat%20pulldown%20machine%2020180112.jpg?width=1200',
      tokenPerMinute: 1
    },
    {
      id: 5,
      name: 'Elliptical Trainer',
      description: 'Low-impact cardio machine',
      image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Elliptical%20machine.jpg?width=1200',
      tokenPerMinute: 1
    },
    {
      id: 6,
      name: 'Smith Machine',
      description: 'Guided barbell workout machine',
      image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Smith%20machine.webp?width=1200',
      tokenPerMinute: 1
    },
    {
      id: 7,
      name: 'Seated Row',
      description: 'Back rowing cable exercise',
      image: 'https://www.muscleandstrength.com/sites/default/files/seated-cable-row.jpg',
      tokenPerMinute: 1
    },
    {
      id: 8,
      name: 'Functional Cable Cross Over',
      description: 'The ultimate station for multi-planar strength training and cable versatility.',
      image: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Functional%20Trainer%20Exercise%20Machine%20at%20Gym.jpg?width=1200',
      tokenPerMinute: 1
    }
  ];

  // User tokens
  userTokens: number = 10000;

  // My confirmed bookings (from API responses)
  myBookings: BookingSummary[] = [];

  // Modal states
  showModal = false;
  showSuccess = false;
  isLoadingSlots = false;
  isBooking = false;
  errorMessage = '';

  // Selected machine
  selectedMachine: Machine | null = null;

  // Booking values
  selectedDate = '';
  selectedTime = '';
  selectedEndTime = ''; // Added for end time selection
  selectedDuration = 30;

  // Time bar - booked slots from API
  bookedSlots: BookedSlot[] = [];

  durations = [5, 15, 30, 45, 60, 90, 120];

  // Last booking summary for success popup
  lastBookingSummary: BookingSummary | null = null;

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit(): void {
    const savedTokens = localStorage.getItem('userTokens');
    this.userTokens = savedTokens ? Number(savedTokens) : 0;
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  // Minimum date = today
  get minDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  // Duration in minutes calculated from Start and End time
  get durationMinutes(): number {
    if (!this.selectedTime || !this.selectedEndTime) return 0;
    const [h1, m1] = this.selectedTime.split(':').map(Number);
    const [h2, m2] = this.selectedEndTime.split(':').map(Number);
    const start = h1 * 60 + m1;
    const end = h2 * 60 + m2;
    return end > start ? end - start : 0;
  }

  // Booking cost estimate
  get estimatedCost(): number {
    if (!this.selectedMachine) return 0;
    return this.durationMinutes * this.selectedMachine.tokenPerMinute;
  }

  // Token check
  get hasEnoughTokens(): boolean {
    return this.userTokens >= this.estimatedCost;
  }

  // Duration validity (Min 5 minutes)
  get isDurationValid(): boolean {
    return this.durationMinutes >= 5;
  }

  // Open booking modal
  openBooking(machine: Machine): void {
    this.selectedMachine = machine;
    this.selectedDate = this.minDate;
    this.selectedTime = '';
    this.selectedEndTime = '';
    this.selectedDuration = 30;
    this.bookedSlots = [];
    this.errorMessage = '';
    this.showModal = true;

    // Load booked times for today - Temporarily disabled until API is ready
    // this.loadBookedTimes();
  }

  // Load booked slots when date changes
  onDateChange(): void {
    // this.loadBookedTimes(); // Temporarily disabled until API is ready
  }

  // Fetch booked times from API
  loadBookedTimes(): void {
    if (!this.selectedMachine || !this.selectedDate) return;

    this.isLoadingSlots = true;
    this.bookedSlots = [];

    this.http.get<any>(
      `${environment.apiUrl}/machines/${this.selectedMachine.id}/booked-times?date=${this.selectedDate}`,
      { headers: this.getHeaders() }
    ).subscribe({
      next: (res) => {
        this.bookedSlots = res.data || res.bookedTimes || [];
        this.isLoadingSlots = false;
      },
      error: () => {
        this.bookedSlots = [];
        this.isLoadingSlots = false;
      }
    });
  }

  // Check if a given hour block is booked
  isHourBooked(hour: number): boolean {
    const hStr = hour.toString().padStart(2, '0') + ':00';
    return this.bookedSlots.some(slot => {
      const from = new Date(slot.from);
      const to = new Date(slot.to);
      const slotHour = from.getHours();
      return slotHour === hour;
    });
  }

  // Close modal
  closeModal(): void {
    this.showModal = false;
    this.selectedMachine = null;
    this.bookedSlots = [];
    this.errorMessage = '';
  }

  // Confirm booking via API
  confirmBooking(): void {
    if (!this.selectedMachine || !this.selectedDate || !this.selectedTime || !this.selectedEndTime) return;
    
    if (!this.isDurationValid) {
      this.errorMessage = '⚠️ Minimum booking duration is 5 minutes.';
      return;
    }

    this.isBooking = true;
    this.errorMessage = '';

    const payload = {
      machineId: this.selectedMachine.id,
      bookingDate: this.selectedDate,
      startTime: this.selectedTime,
      durationMinutes: this.durationMinutes
    };

    this.http.post<any>(
      `${environment.apiUrl}/machines/book`,
      payload,
      { headers: this.getHeaders() }
    ).subscribe({
      next: (res) => {
        const summary: BookingSummary = res.bookingSummary || res.data?.bookingSummary;
        this.lastBookingSummary = summary;

        // Update token balance if returned
        if (summary?.totalTokens) {
          this.userTokens -= summary.totalTokens;
          localStorage.setItem('userTokens', String(this.userTokens));
        }

        if (summary) {
          this.myBookings.unshift(summary);
        }

        this.isBooking = false;
        this.showModal = false;
        this.showSuccess = true;

        setTimeout(() => {
          this.showSuccess = false;
          this.lastBookingSummary = null;
        }, 4000);
      },
      error: (err) => {
        this.isBooking = false;
        if (err.status === 409) {
          this.errorMessage = '⚠️ This time slot is fully booked. Please choose a different time.';
        } else if (err.status === 400) {
          this.errorMessage = err.error?.message || '❌ Invalid booking details. Min 5 min, Max 120 min.';
        } else {
          this.errorMessage = '❌ Booking failed. Please try again.';
        }
      }
    });
  }

  // Navigate to add tokens page
  goAddTokens(): void {
    this.router.navigate(['/user/add-tokens']);
  }

  cancelBooking(index: number): void {
    const booking = this.myBookings[index];
    if (confirm(`Are you sure you want to cancel your booking for ${booking.machine.name}?`)) {
      this.myBookings.splice(index, 1);
    }
  }

  // Generate time bar hours (6am to 11pm)
  get timeBarHours(): number[] {
    return Array.from({ length: 18 }, (_, i) => i + 6);
  }

  formatHour(h: number): string {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const display = h > 12 ? h - 12 : h;
    return `${display}${suffix}`;
  }

  formatDateTime(iso: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }
}
