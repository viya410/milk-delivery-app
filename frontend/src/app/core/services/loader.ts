import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoaderService {
  readonly loading = signal(false);
  private previousBodyOverflow = '';
  private previousHtmlOverscroll = '';

  show(): void {
    if (this.loading()) return;
    this.previousBodyOverflow = document.body.style.overflow;
    this.previousHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    this.loading.set(true);
  }

  hide(): void {
    if (!this.loading()) return;
    document.body.style.overflow = this.previousBodyOverflow;
    document.documentElement.style.overscrollBehavior = this.previousHtmlOverscroll;
    this.loading.set(false);
  }
}
