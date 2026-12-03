import { ActivatedRoute } from '@angular/router';
import { ProductService } from './../../core/services/product-service';
import { Component, inject, signal } from '@angular/core';
import { Card } from '../../layout/card/card';
import { IProduct } from '../../core/models/iproduct';

@Component({
  imports: [Card],
  selector: 'app-details',
  styleUrl: './details.scss',
  templateUrl: './details.html',
})
export class Details {
  productService = inject(ProductService);
  route = inject(ActivatedRoute);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    // const id = signal<string | null>(this.route.snapshot.paramMap.get('id'))

    if (id) {
      const NumId = Number(id);
      this.productService.getProductById(NumId);

      //DOESNT WORK!!
      // let categoryId = this.productService.productById()?.categoryId;
      // let dish = signal<IProduct>

      // console.log('category id', categoryId);

      // this.productService.getSimilarItems(categoryId);
    }
  }
}
