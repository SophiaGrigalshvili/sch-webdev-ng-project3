export interface ICart {
  totalItems: number;
  totalPrice: number;
  items: ICartItems[];
}

export interface ICartItems {
  id: number;
  quantity: number;
  product: ICartProduct;
}

export interface ICartProduct {
  id: number;
  name: string;
  description: string;
  vegeterian: boolean;
  spiciness: number;
  rate: number;
  price: number;
  image: string;
  canDelete: boolean;
}

export interface ICartMetaData {
  data: ICart;
  meta: {};
}

export interface IChangeQty {
  itemId: number;
  quantity: number;
}

export interface ICheckoutResp {
  isSuccess: boolean;
  error: ICheckoutError;
}

export interface ICheckoutError {
  message: string;
  statusCode: number;
}

export interface ICheckoutMetaData {
  data: ICheckoutResp;
  meta: {};
}
