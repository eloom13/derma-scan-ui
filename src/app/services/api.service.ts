import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  ImageSample, 
  PendingReviewSample, 
  ReviewRequest, 
  TaskType,
  UploadResponse 
} from '../models/api-models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'https://localhost:7197/api';

  constructor(private http: HttpClient) { }
  
  upload(file: File, taskType: TaskType = TaskType.SkinLesionAnalysis): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('taskType', taskType.toString());
    return this.http.post<UploadResponse>(`${this.baseUrl}/Samples/upload`, formData);
  }

  getResults(): Observable<ImageSample[]> {
    return this.http.get<ImageSample[]>(`${this.baseUrl}/Samples/results`);
  }

  getPendingReview(): Observable<PendingReviewSample[]> {
    return this.http.get<PendingReviewSample[]>(`${this.baseUrl}/Samples/pending-review`);
  }

  reviewSample(data: ReviewRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/Samples/review`, data);
  }

  getImageUrl(imagePath: string): string {
    if (!imagePath) return 'assets/skin-placeholder.png';
    const filename = imagePath.split(/[\\/]/).pop();
    return `https://localhost:7197/images/${filename}`;
  }

  getResultsByIds(ids: string[]): Observable<any[]> {
    return this.http.post<any[]>(`${this.baseUrl}/Samples/results-by-ids`, { ids });
  }
}
