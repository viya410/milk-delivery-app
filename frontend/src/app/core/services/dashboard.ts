import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, of, shareReplay, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardSummary } from '../models/dashboard-summary.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/dashboard`;
  private summaryRequest?: Observable<DashboardSummary>;

  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(false);

  getSummary(forceRefresh = false): Observable<DashboardSummary> {
    const cached = this.summary();
    if (cached && !forceRefresh) return of(cached);
    if (this.summaryRequest && !forceRefresh) return this.summaryRequest;
    this.loading.set(true);
    const request = this.http.get<DashboardSummary>(`${this.apiUrl}/summary`).pipe(
      tap((summary) => this.summary.set(summary)),
      finalize(() => {
        this.loading.set(false);
        this.summaryRequest = undefined;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    this.summaryRequest = request;
    return request;
  }

  refreshSummary(): void {
    this.getSummary(true).subscribe({ error: (error) => console.error('Dashboard refresh failed:', error) });
  }

  invalidateSummary(): void {
    this.summary.set(null);
    this.summaryRequest = undefined;
  }
}
