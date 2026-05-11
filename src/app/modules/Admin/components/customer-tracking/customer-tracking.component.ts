import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthenticationService } from '../../../Authentication/services/authentication.service';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  joinDate: string;
  lastVisit: string;
  lastVisitTime: string;
  weight: number;
  muscleMass: number;
  bodyFat: number;
  targetWeight: number;
}

@Component({
  selector: 'app-customer-tracking',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './customer-tracking.component.html',
  styleUrls: ['./customer-tracking.component.scss']
})
export class CustomerTrackingComponent implements OnInit {
  userName = '';
  profileImageUrl: string = 'https://ui-avatars.com/api/?name=Admin&background=ff8a00&color=fff&size=90';
  userRole = 'admin';

  searchQuery = '';
  expandedCustomerId: number | null = null;
  selectedCustomer: Customer | null = null;

  getAbsenceAlert(customer: Customer): string | null {
    const lastVisitDate = new Date(customer.lastVisit);
    const today = new Date('2026-05-08'); // Current mock date
    const diffTime = Math.abs(today.getTime() - lastVisitDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 7) {
      return `⚠️ This user hasn't visited in ${diffDays} days!`;
    }
    return null;
  }

  selectCustomer(customer: Customer) {
    this.selectedCustomer = customer;
  }

  backToList() {
    this.selectedCustomer = null;
  }

  customers: Customer[] = [
    { id: 1, name: 'Ahmed Hassan', email: 'ahmed@mail.com', phone: '01012345678', joinDate: '2026-01-15', lastVisit: '2026-05-08', lastVisitTime: '9:00 AM - 10:30 AM', weight: 82, muscleMass: 38, bodyFat: 18, targetWeight: 78 },
    { id: 2, name: 'Sara Mohamed', email: 'sara@mail.com', phone: '01198765432', joinDate: '2026-02-20', lastVisit: '2026-04-20', lastVisitTime: '5:00 PM - 6:30 PM', weight: 65, muscleMass: 26, bodyFat: 28, targetWeight: 58 },
    { id: 3, name: 'Omar Ali', email: 'omar@mail.com', phone: '01234567890', joinDate: '2026-03-10', lastVisit: '2026-05-08', lastVisitTime: '7:00 PM - 8:45 PM', weight: 90, muscleMass: 42, bodyFat: 15, targetWeight: 88 },
    { id: 4, name: 'Nour Ibrahim', email: 'nour@mail.com', phone: '01056789012', joinDate: '2026-01-05', lastVisit: '2026-04-15', lastVisitTime: '8:00 AM - 9:00 AM', weight: 70, muscleMass: 30, bodyFat: 22, targetWeight: 65 },
    { id: 5, name: 'Youssef Khaled', email: 'youssef@mail.com', phone: '01112345678', joinDate: '2026-04-01', lastVisit: '2026-05-08', lastVisitTime: '6:00 PM - 7:30 PM', weight: 78, muscleMass: 35, bodyFat: 20, targetWeight: 75 },
    { id: 6, name: 'Mona Adel', email: 'mona@mail.com', phone: '01098765432', joinDate: '2026-02-14', lastVisit: '2026-05-06', lastVisitTime: '10:00 AM - 11:30 AM', weight: 72, muscleMass: 28, bodyFat: 30, targetWeight: 62 },
    { id: 7, name: 'Khaled Samir', email: 'khaled@mail.com', phone: '01567890123', joinDate: '2026-03-22', lastVisit: '2026-05-08', lastVisitTime: '8:30 PM - 10:00 PM', weight: 95, muscleMass: 45, bodyFat: 14, targetWeight: 92 },
    { id: 8, name: 'Fatma Nasser', email: 'fatma@mail.com', phone: '01234567891', joinDate: '2026-04-10', lastVisit: '2026-05-03', lastVisitTime: '4:00 PM - 5:15 PM', weight: 60, muscleMass: 24, bodyFat: 25, targetWeight: 55 },
    { id: 9, name: 'Ali Mostafa', email: 'ali@mail.com', phone: '01009876543', joinDate: '2026-01-28', lastVisit: '2026-05-08', lastVisitTime: '11:00 AM - 1:00 PM', weight: 85, muscleMass: 40, bodyFat: 16, targetWeight: 83 },
    { id: 10, name: 'Dina Gamal', email: 'dina@mail.com', phone: '01122334455', joinDate: '2026-03-15', lastVisit: '2026-05-07', lastVisitTime: '6:30 PM - 8:00 PM', weight: 68, muscleMass: 27, bodyFat: 26, targetWeight: 60 }
  ];

  get filteredCustomers(): Customer[] {
    return this.customers.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchesSearch;
    });
  }

  constructor(public authService: AuthenticationService) { }

  ngOnInit(): void {
    const savedUser = localStorage.getItem('userData');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      this.userName = user.name || user.username || user.email || 'Admin';
      this.userRole = user.role || 'admin';
    }
    const savedImage = localStorage.getItem('profileImage');
    if (savedImage) this.profileImageUrl = savedImage;
  }

  toggleCustomer(id: number) {
    this.expandedCustomerId = this.expandedCustomerId === id ? null : id;
  }

  getProgressPercent(customer: Customer): number {
    if (customer.targetWeight >= customer.weight) return 100;
    const totalToLose = customer.weight - customer.targetWeight;
    const startWeight = customer.weight + 5; // assume started 5kg heavier
    const lost = startWeight - customer.weight;
    return Math.min(100, Math.max(0, Math.round((lost / (startWeight - customer.targetWeight)) * 100)));
  }
}
