
import { initializeApp, getApps, getApp, deleteApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore, doc, setDoc } from 'firebase/firestore';
import { FirebaseConfig } from '../types';

let app: FirebaseApp | undefined;
let db: Firestore | undefined;

export const initFirebase = (config: FirebaseConfig) => {
  try {
    if (!getApps().length) {
      app = initializeApp(config);
    } else {
      app = getApp();
    }
    db = getFirestore(app);
    return true;
  } catch (error) {
    console.error("Erro ao inicializar Firebase:", error);
    return false;
  }
};

export const reinitializeApp = async (config: FirebaseConfig) => {
  try {
    // Se já existe um app inicializado, exclui ele para limpar o estado
    if (getApps().length > 0) {
      const currentApp = getApp();
      await deleteApp(currentApp);
    }
    
    // Tenta inicializar com a nova configuração
    app = initializeApp(config);
    db = getFirestore(app);
    return true;
  } catch (error) {
    console.error("Erro ao reinicializar Firebase:", error);
    throw error;
  }
};

// Função para testar se as chaves funcionam e se temos permissão de escrita
export const testConnection = async () => {
  if (!db) throw new Error("Banco de dados não inicializado.");
  
  try {
    // Tenta escrever em um documento de teste
    const testDocRef = doc(db, '_connection_test', 'test');
    await setDoc(testDocRef, { 
      connectedAt: Date.now(),
      status: 'ok' 
    });
    return true;
  } catch (error: any) {
    // Repassa o erro específico do Firestore (ex: permission-denied)
    throw error;
  }
};

export const getDb = () => db;
export const getFirebaseApp = () => app;
