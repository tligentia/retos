
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, HelpCircle, ShieldCheck, Cpu, Database, ChevronRight, Menu, Layout, PenTool, Layers, BookOpen, Target, ArrowRight, Sparkles, Search, Filter, Trash2, Plus, Edit3, Star, CheckCircle2 } from 'lucide-react';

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
  { id: 'man-interface', title: 'Nueva Interfaz', icon: <Search size={16} /> },
  { id: 'man-anatomy', title: 'Anatomía del Reto', icon: <Target size={16} /> },
  { id: 'man-generator', title: 'Generador e IA', icon: <Cpu size={16} /> },
  { id: 'man-verticals', title: 'Sectores (Verticales)', icon: <Layers size={16} /> },
  { id: 'man-data', title: 'Datos y Privacidad', icon: <Database size={16} /> },
];

export const Manual: React.FC<ManualProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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
              <h3 className="font-black text-gray-900 uppercase tracking-tighter text-lg leading-tight">Manual de Operaciones</h3>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest hidden sm:block">Guía de Usuario • Sistema Retos IA</p>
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
          
          {/* SIDEBAR */}
          <aside className={`
            absolute md:relative z-20 w-64 h-full bg-white border-r border-gray-100 flex flex-col transition-transform duration-300
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          `}>
            <div className="p-6 space-y-1">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Módulos</p>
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
          </aside>

          {/* CONTENT AREA */}
          <div 
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto p-8 md:p-12 space-y-20 custom-scrollbar scroll-smooth"
          >
            {/* INTRO */}
            <section id="man-intro" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">01. Objetivo</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Capacitación<br/><span className="text-red-700 italic underline decoration-gray-900 decoration-2">IA en Tiempo Real</span></h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                Retos IA es una plataforma de <strong>gestión del conocimiento estratégico</strong>. Permite centralizar casos de uso prácticos, divididos por sectores y niveles de complejidad, facilitando el aprendizaje continuo sobre cómo aplicar la Inteligencia Artificial a problemas reales.
              </p>
            </section>

            {/* INTERFAZ */}
            <section id="man-interface" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">02. Navegación</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Panel de<br/>Control Central</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                Hemos optimizado el espacio vertical eliminando menús innecesarios. Ahora, todo el filtrado se realiza en una sola línea de acción:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-gray-900"><Search size={14} className="text-red-700" /><span className="text-[10px] font-black uppercase">Buscador</span></div>
                  <p className="text-[11px] text-gray-500">Filtrado instantáneo por título, herramienta o contenido del enunciado.</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-gray-900"><Layers size={14} className="text-red-700" /><span className="text-[10px] font-black uppercase">Sectores</span></div>
                  <p className="text-[11px] text-gray-500">Nuevo desplegable central para filtrar por departamentos o verticales de negocio.</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-gray-900"><Filter size={14} className="text-red-700" /><span className="text-[10px] font-black uppercase">Nivel</span></div>
                  <p className="text-[11px] text-gray-500">Selector de dificultad (Bajo, Medio, Alto) para adaptar el entrenamiento al perfil del usuario.</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-red-50 rounded-2xl border border-red-100">
                <div className="bg-gray-900 text-white p-2 rounded-xl"><Plus size={18} /></div>
                <p className="text-xs text-red-900 font-medium leading-tight">
                  <strong>Acceso Rápido:</strong> El botón "+" simplificado permite crear nuevos retos. Al pasar el ratón verás el texto informativo.
                </p>
              </div>
            </section>

            {/* ANATOMÍA DEL RETO */}
            <section id="man-anatomy" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">03. Ejecución</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Anatomía y<br/>Mantenimiento</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                Las tarjetas ahora son más limpias e interactivas.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                 <div className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-2 shadow-sm">
                    <div className="flex items-center gap-3 text-yellow-500">
                       <Star size={18} fill="currentColor" />
                       <h4 className="font-black text-xs uppercase text-gray-900">Favoritos</h4>
                    </div>
                    <p className="text-xs text-gray-500">
                      Marca los retos más importantes con la estrella. Estos aparecerán automáticamente al principio de la lista para tenerlos siempre a mano.
                    </p>
                 </div>
                 <div className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-2 shadow-sm">
                    <div className="flex items-center gap-3 text-green-600">
                       <CheckCircle2 size={18} />
                       <h4 className="font-black text-xs uppercase text-gray-900">Completado</h4>
                    </div>
                    <p className="text-xs text-gray-500">
                      Usa el check para marcar los retos terminados. El texto se tachará visualmente para que puedas seguir tu progreso fácilmente.
                    </p>
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-4 shadow-sm">
                    <div className="flex items-center gap-3">
                       <Edit3 size={18} className="text-red-700" />
                       <h4 className="font-black text-xs uppercase text-gray-900">Edición Segura</h4>
                    </div>
                    <p className="text-xs text-gray-500">Al hacer clic en cualquier tarjeta, se abre el <strong>Editor Maestro</strong>.</p>
                 </div>
                 <div className="bg-white border border-gray-200 rounded-3xl p-6 flex flex-col gap-4 shadow-sm border-l-4 border-l-red-700">
                    <div className="flex items-center gap-3">
                       <Trash2 size={18} className="text-red-700" />
                       <h4 className="font-black text-xs uppercase text-gray-900">Eliminación Centralizada</h4>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      Para evitar borrados accidentales, el icono de la <strong>Papelera</strong> se ha movido al interior de la ficha de edición (parte superior derecha). Solo puedes borrar un reto mientras lo estás revisando.
                    </p>
                 </div>
              </div>
            </section>

            {/* GENERADOR IA */}
            <section id="man-generator" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">04. Inteligencia</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Generación<br/>con Sparkles ✨</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                Ahorra tiempo utilizando el motor de IA integrado (Gemini). Sigue estos pasos dentro del modal de creación:
              </p>
              <div className="bg-gray-900 text-white p-6 rounded-3xl space-y-4">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-red-700 flex items-center justify-center font-black">1</div>
                   <p className="text-xs font-bold uppercase">Define un título claro para la actividad.</p>
                </div>
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-red-700 flex items-center justify-center font-black">2</div>
                   <p className="text-xs font-bold uppercase">Pulsa el botón de la Estrella (✨) junto al título.</p>
                </div>
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-red-700 flex items-center justify-center font-black">3</div>
                   <p className="text-xs font-bold uppercase">El sistema autocompletará enunciado, IA sugerida y metodología.</p>
                </div>
              </div>
            </section>

            {/* VERTICALES */}
            <section id="man-verticals" className="space-y-6">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">05. Estructura</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Gestión de<br/>Sectores</h2>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                La organización de verticales se gestiona ahora de forma contextual durante la creación de retos.
              </p>
              <div className="bg-gray-50 border border-gray-100 p-6 rounded-3xl flex items-center gap-6">
                 <div className="flex-1">
                    <h4 className="text-sm font-black text-gray-900 uppercase mb-2">Acceso a Verticales</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                       Dentro de la ficha de edición, verás el enlace <span className="text-red-700 font-bold">"Gestionar +"</span> junto al selector de sector. Desde allí podrás añadir, renombrar o eliminar categorías globales.
                    </p>
                 </div>
                 <div className="hidden sm:block p-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
                    <Layers size={32} className="text-red-700" />
                 </div>
              </div>
            </section>

            {/* DATOS Y PRIVACIDAD */}
            <section id="man-data" className="space-y-6 pb-20">
              <div className="space-y-2">
                <span className="text-red-700 font-black text-[10px] uppercase tracking-[0.3em]">06. Seguridad</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Datos y<br/>Persistencia</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-2 mb-2 text-gray-900"><Database size={16} className="text-red-700" /><span className="text-[10px] font-black uppercase">LocalStorage</span></div>
                    <p className="text-[11px] text-gray-500">Tus cambios se guardan localmente. No enviamos tus datos a servidores externos.</p>
                 </div>
                 <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-2 mb-2 text-gray-900"><ShieldCheck size={16} className="text-red-700" /><span className="text-[10px] font-black uppercase">Seguridad IA</span></div>
                    <p className="text-[11px] text-gray-500">Tu API Key viaja de forma segura y cifrada solo para las consultas de generación.</p>
                 </div>
              </div>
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
