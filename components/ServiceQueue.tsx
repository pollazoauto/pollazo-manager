
import React from 'react';
import { WorkOrder, OrderStatus } from '../types';
import { ORDER_STATUSES } from '../constants';
import { ArrowRight, Check } from 'lucide-react';

interface ServiceQueueProps {
  orders: WorkOrder[];
  onUpdateStatus: (id: string, status: OrderStatus) => void;
}

const ServiceQueue: React.FC<ServiceQueueProps> = ({ orders, onUpdateStatus }) => {
  // Filtrar apenas ordens ativas (não entregues) para o Kanban
  // Exibimos as 3 colunas principais: Aguardando, Em Processo, Pronto
  const activeStatuses = ORDER_STATUSES.filter(s => s.id !== 'delivered');

  return (
    <div className="p-4 md:p-6 h-[calc(100vh-64px)] md:h-screen flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 gap-2">
        <h2 className="text-xl md:text-2xl font-bold text-white">Fila de Produção</h2>
        <span className="text-xs md:text-sm text-slate-400 hidden md:inline">Arraste ou use os botões para mover os cards</span>
      </div>

      {/* Container de Colunas com Scroll Horizontal Mobile */}
      <div className="flex gap-4 overflow-x-auto pb-4 flex-1 snap-x snap-mandatory md:snap-none">
        {activeStatuses.map((column) => {
          const columnOrders = orders.filter(o => o.status === column.id);
          
          return (
            <div key={column.id} className="min-w-[85vw] md:min-w-[320px] flex flex-col bg-slate-800/50 rounded-xl border border-slate-700/50 h-full snap-center">
              {/* Header Coluna */}
              <div className={`p-3 rounded-t-xl ${column.color} bg-opacity-20 border-b border-slate-700 flex justify-between items-center`}>
                <span className={`font-bold text-sm ${column.color.replace('bg-', 'text-').replace('600', '400')}`}>
                  {column.label}
                </span>
                <span className="bg-slate-900 text-xs py-1 px-2 rounded-full text-slate-400">
                  {columnOrders.length}
                </span>
              </div>

              {/* Lista de Cards */}
              <div className="p-3 space-y-3 overflow-y-auto flex-1">
                {columnOrders.map(order => (
                  <div key={order.id} className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-sm hover:border-blue-500/50 transition-all group">
                    <div className="flex justify-between items-start mb-2">
                      <div className="overflow-hidden">
                        <span className="font-bold text-white block truncate pr-2">{order.vehicleModel}</span>
                        <span className="text-xs text-slate-500">{order.vehicleBrand}</span>
                      </div>
                      <span className="text-xs font-mono bg-slate-900 px-2 py-1 rounded text-slate-400 whitespace-nowrap">{order.plate}</span>
                    </div>
                    <p className="text-sm text-slate-300 mb-1">{order.serviceType}</p>
                    <p className="text-xs text-slate-500 mb-3 flex items-center gap-1">
                      ⏱ {order.estimatedTime}
                    </p>
                    
                    {/* Ações Rápidas */}
                    <div className="flex justify-end gap-2 mt-2 border-t border-slate-700/50 pt-3">
                      {getNextStatus(order.status) && (
                        <button 
                          onClick={() => onUpdateStatus(order.id, getNextStatus(order.status) as OrderStatus)}
                          className="flex-1 py-2 bg-blue-600 rounded hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1"
                          title="Avançar Etapa"
                        >
                          Avançar <ArrowRight size={12} />
                        </button>
                      )}
                      {order.status === 'ready' && (
                        <button 
                           onClick={() => onUpdateStatus(order.id, 'delivered')}
                           className="flex-1 py-2 bg-green-600 rounded hover:bg-green-500 text-white text-xs font-bold flex items-center justify-center gap-1"
                        >
                          <Check size={12} /> Entregar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {columnOrders.length === 0 && (
                  <div className="text-center py-8 border-2 border-dashed border-slate-700/30 rounded-lg mt-2">
                    <p className="text-slate-600 text-xs">Nenhum veículo</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Helper para o fluxo simplificado
function getNextStatus(current: string): string | null {
  const flow = ['pending', 'in_progress', 'ready'];
  const idx = flow.indexOf(current);
  if (idx >= 0 && idx < flow.length - 1) return flow[idx + 1];
  return null;
}

export default ServiceQueue;
