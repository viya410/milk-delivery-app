import { Injectable } from '@angular/core';
import { gsap } from 'gsap';

@Injectable({ providedIn: 'root' })
export class MotionService {
  private prefersReducedMotion(): boolean {
    return typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  animateEntrance(elements: HTMLElement[]): void {
    const visibleElements = elements.filter(Boolean);
    if (!visibleElements.length) return;

    if (this.prefersReducedMotion()) {
      gsap.set(visibleElements, { clearProps: 'all' });
      return;
    }

    gsap.fromTo(
      visibleElements,
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.12,
        ease: 'power2.out',
        clearProps: 'transform',
      },
    );
  }


  animateCategoryFilter(elements: HTMLElement[], category: 'DAIRY' | 'POULTRY' | 'VEGETABLES'): void {
    const targets = elements.filter(Boolean);
    if (!targets.length) return;
    if (this.prefersReducedMotion()) { gsap.set(targets, { clearProps: 'all' }); return; }
    const entrance = category === 'POULTRY'
      ? { x: 18, y: 0, rotation: 0.4 }
      : category === 'VEGETABLES' ? { x: 0, y: 18, scale: 0.96 } : { x: 0, y: 12, scale: 0.985 };
    gsap.fromTo(targets, { autoAlpha: 0, ...entrance }, {
      autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0,
      duration: 0.42, stagger: 0.055, ease: 'power2.out', clearProps: 'transform',
    });
  }

  animateDashboardLoader(element: HTMLElement): void {
    if (this.prefersReducedMotion()) return;
    const leaves = element.querySelectorAll('.farm-loader-leaf');
    const core = element.querySelector('.farm-loader-core');
    gsap.killTweensOf([element, ...Array.from(leaves), core]);
    gsap.to(element, { scale: 1.04, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to(leaves, { rotation: (index) => index === 0 ? 24 : -24, transformOrigin: 'bottom center', duration: 0.8, yoyo: true, repeat: -1, stagger: 0.2, ease: 'sine.inOut' });
    if (core) gsap.to(core, { scale: 0.82, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }

  stopDashboardLoader(element: HTMLElement): void {
    const targets = [element, ...Array.from(element.querySelectorAll('.farm-loader-leaf')), element.querySelector('.farm-loader-core')];
    gsap.killTweensOf(targets);
    gsap.set(targets, { clearProps: 'all' });
  }

  animateCartFly(image: HTMLImageElement, target: HTMLElement): void {
    if (this.prefersReducedMotion()) return;
    const source = image.getBoundingClientRect();
    const destination = target.getBoundingClientRect();
    const clone = image.cloneNode(true) as HTMLImageElement;
    Object.assign(clone.style, {
      position: 'fixed', left: `${source.left}px`, top: `${source.top}px`,
      width: `${source.width}px`, height: `${source.height}px`,
      zIndex: '100000', pointerEvents: 'none', objectFit: 'contain',
      borderRadius: '16px', margin: '0',
      filter: 'drop-shadow(0 8px 12px rgba(46,125,50,.28))',
    });
    document.body.appendChild(clone);
    gsap.to(clone, {
      left: destination.left + destination.width / 2 - 15,
      top: destination.top + destination.height / 2 - 15,
      width: 30, height: 30, opacity: 0.15, scale: 0.2, rotation: 28,
      duration: 0.78, ease: 'back.in(1.4)',
      onComplete: () => {
        clone.remove();
        target.classList.remove('cart-bounce');
        void target.offsetWidth;
        target.classList.add('cart-bounce');
        const badge = target.querySelector('.cart-badge');
        if (badge) {
          badge.classList.remove('cart-badge-pop');
          void (badge as HTMLElement).offsetWidth;
          badge.classList.add('cart-badge-pop');
          gsap.delayedCall(0.55, () => badge.classList.remove('cart-badge-pop'));
        }
        gsap.delayedCall(0.55, () => target.classList.remove('cart-bounce'));
      },
      onInterrupt: () => clone.remove(),
    });
  }
}
