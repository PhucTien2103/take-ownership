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

// --- Named per spec (Bước 3) ---

export function imageUrl(imagePath: string): string {
  if (!imagePath) return "";
  const filename = imagePath.replace(/\\/g, "/").replace(/^.*images\//, "");
  return "http://localhost:8000/images/" + filename;
}

export function getProducts(params?: {
  search?: string;
  category?: string;
  grade?: string;
}): Promise<Product[]> {
  const searchParams = new URLSearchParams();
  if (params?.search) searchParams.set("search", params.search);
  if (params?.category) searchParams.set("category", params.category);
  if (params?.grade) searchParams.set("grade", params.grade);
  const qs = searchParams.toString();
  return api.get<Product[]>(`/products${qs ? "?" + qs : ""}`).then((r) => r.data);
}

export function getProduct(id: string): Promise<Product> {
  return api.get<Product>(`/products/${id}`).then((r) => r.data);
}

export function createProduct(data: Omit<Product, "id">): Promise<Product> {
  return api.post<Product>("/products", data).then((r) => r.data);
}

export function updateProduct(id: string, data: Omit<Product, "id">): Promise<Product> {
  return api.put<Product>(`/products/${id}`, data).then((r) => r.data);
}

export function getOrders(): Promise<Order[]> {
  return api.get<Order[]>("/orders").then((r) => r.data);
}

export function createOrder(data: OrderIn): Promise<{ order_code: string; total: number }> {
  return api.post("/orders", data).then((r) => r.data).catch((err) => {
    return Promise.reject(err);
  });
}

// --- Legacy aliases (keep pages working without changes) ---
export const fetchProducts = (): Promise<Product[]> => getProducts();
export const fetchProduct = (id: string): Promise<Product> => getProduct(id);
export const fetchOrders = (): Promise<Order[]> => getOrders();
export const placeOrder = (data: OrderIn): Promise<{ order_code: string; total: number }> =>
  createOrder(data);
