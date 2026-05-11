import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { TokenService } from '../../services/token.service';

interface TokenPackage {
  amount: number;
  price: number;
  popular?: boolean;
}

@Component({
  selector: 'app-add-tokens',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './add-tokens.component.html',
  styleUrls: ['./add-tokens.component.scss']
})
export class AddTokensComponent implements OnInit {
  userTokens: number = 0;
  showSuccess = false;
  purchasedAmount = 0;
  isProcessing = false;
  history: any[] = [];

  packages: TokenPackage[] = [
    { amount: 50, price: 25 },
    { amount: 120, price: 60, popular: true },
    { amount: 300, price: 150 },
    { amount: 1000, price: 500 }
  ];

  constructor(
    private router: Router,
    private tokenService: TokenService,
    private location: Location
  ) {
    const saved = localStorage.getItem('userTokens');
    this.userTokens = saved !== null ? +saved : 0;
  }

  ngOnInit() {
    this.fetchBalance();
    this.fetchHistory();
  }

  fetchHistory() {
    this.tokenService.getHistory().subscribe({
      next: (res: any) => {
        this.history = res.data || res.history || res;
        if (!Array.isArray(this.history)) {
          this.history = []; // fallback if format is unexpected
        }
      },
      error: (err) => console.error('Error fetching history:', err)
    });
  }

  fetchBalance() {
    this.tokenService.getBalance().subscribe({
      next: (res: any) => {
        this.userTokens = res.balance ?? res.data?.balance;
        localStorage.setItem('userTokens', String(this.userTokens));
      },
      error: (err) => console.error('Error fetching balance:', err)
    });
  }

  goBack() {
    this.location.back();
  }

  buyTokens(pkg: TokenPackage) {
    if (this.isProcessing) return;
    this.isProcessing = true;

    this.tokenService.buyTokens(pkg.amount).subscribe({
      next: (res: any) => {
        this.userTokens = res.data?.balance ?? res.balance;
        localStorage.setItem('userTokens', String(this.userTokens));

        this.purchasedAmount = pkg.amount;
        this.showSuccess = true;
        this.isProcessing = false;

        // Refresh history
        this.fetchHistory();

        setTimeout(() => {
          this.showSuccess = false;
        }, 3000);
      },
      error: (err) => {
        console.error('Error buying tokens:', err);
        this.isProcessing = false;
      }
    });
  }
}
