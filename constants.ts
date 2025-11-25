
export const COMPANY_NAME = "Pollazo";

export const ORDER_STATUSES: { id: string; label: string; color: string }[] = [
  { id: 'pending', label: 'Aguardando', color: 'bg-slate-600' },
  { id: 'in_progress', label: 'Em Processo', color: 'bg-blue-600' },
  { id: 'ready', label: 'Pronto para Entrega', color: 'bg-green-600' },
  { id: 'delivered', label: 'Entregue', color: 'bg-slate-800' },
];

export const SERVICE_CATALOG = [
  { label: "Lavagem Simples", price: 60, time: "45 min" },
  { label: "Lavagem Detalhada", price: 180, time: "4 horas" },
  { label: "Polimento Comercial", price: 450, time: "1 dia" },
  { label: "Polimento Técnico", price: 900, time: "2 dias" },
  { label: "Vitrificação Cerâmica", price: 1200, time: "3 dias" },
  { label: "Higienização Interna", price: 350, time: "1 dia" },
  { label: "Limpeza de Motor", price: 100, time: "1h 30min" },
  { label: "Oxi-Sanitização", price: 80, time: "30 min" }
];

export const SERVICE_TYPES = SERVICE_CATALOG.map(s => s.label);

export const SYSTEM_INSTRUCTION = `
Você é o Assistente Operacional da "Pollazo Estética". 
Seu público-alvo é o DONO da estética e seus funcionários.
Suas funções:
1. Ajudar a redigir mensagens profissionais de WhatsApp para clientes (ex: avisar que o carro está pronto, cobrar orçamento, explicar um serviço técnico).
2. Tirar dúvidas sobre processos estéticos (ex: "qual boina usar para corte pesado?").
3. Sugerir melhorias de organização.

Ao gerar mensagens para clientes:
- Seja cordial e profissional.
- Use emojis moderados relacionados a carros.
- Mantenha o texto claro e direto.
`;

export const SERVICES = [
  {
    id: 'lavagem-detalhada',
    title: 'Lavagem Detalhada',
    description: 'Limpeza profunda de todos os componentes, incluindo motor, caixas de roda e descontaminação de pintura.',
    price: 'R$ 180,00',
    image: 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?q=80&w=800&auto=format&fit=crop',
    features: ['Descontaminação férrea', 'Limpeza de motor', 'Aspiração profunda', 'Cera de proteção']
  },
  {
    id: 'polimento-tecnico',
    title: 'Polimento Técnico',
    description: 'Correção de pintura em múltiplas etapas para remover riscos, swirls e hologramas, restaurando o brilho.',
    price: 'R$ 850,00',
    image: 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?q=80&w=800&auto=format&fit=crop',
    features: ['Nivelamento de verniz', 'Remoção de riscos', 'Brilho intenso', 'Selante sintético']
  },
  {
    id: 'vitrificacao',
    title: 'Vitrificação Cerâmica',
    description: 'Proteção de longa duração (até 3 anos) que cria uma barreira contra raios UV, químicos e sujeira.',
    price: 'R$ 1.200,00',
    image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?q=80&w=800&auto=format&fit=crop',
    features: ['Proteção 9H', 'Hidrorrepelência', 'Facilidade de limpeza', 'Garantia de 3 anos']
  },
  {
    id: 'higienizacao-interna',
    title: 'Higienização Interna',
    description: 'Limpeza e esterilização de bancos, carpetes, teto e painel. Elimina ácaros, fungos e odores.',
    price: 'R$ 350,00',
    image: 'https://images.unsplash.com/photo-1552934526-5b99a4a1a8ba?q=80&w=800&auto=format&fit=crop',
    features: ['Limpeza de estofados', 'Oxi-sanitização', 'Hidratação de couro', 'Secagem rápida']
  }
];

export const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCUjov9uB3yOSoNm32bKi4kAO8lemg1oXI",
  authDomain: "pollazo-4940c.firebaseapp.com",
  projectId: "pollazo-4940c",
  storageBucket: "pollazo-4940c.firebasestorage.app",
  messagingSenderId: "490356019584",
  appId: "1:490356019584:web:20f555cab42347ee74b165"
};
