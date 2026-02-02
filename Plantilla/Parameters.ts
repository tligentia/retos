
import { GoogleGenAI, Modality } from "@google/genai";

// --- DOMAIN LOGIC ---
const getSystemSLD = (): string => {
  if (typeof window === 'undefined') return "localhost";
  const hostname = window.location.hostname;
  if (!hostname || hostname === 'localhost' || !hostname.includes('.')) return 'localhost';
  const parts = hostname.split('.');
  return parts[parts.length - 2];
};

const MASTER_KEY = getSystemSLD();
export const SHEET_ID = '1wJkM8rmiXCrnB0K4h9jtme0m7f5I3y1j1PX5nmEaTII';

/**
 * UI Theme configuration
 */
export const COLORS = {
  bg: 'bg-white',
  primary: 'text-red-700',
  secondary: 'text-gray-400',
  accent: 'text-gray-900',
};

// --- CRYPTO TOOL LOGIC ---
export const crypto = {
  obfuscate: (text: string, key: string = MASTER_KEY): string => {
    if (!text) return "";
    const charData = text.split('').map((c, i) =>
      c.charCodeAt(0) ^ key.charCodeAt(i % key.length)
    );
    return btoa(String.fromCharCode(...charData));
  },
  deobfuscate: (encoded: string, key: string = MASTER_KEY): string => {
    if (!encoded) return "";
    try {
      const decoded = atob(encoded);
      const charData = decoded.split('').map((c, i) =>
        c.charCodeAt(0) ^ key.charCodeAt(i % key.length)
      );
      return String.fromCharCode(...charData);
    } catch (e) {
      return "Error: Decoding Failed";
    }
  }
};

// --- API & MODELS ---
const getActiveApiKey = () => {
  const saved = localStorage.getItem('app_apikey');
  if (saved) return crypto.deobfuscate(saved);
  return process.env.API_KEY || '';
};

/**
 * Recupera una clave específica de la bóveda de Google Sheets (Atajos de Desarrollador)
 */
export const fetchVaultKey = async (targetLabel: string): Promise<string | null> => {
  try {
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Claves`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const text = await response.text();
    const rows = text.split(/\r?\n/).filter(line => line.trim() !== '');
    
    for (const row of rows.slice(1)) {
      const cols = row.split(',').map(c => c.replace(/^"|"$/g, '').trim());
      if (cols[0].toLowerCase() === targetLabel.toLowerCase()) {
        return cols[1]; // Retorna la clave ofuscada
      }
    }
    return null;
  } catch {
    return null;
  }
};

export const listAvailableModels = async (): Promise<string[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey: getActiveApiKey() });
    const result = await ai.models.list();
    const models: string[] = [];
    for await (const m of result) {
      const shortName = m.name.replace('models/', '');
      if (!shortName.includes('1.5') && !shortName.includes('pro-vision')) {
        models.push(shortName);
      }
    }
    return models.length > 0 ? models : ['gemini-3-flash-preview', 'gemini-3-pro-preview'];
  } catch {
    return ['gemini-3-flash-preview', 'gemini-3-pro-preview', 'gemini-flash-lite-latest'];
  }
};

export const validateKey = async (overrideKey?: string): Promise<boolean> => {
  try {
    const key = overrideKey || getActiveApiKey();
    if (!key) return false;
    const ai = new GoogleGenAI({ apiKey: key });
    await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: 'ping' });
    return true;
  } catch {
    return false;
  }
};

export const askGemini = async (prompt: string, modelOverride?: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: getActiveApiKey() });
  const model = modelOverride || localStorage.getItem('app_selected_model') || 'gemini-3-flash-preview';

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text || "No response received.";
  } catch (e: any) {
    console.error("SISTEMA: Error en comunicación con Gemini", e);
    return `ERROR CRÍTICO IA: ${e.message || 'Error de conexión'}`;
  }
};
