
import React from 'react';
import { LayoutDashboard, FilePlus, ListTodo, Users, Sparkles, Banknote, X, Settings, Tag, Bell, MonitorPlay } from 'lucide-react';
import { COMPANY_NAME } from '../constants';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, isOpen, onClose }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'new-order', label: 'Novo Serviço', icon: FilePlus },
    { id: 'queue', label: 'Fila de Serviços', icon: ListTodo },
    { id: 'tv-dashboard', label: 'Painel TV (Produção)', icon: MonitorPlay },
    { id: 'clients', label: 'Meus Clientes', icon: Users },
    { id: 'smart-reminders', label: 'Lembretes', icon: Bell },
    { id: 'services-management', label: 'Serviços e Combos', icon: Tag },
    { id: 'finance', label: 'Faturamento', icon: Banknote },
    { id: 'ai-assistant', label: 'Assistente IA', icon: Sparkles },
  ];

  return (
    <>
      {/* Overlay para Mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-20 md:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 left-0 z-30 h-screen w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-blue-500 flex items-center gap-2">
              <Sparkles size={20} />
              {COMPANY_NAME}
            </h1>
            <p className="text-xs text-slate-500 mt-1">Sistema de Gestão</p>
          </div>
          {/* Botão Fechar Mobile */}
          <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onViewChange(item.id);
                  onClose(); // Fecha o menu ao clicar no mobile
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}

          {/* Divider */}
          <div className="h-px bg-slate-800 my-2"></div>

          <button
            onClick={() => {
              onViewChange('settings');
              onClose();
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
              currentView === 'settings' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Settings size={18} />
            Configurações
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-3 text-slate-500 text-xs">
            <div className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-500 animate-pulse' : 'bg-green-500 animate-pulse'}`}></div>
            Sistema Online
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
