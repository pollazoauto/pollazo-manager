import React from 'react';
import { SERVICES } from '../constants';
import ServiceCard from './ServiceCard';

const ServicesSection: React.FC = () => {
  return (
    <section id="services" className="py-24 bg-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-blue-500 font-semibold tracking-wide uppercase mb-3">Nossos Serviços</h2>
          <h3 className="text-3xl md:text-4xl font-bold text-white">Tratamentos Especializados</h3>
          <p className="mt-4 text-slate-400 max-w-2xl mx-auto">
            Utilizamos as melhores técnicas e produtos do mercado global para garantir resultados surpreendentes e duradouros.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {SERVICES.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;