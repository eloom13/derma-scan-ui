import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { PendingReviewSample, DiagnosisLabels } from '../../models/api-models';
import { ToastrService } from 'ngx-toastr';

interface DiagnosisOption {
  code: string;
  name: string;
}

@Component({
  selector: 'app-review-studio',
  imports: [CommonModule, RouterLink],
  standalone: true,
  templateUrl: './review-studio.html',
  styleUrl: './review-studio.css',
})
export class ReviewStudio implements OnInit {

  queue: PendingReviewSample[] = [];
  currentSample: PendingReviewSample | null = null;
  loading = false;
  remainingCount = 0;

  sessionStats = {
    reviewed: 0
  };

  // Diagnosis options grouped by severity
  benignOptions: DiagnosisOption[] = [
    { code: 'nv', name: 'Melanocitni Nevus' },
    { code: 'bkl', name: 'Benigna Keratoza' },
    { code: 'df', name: 'Dermatofibrom' },
    { code: 'vasc', name: 'Vaskularna Lezija' }
  ];

  precancerOptions: DiagnosisOption[] = [
    { code: 'akiec', name: 'Aktinska Keratoza' }
  ];

  malignantOptions: DiagnosisOption[] = [
    { code: 'bcc', name: 'Bazalni Karcinom' },
    { code: 'mel', name: 'Melanom' }
  ];

  // All options for keyboard shortcuts
  private allOptions: string[] = ['nv', 'bkl', 'df', 'vasc', 'akiec', 'bcc', 'mel'];

  constructor(
    private api: ApiService, 
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadQueue();
  }

  loadQueue() {
    if (this.loading) return;
    this.loading = true;

    this.api.getPendingReview().subscribe({
      next: (response: any) => {
        // PAŽNJA: Proveri da li tvoj API vraća direktno niz ili objekat { samples: [], count: 0 }
        // Prilagodi ovo prema onome što vraća backend (kao u TrainingStudio primeru)
        const samples = response.samples || response; 
        const count = response.count || samples.length;

        this.queue = [...this.queue, ...samples];
        this.remainingCount = count;

        // Ako trenutno ništa ne prikazujemo, uzmi prvu sliku
        if (!this.currentSample) {
          this.nextImage();
        }
        this.loading = false;
      },
      error: () => {
        this.toastr.error('Greška pri učitavanju slika');
        this.loading = false;
      }
    });
  }

  nextImage() {
    if (this.queue.length > 0) {
      this.currentSample = this.queue.shift() || null;
    } else {
      this.currentSample = null;
      this.loadQueue();
    }
  }

  submitReview(diagnosis: string) {
    if (!this.currentSample) return;

    const sampleId = this.currentSample.id;
    const diagName = this.getDiagnosisName(diagnosis);

    this.nextImage();

    this.api.reviewSample({ sampleId, diagnosis }).subscribe({
      next: () => {
        this.toastr.success(`Označeno: ${diagName}`, '', { timeOut: 1500 });
        this.remainingCount--;
        this.sessionStats.reviewed++;

        if (this.queue.length === 0 && !this.currentSample) {
          this.loadQueue();
        }
      },
      error: () => {
        this.toastr.error('Greška pri spremanju. Osvežavam listu...');
        this.loadQueue();
      }
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (!this.currentSample) return;

    const key = parseInt(event.key);
    if (key >= 1 && key <= 7) {
      const diagnosis = this.allOptions[key - 1];
      if (diagnosis) {
        this.submitReview(diagnosis);
      }
    }
    
    if (event.key === 'Enter') {
      this.submitReview(this.currentSample.suggestedLabel);
    }
  }

  getImageUrl(imagePath: string): string {
    return this.api.getImageUrl(imagePath);
  }

  getDiagnosisName(code: string): string {
    return DiagnosisLabels[code]?.name || code;
  }

  getSeverityClass(code: string): string {
    const severity = DiagnosisLabels[code]?.severity;
    switch (severity) {
      case 'benign': return 'text-severity-benign';
      case 'precancer': return 'text-severity-precancer';
      case 'malignant': return 'text-severity-malignant';
      default: return 'text-slate-dark';
    }
  }

  getSeverityBgClass(code: string): string {
    const severity = DiagnosisLabels[code]?.severity;
    switch (severity) {
      case 'benign': return 'bg-severity-benign';
      case 'precancer': return 'bg-severity-precancer';
      case 'malignant': return 'bg-severity-malignant';
      default: return 'bg-gray-400';
    }
  }
}
