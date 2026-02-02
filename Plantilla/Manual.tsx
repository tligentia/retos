import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, HelpCircle, ShieldCheck, Cpu, Database, ChevronRight, Menu, Layout, PenTool, Layers, BookOpen, Target, ArrowRight, Sparkles } from 'lucide-react';

interface ManualProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
}

const SECTIONS: Section[] = [
  { id: 'man-intro', title: 'Propósito', icon: <Layout size={16} /> },
  { id: 'man-anatomy', title: 'Anatomía del Reto', icon: <Target size={16} /> },
  { id: 'man-generator', title: 'Generador IA', icon: <Cpu size={16} /> },
  { id: 'man-verticals', title: 'Verticales', icon: <Layers size={16} /> },
  { id: 'man-data', title: 'Datos y Privacidad', icon: <Database size={16} /> },
];

export const Manual: React.FC<ManualProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // --- SCROLL SPY LOGIC ---
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current) return;
    
    const container = scrollContainerRef.current;
    const scrollTop = container.scrollTop;
    const threshold = 150;

    for (const section of SECTIONS) {
      const element = document.getElementById(section.id);
      if (element) {
        const offsetTop = element.offsetTop - threshold;
        if (scrollTop >= offsetTop) {
          setActiveSection(section.id);
        }
      }
    }
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (isOpen && container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [isOpen, handleScroll]);

  // --- NAVIGATION ---
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: element.offsetTop - 20,
        behavior: 'smooth'
      });
      setActiveSection(id);
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-0 md:p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full h-full md:h-[90vh] md:max-w-5xl md:rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-gray-100 animate-in zoom-in-95 duration-300">
        
        {/* TOP BAR */}
        <div className="p-4 md:p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 md:hidden hover:bg-gray-200 rounded-lg text-gray-900 transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="p-2 bg-gray-900 rounded-lg text-white hidden sm:block">
              <HelpCircle size={20} />
            </div>
            <div>
              <h3 className="font-black text-gray-900 uppercase tracking-tighter text-lg leading-tight">Documentación</h3>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest hidden sm:block">Guía de Usuario • Retos IA</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-red-700 transition-all"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden relative">
          
          {/* SIDEBAR (NAVIGATOR) */}
          <aside className={`
            absolute md:relative z-20 w-64 h-full bg-white border-r border-gray-100 flex flex-col transition-transform duration-300
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          `}>
            <div className="p-6 space-y-1">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Índice</p>
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all group ${
                    activeSection === section.id 
                      ? 'bg-red-50 text-red-700 border-l-4 border-red-700' 
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={activeSection === section.id ? 'text-red-700' : 'text-gray-400'}>
                      {section.icon}
                    </span>
                    <span className={`text-xs font-black uppercase tracking-tight transition-all ${
                      activeSection === section.id ? 'translate-x-1' : ''
                    }`}>
                      {section.title}
                    </span>
                  </div>
                  {activeSection === section.id && <ChevronRight size={14} />}
                </button>
              ))}
            </div>
            <div className="mt-auto p-6 bg-gray-50/50">
               <div className="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-700 animate-pulse"></span>
                  Sistema Activo
               </div>
            </div>
          </aside>

          {/* OVERLAY FOR MOBILE SIDEBAR */}
          {isSidebarOpen && (
            <div 
              className="md:hidden absolute inset-0 bg-black/20 z-10 backdrop-blur-sm"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* CONTENT AREA */}
          <div 
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto p-8 md:p-12 space-y-20 custom-scrollbar scroll-smooth"
          >
            {/* INTRO */}
            <section id="man-intro" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">01. Introducción</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Entrenamiento<br/><span className="text-red-700 italic underline decoration-gray-900 decoration-2">Estratégico IA</span></h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                Esta aplicación es un <strong>entorno de capacitación ejecutiva</strong> diseñado para facilitar la adopción de la Inteligencia Artificial en entornos corporativos. No se trata solo de un repositorio de tareas, sino de una guía metodológica para transformar problemas de negocio en soluciones basadas en IA.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100">
                  <h4 className="font-black text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                    <BookOpen size={14} className="text-red-700"/> Casos Prácticos
                  </h4>
                  <p className="text-[11px] text-gray-500">
                     Ejercicios basados en situaciones reales de mercado (Marketing, Legal, Dirección) listos para aplicar.
                  </p>
                </div>
                <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100">
                  <h4 className="font-black text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                    <Cpu size={14} className="text-red-700"/> Independencia
                  </h4>
                  <p className="text-[11px] text-gray-500">
                     Agnóstico a la herramienta. Aprende a pensar el problema, ya sea usando Gemini, ChatGPT o Perplexity.
                  </p>
                </div>
              </div>
            </section>

            {/* ANATOMÍA DEL RETO */}
            <section id="man-anatomy" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">02. Estructura</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Anatomía de<br/>una Ficha</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                Cada tarjeta o "reto" en la biblioteca está diseñada para ser accionable de inmediato. Al hacer clic en una tarjeta, accedes al detalle completo.
              </p>
              <div className="border border-gray-200 rounded-3xl overflow-hidden bg-white shadow-sm">
                 <div className="bg-gray-50 border-b border-gray-100 p-4 flex gap-4 text-[10px] font-mono text-gray-400 uppercase">
                    <span>ID: MKT-N1</span>
                    <span>•</span>
                    <span>Dificultad: Media</span>
                 </div>
                 <div className="p-6 space-y-4">
                    <div className="flex gap-4 items-start">
                       <div className="w-8 h-8 rounded-full bg-red-50 text-red-700 flex items-center justify-center font-black text-xs">1</div>
                       <div>
                          <h4 className="font-bold text-sm text-gray-900 uppercase">Enunciado (El Problema)</h4>
                          <p className="text-xs text-gray-500 mt-1">Describe la situación de negocio a resolver sin tecnicismos.</p>
                       </div>
                    </div>
                    <div className="flex gap-4 items-start">
                       <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-900 flex items-center justify-center font-black text-xs">2</div>
                       <div>
                          <h4 className="font-bold text-sm text-gray-900 uppercase">Herramienta Sugerida</h4>
                          <p className="text-xs text-gray-500 mt-1">Recomendación de la IA más apta (ej. NoteBookLM para documentos, Gemini para análisis).</p>
                       </div>
                    </div>
                    <div className="flex gap-4 items-start">
                       <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-900 flex items-center justify-center font-black text-xs">3</div>
                       <div>
                          <h4 className="font-bold text-sm text-gray-900 uppercase">Metodología</h4>
                          <p className="text-xs text-gray-500 mt-1">Los pasos lógicos o el enfoque estratégico para abordar la solución.</p>
                       </div>
                    </div>
                 </div>
              </div>
            </section>

            {/* GENERADOR IA */}
            <section id="man-generator" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">03. Automatización</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Generador<br/>Asistido</h2>
              </div>
              <div className="bg-gray-900 text-white p-6 rounded-3xl relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Sparkles size={100} />
                 </div>
                 <div className="relative z-10 space-y-4">
                    <p className="text-sm leading-relaxed font-medium">
                       ¿Necesitas un ejercicio nuevo y específico? No tienes que redactarlo desde cero.
                    </p>
                    <ol className="list-decimal pl-4 space-y-2 text-xs text-gray-300">
                       <li>Pulsa en <strong>"Crear Reto"</strong>.</li>
                       <li>Escribe solo el <strong>Título</strong> del problema (ej. "Analizar competencia en LinkedIn").</li>
                       <li>Selecciona el <strong>Sector</strong> y la <strong>Dificultad</strong>.</li>
                       <li>Haz clic en el icono de la <strong className="text-white">Estrella (✨)</strong>.</li>
                    </ol>
                    <div className="pt-2">
                       <span className="inline-block bg-white/20 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest text-white">
                          Powered by Gemini 3 Flash
                       </span>
                    </div>
                 </div>
              </div>
              <p className="text-xs text-gray-500 italic">
                 Nota: El generador requiere una API Key válida configurada en la sección de Ajustes.
              </p>
            </section>

            {/* VERTICALES */}
            <section id="man-verticals" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">04. Organización</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Gestión de<br/>Verticales</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                El sistema organiza el conocimiento en "Sectores" o verticales (Marketing, Legal, RRHH). Puedes personalizar esto para adaptarlo a tu empresa.
              </p>
              <div className="flex gap-4 flex-col sm:flex-row">
                 <div className="flex-1 p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                       <PlusIcon /> <span className="text-xs font-black uppercase">Crear Vertical</span>
                    </div>
                    <p className="text-[10px] text-gray-500">Pulsa el botón "+" junto a los filtros para añadir un nuevo departamento.</p>
                 </div>
                 <div className="flex-1 p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                       <PenTool size={14} /> <span className="text-xs font-black uppercase">Editar / Borrar</span>
                    </div>
                    <p className="text-[10px] text-gray-500">Dentro del gestor, usa el lápiz para renombrar o la papelera para eliminar sectores vacíos.</p>
                 </div>
              </div>
            </section>

            {/* DATOS Y PRIVACIDAD */}
            <section id="man-data" className="space-y-6 pb-20">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">05. Técnica</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Persistencia<br/>Local</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                 Esta aplicación sigue una filosofía <strong>Local-First</strong>. No utiliza bases de datos en la nube para guardar tus retos personalizados.
              </p>
              <ul className="space-y-3 mt-4">
                 <li className="flex items-start gap-3">
                    <Database size={16} className="text-red-700 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-600">
                       Todos los retos creados, editados o borrados se guardan en el <strong>LocalStorage</strong> de tu navegador. Si borras la caché, volverás al estado inicial (Base de datos maestra).
                    </p>
                 </li>
                 <li className="flex items-start gap-3">
                    <ShieldCheck size={16} className="text-red-700 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-600">
                       Tu API Key de Gemini se almacena encriptada localmente y nunca se envía a servidores de terceros (solo a Google).
                    </p>
                 </li>
              </ul>
            </section>

          </div>
        </div>

        {/* BOTTOM ACTION */}
        <div className="p-6 border-t border-gray-100 bg-white md:hidden">
          <button 
            onClick={onClose} 
            className="w-full bg-gray-900 hover:bg-black text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all"
          >
            Cerrar Manual
          </button>
        </div>
      </div>
    </div>
  );
};

// Pequeño componente auxiliar para el icono +
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-gray-900">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);