import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import {
  ICart,
  ICartItems,
  ICartMetaData,
  ICheckoutMetaData,
  ICheckoutResp,
} from '../models/icart';

@Service()
export class CartService {
  private http = inject(HttpClient);
  private readonly BASE_URL = 'https://restaurantapi.stepacademy.ge';

  isLoading = signal<boolean>(false);
  errorMsg = signal<string | null>(null);
  popupMsg = signal<string | null>(null);

  prodIsLoading = signal<boolean>(false);

  cartData = signal<ICartItems[]>([]);
  cartTotalPrice = signal<number>(0);
  cartTotalItems = signal<number>(0);

  tax = signal<number>(0);

  totalPrice = computed(() => this.cartTotalPrice() + this.tax());

  getCart() {
    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.http.get<ICartMetaData>(`${this.BASE_URL}/api/cart`).subscribe({
      next: (data) => {
        console.log(data);

        if (data.data.totalItems === 0) {
          this.errorMsg.set('cart currently empty!');

          this.isLoading.set(false);
          return;
        }

        this.cartData.set(data.data.items);
        this.cartTotalItems.set(data.data.totalItems);
        this.cartTotalPrice.set(data.data.totalPrice);

        const updatedTax = Number((this.cartTotalPrice() * 0.1).toFixed(2));
        this.tax.set(updatedTax);

        this.isLoading.set(false);
      },
      error: (err) => {
        console.log('error in getting cart:', err);

        this.errorMsg.set('There was a problem getting cart!');
        this.isLoading.set(false);
      },
    });
  }

  addToCart(productId: number, qty: number = 1) {
    this.isLoading.set(true);
    this.errorMsg.set(null);

    let product = {
      productId: productId,
      quantity: qty,
    };

    this.http.get<ICartMetaData>(`${this.BASE_URL}/api/cart`).subscribe({
      next: (data) => {
        const existingProduct = data.data.items.find((p) => p.id === productId);

        if (existingProduct) {
          let newQty = existingProduct.quantity + qty;

          this.changeQuantity(productId, newQty);
        } else {
          this.http
            .post<ICheckoutMetaData>(`${this.BASE_URL}/api/cart/add-to-cart`, product)
            .subscribe({
              next: (data) => {
                console.log(data);

                this.isLoading.set(false);
              },
              error: (err) => {
                console.log('error in adding to cart', err);
                this.errorMsg.set(err.error.detail);
                console.log('msg:', this.errorMsg());

                this.isLoading.set(false);
              },
            });
        }
        console.log(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.log('error in getting cart:', err);

        this.errorMsg.set('There was a problem getting cart!');
        this.isLoading.set(false);
      },
    });
  }

  changeQuantity(productId: number, newQty: number, isCart: boolean = false) {
    if (isCart) {
      this.prodIsLoading.set(true);
      this.errorMsg.set(null);

      const product = this.cartData().find((p) => p.id === productId);

      if (product) {
        const updatedProduct = {
          itemId: productId,
          quantity: product.quantity + newQty,
        };

        if (updatedProduct.quantity < 1) {
          this.deleteFromCart(productId);

          this.prodIsLoading.set(false);
          return;
        }

        if (newQty === 1) {
          this.cartTotalPrice.set(this.cartTotalPrice() + product.product.price);
        } else if (newQty === -1) {
          this.cartTotalPrice.set(this.cartTotalPrice() - product.product.price);
        }

        const updatedTax = Number((this.cartTotalPrice() * 0.1).toFixed(2));
        this.tax.set(updatedTax);

        this.http
          .put<ICheckoutResp>(`${this.BASE_URL}/api/cart/edit-quantity`, updatedProduct)
          .subscribe({
            next: (data) => {
              console.log(data);

              if (!data.isSuccess) {
                this.errorMsg.set(data.error.message);
              }
            },
            error: (err) => {
              console.log('error in updating quantity', err);
              this.errorMsg.set('error in updating quantity');
            },
          });

        const updatedCart = computed(() =>
          this.cartData().map((p) =>
            p.id === productId ? { ...p, quantity: updatedProduct.quantity } : p,
          ),
        );

        this.cartData.set(updatedCart());

        console.log(this.cartData());

        this.prodIsLoading.set(false);
      } else {
        this.errorMsg.set('couldnt find product in cart');
      }
    } else {
      this.isLoading.set(true);
      this.errorMsg.set(null);

      this.http
        .put<ICheckoutResp>(`${this.BASE_URL}/api/cart/edit-quantity`, {
          itemId: productId,
          quantity: newQty,
        })
        .subscribe({
          next: (data) => {
            console.log(data);
            if (!data.isSuccess) {
              this.errorMsg.set(data.error.message);
            }

            this.isLoading.set(false);

            this.isLoading.set(false);
          },
          error: (err) => {
            console.log('error in updating quantity', err);
            this.errorMsg.set('error in updating quantity');

            this.isLoading.set(false);
          },
        });
    }
  }

  deleteFromCart(productId: number) {
    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.http
      .delete<ICheckoutMetaData>(`${this.BASE_URL}/api/cart/remove-from-cart/${productId}`)
      .subscribe({
        next: (data) => {
          console.log(data);

          const product = this.cartData().find((p) => p.id === productId);
          if (product) {
            const productPrice = product.quantity * product.product.price;
            this.cartTotalPrice.set(this.cartTotalPrice() - productPrice);
          }

          const updatedTax = Number((this.cartTotalPrice() * 0.1).toFixed(2));
          this.tax.set(updatedTax);

          this.cartTotalItems.set(this.cartTotalItems() - 1);

          const updatedCart = computed(() => this.cartData().filter((p) => p.id !== productId));
          this.cartData.set(updatedCart());

          this.isLoading.set(false);
        },

        error: (err) => {
          console.log('error deleteing item', err);
          this.errorMsg.set('error deleteing item');

          this.isLoading.set(false);
        },
      });
  }

  checkout() {
    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.http.post<any>(`${this.BASE_URL}/api/cart/checkout`, '').subscribe({
      next: (data) => {
        console.log(data);

        if (!data.isSuccess) {
          this.errorMsg.set(data.error.message);

          this.isLoading.set(false);
          return;
        }

        this.cartData.set([]);
        this.cartTotalPrice.set(0);
        this.cartTotalItems.set(0);

        this.popupMsg.set('thank you for your purchase!');

        this.isLoading.set(false);
      },
      error: (err) => {
        console.log('error in checkout', err);
        this.errorMsg.set(err.error.detail);

        this.isLoading.set(false);
      },
    });
  }
}
