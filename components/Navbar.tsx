
import React, { useState } from 'react';
import { Menu, X, Car, Phone, ShieldCheck, Home } from 'lucide-react';
import { COMPANY_NAME } from '../constants';

interface NavbarProps {
  currentView: 'home' | 'admin';
  onViewChange: (view: 'home' | 'admin') => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, onViewChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: 'Início', href: '#home' },
    { name: 'Serviços', href: '#services' },
    { name: 'Galeria', href: '#gallery' },
    { name: 'Contato', href: '#contact' },
  ];

  return (
    <nav className="fixed w-full z-50 glass-panel border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center cursor-pointer" onClick={() => onViewChange('home')}>
            <div className="flex-shrink-0">
              <span className="flex items-center gap-2 font-bold text-xl text-blue-500">
                <Car className="w-8 h-8" />
                {COMPANY_NAME}
              </span>
            </div>
            
            {/* Only show links if on home view */}
            {currentView === 'home' && (
              <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-4">
                  {navLinks.map((link) => (
                    <a
                      key={link.name}
                      href={link.href}
                      className="text-gray-300 hover:text-white hover:bg-slate-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    >
                      {link.name}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-4">
             {currentView === 'home' ? (
               <>
                 <button 
                   onClick={() => onViewChange('admin')}
                   className="text-gray-300 hover:text-white text-sm font-medium flex items-center gap-2 px-3 py-2 rounded-md hover:bg-slate-700 transition-colors"
                 >
                   <ShieldCheck size={16} /> Área do Parceiro
                 </button>
                 <a href="#contact" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-colors">
                   <Phone size={16} /> Agendar
                 </a>
               </>
             ) : (
               <button 
                 onClick={() => onViewChange('home')}
                 className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-colors"
               >
                 <Home size={16} /> Voltar para o Site
               </button>
             )}
          </div>

          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-slate-700 focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-700">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {currentView === 'home' ? (
              <>
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  >
                    {link.name}
                  </a>
                ))}
                <button
                   onClick={() => {
                     onViewChange('admin');
                     setIsOpen(false);
                   }}
                   className="text-blue-400 hover:text-white block px-3 py-2 rounded-md text-base font-medium w-full text-left"
                 >
                   Acessar Admin
                 </button>
              </>
            ) : (
              <button
                 onClick={() => {
                   onViewChange('home');
                   setIsOpen(false);
                 }}
                 className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium w-full text-left"
               >
                 Voltar ao Início
               </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
