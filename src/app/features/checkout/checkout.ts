import { UserService } from './../../core/services/user-service';
import { Component, inject, signal } from '@angular/core';
import { CartService } from '../../core/services/cart-service';
import { AuthService } from '../../core/services/auth-service';

@Component({
  imports: [],
  selector: 'app-checkout',
  styleUrl: './checkout.scss',
  templateUrl: './checkout.html',
})
export class Checkout {
  cartService = inject(CartService);
  authService = inject(AuthService);



  ngOnInit() {
    if (this.authService.isLoggedIn()) {
      this.cartService.getCart();
    }
  }
}
