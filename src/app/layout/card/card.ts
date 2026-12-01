import { Component, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { ProductService } from '../../core/services/product-service';
import { IProduct } from '../../core/models/iproduct';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart-service';
import { AuthService } from '../../core/services/auth-service';

@Component({
  imports: [RouterLink],
  selector: 'app-card',
  styleUrl: './card.scss',
  templateUrl: './card.html',
})
export class Card {
  cartService = inject(CartService);
  authService = inject(AuthService)

  @Input() dish!: IProduct;
  @Input() isDetails: boolean = false;
  @Input() isHome: boolean = false;
  @Input() isMenu: boolean = false;

  @Output() dishId = new EventEmitter<number>();

  goToDetailsPage() {
    this.dishId.emit(this.dish.id);

    
  }

  dishQuantity = signal<number>(1);

  increase(num: number) {
    this.dishQuantity.set(this.dishQuantity() + num);
  }
}
