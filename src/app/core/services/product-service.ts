import { HttpClient, HttpParams } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import {
  ICategories,
  IMetaData,
  IMetaDataCategory,
  IMetaDataId,
  IProduct,
  IProductData,
  IProductsFilters,
  IProductsFiltersParam,
} from '../models/iproduct';

@Service()
export class ProductService {
  private http = inject(HttpClient);
  private readonly BASE_URL = 'https://restaurantapi.stepacademy.ge';

  isLoading = signal<boolean>(false);
  errorMsg = signal<string | null>(null);

  totalIsLoading = signal<boolean>(false);
  totalErrorMsg = signal<string | null>(null);

  hasMore = signal<boolean>(false);

  productsData = signal<IProduct[]>([]);
  numOfProducts = 0;

  similarProducts = signal<IProduct[]>([]);
  popularProducts = signal<IProduct[]>([]);

  productById = signal<IProduct | null>(null);
  productByIdCategory = signal<number>(0);

  allProducts = signal<IProduct[]>([]);
  totalProducts = 0;

  categories = signal<ICategories[]>([]);

  getAllProducts(Take = 100, Page = 1) {
    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.http.get<IMetaData>(`${this.BASE_URL}/api/products?Take=${Take}&Page=${Page}`).subscribe({
      next: (data) => {
        this.hasMore.set(data.data.hasMore);

        this.productsData.set(data.data.products);
        this.popularProducts.set(data.data.products.sort((a, b) => b.rate - a.rate).slice(0, 6));
        this.numOfProducts = this.productsData().length;

        console.log('all dishes:', this.productsData());
        console.log('popular dishes:', this.popularProducts());
        console.log('has more pages:', this.hasMore());
        console.log('displaying products:', this.numOfProducts);

        this.isLoading.set(false);
      },
      error: (err) => {
        console.log('error in getting products:', err);

        this.errorMsg.set('There was a problem getting products!');
        this.isLoading.set(false);
      },
    });
  }

  getProductById(id: number) {
    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.http.get<IMetaDataId>(`${this.BASE_URL}/api/products/${id}`).subscribe({
      next: (data) => {
        this.productById.set(data.data);

        console.log(this.productById());

        //get similar products
        // this.getSimilarItems(data.data.categoryId);

        if (data.data.categoryId) {
          let category = data.data.categoryId;

          this.productByIdCategory.set(category);
          console.log('prod category:', this.productByIdCategory());

          this.getSimilarItems(category, id);
        }

        this.isLoading.set(false);
      },
      error: (err) => {
        console.log('error in getting product:', err);

        this.errorMsg.set('There was a problem getting the product!');
        this.isLoading.set(false);
      },
    });
  }
  getTotalNumOfProducts(Take = 100, Page = 1) {
    this.totalIsLoading.set(true);
    this.totalErrorMsg.set(null);

    this.http.get<IMetaData>(`${this.BASE_URL}/api/products?Take=${Take}&Page=${Page}`).subscribe({
      next: (data) => {
        this.totalIsLoading.set(false);

        this.allProducts.set(data.data.products);
        this.totalProducts = this.allProducts().length;

        console.log('total number of products:', this.totalProducts);

        this.totalIsLoading.set(false);
      },
      error: (err) => {
        console.log('error in getting All products:', err);

        this.totalErrorMsg.set('There was a problem getting All products!');
        this.totalIsLoading.set(false);
      },
    });
  }

  getCategories() {
    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.http.get<IMetaDataCategory>(`${this.BASE_URL}/api/categories`).subscribe({
      next: (data) => {
        this.categories.set(data.data);

        console.log('categories:', this.categories());

        this.isLoading.set(false);
      },
      error: (err) => {
        console.log('error in getting categories:', err);

        this.errorMsg.set(err.error.detail);
        console.log(this.errorMsg());

        this.isLoading.set(false);
      },
    });
  }

  stringToBoolean(str: string | undefined | null): boolean {
    if (!str) {
      return false;
    }
    return str.trim().toLocaleLowerCase() === 'true';
  }

  filterProducts(
    filters: IProductsFilters,
    Take: number = 100,
    Page: number = 1,
    getMaxNum: boolean = true,
    getSimilar: boolean = false,
    productId?: number,
  ) {
    console.log('--------------------------');
    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.totalIsLoading.set(true);

    let params = new HttpParams()
      .set('Take', Take)
      .set('Page', Page)
      .set('MaxPrice', 50)
      .set('MinPrice', 0)
      .set('Query', '')
      .set('Rate', 0)
      .set('Vegetarian', false)
      .set('Category', 0);

    const apiParams: Record<string, string> = {
      Query: filters.Query,
      Vegetarian: filters.Vegetarian,
      Rate: filters.Rate,
      Spiciness: filters.Spiciness,
      MinPrice: filters.MinPrice,
      MaxPrice: filters.MaxPrice,
      CategoryId: filters.CategoryId,
    };

    for (const [key, value] of Object.entries(apiParams)) {
      if (value) {
        params = params.set(key, value);
      }
    }

    console.log('filters:', Object.entries(apiParams));

    this.http.get<IMetaData>(`${this.BASE_URL}/api/products/filter`, { params }).subscribe({
      next: (data) => {
        if (getMaxNum) {
          this.allProducts.set(data.data.products);
          this.totalProducts = this.allProducts().length;

          console.log('total number of products:', this.totalProducts, this.allProducts().length);

          this.totalIsLoading.set(false);

          return;
        }

        // if (getSimilar) {
        //   this.similarProducts.set(
        //     data.data.products
        //       .sort((a, b) => b.rate - a.rate)
        //       .filter((p) => p.id === productId)
        //       .slice(0, 3),
        //   );
        //   console.log('similar:', this.similarProducts());

        //   this.isLoading.set(false);
        // }

        this.productsData.set(data.data.products);
        console.log('currently displaying:', this.productsData());
        this.hasMore.set(data.data.hasMore);

        this.isLoading.set(false);
        this.totalIsLoading.set(false);
      },
      error: (err) => {
        this.errorMsg.set('couldnt get filtered products!');
        console.log(this.errorMsg(), err);
        this.isLoading.set(false);
      },
    });
  }

  getFilteredCount(filters: IProductsFilters, Take: number = 100, Page: number = 1) {}

  getSimilarItems(categoryId: number | undefined, productId: number) {
    console.log('--------------------------');
    this.isLoading.set(true);
    this.errorMsg.set(null);

    console.log('categryId', categoryId);

    this.http
      .get<IMetaData>(
        `${this.BASE_URL}/api/products/filter?Take=100&Page=1&CatrgoryId=${categoryId}`,
      )
      .subscribe({
        next: (data) => {
          this.similarProducts.set(
            data.data.products
              .sort((a, b) => b.rate - a.rate)
              .filter((p) => p.id !== productId)
              .slice(0, 3),
          );
          console.log('similar:', this.similarProducts());

          this.isLoading.set(false);
        },
        error: (err) => {
          this.errorMsg.set('couldnt get similar products!');
          console.log(this.errorMsg(), err);
          this.isLoading.set(false);
        },
      });
  }
}
