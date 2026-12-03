import { Component, computed, inject, signal } from '@angular/core';
import { ProductService } from '../../core/services/product-service';
import { Card } from '../../layout/card/card';
import { IProductsFilters } from '../../core/models/iproduct';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

const QUERY_KEYS: Record<keyof IProductsFilters, string> = {
  Query: 'Query',
  Vegetarian: 'Vegetarian',
  Rate: 'Rate',
  Spiciness: 'Spiciness',
  MinPrice: 'MinPrice',
  MaxPrice: 'MaxPrice',
  CategoryId: 'CategoryId',
};

const EMPTY_FILTERS: IProductsFilters = {
  Query: '',
  Vegetarian: '',
  Rate: '',
  Spiciness: '',
  MinPrice: '',
  MaxPrice: '',
  CategoryId: '',
};

@Component({
  imports: [Card, FormsModule],
  selector: 'app-shop',
  styleUrl: './shop.scss',
  templateUrl: './shop.html',
})
export class Shop {
  productService = inject(ProductService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  currentPage: number = 1;
  pageLimit: number = 10;

  pages = computed(() => {
    let totalPages = Math.ceil(this.productService.totalProducts / this.pageLimit);
    let result = [];
    for (let i = 1; i <= totalPages; i++) {
      result.push(i);
    }
    return result;
  });

  changePage(page: number) {
    this.currentPage = page;
    this.productService.getAllProducts(this.pageLimit, this.currentPage);

    this.pages = computed(() => {
      let totalPages = Math.ceil(this.productService.allProducts().length / 10);
      let result = [];
      for (let i = 1; i <= totalPages; i++) {
        result.push(i);
      }
      return result;
    });
  }

  //filters

  filters = signal<IProductsFilters>(EMPTY_FILTERS);
  queryInput = '';

  hasActiveFilters = computed(() =>
    Object.values(this.filters()).some((value) => value !== '' || value == 0 || value == false),
  );

  loadProducts() {
    this.productService.filterProducts(this.filters(), this.pageLimit, this.currentPage);
  }

  updateFilters(changes: Partial<IProductsFilters>) {
    const queryParams: Record<string, string | null> = {
      page: null,
    };

    for (const [field, value] of Object.entries(changes)) {
      queryParams[QUERY_KEYS[field as keyof IProductsFilters]] = value || null;

      this.router.navigate([], {
        relativeTo: this.route,
        queryParams,
        queryParamsHandling: 'merge',
      });
    }
  }

  resetFilters() {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
    });
  }

  //

  ngOnInit() {
    this.productService.getCategories();

    this.route.queryParamMap.subscribe((params) => {
      const page = Number(params.get('Page'));
      const filtersData = { ...EMPTY_FILTERS };

      for (const field of Object.keys(QUERY_KEYS) as (keyof IProductsFilters)[]) {
        filtersData[field] = params.get(QUERY_KEYS[field]) ?? '';
      }

      this.filters.set(filtersData);
      this.queryInput = filtersData.Query;
      this.currentPage = Number.isInteger(page) && page > 0 ? page : 1;

      this.productService.filterProducts(this.filters(), 200, 1, true);
      this.productService.filterProducts(this.filters(), this.pageLimit, this.currentPage, false);
      this.productService.isLoading.set(true);
      this.productService.isLoading.set(false);
    });
    // this.productService.getAllProducts(this.pageLimit, this.currentPage);
    // this.productService.getTotalNumOfProducts();

    console.log('--------------------------');
  }

  isFiltersVisible = signal<boolean>(false);

  toggleFiltersDiv() {
    this.isFiltersVisible.set(!this.isFiltersVisible());
  }

  isVegetarian = signal<boolean>(false);
  isVegetarianStr = signal<string>('');

  changeVegetarian() {
    this.isVegetarian.set(!this.isVegetarian());
  }

  boolToString(value: boolean) {
    if (value) {
      this.isVegetarianStr.set('true');
    } else {
      this.isVegetarianStr.set('false');
    }
  }

  spicyValue = '0';
  ratingValue = '0.0';
  minRange = '0';
  maxRange = '50';
}
