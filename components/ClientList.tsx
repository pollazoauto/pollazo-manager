
import React from 'react';
import { Client, WorkOrder } from '../types';
import { User, Phone, Car, History } from 'lucide-react';

interface ClientListProps {
  clients: Client[];
  orders: WorkOrder[];
}

const ClientList: React.FC<ClientListProps> = ({ clients, orders }) => {
  return (
    <div className="p-4 md:p-8 animate-fade-in-up max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 md:mb-8 gap-4">
        <h2 className="text-xl md:text-2xl font-bold text-white">Carteira de Clientes</h2>
        <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-slate-400 text-sm text-center md:text-left">
          Total: <span className="text-white font-bold">{clients.length}</span> clientes
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {clients.map(client => {
          const clientOrders = orders.filter(o => o.clientId === client.id);
          const totalSpent = clientOrders.reduce((acc, o) => acc + o.price, 0);
          
          return (
            <div key={client.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4 md:p-6 hover:border-slate-600 transition-colors">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div className="flex items-start gap-4">
                  <div className="p-4 bg-slate-700 rounded-full hidden sm:block">
                    <User className="text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{client.name}</h3>
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-4 text-sm text-slate-400 mt-1">
                      <span className="flex items-center gap-1"><Phone size={14} /> {client.phone}</span>
                      <span className="flex items-center gap-1"><Car size={14} /> {client.vehicleModel} - {client.plate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 border-t md:border-t-0 border-slate-700 pt-4 md:pt-0 justify-between md:justify-start">
                  <div className="text-left md:text-right">
                    <p className="text-xs text-slate-500">Total Gasto</p>
                    <p className="text-green-400 font-bold">R$ {totalSpent.toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Visitas</p>
                    <p className="text-white font-bold">{clientOrders.length}</p>
                  </div>
                </div>
              </div>

              {/* Histórico Recente */}
              {clientOrders.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-700/50 flex items-center gap-2 text-xs text-slate-500">
                  <History size={12} />
                  Último serviço: {clientOrders[0].serviceType} em {new Date(clientOrders[0].createdAt).toLocaleDateString()}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClientList;
