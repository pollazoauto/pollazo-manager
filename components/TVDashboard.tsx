
import React, { useState, useEffect } from 'react';
import { WorkOrder } from '../types';
import { Clock, AlertTriangle, CheckCircle, Play, Pause, Monitor, Timer, ArrowLeft } from 'lucide-react';
import { COMPANY_NAME } from '../constants';

interface TVDashboardProps {
  orders: WorkOrder[];
  onBack: () => void;
}

const TVDashboard: React.FC<TVDashboardProps> = ({ orders, onBack }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  // Estado para forçar re-render a cada segundo e atualizar os cronômetros
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filtra apenas ordens ativas (exclui entregues)
  const activeOrders = orders.filter(o => o.status !== 'delivered').sort((a, b) => {
    // Ordenação personalizada: Pronto primeiro, depois Em Andamento (pelo mais antigo), depois Aguardando
    const score = (status: string) => {
      if (status === 'ready') return 3;
      if (status === 'in_progress') return 2;
      return 1;
    };
    if (score(b.status) !== score(a.status)) return score(b.status) - score(a.status);
    return a.updatedAt - b.updatedAt;
  });

  // Função auxiliar para converter string de tempo (ex: "45 min", "1h 30m") em milissegundos
  const parseDuration = (timeStr: string): number => {
    if (!timeStr) return 0;
    const str = timeStr.toLowerCase();
    let totalMs = 0;

    // Tenta capturar horas
    if (str.includes('h') || str.includes('hora')) {
      const hours = parseInt(str.match(/(\d+)\s*(h|hora)/)?.[1] || '0');
      totalMs += hours * 60 * 60 * 1000;
    }
    
    // Tenta capturar dias
    if (str.includes('d') || str.includes('dia')) {
      const days = parseInt(str.match(/(\d+)\s*(d|dia)/)?.[1] || '0');
      totalMs += days * 24 * 60 * 60 * 1000;
    }

    // Tenta capturar minutos
    if (str.includes('m') || str.includes('min')) {
      const mins = parseInt(str.match(/(\d+)\s*(m|min)/)?.[1] || '0');
      totalMs += mins * 60 * 1000;
    }

    return totalMs;
  };

  const getTimerStatus = (order: WorkOrder) => {
    if (order.status !== 'in_progress' || !order.startedAt) return { text: '--:--', isDelayed: false, percent: 0 };

    const durationMs = parseDuration(order.estimatedTime);
    if (durationMs === 0) return { text: 'Sem Previsão', isDelayed: false, percent: 0 };

    const now = new Date().getTime();
    const elapsed = now - order.startedAt;
    const remaining = durationMs - elapsed;

    if (remaining < 0) {
      const delayedBy = Math.abs(remaining);
      const hours = Math.floor(delayedBy / (1000 * 60 * 60));
      const mins = Math.floor((delayedBy % (1000 * 60 * 60)) / (1000 * 60));
      return { 
        text: `+${hours}h ${mins}m`, 
        isDelayed: true,
        percent: 100 
      };
    }

    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((remaining % (1000 * 60)) / 1000);
    const percent = Math.min((elapsed / durationMs) * 100, 100);

    return { 
      text: `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`, 
      isDelayed: false, 
      percent 
    };
  };

  const getStatusStyle = (order: WorkOrder, timerInfo: any) => {
    if (order.status === 'ready') return 'bg-green-600 border-green-400 shadow-[0_0_30px_rgba(22,163,74,0.3)]';
    if (order.status === 'pending') return 'bg-slate-700 border-slate-600 opacity-80';
    
    // In Progress logic
    if (timerInfo.isDelayed) return 'bg-red-600 border-red-400 animate-pulse shadow-[0_0_30px_rgba(220,38,38,0.5)]';
    return 'bg-blue-600 border-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.2)]';
  };

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-8 flex flex-col overflow-hidden relative">
      {/* Botão Voltar */}
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 z-50 p-3 bg-slate-800/50 hover:bg-blue-600 text-white rounded-full backdrop-blur-md transition-all border border-white/10 group shadow-lg"
        title="Voltar ao Menu Principal"
      >
        <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
      </button>

      {/* Header TV */}
      <div className="flex justify-between items-center mb-8 border-b-2 border-slate-800 pb-4 pl-20">
        <div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight flex items-center gap-4">
            <Monitor size={48} className="text-blue-500" />
            {COMPANY_NAME} <span className="text-slate-500 font-light text-3xl">| Produção em Tempo Real</span>
          </h1>
        </div>
        <div className="text-right">
          <div className="text-6xl font-mono font-bold text-white tracking-widest">
            {currentTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="text-xl text-slate-400 uppercase font-medium mt-1">
            {currentTime.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
        </div>
      </div>

      {/* Grid de Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 flex-1 overflow-y-auto pb-4">
        {activeOrders.map(order => {
          const timer = getTimerStatus(order);
          const styleClass = getStatusStyle(order, timer);

          return (
            <div key={order.id} className={`relative rounded-3xl p-6 border-4 flex flex-col justify-between transition-all duration-500 ${styleClass} min-h-[300px]`}>
              
              {/* Status Badge */}
              <div className="absolute top-4 right-4 bg-black/30 backdrop-blur-md px-4 py-2 rounded-full font-bold text-white text-sm uppercase tracking-wider border border-white/10">
                {order.status === 'ready' ? 'PRONTO' : 
                 order.status === 'pending' ? 'AGUARDANDO' : 
                 timer.isDelayed ? 'ATRASADO' : 'EM PROCESSO'}
              </div>

              <div>
                <h2 className="text-4xl font-black text-white mb-2 leading-none tracking-tight line-clamp-2">
                  {order.vehicleModel}
                </h2>
                <p className="text-2xl text-white/90 font-mono mb-4 bg-black/20 inline-block px-3 py-1 rounded-lg">
                  {order.plate}
                </p>
                <div className="w-full h-1 bg-white/20 rounded-full mb-4"></div>
                <p className="text-xl font-bold text-white/90 line-clamp-2">
                  {order.serviceType}
                </p>
                <p className="text-white/70 mt-1 text-lg">
                  {order.clientName.split(' ')[0]}
                </p>
              </div>

              {/* Timer Section */}
              {order.status === 'in_progress' && (
                <div className="mt-6 bg-black/30 rounded-2xl p-4 border border-white/10">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-white/70 text-sm font-bold uppercase">Tempo Restante</span>
                    {timer.isDelayed && <AlertTriangle className="text-yellow-400 animate-bounce" size={24} />}
                  </div>
                  <div className={`text-5xl font-mono font-bold tracking-wider ${timer.isDelayed ? 'text-yellow-400' : 'text-white'}`}>
                    {timer.text}
                  </div>
                  {!timer.isDelayed && (
                    <div className="w-full h-3 bg-white/10 rounded-full mt-3 overflow-hidden">
                      <div 
                        className="h-full bg-white transition-all duration-1000 ease-linear" 
                        style={{ width: `${100 - timer.percent}%` }}
                      ></div>
                    </div>
                  )}
                  {timer.isDelayed && (
                    <div className="mt-2 text-center text-white/80 font-bold text-sm bg-red-500/50 rounded py-1">
                      ⚠️ TEMPO EXCEDIDO
                    </div>
                  )}
                </div>
              )}

              {order.status === 'ready' && (
                 <div className="mt-6 bg-black/20 rounded-2xl p-4 flex items-center justify-center gap-3 border border-white/10">
                   <CheckCircle size={48} className="text-white" />
                   <span className="text-2xl font-bold text-white">AGUARDANDO RETIRADA</span>
                 </div>
              )}

              {order.status === 'pending' && (
                <div className="mt-6 flex items-center gap-2 text-white/50">
                  <Pause size={24} />
                  <span className="font-medium">Na fila de espera</span>
                </div>
              )}

            </div>
          );
        })}

        {activeOrders.length === 0 && (
          <div className="col-span-full h-full flex flex-col items-center justify-center text-slate-600">
            <Monitor size={100} className="mb-6 opacity-20" />
            <h2 className="text-4xl font-bold opacity-50">Nenhum veículo na produção</h2>
          </div>
        )}
      </div>
    </div>
  );
};

export default TVDashboard;
