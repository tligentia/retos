
import React, { useState, useEffect, useCallback } from 'react';
import { GraduationCap, Sparkles, HelpCircle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { COLORS, validateKey, listAvailableModels } from './Parameters';
import { Footer } from './Footer';
import { Cookies } from './Cookies';
import { Ajustes } from './Ajustes';
import { Manual } from './Manual';
import { AppMenu } from './AppMenu';

interface ShellProps {
  children: React.ReactNode;
  isUnlocked?: boolean;
}

export const Shell: React.FC<ShellProps> = ({ children, isUnlocked = false }) => {
  const [showAjustes, setShowAjustes] = useState(false);
  const [showCookies, setShowCookies] = useState(false);
  const [showManual, setShowManual] = useState(false);

  // [ESTADOS DE SALUD DEL SISTEMA]
  const [isKeyValid, setIsKeyValid] = useState<boolean | null>(null);
  const [userIp, setUserIp] = useState<string | null>(null);

  const initializeSystem = useCallback(async () => {
    // 1. Detección de IP del Operador e Intento de Auto-Login
    try {
      const res = await fetch('https://api.ipify.org?format=json');
      const data = await res.json();
      setUserIp(data.ip);

      // Protocolo de Auto-Acceso por IP Memorizada
      const savedIpsRaw = localStorage.getItem('app_memorized_ips_v2');
      const isAuthStatus = localStorage.getItem('app_is_auth_v2') === 'true';

      if (!isAuthStatus && savedIpsRaw) {
        const savedIps: string[] = JSON.parse(savedIpsRaw);
        const { crypto } = await import('./Parameters');
        const obfuscatedCurrent = crypto.obfuscate(data.ip);
        if (savedIps.includes(obfuscatedCurrent)) {
          console.log("SISTEMA: IP Memorizada detectada. Concediendo acceso automático...");
          localStorage.setItem('app_is_auth_v2', 'true');
        }
      }
    } catch {
      setUserIp('IP Offline');
    }

    // 2. Validación diferida del Motor IA (Solo si existe API Key en LocalStorage)
    const savedKey = localStorage.getItem('app_apikey');
    if (savedKey) {
        const isValid = await validateKey();
        setIsKeyValid(isValid);
        
        if (isValid) {
          const currentModel = localStorage.getItem('app_selected_model');
          if (!currentModel) {
            const models = await listAvailableModels();
            const optimal = models.find(m => m === 'gemini-3-flash-preview') ||
              models.find(m => m.includes('flash-preview')) ||
              models.find(m => m.includes('flash')) ||
              models[0];
            if (optimal) localStorage.setItem('app_selected_model', optimal);
          }
          console.log("SISTEMA: Motor IA validado y activo.");
        }
    } else {
        setIsKeyValid(null); // Standby
    }
  }, []);

  useEffect(() => {
    initializeSystem();
  }, [initializeSystem]);

  return (
    <div className={`min-h-screen ${COLORS.bg} font-sans flex flex-col p-4 md:p-8 animate-in fade-in duration-700`}>
      {/* HEADER DINÁMICO */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md mb-4 border-b border-gray-100 pb-6 pt-4 flex justify-between items-center px-2">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-gray-900 flex items-center gap-2">
            <a href="https://guia.tligent.com/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <GraduationCap className="text-red-700" size={32} />
              Retos <span className="text-red-700"> IA</span>
            </a>
          </h1>
          <div className="flex items-center gap-4 mt-1">
            <div className="flex items-center gap-1.5">
              {isKeyValid === true ? (
                <span className="flex items-center gap-1 text-[9px] font-black text-green-600 uppercase tracking-widest bg-green-50 px-2 py-0.5 rounded-md border border-green-100 animate-in fade-in zoom-in">
                  <CheckCircle2 size={10} /> AI ONLINE
                </span>
              ) : isKeyValid === false ? (
                <span className="flex items-center gap-1 text-[9px] font-black text-red-700 uppercase tracking-widest bg-red-50 px-2 py-0.5 rounded-md border border-red-100 animate-pulse cursor-help" title="Configuración de IA Requerida">
                  <AlertCircle size={10} /> AI OFFLINE
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[9px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded-md">
                   SISTEMA STANDBY
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Menú de Aplicaciones (Solo visible si desbloqueado) */}
          {isUnlocked && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <AppMenu />
            </div>
          )}

          <button
            onClick={() => setShowManual(true)}
            className="flex items-center gap-2 bg-gray-50/50 hover:bg-gray-100 border border-gray-100 text-gray-900 px-4 py-2 rounded-xl transition-all active:scale-95 group shadow-sm"
          >
            <HelpCircle size={18} className="text-red-700 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Manual</span>
          </button>
        </div>
      </header>

      {/* ÁREA DE CONTENIDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl mx-auto w-full flex flex-col items-center">
        {children}
      </main>

      {/* FOOTER CORPORATIVO */}
      <Footer
        userIp={userIp}
        onShowCookies={() => setShowCookies(true)}
        onShowAjustes={() => setShowAjustes(true)}
      />

      {/* MODALES DE SOPORTE */}
      <Ajustes
        isOpen={showAjustes}
        onClose={() => setShowAjustes(false)}
        userIp={userIp}
      />

      <Cookies isOpen={showCookies} onClose={() => setShowCookies(false)} />
      <Manual isOpen={showManual} onClose={() => setShowManual(false)} />
    </div>
  );
};
