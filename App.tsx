
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import WorkOrderForm from './components/WorkOrderForm';
import ServiceQueue from './components/ServiceQueue';
import ClientList from './components/ClientList';
import AIAssistant from './components/AIAssistant';
import FinancialReport from './components/FinancialReport';
import SyncSettings from './components/SyncSettings';
import ServicesManagement from './components/ServicesManagement';
import SmartReminders from './components/SmartReminders';
import TVDashboard from './components/TVDashboard'; // NEW
import { Client, WorkOrder, OrderStatus, ServiceItem, ReminderCampaign } from './types';
import { Menu, Sparkles, WifiOff, Loader2 } from 'lucide-react';
import { COMPANY_NAME } from './constants';
import { dataService } from './services/dataService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Estado de Inicialização (Evita flash de conteúdo vazio)
  const [isInitializing, setIsInitializing] = useState(true);
  
  // --- Estado Central da Aplicação ---
  const [clients, setClients] = useState<Client[]>([]);
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [servicesCatalog, setServicesCatalog] = useState<ServiceItem[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // 1. Monitor de Rede
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // 2. Inicialização do DataService (Conecta e depois carrega)
    const initApp = async () => {
       const connected = await dataService.initialize();
       setIsConnected(connected);
       setIsOnline(navigator.onLine);

       // 3. Subscribers (Listeners em tempo real ou local)
       const unsubscribeClients = dataService.subscribeToClients((updatedClients) => {
         setClients(updatedClients);
       });

       const unsubscribeOrders = dataService.subscribeToOrders((updatedOrders) => {
         setOrders(updatedOrders);
         // Quando os dados principais chegam, removemos o loading
         setIsInitializing(false);
       });
       
       const unsubscribeServices = dataService.subscribeToServices((updatedServices) => {
         setServicesCatalog(updatedServices);
       });

       return () => {
         unsubscribeClients();
         unsubscribeOrders();
         unsubscribeServices();
       };
    };

    let cleanupFn: (() => void) | undefined;
    initApp().then(cleanup => { cleanupFn = cleanup; });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (cleanupFn) cleanupFn();
    };
  }, []);

  // --- Handlers ---
  const handleAddClient = async (newClient: Client) => {
    await dataService.addClient(newClient);
  };

  const handleCreateOrder = async (newOrder: WorkOrder) => {
    try {
      await dataService.addOrder(newOrder);
      setCurrentView('queue'); 
    } catch (error) {
      console.error("Erro ao criar ordem:", error);
      alert("Houve um erro ao salvar o serviço. Verifique sua conexão.");
    }
  };

  const handleUpdateStatus = (id: string, status: OrderStatus) => {
    // Busca a ordem atual para preservar dados e lógica
    const currentOrder = orders.find(o => o.id === id);
    if (!currentOrder) return;

    const updates: Partial<WorkOrder> = { 
      status, 
      updatedAt: Date.now() 
    };

    // Se mudou para "Em Processo" pela primeira vez (ou reiniciou), grava o startedAt
    if (status === 'in_progress' && currentOrder.status !== 'in_progress') {
       updates.startedAt = Date.now();
    }

    dataService.updateOrder(id, updates);

    // Lógica de Envio de WhatsApp ao ficar Pronto
    if (status === 'ready') {
      const client = clients.find(c => c.id === currentOrder.clientId);
      
      if (client && client.phone) {
        let phone = client.phone.replace(/\D/g, '');
        if (phone.length >= 10 && phone.length <= 11) {
          phone = `55${phone}`;
        }

        // Busca detalhes extras do serviço no catálogo para pegar os links de pagamento
        const catalogItem = servicesCatalog.find(s => s.title === currentOrder.serviceType);
        
        let paymentLinksText = '';
        if (catalogItem) {
           if (catalogItem.pixLink) {
             paymentLinksText += `\n📱 *Pagar via PIX:* ${catalogItem.pixLink}`;
           }
           if (catalogItem.cardLink) {
             paymentLinksText += `\n💳 *Pagar no Cartão:* ${catalogItem.cardLink}`;
           }
        }

        const message = `Olá *${client.name}*! 👋\n\n` +
          `Boas notícias! Seu veículo *${currentOrder.vehicleModel}* está *PRONTO* na *${COMPANY_NAME}*. ✨\n\n` +
          `🛠 *Serviço Realizado:* ${currentOrder.serviceType}\n` +
          `💰 *Valor:* R$ ${currentOrder.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n` +
          `${paymentLinksText ? `\n-------------------\n*LINKS DE PAGAMENTO:*${paymentLinksText}\n-------------------\n` : ''}\n` +
          `Seu carro está brilhando e aguardando sua retirada! 🚗💨\n` +
          `Qualquer dúvida, é só chamar.`;

        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
        
        setTimeout(() => {
           window.open(url, '_blank');
        }, 100);
      }
    }
  };

  // --- Roteamento ---
  const renderContent = () => {
    if (isInitializing && currentView !== 'settings') {
      return (
        <div className="h-[calc(100vh-64px)] md:h-screen flex flex-col items-center justify-center text-slate-500 bg-slate-950">
           <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
           <p className="font-medium animate-pulse">Conectando ao Pollazo System...</p>
        </div>
      );
    }

    // Se for TV Dashboard, renderiza em tela cheia sem layout padrão
    if (currentView === 'tv-dashboard') {
      return <TVDashboard orders={orders} onBack={() => setCurrentView('dashboard')} />;
    }

    switch (currentView) {
      case 'dashboard':
        return <Dashboard orders={orders} />;
      case 'new-order':
        return (
          <WorkOrderForm 
            clients={clients} 
            catalog={servicesCatalog}
            onSaveClient={handleAddClient} 
            onCreateOrder={handleCreateOrder}
            onCancel={() => setCurrentView('dashboard')}
          />
        );
      case 'queue':
        return <ServiceQueue orders={orders} onUpdateStatus={handleUpdateStatus} />;
      case 'clients':
        return <ClientList clients={clients} orders={orders} />;
      case 'services-management':
        return <ServicesManagement services={servicesCatalog} />;
      case 'smart-reminders':
        return <SmartReminders clients={clients} orders={orders} />;
      case 'finance':
        return <FinancialReport orders={orders} />;
      case 'ai-assistant':
        return <AIAssistant />;
      case 'settings':
        return <SyncSettings />;
      default:
        return <Dashboard orders={orders} />;
    }
  };

  // Se for TV Dashboard, remove sidebar e header para ser Fullscreen real
  if (currentView === 'tv-dashboard') {
    return <div className="bg-slate-950 min-h-screen text-white font-sans">{renderContent()}</div>;
  }

  return (
    <div className="bg-slate-950 min-h-screen text-slate-200 font-sans flex flex-col md:flex-row relative">
      
      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed top-0 left-0 w-full bg-red-600 text-white text-xs md:text-sm font-bold text-center py-2 z-50 flex items-center justify-center gap-2 shadow-lg animate-in slide-in-from-top">
           <WifiOff size={16} /> 
           Você está offline. As alterações serão salvas localmente e enviadas quando reconectar.
        </div>
      )}

      {/* Mobile Header */}
      <header className={`md:hidden bg-slate-900 border-b border-slate-800 p-4 flex items-center justify-between sticky top-0 z-20 shadow-md ${!isOnline ? 'mt-8' : ''}`}>
        <div className="flex items-center gap-2 font-bold text-blue-500">
          <Sparkles size={20} />
          {COMPANY_NAME}
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 rounded-lg bg-slate-800 text-white border border-slate-700 active:scale-95 transition-transform"
        >
          <Menu size={24} />
        </button>
      </header>

      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      
      <main className={`flex-1 md:ml-64 transition-all w-full overflow-hidden ${!isOnline ? 'mt-8 md:mt-0' : ''}`}>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
