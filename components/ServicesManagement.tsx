
import React, { useState } from 'react';
import { ServiceItem } from '../types';
import { Plus, Edit2, Trash2, Tag, Layers, Search, Clock, DollarSign, Save, X, Link, CreditCard, QrCode } from 'lucide-react';
import { dataService } from '../services/dataService';

interface ServicesManagementProps {
  services: ServiceItem[];
}

const ServicesManagement: React.FC<ServicesManagementProps> = ({ services }) => {
  const [activeTab, setActiveTab] = useState<'service' | 'combo'>('service');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ServiceItem | null>(null);
  
  // Estado do Formulário
  const [formData, setFormData] = useState<Partial<ServiceItem>>({
    title: '',
    price: 0,
    estimatedTime: '',
    description: '',
    category: 'service',
    pixLink: '',
    cardLink: ''
  });

  const filteredItems = services.filter(s => s.category === activeTab);

  const openModal = (item?: ServiceItem) => {
    if (item) {
      setEditingItem(item);
      setFormData(item);
    } else {
      setEditingItem(null);
      setFormData({
        title: '',
        price: 0,
        estimatedTime: '',
        description: '',
        category: activeTab,
        pixLink: '',
        cardLink: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este item?')) {
      await dataService.deleteService(id);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.price) return alert("Título e Preço são obrigatórios");

    const itemToSave: ServiceItem = {
      id: editingItem ? editingItem.id : crypto.randomUUID(),
      title: formData.title,
      price: Number(formData.price),
      estimatedTime: formData.estimatedTime || 'A definir',
      category: activeTab,
      description: formData.description || '',
      pixLink: formData.pixLink || '',
      cardLink: formData.cardLink || ''
    };

    await dataService.saveService(itemToSave);
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 md:p-8 animate-fade-in-up max-w-6xl mx-auto h-[calc(100vh-64px)] md:h-screen flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Tag className="text-blue-500" />
            Serviços e Combos
          </h2>
          <p className="text-slate-400 text-sm mt-1">Gerencie seu catálogo de preços e promoções.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-blue-900/20 transition-all"
        >
          <Plus size={20} /> Adicionar {activeTab === 'service' ? 'Serviço' : 'Combo'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-800 p-1 rounded-xl mb-6 w-full md:w-fit border border-slate-700">
        <button
          onClick={() => setActiveTab('service')}
          className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'service' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Tag size={16} /> Serviços Individuais
        </button>
        <button
          onClick={() => setActiveTab('combo')}
          className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'combo' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers size={16} /> Combos & Promoções
        </button>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pb-20">
        {filteredItems.map(item => (
          <div key={item.id} className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-blue-500/50 transition-colors group relative">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-white text-lg pr-8">{item.title}</h3>
              <span className={`px-2 py-1 rounded text-xs font-bold ${
                item.category === 'combo' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'
              }`}>
                {item.category === 'combo' ? 'Combo' : 'Serviço'}
              </span>
            </div>
            
            <p className="text-sm text-slate-400 mb-4 line-clamp-2 h-10">
              {item.description || 'Sem descrição.'}
            </p>
            
            {(item.pixLink || item.cardLink) && (
              <div className="flex gap-2 mb-4">
                {item.pixLink && <span className="text-xs bg-green-900/30 text-green-400 px-2 py-1 rounded border border-green-500/20 flex items-center gap-1"><QrCode size={10}/> PIX</span>}
                {item.cardLink && <span className="text-xs bg-blue-900/30 text-blue-400 px-2 py-1 rounded border border-blue-500/20 flex items-center gap-1"><CreditCard size={10}/> Cartão</span>}
              </div>
            )}

            <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-700/50">
              <div className="text-sm">
                <div className="flex items-center gap-1 text-slate-300 mb-1">
                  <Clock size={14} className="text-blue-500" />
                  {item.estimatedTime}
                </div>
                <div className="flex items-center gap-1 text-white font-bold text-lg">
                  <span className="text-xs text-slate-500 font-normal">R$</span>
                  {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => openModal(item)}
                  className="p-2 rounded-lg bg-slate-700 text-slate-300 hover:bg-blue-600 hover:text-white transition-colors"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded-lg bg-slate-700 text-slate-300 hover:bg-red-600 hover:text-white transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {filteredItems.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-700 rounded-xl text-slate-500">
            <Search size={40} className="mb-4 opacity-50" />
            <p>Nenhum {activeTab === 'service' ? 'serviço' : 'combo'} cadastrado.</p>
            <button onClick={() => openModal()} className="mt-4 text-blue-400 hover:underline">
              Criar o primeiro
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl animate-fade-in-up my-8">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center sticky top-0 bg-slate-800 rounded-t-2xl z-10">
              <h3 className="text-xl font-bold text-white">
                {editingItem ? 'Editar Item' : 'Novo Item'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Nome do {activeTab === 'combo' ? 'Combo' : 'Serviço'}</label>
                <input 
                  required
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ex: Lavagem Premium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Preço (R$)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-slate-500">R$</span>
                    <input 
                      required
                      type="number"
                      value={formData.price}
                      onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-8 pr-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Tempo Estimado</label>
                  <input 
                    value={formData.estimatedTime}
                    onChange={e => setFormData({...formData, estimatedTime: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Ex: 2 horas"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Descrição (Opcional)</label>
                <textarea 
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  placeholder="Detalhes do que está incluso..."
                />
              </div>

              {/* Seção de Links de Pagamento */}
              <div className="border-t border-slate-700 pt-4 mt-2">
                <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                   <Link size={16} className="text-blue-500"/> Links de Pagamento (Opcional)
                </h4>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                      <QrCode size={12}/> Link PIX (Copia e Cola ou Checkout)
                    </label>
                    <input 
                      value={formData.pixLink || ''}
                      onChange={e => setFormData({...formData, pixLink: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-green-500 outline-none text-xs font-mono"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                      <CreditCard size={12}/> Link Cartão (Mercado Pago, PagSeguro...)
                    </label>
                    <input 
                      value={formData.cardLink || ''}
                      onChange={e => setFormData({...formData, cardLink: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none text-xs font-mono"
                      placeholder="https://..."
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 italic">
                    * Esses links serão enviados automaticamente no WhatsApp quando o serviço estiver pronto.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-700 mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-lg shadow-blue-900/20 flex items-center gap-2"
                >
                  <Save size={18} /> Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServicesManagement;
