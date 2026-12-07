import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChildren, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { ProductService } from '../../../../core/services/product';
import { Product, ProductCategory } from '../../models/product';
import { FarmCategoryService } from '../../../../core/services/farm-category';

import { ProductCardComponent } from '../../../../shared/ui/product-card/product-card';
import { CartService } from '../../../../core/services/cart';
import { AuthService } from '../../../../core/services/auth';

import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { ProductSizeSheet } from '../../../../shared/ui/product-size-sheet/product-size-sheet';
import { ProductSize } from '../../models/product';
import { MotionService } from '../../../../core/services/motion';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList implements OnInit, AfterViewInit, OnDestroy {
  private readonly productService = inject(ProductService);

  readonly farmCategory = inject(FarmCategoryService);



  private readonly router = inject(Router);

  private readonly bottomSheet = inject(MatBottomSheet);

  readonly cartService = inject(CartService);

  private readonly authService = inject(AuthService);

  private readonly motion = inject(MotionService);

  @ViewChildren('productTile', { read: ElementRef })
  private productTiles!: QueryList<ElementRef<HTMLElement>>;

  private tileChanges?: Subscription;

  readonly allProducts = signal<Product[]>([]);

  readonly filteredProducts = signal<Product[]>([]);

  readonly searchText = signal('');

  readonly loading = signal(true);

  readonly errorMessage = signal('');

  constructor() {
    effect(() => this.loadProducts(this.farmCategory.selected()));
  }

  ngAfterViewInit(): void {
    this.tileChanges = this.productTiles.changes.subscribe((tiles: QueryList<ElementRef<HTMLElement>>) => {
      this.motion.animateCategoryFilter(tiles.toArray().map((tile) => tile.nativeElement), this.farmCategory.selected());
    });
  }

  ngOnDestroy(): void {
    this.tileChanges?.unsubscribe();
  }

  ngOnInit(): void {
    this.cartService.loadCart();
  }

  loadProducts(category: ProductCategory = this.farmCategory.selected()): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.productService.getProducts(category).subscribe({
      next: (response: Product[]) => {
        this.allProducts.set(response);

        this.filteredProducts.set(response);
        this.loading.set(false);
      },

      error: (error) => {
        console.error(error);

        this.errorMessage.set(error?.status === 0
          ? 'Could not reach RK Farms. Check your internet connection and try again.'
          : 'Products could not be loaded. Please try again in a moment.');

        this.loading.set(false);
      },
    });
  }

  categoryDescription(): string {
    switch (this.farmCategory.selected()) {
      case 'POULTRY': return 'Farm-raised poultry products, selected with care and delivered to your doorstep.';
      case 'VEGETABLES': return 'Fresh, seasonal vegetables grown on our farm and brought straight to your kitchen.';
      default: return 'Milk, curd, butter, paneer and more, delivered fresh from our farm.';
    }
  }

  clearSearch(): void {
    this.searchText.set('');
    this.filteredProducts.set(this.allProducts());
  }

  search(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim().toLowerCase();

    this.searchText.set(value);

    if (!value) {
      this.filteredProducts.set(this.allProducts());

      return;
    }

    this.filteredProducts.set(
      this.allProducts().filter(
        (product) =>
          product.name.toLowerCase().includes(value) ||
          product.description.toLowerCase().includes(value) ||
          product.unit.toLowerCase().includes(value),
      ),
    );
  }

  addToCart(productId: number): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/auth/login']);

      return;
    }

    const product = this.allProducts().find((x) => x.id === productId);

    if (!product) {
      return;
    }

    if (product.sizes?.length) {
      this.bottomSheet
        .open(ProductSizeSheet, {
          data: product,
        })
        .afterDismissed()
        .subscribe((size: ProductSize) => {
          if (!size) {
            return;
          }

          this.cartService
            .addToCart({
              productId,

              productSizeId: size.id,

              quantity: 1,
            })
            .subscribe();
        });

      return;
    }

    this.cartService
      .addToCart({
        productId,

        quantity: 1,
      })
      .subscribe();
  }

  increase(productId: number): void {
    const item = this.cartService.getCartItem(productId);

    if (!item) {
      return;
    }

    this.cartService.increaseQuantity(item.id).subscribe({
      next: () => this.cartService.loadCart(),
    });
  }

  decrease(productId: number): void {
    const item = this.cartService.getCartItem(productId);

    if (!item) {
      return;
    }

    const request =
      item.quantity === 1
        ? this.cartService.removeItem(item.id)
        : this.cartService.decreaseQuantity(item.id);

    request.subscribe({
      next: () => this.cartService.loadCart(),
    });
  }

  viewProduct(productId: number): void {
    this.router.navigate(['/products', productId]);
  }
}
