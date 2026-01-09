import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { ReviewStudio } from './pages/review-studio/review-studio';
import { History } from './pages/history/history';

export const routes: Routes = [
    { path: '', component: Dashboard },
    { path: 'review', component: ReviewStudio },
    { path: 'history', component: History },
    { path: '**', redirectTo: '' }
];
