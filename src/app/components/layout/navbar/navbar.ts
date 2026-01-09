import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  standalone: true,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit, OnDestroy {
  pendingCount = 0;
  private refreshSubscription?: Subscription;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadPendingCount();
    // Refresh every 30 seconds
    this.refreshSubscription = interval(30000).subscribe(() => {
      this.loadPendingCount();
    });
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }

  loadPendingCount(): void {
    this.api.getPendingReview().subscribe({
      next: (data) => {
        this.pendingCount = data.length;
      },
      error: () => {
        // Silently fail - navbar shouldn't break the app
      }
    });
  }
}
