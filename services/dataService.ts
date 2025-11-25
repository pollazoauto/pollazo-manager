
import { Client, WorkOrder, FirebaseConfig, ServiceItem, ReminderCampaign } from '../types';
import { initFirebase, getDb, reinitializeApp, testConnection } from './firebase';
import { collection, addDoc, updateDoc, doc, onSnapshot, query, orderBy, setDoc, deleteDoc, getDocs } from 'firebase/firestore';
import { SERVICE_CATALOG, DEFAULT_FIREBASE_CONFIG } from '../constants';

const LOCAL_STORAGE_CLIENTS = 'elite_clients';
const LOCAL_STORAGE_ORDERS = 'elite_orders';
const LOCAL_STORAGE_SERVICES = 'elite_services_catalog';
const LOCAL_STORAGE_CONFIG = 'pollazo_firebase_config';
const LOCAL_STORAGE_BACKUP = 'pollazo_creds_backup';
const LOCAL_STORAGE_CAMPAIGNS = 'pollazo_campaigns';

class DataService {
  private isOnline: boolean = false;
  private db: any = null;

  async initialize(): Promise<boolean> {
    let configToUse: FirebaseConfig | null = null;
    
    // 1. Tenta ler do armazenamento local
    const savedConfig = localStorage.getItem(LOCAL_STORAGE_CONFIG);
    if (savedConfig) {
      try {
        configToUse = JSON.parse(savedConfig);
      } catch (e) {
        console.error("Configuração salva corrompida.");
      }
    }

    // 2. Se não tem salvo, tenta o backup
    if (!configToUse) {
      const backup = localStorage.getItem(LOCAL_STORAGE_BACKUP);
      if (backup) {
         try {
           configToUse = JSON.parse(backup);
         } catch(e) {}
      }
    }

    // 3. Se ainda não tem, usa o PADRÃO DO POLLAZO (Auto Connect)
    if (!configToUse) {
      console.log("Nenhuma configuração encontrada. Usando credenciais padrão Pollazo.");
      configToUse = DEFAULT_FIREBASE_CONFIG;
    }

    if (configToUse) {
      // Tenta inicializar com a config encontrada
      if (initFirebase(configToUse)) {
        this.db = getDb();
        try {
           // Teste rápido de conexão
           await testConnection();
           this.isOnline = true;
           
           // Se conectou com sucesso e foi via Default, salva para persistir
           if (!savedConfig) {
             localStorage.setItem(LOCAL_STORAGE_CONFIG, JSON.stringify(configToUse));
             localStorage.setItem(LOCAL_STORAGE_BACKUP, JSON.stringify(configToUse));
           }
        } catch (e) {
           console.warn("Firebase configurado mas falha na conexão:", e);
           // Se for erro de permissão, ainda consideramos "Online" mas sem acesso
           // Se for erro de rede, offline.
           this.isOnline = false;
        }
        return this.isOnline;
      }
    }
    
    return false;
  }

  async saveConfig(config: FirebaseConfig): Promise<boolean> {
    try {
      // 1. Tenta inicializar com as novas credenciais
      await reinitializeApp(config);
      
      // 2. Verifica se pegou a instância do DB corretamente
      const database = getDb();
      if (!database) throw new Error("Não foi possível conectar ao banco de dados.");
      
      this.db = database; // Atualiza a instância temporariamente para o teste

      // 3. CRÍTICO: Tenta escrever no banco para validar permissões
      await testConnection();

      // 4. Se chegou aqui, a config é válida e tem permissão. Salva no Storage.
      localStorage.setItem(LOCAL_STORAGE_CONFIG, JSON.stringify(config));
      localStorage.setItem(LOCAL_STORAGE_BACKUP, JSON.stringify(config));
      
      this.isOnline = true;
      return true;
    } catch (error) {
      console.error("Erro ao salvar config:", error);
      this.isOnline = false;
      this.db = null; // Reseta se falhou
      throw error; // Repassa o erro para o componente mostrar na tela (ex: Permission Denied)
    }
  }

  disconnect() {
    localStorage.removeItem(LOCAL_STORAGE_CONFIG);
    // Não removemos o backup para facilitar reconexão
    window.location.reload();
  }

  getStatus() {
    return this.isOnline ? 'online' : 'offline';
  }

  // --- LISTENERS (Realtime) ---

  subscribeToClients(callback: (clients: Client[]) => void) {
    if (this.isOnline && this.db) {
      const q = query(collection(this.db, 'clients'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const clients = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client));
        callback(clients);
      }, (error) => {
        console.error("Erro ao ouvir clientes:", error);
      });
    } else {
      // Fallback LocalStorage
      const loadLocal = () => {
        const saved = localStorage.getItem(LOCAL_STORAGE_CLIENTS);
        callback(saved ? JSON.parse(saved) : []);
      };
      loadLocal();
      // Simples "listener" para storage event de outras abas no mesmo navegador
      window.addEventListener('storage', loadLocal);
      return () => window.removeEventListener('storage', loadLocal);
    }
  }

  subscribeToOrders(callback: (orders: WorkOrder[]) => void) {
    if (this.isOnline && this.db) {
      // Ordenar por data de atualização ou criação garante que o novo item apareça no topo
      const q = query(collection(this.db, 'orders'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WorkOrder));
        callback(orders);
      }, (error) => {
        console.error("Erro ao ouvir ordens:", error);
      });
    } else {
       // Fallback LocalStorage
      const loadLocal = () => {
        const saved = localStorage.getItem(LOCAL_STORAGE_ORDERS);
        const orders = saved ? JSON.parse(saved) : [];
        // Ordenação manual para local storage
        orders.sort((a: WorkOrder, b: WorkOrder) => b.createdAt - a.createdAt);
        callback(orders);
      };
      loadLocal();
      window.addEventListener('storage', loadLocal);
      return () => window.removeEventListener('storage', loadLocal);
    }
  }

  subscribeToServices(callback: (services: ServiceItem[]) => void) {
    if (this.isOnline && this.db) {
      const q = query(collection(this.db, 'services_catalog'), orderBy('title', 'asc'));
      return onSnapshot(q, (snapshot) => {
        const services = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceItem));
        
        // Se estiver vazio, popula automaticamente com os padrões (Seed)
        if (services.length === 0) {
          this.seedServices();
        } else {
          callback(services);
        }
      }, (error) => {
        console.error("Erro ao ouvir serviços:", error);
      });
    } else {
      const loadLocal = () => {
        const saved = localStorage.getItem(LOCAL_STORAGE_SERVICES);
        if (saved) {
          callback(JSON.parse(saved));
        } else {
          this.seedServices().then(() => {
             const seeded = localStorage.getItem(LOCAL_STORAGE_SERVICES);
             callback(seeded ? JSON.parse(seeded) : []);
          });
        }
      };
      loadLocal();
      window.addEventListener('storage', loadLocal);
      return () => window.removeEventListener('storage', loadLocal);
    }
  }

  subscribeToCampaigns(callback: (campaigns: ReminderCampaign[]) => void) {
    if (this.isOnline && this.db) {
      const q = query(collection(this.db, 'campaigns'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const campaigns = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ReminderCampaign));
        callback(campaigns);
      }, (error) => {
        console.error("Erro ao ouvir campanhas:", error);
      });
    } else {
      const loadLocal = () => {
        const saved = localStorage.getItem(LOCAL_STORAGE_CAMPAIGNS);
        callback(saved ? JSON.parse(saved) : []);
      };
      loadLocal();
      window.addEventListener('storage', loadLocal);
      return () => window.removeEventListener('storage', loadLocal);
    }
  }

  // --- SEED (Carga Inicial) ---
  async seedServices() {
    const defaultServices: ServiceItem[] = SERVICE_CATALOG.map(s => ({
      id: crypto.randomUUID(),
      title: s.label,
      price: s.price,
      estimatedTime: s.time,
      category: 'service',
      description: 'Serviço padrão do catálogo inicial.'
    }));

    if (this.isOnline && this.db) {
      // Adiciona um por um no Firestore
      for (const s of defaultServices) {
        await setDoc(doc(this.db, 'services_catalog', s.id), s);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_SERVICES, JSON.stringify(defaultServices));
      window.dispatchEvent(new Event('storage'));
    }
  }

  // --- ACTIONS ---

  async addClient(client: Client) {
    if (this.isOnline && this.db) {
       const { id, ...data } = client;
       await setDoc(doc(this.db, 'clients', id), data);
    } else {
      const saved = localStorage.getItem(LOCAL_STORAGE_CLIENTS);
      const clients = saved ? JSON.parse(saved) : [];
      const newClients = [client, ...clients];
      localStorage.setItem(LOCAL_STORAGE_CLIENTS, JSON.stringify(newClients));
      window.dispatchEvent(new Event('storage'));
    }
  }

  async addOrder(order: WorkOrder) {
    if (this.isOnline && this.db) {
       try {
         const { id, ...data } = order;
         await setDoc(doc(this.db, 'orders', id), data);
       } catch (error: any) {
         if (error.code === 'resource-exhausted') {
           throw new Error("Limite de dados excedido. Verifique se a foto não é muito grande.");
         }
         throw error;
       }
    } else {
      const saved = localStorage.getItem(LOCAL_STORAGE_ORDERS);
      const orders = saved ? JSON.parse(saved) : [];
      const newOrders = [order, ...orders];
      localStorage.setItem(LOCAL_STORAGE_ORDERS, JSON.stringify(newOrders));
      window.dispatchEvent(new Event('storage'));
    }
  }

  async updateOrder(orderId: string, data: Partial<WorkOrder>) {
    if (this.isOnline && this.db) {
      const orderRef = doc(this.db, 'orders', orderId);
      await updateDoc(orderRef, data);
    } else {
      const saved = localStorage.getItem(LOCAL_STORAGE_ORDERS);
      if (saved) {
        const orders = JSON.parse(saved) as WorkOrder[];
        const newOrders = orders.map(o => o.id === orderId ? { ...o, ...data } : o);
        localStorage.setItem(LOCAL_STORAGE_ORDERS, JSON.stringify(newOrders));
        window.dispatchEvent(new Event('storage'));
      }
    }
  }

  // --- SERVICE ACTIONS ---
  async saveService(service: ServiceItem) {
    if (this.isOnline && this.db) {
      const { id, ...data } = service;
      await setDoc(doc(this.db, 'services_catalog', id), data);
    } else {
      const saved = localStorage.getItem(LOCAL_STORAGE_SERVICES);
      let services = saved ? JSON.parse(saved) as ServiceItem[] : [];
      
      const exists = services.find(s => s.id === service.id);
      if (exists) {
        services = services.map(s => s.id === service.id ? service : s);
      } else {
        services.push(service);
      }
      
      localStorage.setItem(LOCAL_STORAGE_SERVICES, JSON.stringify(services));
      window.dispatchEvent(new Event('storage'));
    }
  }

  async deleteService(serviceId: string) {
    if (this.isOnline && this.db) {
      await deleteDoc(doc(this.db, 'services_catalog', serviceId));
    } else {
      const saved = localStorage.getItem(LOCAL_STORAGE_SERVICES);
      if (saved) {
        let services = JSON.parse(saved) as ServiceItem[];
        services = services.filter(s => s.id !== serviceId);
        localStorage.setItem(LOCAL_STORAGE_SERVICES, JSON.stringify(services));
        window.dispatchEvent(new Event('storage'));
      }
    }
  }

  // --- CAMPAIGN ACTIONS ---
  async saveCampaign(campaign: ReminderCampaign) {
    if (this.isOnline && this.db) {
      const { id, ...data } = campaign;
      await setDoc(doc(this.db, 'campaigns', id), data);
    } else {
      const saved = localStorage.getItem(LOCAL_STORAGE_CAMPAIGNS);
      let campaigns = saved ? JSON.parse(saved) as ReminderCampaign[] : [];
      campaigns = [campaign, ...campaigns];
      localStorage.setItem(LOCAL_STORAGE_CAMPAIGNS, JSON.stringify(campaigns));
      window.dispatchEvent(new Event('storage'));
    }
  }

  async updateCampaign(id: string, data: Partial<ReminderCampaign>) {
    if (this.isOnline && this.db) {
      const campaignRef = doc(this.db, 'campaigns', id);
      await updateDoc(campaignRef, data);
    } else {
      const saved = localStorage.getItem(LOCAL_STORAGE_CAMPAIGNS);
      if (saved) {
        let campaigns = JSON.parse(saved) as ReminderCampaign[];
        campaigns = campaigns.map(c => c.id === id ? { ...c, ...data } : c);
        localStorage.setItem(LOCAL_STORAGE_CAMPAIGNS, JSON.stringify(campaigns));
        window.dispatchEvent(new Event('storage'));
      }
    }
  }

  async deleteCampaign(id: string) {
    console.log("Tentando excluir campanha:", id);
    if (this.isOnline && this.db) {
      try {
        await deleteDoc(doc(this.db, 'campaigns', id));
        console.log("Campanha excluída com sucesso do Firebase.");
      } catch (error) {
        console.error("Falha ao excluir campanha no Firebase:", error);
        throw error;
      }
    } else {
      const saved = localStorage.getItem(LOCAL_STORAGE_CAMPAIGNS);
      if (saved) {
        let campaigns = JSON.parse(saved) as ReminderCampaign[];
        campaigns = campaigns.filter(c => c.id !== id);
        localStorage.setItem(LOCAL_STORAGE_CAMPAIGNS, JSON.stringify(campaigns));
        window.dispatchEvent(new Event('storage'));
      }
      console.log("Campanha excluída localmente.");
    }
  }
}

export const dataService = new DataService();
