
import React, { useState, useEffect } from 'react';
import { Save, Cloud, Wifi, WifiOff, AlertTriangle, Trash2, Loader2, CheckCircle2, XCircle, Copy, ExternalLink, Zap, FileJson, RotateCcw, ChevronRight, Key, Layers, Globe, Database, Shield } from 'lucide-react';
import { dataService } from '../services/dataService';
import { FirebaseConfig } from '../types';
import { DEFAULT_FIREBASE_CONFIG } from '../constants';

// Componentes de UI estilo iOS (Movidos para fora para evitar re-renderização e erros de tipagem)
const IOSGroup = ({ children, title }: { children?: React.ReactNode, title?: string }) => (
  <div className="mb-6">
    {title && <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider ml-4 mb-2">{title}</h3>}
    <div className="bg-[#1C1C1E] overflow-hidden rounded-2xl border border-white/5 shadow-sm">
      {children}
    </div>
  </div>
);

const IOSItem = ({ 
  label, 
  value, 
  onChange, 
  icon: Icon, 
  placeholder, 
  type = "text",
  isLast = false
}: any) => (
  <div className={`flex flex-col sm:flex-row sm:items-center p-4 gap-2 sm:gap-4 ${!isLast ? 'border-b border-white/10' : ''}`}>
    <div className="flex items-center gap-3 min-w-[140px]">
      {Icon && <div className="p-1.5 bg-blue-500/10 rounded-md"><Icon size={16} className="text-blue-500" /></div>}
      <span className="text-white font-medium text-sm">{label}</span>
    </div>
    <input 
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="flex-1 bg-transparent text-slate-300 placeholder-slate-600 focus:outline-none text-sm text-left sm:text-right font-mono"
    />
  </div>
);

const IOSAction = ({ icon: Icon, label, onClick, color = "text-blue-500", isLast = false }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors ${!isLast ? 'border-b border-white/10' : ''}`}
  >
    <div className="flex items-center gap-3">
      <Icon size={20} className={color} />
      <span className="text-white text-base">{label}</span>
    </div>
    <ChevronRight size={16} className="text-slate-500" />
  </button>
);

const SyncSettings: React.FC = () => {
  const [status, setStatus] = useState<'online' | 'offline'>('offline');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [hasBackup, setHasBackup] = useState(false);
  const [showJsonInput, setShowJsonInput] = useState(false);
  const [jsonText, setJsonText] = useState('');
  
  const [config, setConfig] = useState<FirebaseConfig>({
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: ''
  });

  useEffect(() => {
    setStatus(dataService.getStatus());
    const saved = localStorage.getItem('pollazo_firebase_config');
    const backup = localStorage.getItem('pollazo_creds_backup');
    
    if (saved) {
      try {
        setConfig(JSON.parse(saved));
      } catch (e) {}
    } else {
      // Se não tem config, mostra a default nos campos para facilitar
      setConfig(DEFAULT_FIREBASE_CONFIG);
    }
    
    if (backup) {
      setHasBackup(true);
    }
  }, []);

  const handleSave = async () => {
    setError(null);
    setSuccess(false);

    if (!config.apiKey || !config.projectId) {
      setError('Preencha API Key e Project ID.');
      return;
    }

    setIsLoading(true);

    try {
      await dataService.saveConfig(config);
      localStorage.setItem('pollazo_creds_backup', JSON.stringify(config));
      setSuccess(true);
      setStatus('online');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setStatus('offline');
      let msg = "Falha ao conectar.";
      if (err.code === 'permission-denied') {
        msg = 'Permissão Negada! Configure as Regras no Firebase.';
      } else if (err.code === 'auth/invalid-api-key') {
        msg = "API Key inválida.";
      } else if (err.message) {
        msg = err.message;
      }
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = () => {
    if (confirm('Deseja desconectar da nuvem?')) {
      dataService.disconnect();
    }
  };

  const handleUsePollazoCreds = () => {
    setConfig(DEFAULT_FIREBASE_CONFIG);
    setError(null);
  };

  const handleRestoreBackup = () => {
    const backup = localStorage.getItem('pollazo_creds_backup');
    if (backup) {
      try {
        setConfig(JSON.parse(backup));
        setError(null);
      } catch (e) {
        alert("Erro ao ler backup.");
      }
    }
  };

  const handleImportJson = () => {
    try {
      const extract = (key: string) => {
        const regex = new RegExp(`${key}["']?\\s*:\\s*["']([^"']+)["']`, 'i');
        const match = jsonText.match(regex);
        return match ? match[1] : '';
      };

      const newConfig: FirebaseConfig = {
        apiKey: extract('apiKey') || extract('api_key'),
        authDomain: extract('authDomain') || extract('auth_domain'),
        projectId: extract('projectId') || extract('project_id'),
        storageBucket: extract('storageBucket') || extract('storage_bucket'),
        messagingSenderId: extract('messagingSenderId') || extract('messaging_sender_id'),
        appId: extract('appId') || extract('app_id')
      };

      if (!newConfig.apiKey) throw new Error("API Key não encontrada.");

      setConfig(prev => ({ ...prev, ...newConfig }));
      setShowJsonInput(false);
      setJsonText('');
      setError(null);
    } catch (e) {
      alert("Formato inválido.");
    }
  };

  const copyRules = () => {
    const rules = `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /{document=**} {\n      allow read, write: if true;\n    }\n  }\n}`;
    navigator.clipboard.writeText(rules);
    alert('Regras copiadas!');
  };

  return (
    <div className="p-4 md:p-8 animate-fade-in-up max-w-2xl mx-auto h-[calc(100vh-64px)] overflow-y-auto pb-20">
      <h1 className="text-3xl font-bold text-white mb-6 tracking-tight">Ajustes</h1>

      {/* Widget de Status */}
      <div className="mb-8 relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 shadow-2xl">
        <div className="relative z-10 flex items-center gap-5">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center shadow-inner ${status === 'online' ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
            {status === 'online' ? <Wifi size={32} /> : <WifiOff size={32} />}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white mb-1">
              {status === 'online' ? 'Sincronização Ativa' : 'Modo Offline'}
            </h2>
            <p className="text-slate-400 text-sm font-medium">
              {status === 'online' ? 'Todos os dispositivos conectados.' : 'Dados salvos localmente.'}
            </p>
          </div>
        </div>
        {/* Background Glow */}
        <div className={`absolute -top-10 -right-10 w-40 h-40 blur-3xl opacity-20 rounded-full ${status === 'online' ? 'bg-green-500' : 'bg-red-500'}`}></div>
      </div>

      {/* Notificações */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3 text-red-400 backdrop-blur-sm">
          <XCircle size={20} className="shrink-0 mt-0.5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}
      
      {success && (
        <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3 text-green-400 backdrop-blur-sm">
          <CheckCircle2 size={20} />
          <span className="text-sm font-medium">Configuração salva com sucesso!</span>
        </div>
      )}

      {/* Ações Rápidas */}
      <IOSGroup title="Configuração Rápida">
        <IOSAction icon={Zap} label="Usar Conexão Pollazo" onClick={handleUsePollazoCreds} />
        {hasBackup && <IOSAction icon={RotateCcw} label="Restaurar Backup Anterior" onClick={handleRestoreBackup} />}
        <button 
           onClick={() => setShowJsonInput(!showJsonInput)}
           className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileJson size={20} className="text-blue-500" />
            <span className="text-white text-base">Importar via JSON</span>
          </div>
          <ChevronRight size={16} className={`text-slate-500 transition-transform ${showJsonInput ? 'rotate-90' : ''}`} />
        </button>
        
        {showJsonInput && (
          <div className="p-4 bg-black/20 border-t border-white/10 animate-fade-in-up">
            <textarea 
               value={jsonText}
               onChange={e => setJsonText(e.target.value)}
               placeholder="Cole o objeto firebaseConfig aqui..."
               className="w-full h-24 bg-transparent border border-white/20 rounded-xl p-3 text-xs font-mono text-white focus:outline-none focus:border-blue-500 resize-none mb-3"
            />
            <button onClick={handleImportJson} className="w-full py-2 bg-blue-600 rounded-lg text-white font-bold text-sm">
              Processar Código
            </button>
          </div>
        )}
      </IOSGroup>

      {/* Formulário Manual */}
      <IOSGroup title="Credenciais Firebase">
        <IOSItem 
          label="API Key" 
          icon={Key}
          value={config.apiKey} 
          onChange={(v: string) => setConfig({...config, apiKey: v})}
          placeholder="AIzaSy..."
        />
        <IOSItem 
          label="Project ID" 
          icon={Layers}
          value={config.projectId} 
          onChange={(v: string) => setConfig({...config, projectId: v})}
          placeholder="seu-projeto-id"
        />
        <IOSItem 
          label="Auth Domain" 
          icon={Globe}
          value={config.authDomain} 
          onChange={(v: string) => setConfig({...config, authDomain: v})}
          placeholder="app.firebaseapp.com"
        />
        <IOSItem 
          label="Storage Bucket" 
          icon={Database}
          value={config.storageBucket} 
          onChange={(v: string) => setConfig({...config, storageBucket: v})}
          placeholder="app.appspot.com"
        />
        <IOSItem 
          label="Messaging ID" 
          icon={Cloud}
          value={config.messagingSenderId} 
          onChange={(v: string) => setConfig({...config, messagingSenderId: v})}
          placeholder="123456..."
          isLast={true}
        />
      </IOSGroup>

      {/* Botões Principais */}
      <div className="space-y-3 mb-8">
        <button 
          onClick={handleSave}
          disabled={isLoading}
          className="w-full py-4 rounded-2xl bg-blue-600 active:bg-blue-700 text-white font-bold text-lg shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50 disabled:scale-100"
        >
          {isLoading ? <Loader2 className="animate-spin" /> : 'Salvar Ajustes'}
        </button>

        {status === 'online' && (
          <button 
            onClick={handleDisconnect}
            className="w-full py-4 rounded-2xl bg-[#1C1C1E] text-red-500 font-semibold text-lg flex items-center justify-center gap-2 transition-transform active:scale-95 border border-white/5"
          >
            Desconectar
          </button>
        )}
      </div>

      {/* Ajuda / Tutorial */}
      <IOSGroup title="Ajuda">
         <div className="p-5">
           <div className="flex items-center gap-2 mb-3">
             <Shield className="text-yellow-500" size={20}/>
             <h4 className="text-white font-semibold">Problemas de Permissão?</h4>
           </div>
           <p className="text-slate-400 text-sm mb-4 leading-relaxed">
             Se ocorrer erro de permissão, atualize as regras do Firestore no console do Firebase para modo de teste.
           </p>
           <button 
             onClick={copyRules}
             className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-blue-400 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
           >
             <Copy size={16} /> Copiar Regras de Teste
           </button>
         </div>
      </IOSGroup>

      <div className="text-center pb-8">
        <p className="text-slate-600 text-xs font-medium">Pollazo Manager v2.5</p>
      </div>
    </div>
  );
};

export default SyncSettings;
