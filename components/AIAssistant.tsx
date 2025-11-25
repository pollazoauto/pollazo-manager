
import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Copy, Loader2 } from 'lucide-react';
import { sendMessageToGemini } from '../services/geminiService';
import { ChatMessage } from '../types';

const AIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      role: 'model', 
      text: 'Olá! Sou seu assistente operacional. Posso ajudar a escrever mensagens para clientes, tirar dúvidas sobre produtos ou processos. O que precisa hoje?', 
      timestamp: new Date() 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = { role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await sendMessageToGemini(input);
      const aiMessage: ChatMessage = { role: 'model', text: responseText, timestamp: new Date() };
      setMessages(prev => [...prev, aiMessage]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Erro ao conectar com a IA.", timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Texto copiado!');
  };

  const suggestions = [
    "Mensagem: Carro pronto para retirada",
    "Mensagem: Orçamento de vitrificação",
    "Como remover mancha de chuva ácida?",
    "Checklist de entrega do veículo"
  ];

  return (
    <div className="h-[calc(100vh-64px)] md:h-screen p-4 md:p-6 flex flex-col max-w-5xl mx-auto">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl flex-1 flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-slate-900 p-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600/20 rounded-lg">
              <Sparkles className="text-purple-400 w-6 h-6" />
            </div>
            <div>
              <h2 className="text-white font-bold">Pollazo AI Assistant</h2>
              <p className="text-xs text-slate-400">Suporte Operacional & Marketing</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6 bg-slate-900/50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] md:max-w-[80%] ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-200'} p-3 md:p-4 rounded-2xl shadow-md relative group`}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
                {msg.role === 'model' && (
                  <button 
                    onClick={() => copyToClipboard(msg.text)}
                    className="absolute top-2 right-2 opacity-100 md:opacity-0 group-hover:opacity-100 bg-slate-800 p-1 rounded text-slate-400 hover:text-white transition-all"
                    title="Copiar texto"
                  >
                    <Copy size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-700 p-4 rounded-2xl flex items-center gap-3">
                <Loader2 className="animate-spin text-purple-400" size={20} />
                <span className="text-sm text-slate-400">Processando...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length < 3 && (
          <div className="px-4 md:px-6 py-2 flex gap-2 overflow-x-auto hide-scrollbar">
            {suggestions.map(s => (
              <button 
                key={s} 
                onClick={() => setInput(s)}
                className="whitespace-nowrap px-4 py-2 bg-slate-800 border border-slate-600 rounded-full text-xs text-slate-300 hover:bg-slate-700 transition-colors flex-shrink-0"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="p-4 bg-slate-800 border-t border-slate-700">
          <div className="flex gap-2">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Digite sua mensagem..."
              className="flex-1 bg-slate-900 border border-slate-600 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-4 md:px-6 rounded-xl font-bold transition-colors flex items-center justify-center"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
