import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, of, shareReplay, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/orders`;
  private readonly purchasesUrl = `${environment.apiUrl}/purchases`;
  private ordersRequest?: Observable<any[]>;
  private ordersLoaded = false;

  readonly orders = signal<any[]>([]);
  readonly loading = signal(false);

  placeOrder(addressId: number) {
    return this.http.post(this.apiUrl, { addressId }).pipe(tap(() => this.invalidateOrders()));
  }

  placePurchase(addressId: number, paymentReference?: string) {
    return this.http.post<any>(this.purchasesUrl, {
      addressId,
      paymentReference: paymentReference || null,
    }).pipe(tap(() => this.invalidateOrders()));
  }

  getPurchases() { return this.http.get<any[]>(this.purchasesUrl); }

  getOrders(forceRefresh = false): Observable<any[]> {
    if (this.ordersLoaded && !forceRefresh) return of(this.orders());
    if (this.ordersRequest && !forceRefresh) return this.ordersRequest;
    this.loading.set(true);
    const request = this.http.get<any[]>(this.apiUrl).pipe(
      tap((response) => {
        this.orders.set(response);
        this.ordersLoaded = true;
      }),
      finalize(() => {
        this.loading.set(false);
        this.ordersRequest = undefined;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    this.ordersRequest = request;
    return request;
  }

  refreshOrders(): void {
    this.getOrders(true).subscribe({ error: (error) => console.error('Orders refresh failed:', error) });
  }

  invalidateOrders(): void {
    this.ordersLoaded = false;
    this.ordersRequest = undefined;
  }

  cancelOrder(orderId: number) {
    return this.http.put<any>(`${this.apiUrl}/${orderId}/cancel`, {}).pipe(tap(() => this.invalidateOrders()));
  }
}
