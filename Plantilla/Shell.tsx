
import React, { useState, useEffect, useCallback } from 'react';
import { GraduationCap, Sparkles, HelpCircle, AlertCircle, CheckCircle2, Key, ArrowRight, Loader2 } from 'lucide-react';
import { COLORS, validateKey, listAvailableModels } from './Parameters';
import { Footer } from './Footer';
import { Cookies } from './Cookies';
import { Ajustes } from './Ajustes';
import { Manual } from './Manual';
import { AppMenu } from './AppMenu';

interface ShellProps {
  children: React.ReactNode;
}

export const Shell: React.FC<ShellProps> = ({ children }) => {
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
          window.location.reload(); 
        }
      }
    } catch {
      setUserIp('IP Offline');
    }

    // 2. Validación del Motor IA (Usa exclusivamente process.env.API_KEY)
    const isValid = await validateKey();
    setIsKeyValid(isValid);
    updateLandingUI(isValid);

    // 3. Optimización de Modelo (Si es válido)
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
  }, []);

  const updateLandingUI = (valid: boolean) => {
    const badge = document.getElementById('status-ready-badge');
    const bar = document.getElementById('status-progress-bar');
    const text = document.getElementById('status-text');

    if (badge) {
      badge.style.display = valid ? 'block' : 'none';
      badge.classList.add('animate-in', 'zoom-in', 'duration-500');
    }
    if (bar) {
      bar.style.width = valid ? '100%' : '25%';
      if (!valid) bar.classList.add('animate-pulse');
      else bar.classList.remove('animate-pulse');
    }
    if (text) {
      text.innerText = valid ? 'System Active & Persistent' : 'System Standby • Config Required';
      text.classList.toggle('text-red-700', !valid);
    }
  };

  useEffect(() => {
    initializeSystem();
  }, [initializeSystem]);

  return (
    <div className={`min-h-screen ${COLORS.bg} font-sans flex flex-col p-4 md:p-8 animate-in fade-in duration-700`}>
      {/* HEADER DINÁMICO */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md mb-4 border-b border-gray-100 pb-6 pt-4 flex justify-between items-center px-2">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-gray-900 flex items-center gap-2">
            <GraduationCap className="text-red-700" size={32} />
            Retos <span className="text-red-700"> IA</span>
          </h1>
          <div className="flex items-center gap-4 mt-1">
            <div className="flex items-center gap-1.5">
              {isKeyValid === true ? (
                <span className="flex items-center gap-1 text-[9px] font-black text-green-600 uppercase tracking-widest bg-green-50 px-2 py-0.5 rounded-md border border-green-100 animate-in fade-in zoom-in">
                  <CheckCircle2 size={10} /> AI ONLINE
                </span>
              ) : isKeyValid === false ? (
                <span className="flex items-center gap-1 text-[9px] font-black text-red-700 uppercase tracking-widest bg-red-50 px-2 py-0.5 rounded-md border border-red-100 animate-pulse cursor-help">
                  <AlertCircle size={10} /> AI OFFLINE
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[9px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded-md">
                  <Sparkles size={10} className="animate-spin text-red-700" /> SYNCING
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowManual(true)}
            className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-900 px-4 py-2 rounded-xl transition-all active:scale-95 group shadow-sm"
          >
            <HelpCircle size={18} className="text-red-700 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Manual</span>
          </button>
          <AppMenu />
        </div>
      </header>

      {/* ÁREA DE CONTENIDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl mx-auto w-full flex flex-col items-center">

        {/* NOTIFICACIÓN DE MOTOR OFFLINE */}
        {isKeyValid === false && (
          <div className="w-full max-w-lg bg-white border-2 border-red-700 p-8 rounded-[2.5rem] shadow-[0_20px_50px_rgba(185,28,28,0.15)] animate-in slide-in-from-top-4 duration-500 mb-12">
            <div className="flex items-center gap-4 mb-5">
              <div className="p-3 bg-red-700 rounded-2xl text-white shadow-lg">
                <AlertCircle size={28} />
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Motor IA Desconectado</h3>
                <p className="text-[10px] text-red-700 font-bold uppercase tracking-widest">Error en la configuración del entorno</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-8 font-medium">
              No se ha podido validar la <span className="text-gray-900 font-bold">API Key de Gemini</span>. 
              Por favor, asegúrese de que el entorno esté correctamente configurado con las variables requeridas.
            </p>
          </div>
        )}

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
