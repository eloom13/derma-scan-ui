import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { ImageSample, DiagnosisLabels, SampleStatus } from '../../models/api-models';
import { ToastrService } from 'ngx-toastr';

type FilterType = 'all' | 'benign' | 'precancer' | 'malignant';

@Component({
  selector: 'app-history',
  imports: [CommonModule, RouterLink],
  standalone: true,
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History implements OnInit {

  results: ImageSample[] = [];
  filteredResults: ImageSample[] = [];
  loading = false;
  currentFilter: FilterType = 'all';

  stats = {
    total: 0,
    benign: 0,
    precancer: 0,
    malignant: 0
  };

  constructor(
    private api: ApiService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadResults();
  }

  loadResults(): void {
    this.loading = true;
    this.api.getResults().subscribe({
      next: (data) => {
        this.results = data;
        this.calculateStats();
        this.applyFilter();
        this.loading = false;
      },
      error: () => {
        this.toastr.error('Greška pri učitavanju historije');
        this.loading = false;
      }
    });
  }

  calculateStats(): void {
    this.stats = {
      total: this.results.length,
      benign: 0,
      precancer: 0,
      malignant: 0
    };

    this.results.forEach(r => {
      const severity = this.getSeverity(r);
      if (severity === 'benign') this.stats.benign++;
      else if (severity === 'precancer') this.stats.precancer++;
      else if (severity === 'malignant') this.stats.malignant++;
    });
  }

  setFilter(filter: FilterType): void {
    this.currentFilter = filter;
    this.applyFilter();
  }

  applyFilter(): void {
    if (this.currentFilter === 'all') {
      this.filteredResults = this.results;
    } else {
      this.filteredResults = this.results.filter(r => this.getSeverity(r) === this.currentFilter);
    }
  }

  getSeverity(result: ImageSample): 'benign' | 'precancer' | 'malignant' {
    const label = result.label || result.predictions?.[0]?.predictedLabel || '';
    return DiagnosisLabels[label]?.severity || 'benign';
  }

  getDiagnosisName(code: string | undefined): string {
    if (!code) return 'Nepoznato';
    return DiagnosisLabels[code]?.name || code;
  }

  getStatusLabel(status: SampleStatus): string {
    switch (status) {
      case SampleStatus.Reviewed: return 'Pregledano';
      case SampleStatus.PendingReview: return 'Na čekanju';
      case SampleStatus.Scored: return 'Analizirano';
      case SampleStatus.Processing: return 'U obradi';
      case SampleStatus.Queued: return 'U redu';
      default: return 'Nepoznato';
    }
  }

  getImageUrl(imagePath: string): string {
    return this.api.getImageUrl(imagePath);
  }
}
