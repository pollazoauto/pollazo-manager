
import React, { useState, useRef } from 'react';
import { Client, WorkOrder, ServiceItem } from '../types';
import { COMPANY_NAME } from '../constants';
import { Save, Search, X, Camera, Clock, MessageCircle, Loader2 } from 'lucide-react';

interface WorkOrderFormProps {
  clients: Client[];
  catalog: ServiceItem[];
  onSaveClient: (client: Client) => void;
  onCreateOrder: (order: WorkOrder) => void;
  onCancel: () => void;
}

const WorkOrderForm: React.FC<WorkOrderFormProps> = ({ clients, catalog, onSaveClient, onCreateOrder, onCancel }) => {
  const [isNewClient, setIsNewClient] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  
  // Toggle WhatsApp
  const [sendWhatsapp, setSendWhatsapp] = useState(true);
  
  // Dados do Cliente Novo
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientBrand, setNewClientBrand] = useState('');
  const [newClientModel, setNewClientModel] = useState('');
  const [newClientPlate, setNewClientPlate] = useState('');

  // Dados da Ordem
  const [serviceType, setServiceType] = useState('');
  const [price, setPrice] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedTitle = e.target.value;
    setServiceType(selectedTitle);
    
    // Auto-fill logic from dynamic catalog
    const catalogItem = catalog.find(item => item.title === selectedTitle);
    if (catalogItem) {
      setPrice(catalogItem.price.toString());
      setEstimatedTime(catalogItem.estimatedTime);
    }
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          resolve(dataUrl);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImageError(null);
    
    if (file) {
      if (!file.type.startsWith('image/')) {
        setImageError("Apenas arquivos de imagem são permitidos.");
        return;
      }
      try {
        const compressedBase64 = await compressImage(file);
        setPhotoPreview(compressedBase64);
      } catch (err) {
        console.error("Erro ao processar imagem", err);
        setImageError("Erro ao processar a imagem. Tente outra.");
      }
    }
  };

  const handleRemovePhoto = () => {
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const sendWhatsAppMessage = (phone: string, name: string, vehicle: string, service: string, value: string, time: string) => {
    let cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length >= 10 && cleanPhone.length <= 11) {
      cleanPhone = `55${cleanPhone}`;
    }

    const message = `Olá *${name}*! 🚗✨\n\n` +
      `Seu agendamento na *${COMPANY_NAME}* foi confirmado com sucesso.\n\n` +
      `🛠 *Serviço:* ${service}\n` +
      `🚘 *Veículo:* ${vehicle}\n` +
      `💰 *Valor Estimado:* R$ ${value}\n` +
      `⏱ *Previsão:* ${time}\n\n` +
      `Qualquer dúvida, estamos à disposição!`;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    if (!serviceType) return alert('Selecione um serviço');

    setIsSaving(true);

    try {
      let finalClientId = selectedClientId;
      let finalClientName = '';
      let finalClientPhone = '';
      let finalModel = '';
      let finalBrand = '';
      let finalPlate = '';

      if (isNewClient) {
        if (!newClientName || !newClientPhone) {
          alert("Nome e Telefone são obrigatórios");
          setIsSaving(false);
          return;
        }

        const newClient: Client = {
          id: crypto.randomUUID(),
          name: newClientName,
          phone: newClientPhone,
          vehicleBrand: newClientBrand || '',
          vehicleModel: newClientModel || 'Modelo não inf.',
          plate: newClientPlate ? newClientPlate.toUpperCase() : 'S/ PLACA',
          createdAt: Date.now()
        };
        await onSaveClient(newClient);
        finalClientId = newClient.id;
        finalClientName = newClient.name;
        finalClientPhone = newClient.phone;
        finalModel = newClient.vehicleModel;
        finalBrand = newClient.vehicleBrand || '';
        finalPlate = newClient.plate;
      } else {
        const client = clients.find(c => c.id === selectedClientId);
        if (!client) {
          alert('Selecione um cliente');
          setIsSaving(false);
          return;
        }
        finalClientId = client.id;
        finalClientName = client.name;
        finalClientPhone = client.phone;
        finalModel = client.vehicleModel;
        finalBrand = client.vehicleBrand || '';
        finalPlate = client.plate;
      }

      const newOrder: WorkOrder = {
        id: crypto.randomUUID(),
        clientId: finalClientId,
        clientName: finalClientName,
        vehicleBrand: finalBrand,
        vehicleModel: finalModel,
        plate: finalPlate,
        serviceType,
        price: price ? parseFloat(price) : 0,
        estimatedTime: estimatedTime || 'A definir',
        status: 'pending',
        notes,
        photos: photoPreview ? [photoPreview] : [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      await onCreateOrder(newOrder);

      if (sendWhatsapp && finalClientPhone) {
        const vehicleDisplay = finalModel + (finalPlate !== 'S/ PLACA' ? ` (${finalPlate})` : '');
        sendWhatsAppMessage(finalClientPhone, finalClientName, vehicleDisplay, serviceType, price || '0,00', estimatedTime || 'A combinar');
      }
    } catch (error) {
      console.error("Erro no formulário:", error);
      alert("Erro ao salvar. Verifique se a foto não é muito pesada ou se há conexão.");
    } finally {
      setIsSaving(false);
    }
  };

  // Agrupar serviços por categoria para o select
  const combos = catalog.filter(s => s.category === 'combo');
  const individualServices = catalog.filter(s => s.category === 'service');

  return (
    <div className="p-4 md:p-8 animate-fade-in-up max-w-3xl mx-auto">
      <h2 className="text-xl md:text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <FilePlusIcon /> Novo Serviço
      </h2>
      
      <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 p-4 md:p-6 rounded-2xl shadow-xl space-y-6 md:space-y-8 relative">
        {isSaving && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-2xl">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
            <p className="text-white font-medium">Salvando serviço...</p>
          </div>
        )}

        {/* Seleção de Cliente */}
        <div className="bg-slate-900/50 p-4 md:p-5 rounded-xl border border-slate-700">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-2">
             <h3 className="text-white font-semibold flex items-center gap-2">
               <Search size={18} className="text-blue-500" /> 
               Dados do Cliente e Veículo
             </h3>
             <button 
               type="button"
               onClick={() => setIsNewClient(!isNewClient)}
               className="text-sm text-blue-400 hover:text-blue-300 font-medium underline decoration-blue-400/30 underline-offset-4"
             >
               {isNewClient ? 'Selecionar Cliente Existente' : 'Cadastrar Novo Cliente'}
             </button>
          </div>

          {isNewClient ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-blue-400 font-bold mb-1 ml-1">Nome do Cliente *</label>
                  <input required placeholder="Ex: João Silva" value={newClientName} onChange={e => setNewClientName(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-blue-400 font-bold mb-1 ml-1">Telefone / WhatsApp *</label>
                  <input required placeholder="(00) 00000-0000" value={newClientPhone} onChange={e => setNewClientPhone(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-700/50">
                <div>
                  <label className="block text-xs text-slate-400 mb-1 ml-1">Marca (Opcional)</label>
                  <input placeholder="Ex: Toyota" value={newClientBrand} onChange={e => setNewClientBrand(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1 ml-1">Modelo (Opcional)</label>
                  <input placeholder="Ex: Corolla XEI" value={newClientModel} onChange={e => setNewClientModel(e.target.value)} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1 ml-1">Placa (Opcional)</label>
                  <input placeholder="ABC-1234" value={newClientPlate} onChange={e => setNewClientPlate(e.target.value.toUpperCase())} className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
            </div>
          ) : (
             <div className="space-y-2">
               <label className="block text-xs text-slate-400 ml-1">Buscar na base de dados</label>
               <select 
                 value={selectedClientId} 
                 onChange={e => setSelectedClientId(e.target.value)}
                 className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                 required={!isNewClient}
               >
                 <option value="">Selecione um cliente...</option>
                 {clients.map(c => (
                   <option key={c.id} value={c.id}>{c.name} - {c.vehicleBrand} {c.vehicleModel} ({c.plate})</option>
                 ))}
               </select>
             </div>
          )}
        </div>

        {/* Dados do Serviço */}
        <div className="space-y-6">
          <h3 className="text-white font-semibold flex items-center gap-2 border-b border-slate-700 pb-2">
            <Save size={18} className="text-blue-500" /> 
            Detalhes do Serviço
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-sm text-blue-400 font-bold mb-1">Tipo de Serviço *</label>
              <select 
                value={serviceType}
                onChange={handleServiceChange}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                required
              >
                <option value="">Selecione...</option>
                {combos.length > 0 && (
                  <optgroup label="Combos & Promoções">
                    {combos.map(s => <option key={s.id} value={s.title}>{s.title}</option>)}
                  </optgroup>
                )}
                <optgroup label="Serviços">
                   {individualServices.map(s => <option key={s.id} value={s.title}>{s.title}</option>)}
                </optgroup>
              </select>
            </div>
            <div className="md:col-span-1">
              <label className="block text-sm text-slate-400 mb-1">Valor Estimado (R$)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-slate-500">R$</span>
                <input 
                  type="number" 
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  placeholder="0,00"
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-8 pr-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="md:col-span-1">
               <label className="block text-sm text-slate-400 mb-1">Tempo Estimado</label>
               <div className="relative">
                 <span className="absolute left-3 top-2.5 text-slate-500"><Clock size={14}/></span>
                 <input 
                   type="text" 
                   value={estimatedTime}
                   onChange={e => setEstimatedTime(e.target.value)}
                   placeholder="Ex: 2 dias"
                   className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-9 pr-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                 />
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Observações do Cliente / Avarias</label>
              <textarea 
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={5}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ex: Cliente relatou risco profundo na porta direita..."
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">Foto de Antes (Opcional)</label>
              <div className={`border-2 border-dashed ${imageError ? 'border-red-500/50 bg-red-500/10' : 'border-slate-700 bg-slate-900/50'} rounded-lg p-4 flex flex-col items-center justify-center min-h-[140px] hover:bg-slate-900 hover:border-blue-500/50 transition-colors relative group`}>
                <input type="file" ref={fileInputRef} accept="image/*" onChange={handleFileChange} className="hidden" />
                {photoPreview ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img src={photoPreview} alt="Preview" className="max-h-[130px] rounded-md object-contain" />
                    <button type="button" onClick={handleRemovePhoto} className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full text-white shadow-lg hover:bg-red-600">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="text-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <Camera className={`w-8 h-8 mx-auto mb-2 transition-colors ${imageError ? 'text-red-400' : 'text-slate-500 group-hover:text-blue-400'}`} />
                    <p className={`text-sm ${imageError ? 'text-red-300' : 'text-slate-400 group-hover:text-slate-200'}`}>
                      {imageError ? imageError : 'Clique para adicionar foto'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp Toggle */}
        <div className="flex items-center gap-3 bg-green-500/10 p-4 rounded-lg border border-green-500/20">
          <input 
            type="checkbox" 
            id="wa-toggle" 
            checked={sendWhatsapp}
            onChange={(e) => setSendWhatsapp(e.target.checked)}
            className="w-5 h-5 accent-green-500 cursor-pointer"
          />
          <label htmlFor="wa-toggle" className="flex items-center gap-2 text-sm font-medium text-green-400 cursor-pointer select-none">
            <MessageCircle size={18} />
            Enviar confirmação automática para o cliente via WhatsApp
          </label>
        </div>

        <div className="flex flex-col-reverse md:flex-row justify-end gap-4 pt-4 border-t border-slate-700">
          <button type="button" onClick={onCancel} disabled={isSaving} className="w-full md:w-auto px-6 py-3 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors font-medium border border-slate-700 md:border-transparent">
            Cancelar
          </button>
          <button type="submit" disabled={isSaving} className="w-full md:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20 transition-transform active:scale-95 disabled:opacity-70 disabled:cursor-wait">
            {isSaving ? (
              <> <Loader2 className="animate-spin" size={20} /> Processando... </>
            ) : (
               <> <Save size={20} /> Salvar Serviço </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

const FilePlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
)

export default WorkOrderForm;
