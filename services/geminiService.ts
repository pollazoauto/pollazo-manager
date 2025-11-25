
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from '../constants';
import { Client, WorkOrder } from '../types';

// Initialize the client globally to avoid recreating it unnecessarily, 
// but ensure apiKey is present.
const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.error("API_KEY is missing from environment variables");
        return null;
    }
    return new GoogleGenAI({ apiKey });
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
    const client = getClient();
    if (!client) {
        return "Desculpe, meu sistema de IA está temporariamente indisponível (Chave API ausente).";
    }

    try {
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: message,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                temperature: 0.7,
            }
        });

        return response.text || "Não consegui processar sua resposta. Tente novamente.";
    } catch (error) {
        console.error("Error communicating with Gemini:", error);
        return "Ocorreu um erro ao conectar com o assistente. Por favor, tente mais tarde.";
    }
};

export const generateSmartCampaign = async (
    prompt: string, 
    clients: Client[], 
    orders: WorkOrder[]
): Promise<{ targetIds: string[], message: string, title: string }> => {
    const client = getClient();
    if (!client) throw new Error("API Key inválida");

    const today = new Date();

    // Prepara os dados de forma estruturada e pré-calculada para facilitar a decisão exata da IA
    const dataSummary = clients.map(c => {
        const clientOrders = orders.filter(o => o.clientId === c.id);
        
        // Pega a última ordem (baseada em createdAt)
        const lastOrder = clientOrders.sort((a, b) => b.createdAt - a.createdAt)[0];
        
        let daysSinceLastVisit = 9999; // Valor alto para quem nunca veio
        let lastVisitDate = "Nunca";

        if (lastOrder) {
            const lastDate = new Date(lastOrder.createdAt);
            const diffTime = Math.abs(today.getTime() - lastDate.getTime());
            daysSinceLastVisit = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            lastVisitDate = lastDate.toISOString().split('T')[0];
        }
        
        return {
            id: c.id,
            name: c.name,
            brand: c.vehicleBrand || 'Desconhecida',
            model: c.vehicleModel,
            days_since_last_visit: daysSinceLastVisit, // Campo crucial para filtros de tempo
            last_visit_date: lastVisitDate,
            total_spent: clientOrders.reduce((sum, o) => sum + o.price, 0),
            visit_count: clientOrders.length,
            last_service: lastOrder ? lastOrder.serviceType : 'Nenhum'
        };
    });

    const instruction = `
    Você é um Motor de Busca e Filtragem de Dados RIGOROSO para uma estética automotiva.
    
    SUA MISSÃO:
    1. Analisar o "OBJETIVO DO LEMBRETE" descrito pelo usuário.
    2. Filtrar a lista de clientes fornecida selecionando APENAS aqueles que atendem ESTRITAMENTE aos critérios.
    3. IGNORAR completamente qualquer cliente que não se encaixe na descrição.

    REGRAS DE FILTRAGEM:
    - Se o objetivo citar uma MARCA (ex: "Toyota"), selecione APENAS clientes onde 'brand' corresponde (ignore case).
    - Se o objetivo citar TEMPO (ex: "não vem há 30 dias"), use o campo 'days_since_last_visit'. Se pediu > 30, selecione apenas quem tem valor maior que 30.
    - Se o objetivo citar GASTO (ex: "clientes VIP"), considere 'total_spent' alto ou 'visit_count' alto.
    - Se o objetivo citar SERVIÇO (ex: "fez polimento"), verifique 'last_service'.
    
    SAÍDA ESPERADA (JSON Puro):
    {
      "targetIds": ["id_do_cliente_1", "id_do_cliente_2"], // Apenas os IDs filtrados
      "message": "Texto curto e persuasivo para WhatsApp (use {name} como placeholder)",
      "title": "Título Resumido da Campanha"
    }

    IMPORTANTE:
    - Se ninguém atender ao critério, retorne "targetIds": [].
    - Não alucine. Se o critério for "Clientes Honda", e a lista só tem "Fiat", retorne lista vazia.
    `;

    try {
        // Usamos temperature 0.1 para forçar a IA a ser lógica e menos criativa/aleatória na seleção
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `OBJETIVO DO LEMBRETE: "${prompt}"\n\nLISTA DE DADOS DOS CLIENTES:\n${JSON.stringify(dataSummary)}`,
            config: {
                systemInstruction: instruction,
                responseMimeType: 'application/json',
                temperature: 0.1 
            }
        });

        const text = response.text || "{}";
        return JSON.parse(text);
    } catch (e) {
        console.error("Erro na campanha IA:", e);
        throw new Error("Falha ao analisar critérios com IA.");
    }
}
