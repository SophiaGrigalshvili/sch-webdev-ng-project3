import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { UserService } from './core/services/user-service';
import { AuthService } from './core/services/auth-service';
import { CartService } from './core/services/cart-service';
import { ProductService } from './core/services/product-service';

@Component({
  imports: [RouterOutlet, Header, Footer],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('project');

  protected readonly router = inject(Router);

  userService = inject(UserService);
  authService = inject(AuthService);
  cartService = inject(CartService);
  productService = inject(ProductService);

  isErrorDivActive: boolean = false;

  openError() {
    if (this.userService.errorMsg()) {
      this.isErrorDivActive = true;
    }

    if (this.authService.errorMsg()) {
      this.isErrorDivActive = true;
    }

    if (this.cartService.errorMsg()) {
      this.isErrorDivActive = true;
    }

    if (this.productService.errorMsg()) {
      this.isErrorDivActive = true;
    }
  }

  closeError() {
    this.isErrorDivActive = true;
  }
}
