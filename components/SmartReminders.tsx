
import React, { useState, useEffect } from 'react';
import { Client, WorkOrder, ReminderCampaign } from '../types';
import { Bell, Sparkles, Send, Trash2, Edit2, Users, Loader2, ChevronDown, ChevronUp, Check, AlertTriangle } from 'lucide-react';
import { generateSmartCampaign } from '../services/geminiService';
import { dataService } from '../services/dataService';

interface SmartRemindersProps {
  clients: Client[];
  orders: WorkOrder[];
}

const SmartReminders: React.FC<SmartRemindersProps> = ({ clients, orders }) => {
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [campaigns, setCampaigns] = useState<ReminderCampaign[]>([]);
  const [expandedCampaignId, setExpandedCampaignId] = useState<string | null>(null);

  // Estados para edição e exclusão
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMessage, setEditMessage] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load campaigns
  useEffect(() => {
    const unsubscribe = dataService.subscribeToCampaigns((data) => {
      setCampaigns(data);
    });
    return () => unsubscribe();
  }, []);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const result = await generateSmartCampaign(input, clients, orders);
      
      const newCampaign: ReminderCampaign = {
        id: crypto.randomUUID(),
        title: result.title,
        description: input,
        messageTemplate: result.message,
        targetClientIds: result.targetIds,
        createdAt: Date.now()
      };

      await dataService.saveCampaign(newCampaign);
      setInput('');
      setExpandedCampaignId(newCampaign.id);
    } catch (error) {
      setErrorMsg("Erro ao gerar campanha com IA. Tente novamente.");
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Garante que não feche o accordion se estiver no header
    
    // Inicia processo visual de exclusão
    setDeletingId(id);
    setErrorMsg(null);

    // Backup para rollback em caso de erro
    const previousCampaigns = [...campaigns];

    // Atualização Otimista: Remove da tela imediatamente
    setCampaigns(prev => prev.filter(c => c.id !== id));

    try {
      await dataService.deleteCampaign(id);
      if (expandedCampaignId === id) setExpandedCampaignId(null);
    } catch (error: any) {
      console.error("Erro ao excluir campanha:", error);
      
      // Rollback visual
      setCampaigns(previousCampaigns);
      
      // Feedback de erro amigável
      if (error.code === 'permission-denied') {
        setErrorMsg("Permissão negada! Vá em Configurações > Ajuda e configure as regras do Firebase.");
      } else {
        setErrorMsg("Não foi possível excluir. Verifique sua conexão.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  const startEditing = (e: React.MouseEvent, campaign: ReminderCampaign) => {
    e.stopPropagation();
    setEditingId(campaign.id);
    setEditMessage(campaign.messageTemplate);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditMessage('');
  };

  const saveEdit = async () => {
    if (editingId && editMessage.trim()) {
      await dataService.updateCampaign(editingId, { messageTemplate: editMessage });
      setEditingId(null);
      setEditMessage('');
    }
  };

  const sendToClient = (campaign: ReminderCampaign, client: Client) => {
    if (!client.phone) return alert("Cliente sem telefone.");
    
    // Replace placeholder
    const finalMessage = campaign.messageTemplate.replace('{name}', client.name.split(' ')[0]);
    
    let phone = client.phone.replace(/\D/g, '');
    if (phone.length >= 10 && phone.length <= 11) {
      phone = `55${phone}`;
    }

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(finalMessage)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="p-4 md:p-8 animate-fade-in-up max-w-4xl mx-auto min-h-screen">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-2">
          <Bell className="text-yellow-500" />
          Lembretes
        </h2>
        <p className="text-slate-400">
          Crie campanhas automáticas. Diga o que você quer (ex: "Clientes Honda sumidos há 30 dias") e a IA monta a lista e o texto.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 animate-in slide-in-from-top">
          <AlertTriangle size={20} />
          <span className="text-sm font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Input Area */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-8 shadow-xl">
        <label className="block text-sm font-medium text-slate-300 mb-2">Qual o objetivo do lembrete?</label>
        <div className="flex flex-col md:flex-row gap-2">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            placeholder="Ex: Oferecer polimento para quem gastou mais de R$500"
            className="flex-1 bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
          <button 
            onClick={handleGenerate}
            disabled={isGenerating || !input}
            className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-yellow-900/20"
          >
            {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
            {isGenerating ? 'Analisando...' : 'Criar Campanha'}
          </button>
        </div>
      </div>

      {/* Campaigns List */}
      <div className="space-y-4">
        {campaigns.map(campaign => {
           const targetClients = clients.filter(c => campaign.targetClientIds.includes(c.id));
           const isExpanded = expandedCampaignId === campaign.id;
           const isEditingThis = editingId === campaign.id;
           const isDeletingThis = deletingId === campaign.id;

           return (
             <div key={campaign.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden transition-all">
               {/* Campaign Header */}
               <div 
                 onClick={() => setExpandedCampaignId(isExpanded ? null : campaign.id)}
                 className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-700/50"
               >
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500">
                     <Users size={20} />
                   </div>
                   <div>
                     <h3 className="font-bold text-white text-lg">{campaign.title}</h3>
                     <p className="text-xs text-slate-400">Criado em {new Date(campaign.createdAt).toLocaleDateString()} • {targetClients.length} clientes encontrados</p>
                   </div>
                 </div>
                 <div className="flex items-center gap-2">
                   {isExpanded ? <ChevronUp className="text-slate-500" /> : <ChevronDown className="text-slate-500" />}
                 </div>
               </div>

               {/* Campaign Body */}
               {isExpanded && (
                 <div className="border-t border-slate-700 p-4 md:p-6 bg-slate-900/30">
                   {/* Message Preview / Edit Mode */}
                   <div className="mb-6 bg-slate-900 p-4 rounded-xl border border-slate-600 relative group">
                     <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Mensagem Gerada</h4>
                     
                     {isEditingThis ? (
                       <div className="space-y-3">
                         <textarea 
                           value={editMessage}
                           onChange={(e) => setEditMessage(e.target.value)}
                           className="w-full bg-slate-800 text-slate-300 border border-slate-600 rounded-lg p-3 focus:outline-none focus:border-yellow-500 resize-none h-32"
                         />
                         <div className="flex justify-end gap-2">
                           <button onClick={cancelEditing} className="px-3 py-1.5 bg-slate-700 rounded-lg text-xs text-white hover:bg-slate-600">Cancelar</button>
                           <button onClick={saveEdit} className="px-3 py-1.5 bg-green-600 rounded-lg text-xs text-white hover:bg-green-700 flex items-center gap-1">
                             <Check size={12}/> Salvar Texto
                           </button>
                         </div>
                       </div>
                     ) : (
                       <>
                         <p className="text-slate-300 whitespace-pre-wrap text-sm italic">"{campaign.messageTemplate}"</p>
                         <button 
                           onClick={(e) => startEditing(e, campaign)}
                           className="absolute top-2 right-2 p-1.5 bg-slate-800 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-blue-500 transition-all"
                           title="Editar Modelo"
                         >
                           <Edit2 size={14} />
                         </button>
                       </>
                     )}
                   </div>

                   <div className="flex justify-between items-center mb-4">
                      <h4 className="text-sm font-bold text-white">Lista de Disparo ({targetClients.length})</h4>
                      <button 
                        onClick={(e) => handleDelete(e, campaign.id)} 
                        disabled={isDeletingThis}
                        className="text-red-400 text-xs hover:bg-red-500/10 px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-wait"
                      >
                        {isDeletingThis ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                        {isDeletingThis ? 'Excluindo...' : 'Excluir Campanha'}
                      </button>
                   </div>

                   {/* Client List */}
                   <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                     {targetClients.map(client => (
                       <div key={client.id} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg border border-slate-700/50 hover:border-yellow-500/30 transition-colors">
                         <div>
                           <p className="font-bold text-white text-sm">{client.name}</p>
                           <p className="text-xs text-slate-500">{client.vehicleModel} • {client.phone}</p>
                         </div>
                         <button 
                           onClick={() => sendToClient(campaign, client)}
                           className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-lg shadow-green-900/20"
                         >
                           <Send size={12} /> Enviar
                         </button>
                       </div>
                     ))}
                     {targetClients.length === 0 && (
                       <p className="text-center text-slate-500 text-sm py-4">Nenhum cliente ativo encontrado para este critério.</p>
                     )}
                   </div>
                 </div>
               )}
             </div>
           );
        })}

        {campaigns.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <Sparkles size={48} className="mx-auto mb-4 opacity-20" />
            <p>Nenhuma campanha ativa. Crie seu primeiro lembrete acima!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartReminders;
