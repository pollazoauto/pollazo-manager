
import React from 'react';
import { WorkOrder } from '../types';
import { DollarSign, Car, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { ORDER_STATUSES } from '../constants';

interface DashboardProps {
  orders: WorkOrder[];
}

const Dashboard: React.FC<DashboardProps> = ({ orders }) => {
  const todayStr = new Date().toDateString();
  const currentMonth = new Date().getMonth();

  // 1. Carros no Pátio (Tudo que não foi entregue)
  const activeOrders = orders.filter(o => o.status !== 'delivered').length;

  // 2. Entregues Hoje
  const completedTodayOrders = orders.filter(o => 
    o.status === 'delivered' && 
    new Date(o.updatedAt).toDateString() === todayStr
  );
  const completedTodayCount = completedTodayOrders.length;
  
  // 3. Faturamento Diário (Soma dos entregues hoje)
  const dailyRevenue = completedTodayOrders.reduce((acc, curr) => acc + curr.price, 0);

  // 4. Faturamento do Mês (Baseado na data de criação ou entrega? Vamos usar Entrega para ser consistente com o caixa)
  const monthlyRevenue = orders
    .filter(o => o.status === 'delivered' && new Date(o.updatedAt).getMonth() === currentMonth)
    .reduce((acc, curr) => acc + curr.price, 0);

  const statCards = [
    { 
      label: 'Carros no Pátio', 
      value: activeOrders, 
      icon: Car, 
      color: 'text-blue-500', 
      bg: 'bg-blue-500/10' 
    },
    { 
      label: 'Entregues Hoje', 
      value: completedTodayCount, 
      icon: CheckCircle, 
      color: 'text-slate-400', 
      bg: 'bg-slate-700/50' 
    },
    { 
      label: 'Faturamento Hoje', 
      value: `R$ ${dailyRevenue.toLocaleString('pt-BR')}`, 
      icon: TrendingUp, 
      color: 'text-green-400', 
      bg: 'bg-green-500/10',
      highlight: true 
    },
    { 
      label: 'Faturamento Mês', 
      value: `R$ ${monthlyRevenue.toLocaleString('pt-BR')}`, 
      icon: DollarSign, 
      color: 'text-yellow-500', 
      bg: 'bg-yellow-500/10' 
    },
  ];

  // Status para exibir no gráfico de progresso
  const statusToDisplay = ['pending', 'in_progress', 'ready'];

  return (
    <div className="p-4 md:p-8 animate-fade-in-up">
      <h2 className="text-xl md:text-2xl font-bold text-white mb-6">Visão Geral da Oficina</h2>
      
      {/* Adjusted grid to 4 columns on large, 2 on medium, 1 on small */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className={`bg-slate-800 border ${stat.highlight ? 'border-green-500/30' : 'border-slate-700'} p-6 rounded-2xl shadow-lg relative overflow-hidden`}>
              {stat.highlight && <div className="absolute top-0 right-0 w-16 h-16 bg-green-500/10 rounded-bl-full -mr-2 -mt-2"></div>}
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <Icon className={`${stat.color} w-6 h-6`} />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-1 truncate">{stat.value}</h3>
              <p className="text-slate-400 text-sm">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Lista de Recentes */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 md:p-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Clock size={18} className="text-slate-400" />
            Entradas Recentes
          </h3>
          <div className="space-y-4">
            {orders.slice(0, 5).map(order => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
                <div className="overflow-hidden mr-2">
                  <p className="text-white font-medium truncate">{order.vehicleModel} <span className="text-slate-500 text-xs">({order.plate})</span></p>
                  <p className="text-xs text-slate-400 truncate">{order.serviceType}</p>
                </div>
                <div className="text-right flex-shrink-0">
                   <span className="text-sm font-bold text-blue-400 block">R$ {order.price}</span>
                   <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                     order.status === 'ready' ? 'bg-green-500/20 text-green-400' :
                     order.status === 'delivered' ? 'bg-slate-700 text-slate-400' :
                     'bg-blue-500/10 text-blue-400'
                   }`}>
                     {ORDER_STATUSES.find(s => s.id === order.status)?.label}
                   </span>
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="text-slate-500 text-sm text-center py-4">Nenhuma ordem recente.</p>}
          </div>
        </div>

        {/* Status Rápido */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 md:p-6">
          <h3 className="text-lg font-bold text-white mb-4">Status da Produção</h3>
          <div className="space-y-6">
            {statusToDisplay.map(statusId => {
               const statusConfig = ORDER_STATUSES.find(s => s.id === statusId);
               if (!statusConfig) return null;

               const count = orders.filter(o => o.status === statusId).length;
               const percentage = activeOrders > 0 ? Math.min((count / activeOrders) * 100, 100) : 0;
               
               return (
                 <div key={statusId} className="relative">
                   <div className="flex justify-between text-sm mb-2">
                     <span className="text-slate-300 font-medium">{statusConfig.label}</span>
                     <span className="text-white font-bold">{count} <span className="text-slate-500 font-normal text-xs">veículos</span></span>
                   </div>
                   <div className="h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-700/50">
                     <div 
                        className={`h-full ${statusConfig.color} transition-all duration-500 ease-out`} 
                        style={{ width: `${percentage}%` }}
                     ></div>
                   </div>
                 </div>
               )
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
