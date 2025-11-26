import axios, { AxiosError } from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import type {
  CityDto,
  CityCreateDto,
  OrderDto,
  OrderCreateDto,
  OrderUpdateDto,
  PickupPointDto,
  PickupPointCreateDto,
  PickupPointUpdateDto,
  ProductDto,
  ProductCreateDto,
  ProductUpdateDto,
  RegisterDto,
  LoginDto,
  AuthResponse,
  UserProfile,
  OrderStatus,
  ProductStatus,
} from '../types';

const BASE_URL = 'http://localhost:8080/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor для добавления токена
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token');
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor для обработки ошибок
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Токен истек или невалиден
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async register(data: RegisterDto): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/register', data);
    return response.data;
  }

  async login(data: LoginDto): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/login', data);
    return response.data;
  }

  async getUserProfile(): Promise<UserProfile> {
    const response = await this.client.get<UserProfile>('/user');
    return response.data;
  }

  // Cities
  async createCity(data: CityCreateDto): Promise<CityDto> {
    const response = await this.client.post<CityDto>('/cities', data);
    return response.data;
  }

  async getCity(id: number): Promise<CityDto> {
    const response = await this.client.get<CityDto>(`/cities/${id}`);
    return response.data;
  }

  async getAllCities(): Promise<CityDto[]> {
    const response = await this.client.get<CityDto[]>('/cities');
    return response.data;
  }

  async getCityByName(name: string): Promise<CityDto> {
    const response = await this.client.get<CityDto>(`/cities/name/${encodeURIComponent(name)}`);
    return response.data;
  }

  async updateCity(id: number, data: CityCreateDto): Promise<CityDto> {
    const response = await this.client.put<CityDto>(`/cities/${id}`, data);
    return response.data;
  }

  async deleteCity(id: number): Promise<void> {
    await this.client.delete(`/cities/${id}`);
  }

  async cityExists(name: string): Promise<boolean> {
    const response = await this.client.get<boolean>(`/cities/exists/${encodeURIComponent(name)}`);
    return response.data;
  }

  // Orders
  async createOrder(data: OrderCreateDto): Promise<OrderDto> {
    const response = await this.client.post<OrderDto>('/orders', data);
    return response.data;
  }

  async updateOrder(id: number, data: OrderUpdateDto): Promise<OrderDto> {
    const response = await this.client.put<OrderDto>(`/orders/${id}`, data);
    return response.data;
  }

  async getOrder(id: number): Promise<OrderDto> {
    const response = await this.client.get<OrderDto>(`/orders/${id}`);
    return response.data;
  }

  async getOrderByNumber(orderNumber: string): Promise<OrderDto> {
    const response = await this.client.get<OrderDto>(`/orders/number/${orderNumber}`);
    return response.data;
  }

  async getDriverOrders(): Promise<OrderDto[]> {
    const response = await this.client.get<OrderDto[]>('/orders/driver');
    return response.data;
  }

  async getOrdersByStatus(status: OrderStatus): Promise<OrderDto[]> {
    const response = await this.client.get<OrderDto[]>(`/orders/status/${status}`);
    return response.data;
  }

  async getOrdersByDateRange(startDate: string, endDate: string): Promise<OrderDto[]> {
    const response = await this.client.get<OrderDto[]>('/orders/date-range', {
      params: { startDate, endDate },
    });
    return response.data;
  }

  async updateOrderStatus(id: number, status: OrderStatus): Promise<OrderDto> {
    const response = await this.client.put<OrderDto>(`/orders/${id}/status`, null, {
      params: { status },
    });
    return response.data;
  }

  async assignDriver(orderId: number, driverId: number): Promise<OrderDto> {
    const response = await this.client.put<OrderDto>(`/orders/${orderId}/assign-driver`, null, {
      params: { driverId },
    });
    return response.data;
  }

  async getOverdueOrders(): Promise<OrderDto[]> {
    const response = await this.client.get<OrderDto[]>('/orders/overdue');
    return response.data;
  }

  async deleteOrder(id: number): Promise<void> {
    await this.client.delete(`/orders/${id}`);
  }

  // Pickup Points
  async createPickupPoint(data: PickupPointCreateDto): Promise<PickupPointDto> {
    const response = await this.client.post<PickupPointDto>('/pickup-points', data);
    return response.data;
  }

  async updatePickupPoint(id: number, data: PickupPointUpdateDto): Promise<PickupPointDto> {
    const response = await this.client.put<PickupPointDto>(`/pickup-points/${id}`, data);
    return response.data;
  }

  async getPickupPoint(id: number): Promise<PickupPointDto> {
    const response = await this.client.get<PickupPointDto>(`/pickup-points/${id}`);
    return response.data;
  }

  async getAllPickupPoints(): Promise<PickupPointDto[]> {
    const response = await this.client.get<PickupPointDto[]>('/pickup-points');
    return response.data;
  }

  async getPickupPointsByCity(cityId: number): Promise<PickupPointDto[]> {
    const response = await this.client.get<PickupPointDto[]>(`/pickup-points/city/${cityId}`);
    return response.data;
  }

  async getPickupPointsByType(type: string): Promise<PickupPointDto[]> {
    const response = await this.client.get<PickupPointDto[]>(`/pickup-points/type/${type}`);
    return response.data;
  }

  async getAvailablePickupPoints(cityId: number): Promise<PickupPointDto[]> {
    const response = await this.client.get<PickupPointDto[]>(`/pickup-points/available/city/${cityId}`);
    return response.data;
  }

  async getAvailableColdStoragePickupPoints(cityId: number): Promise<PickupPointDto[]> {
    const response = await this.client.get<PickupPointDto[]>(
      `/pickup-points/available/cold-storage/city/${cityId}`
    );
    return response.data;
  }

  async updatePickupPointLoad(id: number, loadChange: number): Promise<PickupPointDto> {
    const response = await this.client.put<PickupPointDto>(`/pickup-points/${id}/load`, null, {
      params: { loadChange },
    });
    return response.data;
  }

  async deletePickupPoint(id: number): Promise<void> {
    await this.client.delete(`/pickup-points/${id}`);
  }

  // Products
  async createProduct(data: ProductCreateDto): Promise<ProductDto> {
    const response = await this.client.post<ProductDto>('/products', data);
    return response.data;
  }

  async updateProduct(id: number, data: ProductUpdateDto): Promise<ProductDto> {
    const response = await this.client.put<ProductDto>(`/products/${id}`, data);
    return response.data;
  }

  async getProduct(id: number): Promise<ProductDto> {
    const response = await this.client.get<ProductDto>(`/products/${id}`);
    return response.data;
  }

  async updateProductStatus(id: number, status: ProductStatus): Promise<ProductDto> {
    const response = await this.client.put<ProductDto>(`/products/${id}/status`, null, {
      params: { status },
    });
    return response.data;
  }

  async deleteProduct(id: number): Promise<void> {
    await this.client.delete(`/products/${id}`);
  }

  async getMyProducts(): Promise<ProductDto[]> {
    const response = await this.client.get<ProductDto[]>('/products/my-products');
    return response.data;
  }

  // Попытка получить все товары (если эндпоинт существует)
  // Внимание: согласно документации API, такого эндпоинта может не быть
  async getAllProducts(): Promise<ProductDto[]> {
    try {
      const response = await this.client.get<ProductDto[]>('/products');
      return response.data;
    } catch (error: any) {
      // Если эндпоинт не существует (404), пробуем my-products
      if (error.response?.status === 404) {
        console.warn('Эндпоинт /products не найден, используем /products/my-products');
        return this.getMyProducts();
      }
      throw error;
    }
  }
}

export const apiClient = new ApiClient();

