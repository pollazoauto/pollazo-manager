
import React, { useState, useEffect } from 'react';
import { Plus, Search, Calendar, Car, CheckCircle, Clock, XCircle, Trash2, Save, FileText } from 'lucide-react';
import { SERVICES } from '../constants';
import { ClientAppointment, AppointmentStatus } from '../types';

const AdminDashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<ClientAppointment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | AppointmentStatus>('all');
  
  // Form State
  const [formData, setFormData] = useState({
    clientName: '',
    vehicleModel: '',
    plate: '',
    phone: '',
    serviceId: SERVICES[0].id,
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('elite_appointments');
    if (saved) {
      try {
        setAppointments(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing appointments", e);
      }
    }
  }, []);

  // Save to localStorage whenever appointments change
  useEffect(() => {
    localStorage.setItem('elite_appointments', JSON.stringify(appointments));
  }, [appointments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newAppointment: ClientAppointment = {
      id: crypto.randomUUID(),
      ...formData,
      status: 'pending',
      createdAt: Date.now()
    };
    setAppointments(prev => [newAppointment, ...prev]);
    setShowForm(false);
    setFormData({
      clientName: '',
      vehicleModel: '',
      plate: '',
      phone: '',
      serviceId: SERVICES[0].id,
      date: new Date().toISOString().split('T')[0],
      notes: ''
    });
  };

  const updateStatus = (id: string, newStatus: AppointmentStatus) => {
    setAppointments(prev => prev.map(app => 
      app.id === id ? { ...app, status: newStatus } : app
    ));
  };

  const deleteAppointment = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este registro?')) {
      setAppointments(prev => prev.filter(app => app.id !== id));
    }
  };

  const filteredAppointments = appointments.filter(app => 
    filter === 'all' ? true : app.status === filter
  );

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      case 'in_progress': return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
      case 'completed': return 'bg-green-500/20 text-green-400 border-green-500/50';
      case 'canceled': return 'bg-red-500/20 text-red-400 border-red-500/50';
      default: return 'bg-slate-700 text-slate-300';
    }
  };

  const getStatusLabel = (status: AppointmentStatus) => {
    switch (status) {
      case 'pending': return 'Aguardando';
      case 'in_progress': return 'Em Andamento';
      case 'completed': return 'Concluído';
      case 'canceled': return 'Cancelado';
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <FileText className="text-blue-500" />
              Gestão da Oficina
            </h1>
            <p className="text-slate-400 mt-1">Administre agendamentos e serviços.</p>
          </div>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all shadow-lg shadow-blue-900/20"
          >
            <Plus size={20} /> Novo Cadastro
          </button>
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-8 animate-fade-in-up shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Car size={24} className="text-blue-400" /> 
              Cadastrar Cliente e Veículo
            </h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Nome do Cliente</label>
                <input 
                  required
                  value={formData.clientName}
                  onChange={e => setFormData({...formData, clientName: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Telefone</label>
                <input 
                  required
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Modelo do Veículo</label>
                <input 
                  required
                  value={formData.vehicleModel}
                  onChange={e => setFormData({...formData, vehicleModel: e.target.value})}
                  placeholder="Ex: Honda Civic 2022"
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Placa</label>
                <input 
                  required
                  value={formData.plate}
                  onChange={e => setFormData({...formData, plate: e.target.value.toUpperCase()})}
                  placeholder="ABC-1234"
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Serviço</label>
                <select 
                  value={formData.serviceId}
                  onChange={e => setFormData({...formData, serviceId: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {SERVICES.map(s => (
                    <option key={s.id} value={s.id}>{s.title} - {s.price}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Data do Agendamento</label>
                <input 
                  type="date"
                  required
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="md:col-span-2">
                 <label className="block text-sm font-medium text-slate-300 mb-1">Observações</label>
                 <textarea
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                 />
              </div>
              <div className="md:col-span-2 flex justify-end gap-4">
                <button 
                  type="button" 
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2 rounded-lg border border-slate-600 hover:bg-slate-700 text-white transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors flex items-center gap-2"
                >
                  <Save size={18} /> Salvar Cadastro
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex overflow-x-auto pb-4 mb-6 gap-2">
          {['all', 'pending', 'in_progress', 'completed', 'canceled'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === f 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {f === 'all' ? 'Todos' : getStatusLabel(f as AppointmentStatus)}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="grid gap-4">
          {filteredAppointments.length === 0 ? (
            <div className="text-center py-16 bg-slate-800/50 rounded-2xl border border-slate-700 border-dashed">
              <p className="text-slate-400 text-lg">Nenhum agendamento encontrado nesta categoria.</p>
            </div>
          ) : (
            filteredAppointments.map((app) => {
              const service = SERVICES.find(s => s.id === app.serviceId);
              return (
                <div key={app.id} className="bg-slate-800 border border-slate-700 rounded-xl p-6 flex flex-col lg:flex-row gap-6 hover:border-slate-600 transition-colors shadow-lg">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                       <h3 className="text-xl font-bold text-white">{app.vehicleModel}</h3>
                       <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(app.status)}`}>
                         {getStatusLabel(app.status)}
                       </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-8 text-sm text-slate-400 mb-4">
                      <p className="flex items-center gap-2"><Car size={16} className="text-blue-500" /> Placa: <span className="text-slate-200">{app.plate}</span></p>
                      <p className="flex items-center gap-2"><Search size={16} className="text-blue-500" /> Serviço: <span className="text-slate-200">{service?.title || 'Serviço Desconhecido'}</span></p>
                      <p className="flex items-center gap-2"><Calendar size={16} className="text-blue-500" /> Data: <span className="text-slate-200">{new Date(app.date).toLocaleDateString('pt-BR')}</span></p>
                      <p className="flex items-center gap-2"><Search size={16} className="text-blue-500" /> Cliente: <span className="text-slate-200">{app.clientName}</span></p>
                    </div>
                    {app.notes && (
                      <div className="bg-slate-900/50 p-3 rounded-lg text-sm text-slate-400 italic border border-slate-700/50">
                        "{app.notes}"
                      </div>
                    )}
                  </div>

                  <div className="flex flex-row lg:flex-col justify-end gap-2 border-t lg:border-t-0 lg:border-l border-slate-700 pt-4 lg:pt-0 lg:pl-6">
                    {app.status === 'pending' && (
                      <button 
                        onClick={() => updateStatus(app.id, 'in_progress')}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <Clock size={16} /> Iniciar
                      </button>
                    )}
                    {app.status === 'in_progress' && (
                      <button 
                        onClick={() => updateStatus(app.id, 'completed')}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <CheckCircle size={16} /> Finalizar
                      </button>
                    )}
                    {(app.status === 'pending' || app.status === 'in_progress') && (
                      <button 
                        onClick={() => updateStatus(app.id, 'canceled')}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <XCircle size={16} /> Cancelar
                      </button>
                    )}
                    <button 
                      onClick={() => deleteAppointment(app.id)}
                      className="flex-1 lg:flex-none flex items-center justify-center gap-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Trash2 size={16} /> Excluir
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
