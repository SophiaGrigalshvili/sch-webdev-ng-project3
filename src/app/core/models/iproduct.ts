
export interface IProduct {
  id: number;
  name: 'string';
  description: 'string';
  vegetarian: boolean;
  spiciness: number;
  rate: number;
  price: number;
  image: 'string';
  canDelete: boolean;

  categoryId?: number;
  ingredients?: string[];
  method?: string;
  items?: [];
}

export interface IProductData {
  products: IProduct[];
  hasMore: boolean;
}

export interface IMetaData {
  data: IProductData;
  meta: {};
}

export interface IMetaDataId {
  data: IProduct;
  meta: {};
}

export interface IMetaDataCategory {
  data: ICategories[];
  meta: {};
}

export interface ICategories {
  name: string;
  id: number;
  canDelete: boolean;
}

export interface IProductsFilters {
  Query: string;
  Vegetarian: string;
  Rate: string;
  Spiciness: string;
  MinPrice: string;
  MaxPrice: string;
  CategoryId: string;
}

export interface IProductsFiltersParam {
  Query: string;
  Vegetarian: boolean;
  Rate: number;
  Spiciness: number;
  MinPrice: number;
  MaxPrice: number;
  CategoryId: number;
}
