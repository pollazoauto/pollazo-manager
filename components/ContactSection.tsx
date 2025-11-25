import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Instagram, Facebook } from 'lucide-react';

const ContactSection: React.FC = () => {
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('submitting');
    // Simulate submit
    setTimeout(() => {
      setFormStatus('success');
    }, 1500);
  };

  return (
    <section id="contact" className="py-24 bg-slate-800 border-t border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div>
            <h2 className="text-3xl font-bold text-white mb-6">Entre em Contato</h2>
            <p className="text-slate-400 mb-8">
              Pronto para transformar seu carro? Agende uma visita ou tire suas dúvidas. 
              Nossa equipe está pronta para atender você.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-blue-500/10 p-3 rounded-lg">
                  <MapPin className="text-blue-500 w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-white font-semibold">Localização</h4>
                  <p className="text-slate-400">Av. Principal, 1234 - Jardins, São Paulo</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-500/10 p-3 rounded-lg">
                  <Phone className="text-blue-500 w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-white font-semibold">Telefone / WhatsApp</h4>
                  <p className="text-slate-400">(11) 99999-9999</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-500/10 p-3 rounded-lg">
                  <Mail className="text-blue-500 w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-white font-semibold">Email</h4>
                  <p className="text-slate-400">contato@eliteautoestetica.com.br</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-500/10 p-3 rounded-lg">
                  <Clock className="text-blue-500 w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-white font-semibold">Horário</h4>
                  <p className="text-slate-400">Seg - Sex: 08:00 - 18:00<br/>Sáb: 09:00 - 13:00</p>
                </div>
              </div>
            </div>

            <div className="mt-10 flex gap-4">
              <a href="#" className="p-3 bg-slate-700 rounded-full text-gray-300 hover:bg-blue-600 hover:text-white transition-all">
                <Instagram size={24} />
              </a>
              <a href="#" className="p-3 bg-slate-700 rounded-full text-gray-300 hover:bg-blue-600 hover:text-white transition-all">
                <Facebook size={24} />
              </a>
            </div>
          </div>

          {/* Form */}
          <div className="bg-slate-900 p-8 rounded-2xl border border-slate-700 shadow-xl">
            <h3 className="text-xl font-bold text-white mb-6">Envie uma Mensagem</h3>
            {formStatus === 'success' ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-green-500 text-3xl">✓</span>
                </div>
                <h4 className="text-white text-lg font-medium">Mensagem Enviada!</h4>
                <p className="text-slate-400 mt-2">Entraremos em contato em breve.</p>
                <button 
                  onClick={() => setFormStatus('idle')}
                  className="mt-6 text-blue-500 hover:text-blue-400 font-medium"
                >
                  Enviar outra mensagem
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Nome</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" 
                    placeholder="Seu nome"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                  <input 
                    required 
                    type="email" 
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" 
                    placeholder="seu@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Serviço de Interesse</label>
                  <select className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all">
                    <option value="">Selecione uma opção</option>
                    <option value="lavagem">Lavagem Detalhada</option>
                    <option value="polimento">Polimento Técnico</option>
                    <option value="vitrificacao">Vitrificação</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Mensagem</label>
                  <textarea 
                    required 
                    rows={4} 
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none" 
                    placeholder="Detalhes sobre seu carro..."
                  ></textarea>
                </div>
                <button 
                  type="submit" 
                  disabled={formStatus === 'submitting'}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-lg transition-colors mt-4 disabled:opacity-50"
                >
                  {formStatus === 'submitting' ? 'Enviando...' : 'Solicitar Orçamento'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;