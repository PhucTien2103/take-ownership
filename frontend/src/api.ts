import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export interface Product {
  id: string;
  name: string;
  category: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  description: string | null;
  image: string | null;
}

export interface OrderLineOut {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  lines: OrderLineOut[];
  shipping_fee: number;
  total: number;
  status: string;
  created_at: string;
}

export interface OrderIn {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  lines: { product_id: string; quantity: number }[];
}

export const fetchProducts = (): Promise<Product[]> =>
  api.get<Product[]>("/products").then((r) => r.data);

export const fetchProduct = (id: string): Promise<Product> =>
  api.get<Product>(`/products/${id}`).then((r) => r.data);

export const createProduct = (data: Omit<Product, "id">): Promise<Product> =>
  api.post<Product>("/products", data).then((r) => r.data);

export const updateProduct = (id: string, data: Omit<Product, "id">): Promise<Product> =>
  api.put<Product>(`/products/${id}`, data).then((r) => r.data);

export const fetchOrders = (): Promise<Order[]> =>
  api.get<Order[]>("/orders").then((r) => r.data);

export const placeOrder = (data: OrderIn): Promise<{ order_code: string; total: number }> =>
  api.post("/orders", data).then((r) => r.data);
