import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { ToastrService } from 'ngx-toastr';
import { DiagnosisLabels, TaskType } from '../../models/api-models';

interface AnalysisResult {
  id: string;
  imageUrl: string;
  label: string;
  diagnosisName: string;
  diagnosisDesc: string;
  confidence: string;
  severity: 'benign' | 'precancer' | 'malignant';
  decision: string;
  processing: boolean;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  standalone: true,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
  
  isDragging = false;
  uploading = false;
  
  analysisResults: AnalysisResult[] = [];
  hasPendingReviews = false;
  hasMalignantResults = false;

  private pendingIds: string[] = [];
  private pollingInterval: any;

  constructor(
    private api: ApiService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.stopPolling();
  }

  
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    
    if (event.dataTransfer?.files.length) {
      this.handleFiles(event.dataTransfer.files);
    }
  }

  onFileSelected(event: any) {
    if (event.target.files.length) {
      this.handleFiles(event.target.files);
    }
  }

  handleFiles(files: FileList) {
    if (files.length === 0) return;
    
    this.uploading = true;
    this.pendingIds = [];
    this.analysisResults = [];
    let completed = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      const tempResult: AnalysisResult = {
        id: `temp-${i}`,
        imageUrl: URL.createObjectURL(file),
        label: '',
        diagnosisName: 'Analizira se...',
        diagnosisDesc: 'Čekanje AI modela',
        confidence: '...',
        severity: 'benign',
        decision: '',
        processing: true
      };
      this.analysisResults.push(tempResult);

      this.api.upload(file, TaskType.SkinLesionAnalysis).subscribe({
        next: (response) => {
          this.pendingIds.push(response.sampleId);
          
          const idx = this.analysisResults.findIndex(r => r.id === `temp-${i}`);
          if (idx !== -1) {
            this.analysisResults[idx].id = response.sampleId;
          }
          
          completed++;
          if (completed === files.length) {
            this.toastr.info(`${files.length} slika poslano na analizu`, 'DermaScan');
            this.uploading = false;
            this.startPolling();
          }
        },
        error: (err) => {
          this.toastr.error(`Greška: ${file.name}`);
          this.uploading = false;
        }
      });
    }
  }

  startPolling() {
  let attempts = 0;
  const maxAttempts = 60;

  this.pollingInterval = setInterval(() => {
    attempts++;

    this.api.getResultsByIds(this.pendingIds).subscribe({
      next: (results) => {
        results.forEach(r => {
          const idx = this.analysisResults.findIndex(ar => ar.id === r.id);
          if (idx !== -1 && r.predictions && r.predictions.length > 0) {
            const pred = r.predictions[0];
            const diagInfo = DiagnosisLabels[pred.predictedLabel] || {
              name: pred.predictedLabel,
              description: 'Nepoznata dijagnoza',
              severity: 'benign' as const
            };

            this.analysisResults[idx] = {
              ...this.analysisResults[idx],
              label: pred.predictedLabel,
              diagnosisName: diagInfo.name,
              diagnosisDesc: diagInfo.description,
              confidence: pred.score,
              severity: diagInfo.severity,
              decision: pred.decision,
              processing: false,
              imageUrl: this.api.getImageUrl(r.imagePath)
            };
          }
        });

        const allDone = this.analysisResults.every(r => !r.processing);
        this.hasPendingReviews = this.analysisResults.some(r => r.decision === 'PendingReview');
        this.hasMalignantResults = this.analysisResults.some(r => 
          r.severity === 'malignant' || r.decision === 'Alert'
        );

        if (allDone) {
          this.stopPolling();
          if (this.hasMalignantResults) {
            this.toastr.warning('Detektovana potencijalno opasna lezija!', 'Upozorenje', { timeOut: 10000 });
          } else if (this.hasPendingReviews) {
            this.toastr.info('Neke slike trebaju pregled specijaliste', 'Info');
          } else {
            this.toastr.success('Analiza završena!', 'DermaScan');
          }
        }

        if (attempts >= maxAttempts) {
          this.stopPolling();
          this.toastr.info('Analiza traje duže nego očekivano...', 'Info');
        }
      }
    });
  }, 1500);
}


  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  clearResults() {
    this.analysisResults = [];
    this.hasPendingReviews = false;
    this.hasMalignantResults = false;
    this.pendingIds = [];
  }
}
