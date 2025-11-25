import React from 'react';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { Service } from '../types';

interface ServiceCardProps {
  service: Service;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  return (
    <div className="group relative bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 transition-all duration-300 hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-900/20">
      <div className="h-48 overflow-hidden">
        <img 
          src={service.image} 
          alt={service.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur px-3 py-1 rounded-full border border-slate-700">
          <span className="text-blue-400 font-bold">{service.price}</span>
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-2xl font-bold text-white mb-2">{service.title}</h3>
        <p className="text-slate-400 mb-6 text-sm h-10">{service.description}</p>
        
        <ul className="space-y-2 mb-6">
          {service.features.map((feature, idx) => (
            <li key={idx} className="flex items-center gap-2 text-slate-300 text-sm">
              <CheckCircle size={16} className="text-blue-500 flex-shrink-0" />
              {feature}
            </li>
          ))}
        </ul>

        <button className="w-full py-3 rounded-lg bg-slate-700 text-white font-medium group-hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">
          Agendar Agora <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default ServiceCard;