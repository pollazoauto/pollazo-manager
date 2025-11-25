
import React, { useMemo } from 'react';
import { WorkOrder, OrderStatus } from '../types';
import { DollarSign, TrendingUp, TrendingDown, Calendar, Users, BarChart3, Clock, MapPin, Award } from 'lucide-react';
import { ORDER_STATUSES } from '../constants';

interface FinancialReportProps {
  orders: WorkOrder[];
}

const FinancialReport: React.FC<FinancialReportProps> = ({ orders }) => {
  const today = new Date();
  
  // --- PROCESSAMENTO DE DADOS (Memoized para performance) ---
  const stats = useMemo(() => {
    const completedOrders = orders.filter(o => o.status === 'delivered');
    const allOrders = orders; // Para análise de fluxo usamos todas, não só entregues

    // 1. Faturamento Total e Ticket Médio
    const totalRevenue = completedOrders.reduce((acc, curr) => acc + curr.price, 0);
    const avgTicket = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;

    // 2. Faturamento por Período
    const startOfToday = new Date(today.setHours(0,0,0,0)).getTime();
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay())).getTime(); // Domingo
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1).getTime();
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0).getTime();

    const revenueToday = completedOrders
      .filter(o => new Date(o.updatedAt).getTime() >= startOfToday)
      .reduce((acc, curr) => acc + curr.price, 0);

    const revenueWeekly = completedOrders
      .filter(o => new Date(o.updatedAt).getTime() >= startOfWeek)
      .reduce((acc, curr) => acc + curr.price, 0);

    const revenueMonth = completedOrders
      .filter(o => new Date(o.updatedAt).getTime() >= startOfMonth)
      .reduce((acc, curr) => acc + curr.price, 0);

    const revenueLastMonth = completedOrders
      .filter(o => {
        const d = new Date(o.updatedAt).getTime();
        return d >= startOfLastMonth && d <= endOfLastMonth;
      })
      .reduce((acc, curr) => acc + curr.price, 0);

    // Crescimento Mensal
    let growthPercent = 0;
    if (revenueLastMonth > 0) {
      growthPercent = ((revenueMonth - revenueLastMonth) / revenueLastMonth) * 100;
    } else if (revenueMonth > 0) {
      growthPercent = 100;
    }

    // 3. Gráfico Últimos 7 Dias
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0,0,0,0);
      return d;
    });

    const chartData = last7Days.map(date => {
      const dateStr = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      const dayTotal = completedOrders
        .filter(o => new Date(o.updatedAt).toDateString() === date.toDateString())
        .reduce((acc, curr) => acc + curr.price, 0);
      return { label: dateStr, value: dayTotal };
    });

    const maxChartValue = Math.max(...chartData.map(d => d.value), 100); // Evitar divisão por zero

    // 4. Serviços Mais Vendidos
    const serviceCount: Record<string, number> = {};
    completedOrders.forEach(o => {
      serviceCount[o.serviceType] = (serviceCount[o.serviceType] || 0) + 1;
    });
    const topServices = Object.entries(serviceCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count, percent: (count / completedOrders.length) * 100 }));

    // 5. Ranking de Clientes (Top Spenders)
    const clientSpend: Record<string, { name: string, total: number, visits: number }> = {};
    completedOrders.forEach(o => {
      if (!clientSpend[o.clientId]) {
        clientSpend[o.clientId] = { name: o.clientName, total: 0, visits: 0 };
      }
      clientSpend[o.clientId].total += o.price;
      clientSpend[o.clientId].visits += 1;
    });
    const topClients = Object.values(clientSpend)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    // 6. Fluxo (Horários e Dias) - Baseado em createdAt (Chegada)
    const busyDays: Record<number, number> = {};
    const busyHours: Record<number, number> = {};
    
    allOrders.forEach(o => {
      const d = new Date(o.createdAt);
      busyDays[d.getDay()] = (busyDays[d.getDay()] || 0) + 1;
      busyHours[d.getHours()] = (busyHours[d.getHours()] || 0) + 1;
    });

    const daysMap = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const busiestDayIndex = Object.keys(busyDays).reduce((a, b) => busyDays[Number(a)] > busyDays[Number(b)] ? Number(a) : Number(b), 1);
    const busiestHour = Object.keys(busyHours).reduce((a, b) => busyHours[Number(a)] > busyHours[Number(b)] ? Number(a) : Number(b), 9);

    return {
      revenueToday,
      revenueWeekly,
      revenueMonth,
      revenueLastMonth,
      growthPercent,
      avgTicket,
      chartData,
      maxChartValue,
      topServices,
      topClients,
      busiestDay: daysMap[busiestDayIndex],
      busiestHour: `${busiestHour}h`,
      todaysList: orders.filter(o => {
         const d = new Date(o.updatedAt);
         const now = new Date();
         return o.status === 'delivered' && d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
    };
  }, [orders]);

  return (
    <div className="p-4 md:p-8 animate-fade-in-up max-w-7xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <DollarSign className="text-green-500" size={32} />
            Relatório Financeiro
          </h2>
          <p className="text-slate-400 mt-2">Análise detalhada de performance e faturamento.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {/* Card Hoje */}
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <p className="text-slate-400 text-sm font-medium mb-1">Faturamento Hoje</p>
          <h3 className="text-2xl font-bold text-white">R$ {stats.revenueToday.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
             <Calendar size={12}/> {new Date().toLocaleDateString('pt-BR')}
          </div>
        </div>

        {/* Card Semanal */}
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <p className="text-slate-400 text-sm font-medium mb-1">Esta Semana</p>
          <h3 className="text-2xl font-bold text-white">R$ {stats.revenueWeekly.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
          <p className="mt-2 text-xs text-slate-500">Domingo até hoje</p>
        </div>

        {/* Card Mensal */}
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg relative overflow-hidden">
          <p className="text-slate-400 text-sm font-medium mb-1">Este Mês</p>
          <h3 className="text-2xl font-bold text-white">R$ {stats.revenueMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
          <div className={`mt-2 text-xs font-bold flex items-center gap-1 ${stats.growthPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
             {stats.growthPercent >= 0 ? <TrendingUp size={14}/> : <TrendingDown size={14}/>}
             {Math.abs(stats.growthPercent).toFixed(1)}% vs mês passado
          </div>
        </div>

        {/* Ticket Médio */}
        <div className="bg-slate-800 border border-blue-500/20 p-6 rounded-2xl shadow-lg">
          <p className="text-blue-400 text-sm font-medium mb-1">Ticket Médio</p>
          <h3 className="text-2xl font-bold text-white">R$ {stats.avgTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
          <p className="mt-2 text-xs text-slate-500">Média por serviço realizado</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Gráfico de Barras: Últimos 7 Dias */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-2xl p-6 flex flex-col">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <BarChart3 className="text-blue-500" size={20}/> Faturamento - Últimos 7 Dias
          </h3>
          
          <div className="h-64 flex justify-between gap-2 md:gap-4 px-2 mt-auto">
            {stats.chartData.map((data, idx) => (
              <div key={idx} className="flex flex-col items-center justify-end flex-1 h-full group">
                 {/* Container da Barra (ocupa o espaço acima do label) */}
                 <div className="w-full flex-1 relative flex items-end justify-center border-b border-slate-700/50 pb-[1px]">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded border border-slate-700 transition-opacity whitespace-nowrap z-10 pointer-events-none shadow-xl">
                       R$ {data.value.toLocaleString()}
                    </div>
                    {/* Bar */}
                    <div 
                      style={{ height: `${(data.value / stats.maxChartValue) * 100}%` }}
                      className={`w-full max-w-[40px] rounded-t-lg transition-all duration-500 ${
                        data.value > 0 
                          ? 'bg-blue-600 group-hover:bg-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.3)]' 
                          : 'bg-slate-700/50 h-[4px]'
                      }`}
                    ></div>
                 </div>
                 <span className="text-[10px] md:text-xs text-slate-400 mt-3 font-medium">{data.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Insights Rápidos */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 flex flex-col justify-between">
           <h3 className="text-lg font-bold text-white mb-4">Fluxo da Oficina</h3>
           
           <div className="space-y-6">
             <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                <div className="p-3 bg-purple-500/10 rounded-lg text-purple-400">
                   <Calendar size={24} />
                </div>
                <div>
                  <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">Dia + Movimentado</p>
                  <p className="text-white text-xl font-bold">{stats.busiestDay}</p>
                </div>
             </div>

             <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                <div className="p-3 bg-yellow-500/10 rounded-lg text-yellow-400">
                   <Clock size={24} />
                </div>
                <div>
                  <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">Horário de Pico</p>
                  <p className="text-white text-xl font-bold">{stats.busiestHour}</p>
                </div>
             </div>
           </div>

           <div className="mt-6 pt-6 border-t border-slate-700 text-xs text-slate-500 italic">
             * Baseado na entrada de veículos nos últimos 30 dias.
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
         {/* Serviços Mais Vendidos */}
         <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-6">Serviços Mais Vendidos</h3>
            <div className="space-y-5">
               {stats.topServices.map((service, idx) => (
                 <div key={idx}>
                   <div className="flex justify-between text-sm mb-1">
                     <span className="text-white font-medium">{idx + 1}. {service.name}</span>
                     <span className="text-slate-400">{service.count} realizados</span>
                   </div>
                   <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                     <div className="h-full bg-green-500 rounded-full" style={{ width: `${service.percent}%` }}></div>
                   </div>
                 </div>
               ))}
               {stats.topServices.length === 0 && <p className="text-slate-500 text-sm">Sem dados suficientes.</p>}
            </div>
         </div>

         {/* Ranking de Clientes VIP */}
         <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Award className="text-yellow-500"/> Ranking de Clientes (Top 5)
            </h3>
            <div className="space-y-4">
              {stats.topClients.map((client, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl border border-slate-700/50">
                   <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                        idx === 0 ? 'bg-yellow-500 text-slate-900' :
                        idx === 1 ? 'bg-slate-400 text-slate-900' :
                        idx === 2 ? 'bg-orange-700 text-white' : 'bg-slate-700 text-slate-400'
                      }`}>
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm">{client.name}</p>
                        <p className="text-xs text-slate-500">{client.visits} visitas</p>
                      </div>
                   </div>
                   <span className="text-green-400 font-bold text-sm">R$ {client.total.toLocaleString()}</span>
                </div>
              ))}
               {stats.topClients.length === 0 && <p className="text-slate-500 text-sm">Sem dados suficientes.</p>}
            </div>
         </div>
      </div>

      {/* Lista de Transações do Dia (Mantida para conferência rápida) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
         <div className="p-4 border-b border-slate-700 bg-slate-900/30">
            <h3 className="font-bold text-white text-sm uppercase tracking-wide">Transações de Hoje</h3>
         </div>
         {stats.todaysList.length === 0 ? (
           <div className="p-8 text-center text-slate-500 text-sm">Nenhum serviço finalizado hoje.</div>
         ) : (
           <div className="overflow-x-auto">
             <table className="w-full text-left text-sm">
               <thead className="text-slate-500 font-medium border-b border-slate-700">
                 <tr>
                   <th className="px-6 py-3">Cliente</th>
                   <th className="px-6 py-3">Serviço</th>
                   <th className="px-6 py-3 text-right">Valor</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-700">
                 {stats.todaysList.map(order => (
                   <tr key={order.id} className="hover:bg-slate-700/30">
                     <td className="px-6 py-3 text-white">{order.clientName}</td>
                     <td className="px-6 py-3 text-slate-300">{order.serviceType}</td>
                     <td className="px-6 py-3 text-right text-green-400 font-bold">R$ {order.price.toLocaleString()}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
         )}
      </div>

    </div>
  );
};

export default FinancialReport;
