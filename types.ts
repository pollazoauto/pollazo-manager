
export type OrderStatus = 'pending' | 'in_progress' | 'ready' | 'delivered';

export interface Client {
  id: string;
  name: string;
  phone: string;
  vehicleBrand?: string;
  vehicleModel: string;
  plate: string;
  createdAt: number;
}

export interface WorkOrder {
  id: string;
  clientId: string;
  clientName: string; // Desnormalizado para facilitar
  vehicleBrand?: string;
  vehicleModel: string;
  plate: string;
  serviceType: string;
  price: number;
  estimatedTime: string;
  status: OrderStatus;
  notes?: string;
  photos?: string[]; // Base64 strings
  createdAt: number;
  updatedAt: number;
  startedAt?: number; // Momento exato que entrou em produção (in_progress)
}

export interface DashboardStats {
  totalRevenue: number;
  activeOrders: number;
  completedToday: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

// Interface antiga de exibição (mantida para compatibilidade se necessário, mas foco no ServiceItem)
export interface Service {
  id: string;
  title: string;
  description: string;
  price: string;
  image: string;
  features: string[];
}

// Nova interface para o Gerenciador de Serviços
export interface ServiceItem {
  id: string;
  title: string;
  price: number;
  estimatedTime: string;
  category: 'service' | 'combo';
  description?: string;
  pixLink?: string;  // Link de pagamento PIX
  cardLink?: string; // Link de pagamento Cartão
}

export type AppointmentStatus = 'pending' | 'in_progress' | 'completed' | 'canceled';

export interface ClientAppointment {
  id: string;
  clientName: string;
  vehicleModel: string;
  plate: string;
  phone: string;
  serviceId: string;
  date: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: number;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface ReminderCampaign {
  id: string;
  title: string; // Ex: "Clientes Toyota 30 dias"
  description: string; // O prompt original
  messageTemplate: string; // O texto gerado pela IA
  targetClientIds: string[]; // IDs dos clientes filtrados
  createdAt: number;
}
