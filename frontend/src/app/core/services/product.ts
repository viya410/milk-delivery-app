import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProductCategory } from '../../features/products/models/product';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/products`;
  private readonly cache = new Map<ProductCategory, Observable<any[]>>();

  getProducts(category: ProductCategory = 'DAIRY', forceRefresh = false): Observable<any[]> {
    const cached = this.cache.get(category);
    if (cached && !forceRefresh) return cached;
    const params = new HttpParams().set('category', category);
    const request = this.http.get<any[]>(this.apiUrl, { params }).pipe(
      catchError((error) => {
        this.cache.delete(category);
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    this.cache.set(category, request);
    return request;
  }

  getProductById(id: number) {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  clearCache(category?: ProductCategory): void {
    if (category) this.cache.delete(category);
    else this.cache.clear();
  }
}
