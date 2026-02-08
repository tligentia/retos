import React, { useState, useEffect, useMemo } from 'react';
import { Shell } from './Plantilla/Shell';
import { Security } from './Plantilla/Seguridad';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  ChevronRight, 
  BookOpen,
  Loader2,
  Sparkles,
  X,
  LayoutGrid,
  List,
  Check,
  Filter,
  Layers,
  Copy,
  Star,
  CheckCircle2,
  PenTool,
  Lightbulb
} from 'lucide-react';
import { askGemini } from './Plantilla/Parameters';

// --- TYPES ---
type Dificultad = 'Bajo' | 'Medio' | 'Alto';
type ViewMode = 'grid' | 'list';

interface Ejercicio {
  id: string;
  sector: string;
  titulo: string;
  herramienta: string;
  enunciado: string;
  objetivos: string;
  metodologia: string;
  dificultad: Dificultad;
  timestamp: number;
  isFavorite?: boolean;
  isCompleted?: boolean;
  notas?: string; // Nuevo campo para notas personales
}

const INITIAL_SECTORES = ['Todos', 'Común', 'Dirección', 'Marketing', 'Educación', 'Legal', 'Gestión', 'Salud', 'Deporte', 'Cocina', 'Creatividad', 'Inmobiliario', 'Inversiones'];

const DIFICULTAD_PESO: Record<Dificultad, number> = {
  'Bajo': 1,
  'Medio': 2,
  'Alto': 3
};

// --- BASE DE DATOS MAESTRA REVISADA ---
const INITIAL_DATA: Ejercicio[] = [
  // --- INMOBILIARIO (NUEVO) ---
  { id: 'INM-1', sector: 'Inmobiliario', titulo: 'Radar de Oportunidades', herramienta: 'Perplexity / Gemini', enunciado: 'Configura una rutina de búsqueda diaria que localice propiedades en un código postal específico. El objetivo es identificar automáticamente aquellas que han bajado de precio más de un 10% en las últimas 24 horas o cuyo precio/m² está un 15% por debajo de la media de la zona, filtrando "falsos positivos" (ej. garajes mal categorizados).', objetivos: 'Automatizar la captación de chollos inmobiliarios.', metodologia: 'Búsqueda avanzada y filtrado de datos en tiempo real.', dificultad: 'Alto', timestamp: Date.now() + 160 },
  { id: 'INM-2', sector: 'Inmobiliario', titulo: 'Home Staging Virtual', herramienta: 'Midjourney / Gemini', enunciado: 'Tienes fotos de un piso antiguo y vacío que cuesta vender. Utiliza la IA para generar imágenes fotorrealistas de cómo quedaría esa misma habitación reformada y amueblada con un estilo "Nórdico Minimalista" para atraer a parejas jóvenes.', objetivos: 'Aumentar el valor percibido de la propiedad sin coste de reforma.', metodologia: 'Inpainting y generación de interiores con IA.', dificultad: 'Bajo', timestamp: Date.now() + 159 },
  { id: 'INM-3', sector: 'Inmobiliario', titulo: 'Análisis de Barrio 360º', herramienta: 'Perplexity / Gemini', enunciado: 'Un cliente inversor duda entre dos zonas. Genera un informe comparativo exhaustivo sobre dos barrios concretos: evolución del crimen, calidad de los colegios, planes urbanísticos futuros del ayuntamiento y rentabilidad media del alquiler en el último año.', objetivos: 'Asesoramiento basado en datos macro y micro.', metodologia: 'Investigación de mercado y análisis predictivo.', dificultad: 'Medio', timestamp: Date.now() + 158 },
  { id: 'INM-4', sector: 'Inmobiliario', titulo: 'Redactor de Anuncios SEO', herramienta: 'ChatGPT / Gemini', enunciado: 'Escribe la descripción para un portal inmobiliario de un piso interior y oscuro. La IA debe redactar un texto atractivo que resalte la "tranquilidad absoluta" y el "silencio", optimizado con palabras clave para que aparezca en las primeras posiciones de búsqueda.', objetivos: 'Mejorar el click-through rate (CTR) de los anuncios.', metodologia: 'Copywriting inmobiliario y optimización SEO.', dificultad: 'Bajo', timestamp: Date.now() + 157 },
  { id: 'INM-5', sector: 'Inmobiliario', titulo: 'Filtro Legal de Contratos', herramienta: 'NoteBookLM', enunciado: 'Sube un borrador de contrato de arras penitenciales. Pide a la IA que verifique si las cláusulas de plazos y penalizaciones están equilibradas o si existe algún riesgo oculto para la parte compradora según la Ley de Arrendamientos Urbanos vigente.', objetivos: 'Prevención de riesgos legales en la compraventa.', metodologia: 'Análisis jurídico documental.', dificultad: 'Alto', timestamp: Date.now() + 156 },
  { id: 'INM-6', sector: 'Inmobiliario', titulo: 'Calculadora de Reformas', herramienta: 'Gemini', enunciado: 'A partir de una descripción de los metros cuadrados y el estado actual (ej. "cocina a demoler, baño origen 1980"), pide a la IA que estime un presupuesto desglosado de reforma integral (materiales + mano de obra) con precios de mercado actuales para negociar el precio final.', objetivos: 'Estimación rápida de costes para negociación.', metodologia: 'Cálculo de costes y presupuestación.', dificultad: 'Medio', timestamp: Date.now() + 155 },

  // --- INVERSIONES (NUEVO) ---
  { id: 'INV-1', sector: 'Inversiones', titulo: 'Resumen de Earnings Call', herramienta: 'NoteBookLM', enunciado: 'Sube la transcripción (PDF) de la última presentación de resultados trimestrales de una empresa tecnológica. Pide a la IA que extraiga los 3 puntos clave sobre su "Guidance" (previsión futura) y analice el tono de los directivos (confianza vs preocupación) durante la ronda de preguntas y respuestas.', objetivos: 'Análisis fundamental cualitativo rápido.', metodologia: 'Procesamiento de lenguaje natural y análisis de sentimiento.', dificultad: 'Medio', timestamp: Date.now() + 150 },
  { id: 'INV-2', sector: 'Inversiones', titulo: 'Rebalanceo de Cartera', herramienta: 'Gemini / Excel', enunciado: 'Tienes una cartera modelo (60% RV / 40% RF) que se ha desajustado. Introduce los valores actuales y pide a la IA que calcule exactamente cuántas acciones comprar o vender de cada activo para volver al porcentaje objetivo, minimizando las comisiones e impacto fiscal.', objetivos: 'Mantenimiento disciplinado de la estrategia de inversión.', metodologia: 'Matemática financiera y gestión de carteras.', dificultad: 'Alto', timestamp: Date.now() + 149 },
  { id: 'INV-3', sector: 'Inversiones', titulo: 'Due Diligence de Startup', herramienta: 'Perplexity / Gemini', enunciado: 'Estás analizando invertir en una startup de "Clean Energy". Realiza una investigación profunda sobre sus competidores directos, el tamaño real del mercado (TAM/SAM/SOM) y busca noticias sobre posibles cambios regulatorios que puedan matar su modelo de negocio.', objetivos: 'Validación de hipótesis de inversión de riesgo.', metodologia: 'Investigación de mercado y análisis de competencia.', dificultad: 'Alto', timestamp: Date.now() + 148 },
  { id: 'INV-4', sector: 'Inversiones', titulo: 'Explicación de Cripto', herramienta: 'ChatGPT', enunciado: 'Tienes que explicarle a un cliente conservador de 60 años qué es "Ethereum" y por qué es diferente a "Bitcoin", sin usar tecnicismos complejos (como "smart contracts" o "blockchain") y utilizando analogías del sistema financiero tradicional.', objetivos: 'Educación financiera y comunicación efectiva.', metodologia: 'Simplificación de conceptos técnicos.', dificultad: 'Bajo', timestamp: Date.now() + 147 },
  { id: 'INV-5', sector: 'Inversiones', titulo: 'Buscador de Dividendos', herramienta: 'Gemini / Perplexity', enunciado: 'Localiza 5 empresas del sector "Consumo Defensivo" que hayan incrementado su dividendo ininterrumpidamente durante los últimos 25 años (Dividend Aristocrats) y cuyo Payout Ratio actual sea inferior al 60%.', objetivos: 'Screening de acciones para estrategias de rentas.', metodologia: 'Filtrado de activos bursátiles (Stock Screening).', dificultad: 'Medio', timestamp: Date.now() + 146 },
  { id: 'INV-6', sector: 'Inversiones', titulo: 'Simulador de Crisis', herramienta: 'ChatGPT', enunciado: 'Describe tu cartera actual de inversiones. Pide a la IA que simule cómo se comportaría (drawdown estimado) ante tres escenarios: una subida de tipos de interés del 2%, una recesión global severa o un conflicto geopolítico que dispare el precio del petróleo.', objetivos: 'Test de estrés y gestión de riesgos.', metodologia: 'Simulación de escenarios económicos.', dificultad: 'Medio', timestamp: Date.now() + 145 },

  // --- CREATIVIDAD (NUEVO) ---
  { id: 'CRE-1', sector: 'Creatividad', titulo: 'Desbloqueo Artístico', herramienta: 'Midjourney / Gemini', enunciado: 'Estás frente a un lienzo en blanco. Pide a la IA que actúe como una musa surrealista y genere 3 conceptos de dibujo detallados que combinen dos elementos cotidianos opuestos (ej. "tecnología" y "naturaleza orgánica") con un estilo artístico específico.', objetivos: 'Superar el bloqueo creativo y explorar nuevas estéticas.', metodologia: 'Técnicas de ideación lateral y fusión de conceptos.', dificultad: 'Bajo', timestamp: Date.now() + 140 },
  { id: 'CRE-2', sector: 'Creatividad', titulo: 'Coloreables Educativos', herramienta: 'Midjourney / Gemini', enunciado: 'Quieres enseñar a niños sobre un tema complejo (ej. "Energía Solar" o "El Ciclo del Agua") mediante el juego. Pide a la IA que genere prompts para crear láminas de dibujo en blanco y negro (outline style), con trazos simples y claros, listas para imprimir y colorear.', objetivos: 'Gamificación del aprendizaje y creación de recursos didácticos.', metodologia: 'Generación de imagen (Text-to-Image) y pedagogía visual.', dificultad: 'Bajo', timestamp: Date.now() + 139 },
  { id: 'CRE-3', sector: 'Creatividad', titulo: 'Crítico de Arte IA', herramienta: 'Gemini (Vision)', enunciado: 'Sube una foto de un boceto o diseño propio (o simula que la subes describiéndola). Pide a la IA que actúe como un crítico de arte constructivo: debe analizar la composición, el equilibrio y la iluminación, y sugerir 3 mejoras técnicas concretas.', objetivos: 'Recibir feedback objetivo para iterar obras.', metodologia: 'Análisis visual y crítica constructiva.', dificultad: 'Medio', timestamp: Date.now() + 138 },
  { id: 'CRE-4', sector: 'Creatividad', titulo: 'Escritura: El Viaje del Héroe', herramienta: 'ChatGPT / Gemini', enunciado: 'Tienes un protagonista pero no tienes trama. Introduce el perfil del personaje y pide a la IA que estructure una sinopsis narrativa siguiendo los 12 pasos del "Viaje del Héroe" de Joseph Campbell, adaptándolo a un entorno Cyberpunk.', objetivos: 'Estructurar narrativas sólidas rápidamente.', metodologia: 'Storytelling clásico y adaptación de géneros.', dificultad: 'Medio', timestamp: Date.now() + 137 },
  { id: 'CRE-5', sector: 'Creatividad', titulo: 'Worldbuilding Coherente', herramienta: 'NoteBookLM', enunciado: 'Estás creando una novela o videojuego de fantasía. Define las reglas mágicas básicas y pide a la IA que desarrolle las consecuencias sociopolíticas y económicas de esas reglas en ese mundo imaginario para darle realismo y profundidad.', objetivos: 'Crear mundos ficticios lógicos y profundos.', metodologia: 'Diseño de sistemas y construcción de mundos.', dificultad: 'Alto', timestamp: Date.now() + 136 },
  { id: 'CRE-6', sector: 'Creatividad', titulo: 'Briefing de Concept Art', herramienta: 'Gemini', enunciado: 'Actúa como Director de Arte. Genera un "briefing" técnico extremadamente detallado para un Concept Artist humano. Debe describir un entorno (ej. "Mercado Flotante Alienígena") incluyendo iluminación, texturas, arquitectura, atmósfera y referencias visuales.', objetivos: 'Mejorar la comunicación técnica en equipos artísticos.', metodologia: 'Dirección de arte y redacción técnica visual.', dificultad: 'Alto', timestamp: Date.now() + 135 },

  // --- COCINA ---
  { id: 'COC-1', sector: 'Cocina', titulo: 'Escandallo y Costes', herramienta: 'Gemini / Excel', enunciado: 'Tienes una receta de autor para un plato principal. Introduce los ingredientes y sus precios de mercado actuales (simulados) para que la IA calcule el coste exacto por ración (food cost) y sugiera un PVP recomendado para mantener un margen de beneficio del 70%.', objetivos: 'Controlar la rentabilidad del menú y evitar pérdidas.', metodologia: 'Ingeniería de menús y gestión de costes.', dificultad: 'Medio', timestamp: Date.now() + 130 },
  { id: 'COC-2', sector: 'Cocina', titulo: 'Protocolo de Alérgenos', herramienta: 'Perplexity / Gemini', enunciado: 'Vas a servir un menú degustación a un grupo con intolerancias múltiples (gluten, lactosa y frutos secos). Sube el menú previsto y pide a la IA que identifique los puntos críticos de contaminación cruzada y proponga alternativas seguras para los platos afectados sin bajar la calidad.', objetivos: 'Garantizar la seguridad alimentaria en el servicio.', metodologia: 'Gestión de alérgenos y adaptación de recetas.', dificultad: 'Alto', timestamp: Date.now() + 129 },
  { id: 'COC-3', sector: 'Cocina', titulo: 'Plan de Mise en Place (Stage)', herramienta: 'ChatGPT', enunciado: 'Como stagier (becario), debes organizar la partida de cuartos fríos para un servicio de 120 comensales. Pide a la IA que genere una lista de tareas cronológica (timeline) desde la recepción de mercancía hasta el inicio del pase, priorizando las elaboraciones que requieren más tiempo.', objetivos: 'Optimizar el flujo de trabajo en cocina profesional.', metodologia: 'Organización de operaciones básicas de cocina.', dificultad: 'Bajo', timestamp: Date.now() + 128 },
  { id: 'COC-4', sector: 'Cocina', titulo: 'Logística de Catering', herramienta: 'Gemini', enunciado: 'Tienes un evento de catering para 500 personas en una finca sin cocina equipada. Genera un listado exhaustivo de equipamiento necesario (hornos convoy, abatidores móviles, vajilla, generadores) y el personal de sala/cocina requerido para un servicio tipo cóctel.', objetivos: 'Planificación logística de eventos externos.', metodologia: 'Gestión de operaciones de catering y recursos.', dificultad: 'Alto', timestamp: Date.now() + 127 },
  { id: 'COC-5', sector: 'Cocina', titulo: 'Trash Cooking (Sostenibilidad)', herramienta: 'Perplexity / Gemini', enunciado: 'El restaurante quiere reducir su desperdicio y huella de carbono. Introduce una lista de mermas habituales (pieles de patata, recortes de pescado, tallos de verduras) y pide a la IA 3 recetas creativas de "alta cocina" para reaprovechar estos ingredientes en aperitivos o salsas.', objetivos: 'Maximizar el rendimiento del producto y sostenibilidad.', metodologia: 'Economía circular y creatividad gastronómica.', dificultad: 'Medio', timestamp: Date.now() + 126 },
  { id: 'COC-6', sector: 'Cocina', titulo: 'Fichas Técnicas de Producción', herramienta: 'NoteBookLM', enunciado: 'Estandariza la producción de la cocina. Pide a la IA que cree una plantilla de ficha técnica para un plato (ej. Salsa Vizcaína) que incluya: ingredientes con gramajes, paso a paso detallado, foto de emplatado (descripción) y puntos críticos de APPCC (temperaturas).', objetivos: 'Asegurar la consistencia y calidad del plato final.', metodologia: 'Estandarización de procesos culinarios.', dificultad: 'Bajo', timestamp: Date.now() + 125 },

  // --- DEPORTE ---
  { id: 'DEP-1', sector: 'Deporte', titulo: 'Plan de Entrenamiento Base', herramienta: 'ChatGPT / Gemini', enunciado: 'Diseña un microciclo de entrenamiento de 7 días para un atleta amateur que quiere mejorar su resistencia cardiovascular. La IA debe considerar días de descanso activo, progresión de carga y variedad de ejercicios para evitar el aburrimiento.', objetivos: 'Estructurar la carga física de forma segura y efectiva.', metodologia: 'Planificación deportiva y periodización.', dificultad: 'Bajo', timestamp: Date.now() + 120 },
  { id: 'DEP-2', sector: 'Deporte', titulo: 'Psicología: Charla Motivacional', herramienta: 'Gemini', enunciado: 'Un jugador clave ha perdido confianza tras una lesión reciente. Redacta el guion de una charla motivacional de 5 minutos para el vestuario que utilice técnicas de visualización y refuerzo positivo para ayudarle a volver a competir sin miedo.', objetivos: 'Recuperar la confianza y el rendimiento mental del atleta.', metodologia: 'Psicología del deporte y comunicación emocional.', dificultad: 'Bajo', timestamp: Date.now() + 119 },
  { id: 'DEP-3', sector: 'Deporte', titulo: 'Scouting de Oponente', herramienta: 'Perplexity', enunciado: 'Investiga las estadísticas recientes y noticias sobre un equipo rival real de tu liga. Identifica sus 3 jugadas ofensivas más comunes, sus jugadores más en forma y sus debilidades defensivas en los últimos 5 partidos.', objetivos: 'Preparar una estrategia de juego basada en datos reales.', metodologia: 'Análisis de datos deportivos y scouting.', dificultad: 'Medio', timestamp: Date.now() + 118 },
  { id: 'DEP-4', sector: 'Deporte', titulo: 'Nutrición para Competición', herramienta: 'NoteBookLM / Gemini', enunciado: 'Sube varios artículos científicos sobre nutrición en deportes de alta intensidad. Genera un menú detallado pre-partido, intra-partido y post-partido optimizado para maximizar los depósitos de glucógeno y acelerar la recuperación muscular.', objetivos: 'Optimizar el rendimiento físico mediante la dieta.', metodologia: 'Nutrición deportiva basada en evidencia.', dificultad: 'Medio', timestamp: Date.now() + 117 },
  { id: 'DEP-5', sector: 'Deporte', titulo: 'Prevención de Lesiones (Data)', herramienta: 'Gemini (Advanced Data)', enunciado: 'Tienes un dataset (simulado) con la carga de minutos, distancia recorrida y quejas musculares subjetivas de la plantilla. Pide a la IA que cruce los datos para identificar qué jugadores están en "zona de riesgo" de lesión inminente y sugiera ajustes de carga.', objetivos: 'Reducir el tiempo de baja de los atletas mediante predicción.', metodologia: 'Análisis predictivo de lesiones y gestión de carga.', dificultad: 'Alto', timestamp: Date.now() + 116 },
  { id: 'DEP-6', sector: 'Deporte', titulo: 'Gestión de Crisis en Prensa', herramienta: 'ChatGPT / Guardarrailes', enunciado: 'La estrella del equipo ha tenido un comportamiento antideportivo viral en redes sociales. Simula una rueda de prensa hostil donde tú eres el Director Deportivo. La IA actuará como periodistas agresivos; entrena tus respuestas para proteger la imagen del club sin mentir.', objetivos: 'Gestión de reputación y crisis mediática en el deporte.', metodologia: 'Roleplay de medios y comunicación corporativa.', dificultad: 'Alto', timestamp: Date.now() + 115 },

  // --- SALUD ---
  { id: 'SAL-1', sector: 'Salud', titulo: 'Resumen de Historia Clínica', herramienta: 'Gemini / NoteBookLM', enunciado: 'Tienes un paciente con un historial complejo y poco tiempo para revisarlo antes de la ronda. Usa la IA para generar un resumen ejecutivo que destaque: diagnósticos previos, medicación actual, alergias y el motivo del ingreso actual, omitiendo detalles irrelevantes.', objetivos: 'Agilizar la toma de decisiones clínicas y el cambio de turno.', metodologia: 'Extracción de entidades médicas y resumen estructurado.', dificultad: 'Bajo', timestamp: Date.now() + 110 },
  { id: 'SAL-2', sector: 'Salud', titulo: 'Traductor Médico-Paciente', herramienta: 'ChatGPT / Gemini', enunciado: 'Debes explicar un procedimiento complejo (ej. cateterismo o inmunoterapia) a un paciente sin conocimientos médicos. Pide a la IA que "traduzca" el informe técnico a un lenguaje sencillo, empático y usando analogías cotidianas para reducir la ansiedad del paciente.', objetivos: 'Mejorar la comunicación y la adherencia al tratamiento.', metodologia: 'Adaptación de tono y simplificación de tecnicismos.', dificultad: 'Bajo', timestamp: Date.now() + 109 },
  { id: 'SAL-3', sector: 'Salud', titulo: 'Verificador de Interacciones', herramienta: 'Perplexity / Gemini', enunciado: 'Un paciente polimedicado recibe una nueva prescripción. Introduce (de forma anónima) la lista de sus 5 medicamentos actuales junto con el nuevo fármaco y pide a la IA que busque posibles interacciones adversas o contraindicaciones en la literatura reciente.', objetivos: 'Prevención de errores de medicación y seguridad del paciente.', metodologia: 'Cruce de datos farmacológicos y revisión de seguridad.', dificultad: 'Medio', timestamp: Date.now() + 108 },
  { id: 'SAL-4', sector: 'Salud', titulo: 'Búsqueda de Protocolos', herramienta: 'Perplexity', enunciado: 'Te enfrentas a un caso de una enfermedad rara o poco frecuente en tu unidad. Usa la IA para localizar rápidamente los protocolos de actuación más recientes y las guías clínicas internacionales actualizadas para esa patología específica.', objetivos: 'Soporte a la decisión clínica basada en evidencia.', metodologia: 'Búsqueda bibliográfica médica avanzada.', dificultad: 'Medio', timestamp: Date.now() + 107 },
  { id: 'SAL-5', sector: 'Salud', titulo: 'Apoyo al Diagnóstico Diferencial', herramienta: 'Gemini (Medical Prompts)', enunciado: 'Introduce una lista de síntomas inespecíficos y datos de laboratorio (sin datos personales). Pide a la IA que actúe como un consultor senior y proponga una lista de 5 posibles diagnósticos diferenciales ordenados por probabilidad y gravedad, sugiriendo qué prueba descartaría cada uno.', objetivos: 'Ampliar el razonamiento clínico y evitar sesgos de cierre prematuro.', metodologia: 'Simulación clínica y razonamiento deductivo.', dificultad: 'Alto', timestamp: Date.now() + 106 },
  { id: 'SAL-6', sector: 'Salud', titulo: 'Informe de Alta Automatizado', herramienta: 'NoteBookLM / Gemini', enunciado: 'Carga las notas de evolución diarias y los resultados de pruebas de un ingreso hospitalario largo. Pide a la IA que redacte un borrador del Informe de Alta Hospitalaria estructurado (Motivo, Curso Clínico, Plan al Alta) listo para revisión médica.', objetivos: 'Reducir la carga burocrática asistencial.', metodologia: 'Generación de documentación técnica y síntesis.', dificultad: 'Alto', timestamp: Date.now() + 105 },

  // --- DIRECCIÓN ---
  { id: 'DIR-1', sector: 'Dirección', titulo: 'Radar de Tendencias 2026', herramienta: 'Perplexity / Gemini', enunciado: 'La dirección necesita anticiparse al futuro. Tu misión es analizar informes de grandes consultoras y sintetizar los datos para identificar qué cambios tecnológicos o de mercado podrían amenazar el modelo de negocio actual en los próximos 2 años.', objetivos: 'Detectar oportunidades de inversión y riesgos futuros.', metodologia: 'Comparativa de informes y detección de señales de cambio.', dificultad: 'Alto', timestamp: Date.now() + 100 },
  { id: 'DIR-2', sector: 'Dirección', titulo: 'Expansión Internacional', herramienta: 'NoteBookLM / ChatGPT', enunciado: 'Planeamos abrir mercado en Asia y hay dudas sobre logística y leyes. Carga documentación sobre el mercado objetivo y regulaciones locales para simular escenarios: ¿qué problemas de aduanas o culturales podríamos enfrentar?', objetivos: 'Evaluar la viabilidad y riesgos de entrar en un nuevo país.', metodologia: 'Simulación de escenarios y análisis de barreras de entrada.', dificultad: 'Medio', timestamp: Date.now() + 99 },
  { id: 'DIR-3', sector: 'Dirección', titulo: 'Recursos Humanos sin Sesgos', herramienta: 'Guardarrailes / Gemini', enunciado: 'Vamos a usar IA para filtrar currículums. Diseña un protocolo o "instrucción maestra" que asegure que la IA no discrimine por género, edad o procedencia, garantizando una selección justa y transparente.', objetivos: 'Evitar discriminación automática y proteger la reputación.', metodologia: 'Creación de reglas éticas y validación de equidad.', dificultad: 'Alto', timestamp: Date.now() + 98 },
  { id: 'DIR-4', sector: 'Dirección', titulo: 'Auditoría Legal IA (Compliance)', herramienta: 'Gemini', enunciado: 'Con la nueva Ley de IA europea, debemos revisar nuestras herramientas. Utiliza la IA para cruzar nuestros procesos internos con los requisitos de la ley y detecta qué puntos estamos incumpliendo actualmente.', objetivos: 'Evitar multas y asegurar el cumplimiento legal.', metodologia: 'Comparativa normativa y detección de infracciones.', dificultad: 'Alto', timestamp: Date.now() + 97 },
  { id: 'DIR-N1', sector: 'Dirección', titulo: 'Investigación de Mercados', herramienta: 'Perplexity / Gemini', enunciado: 'Queremos lanzar un nuevo producto pero no sabemos dónde encaja. Recopila datos de internet, informes y opiniones de clientes de la competencia para encontrar un hueco en el mercado (nicho) que nadie esté atendiendo bien.', objetivos: 'Encontrar oportunidades de negocio no explotadas.', metodologia: 'Investigación de mercado y análisis de competencia.', dificultad: 'Bajo', timestamp: Date.now() + 96 },
  { id: 'DIR-N2', sector: 'Dirección', titulo: 'Simulacro de Crisis', herramienta: 'ChatGPT / NoteBookLM', enunciado: 'Imagina que se han filtrado datos de clientes. Usa la IA para simular esta crisis en tiempo real: genera las preguntas difíciles que haría la prensa y redacta los comunicados para calmar a clientes y empleados.', objetivos: 'Entrenar la capacidad de reacción ante desastres.', metodologia: 'Juego de rol (Roleplay) y gestión de comunicación.', dificultad: 'Medio', timestamp: Date.now() + 95 },

  // --- MARKETING ---
  { id: 'MKT-1', sector: 'Marketing', titulo: 'Espionaje Ético de Competencia', herramienta: 'Perplexity', enunciado: 'Hemos perdido clientes frente a un competidor. Investiga a fondo su estrategia: ¿qué precios tienen? ¿cómo venden? ¿qué fallos tienen sus productos que nosotros podamos aprovechar?', objetivos: 'Descubrir debilidades del rival para ganar cuota.', metodologia: 'Benchmarking digital y análisis de ofertas.', dificultad: 'Bajo', timestamp: Date.now() + 90 },
  { id: 'MKT-2', sector: 'Marketing', titulo: 'Campaña Hiper-Personalizada', herramienta: 'ChatGPT / NoteBookLM', enunciado: 'Tenemos un producto que sirve para tres públicos muy distintos: jóvenes, directivos y pymes. Crea una campaña donde el mensaje, el tono y los argumentos cambien totalmente para adaptarse a cada uno de ellos.', objetivos: 'Aumentar ventas hablando el idioma del cliente.', metodologia: 'Segmentación de audiencia y adaptación de mensajes.', dificultad: 'Medio', timestamp: Date.now() + 89 },
  { id: 'MKT-3', sector: 'Marketing', titulo: 'Detector de Quejas en Redes', herramienta: 'Gemini', enunciado: 'Nuestra última campaña ha generado mucho ruido. Procesa cientos de comentarios de redes sociales para detectar qué es exactamente lo que molesta a los usuarios y qué es lo que les gusta.', objetivos: 'Entender la reputación real de la marca.', metodologia: 'Análisis de sentimiento y clasificación de textos.', dificultad: 'Medio', timestamp: Date.now() + 88 },
  { id: 'MKT-4', sector: 'Marketing', titulo: 'Automatización de Ventas B2B', herramienta: 'ChatGPT / Guardarrailes', enunciado: 'Queremos contactar a posibles clientes por LinkedIn sin parecer un robot spam. Diseña un protocolo o secuencia de mensajes que use información del perfil del cliente para personalizar el saludo, pero con reglas estrictas para no ser intrusivos.', objetivos: 'Conseguir reuniones comerciales de calidad.', metodologia: 'Redacción persuasiva (Copywriting) y personalización.', dificultad: 'Alto', timestamp: Date.now() + 87 },
  { id: 'MKT-N1', sector: 'Marketing', titulo: 'Generador de Viralidad', herramienta: 'Perplexity', enunciado: 'Busca las 3 tendencias más virales de hoy en nuestro sector. Con esa información, propón ideas de vídeos o posts para Instagram/LinkedIn que aprovechen esa ola para promocionar nuestra marca.', objetivos: 'Ganar visibilidad rápida aprovechando tendencias.', dificultad: 'Bajo', timestamp: Date.now() + 86, metodologia: 'Curación de contenidos y adaptación creativa.' },
  { id: 'MKT-N3', sector: 'Marketing', titulo: 'Optimización de Anuncios (Ads)', herramienta: 'Gemini', enunciado: 'Tenemos datos de anuncios que funcionan y otros que fallan. Cruza los textos de los anuncios con los resultados (clics) para entender por qué unos venden y otros no, y propón nuevas versiones mejoradas.', objetivos: 'Gastar menos en publicidad y vender más.', dificultad: 'Alto', timestamp: Date.now() + 85, metodologia: 'Análisis de datos publicitarios y redacción.', },
  { id: 'MKT-N4', sector: 'Marketing', titulo: 'Simulador de Compradores', herramienta: 'ChatGPT / Gemini', enunciado: 'Antes de lanzar el servicio, necesitamos probarlo. Crea "personas" virtuales (arquetipos) con personalidades difíciles (el escéptico, el ahorrador, el impaciente) y simula una conversación de ventas con ellos para ver cómo reaccionan.', objetivos: 'Predecir objeciones de venta antes de salir al mercado.', metodologia: 'Creación de perfiles psicológicos y simulación.', dificultad: 'Medio', timestamp: Date.now() + 84 },

  // --- GESTIÓN ---
  { id: 'GES-1', sector: 'Gestión', titulo: 'Previsión de Impacto Fiscal', herramienta: 'Perplexity', enunciado: 'Se rumorean cambios en los impuestos el próximo año. Investiga las propuestas de ley actuales y estima cuánto más (o menos) pagará la empresa si se aprueban, para poder preparar la tesorería.', objetivos: 'Evitar sorpresas financieras por cambios legales.', metodologia: 'Investigación legislativa y cálculo de escenarios.', dificultad: 'Medio', timestamp: Date.now() + 80 },
  { id: 'GES-2', sector: 'Gestión', titulo: 'Clasificador de Facturas', herramienta: 'NoteBookLM', enunciado: 'Tenemos un caos de facturas y albaranes. Crea un sistema o prompt que, al leer el documento, sepa clasificarlo automáticamente por tipo de gasto, departamento y urgencia de pago.', objetivos: 'Ahorrar tiempo administrativo y reducir errores.', metodologia: 'Extracción de datos y clasificación semántica.', dificultad: 'Bajo', timestamp: Date.now() + 79 },
  { id: 'GES-3', sector: 'Gestión', titulo: 'Asistente Técnico Interno', herramienta: 'ChatGPT / Guardarrailes', enunciado: 'Los empleados siempre hacen las mismas preguntas técnicas. Configura un chatbot cargado con los manuales de la empresa que responda dudas, pero asegura que si no sabe la respuesta, no se la invente.', objetivos: 'Resolver dudas de empleados instantáneamente.', metodologia: 'Gestión del conocimiento y prevención de alucinaciones.', dificultad: 'Bajo', timestamp: Date.now() + 78 },
  { id: 'GES-4', sector: 'Gestión', titulo: 'Auditoría Contable Automática', herramienta: 'Gemini', enunciado: 'Analiza el libro diario de contabilidad. Busca patrones extraños: pagos duplicados, importes inusuales en fechas raras o cuentas que no cuadran, para asegurar un cierre de año limpio.', objetivos: 'Detectar fraudes o errores contables a tiempo.', metodologia: 'Análisis de patrones numéricos y anomalías.', dificultad: 'Alto', timestamp: Date.now() + 77 },
  { id: 'GES-N1', sector: 'Gestión', titulo: 'Lectura Automática de Gastos', herramienta: 'Gemini', enunciado: 'Automatiza la entrada de datos: configura la IA para que lea fotos de tickets y facturas, extraiga la fecha, el proveedor y el total, y prepare el asiento contable.', objetivos: 'Eliminar el picado manual de datos.', dificultad: 'Bajo', timestamp: Date.now() + 76, metodologia: 'OCR (Reconocimiento de texto) y estructuración de datos.' },
  { id: 'GES-N2', sector: 'Gestión', titulo: 'Predicción de Stock', herramienta: 'NoteBookLM / ChatGPT', enunciado: 'Analiza las ventas de los últimos años y ten en cuenta festivos y modas. Crea una guía que nos diga cuánto material pedir para no quedarnos cortos ni tener el almacén lleno de cosas que no se venden.', objetivos: 'Optimizar el dinero invertido en mercancía.', dificultad: 'Medio', timestamp: Date.now() + 75, metodologia: 'Análisis de series temporales y demanda.' },

  // --- LEGAL ---
  { id: 'LEG-1', sector: 'Legal', titulo: 'Búsqueda de Antecedentes', herramienta: 'Perplexity', enunciado: 'Tenemos un caso complejo de derechos de autor con IA. Busca sentencias recientes en tribunales internacionales que sean similares a nuestro caso para ver qué argumentos funcionaron y cuáles no.', objetivos: 'Preparar una defensa legal basada en precedentes.', metodologia: 'Investigación jurídica comparada.', dificultad: 'Alto', timestamp: Date.now() + 70 },
  { id: 'LEG-2', sector: 'Legal', titulo: 'Revisión Masiva de Contratos', herramienta: 'NoteBookLM / Gemini', enunciado: 'En una fusión de empresas, hay que revisar 500 contratos. Usa la IA para encontrar rápidamente cláusulas peligrosas (como penalizaciones por cancelación) sin tener que leer cada página manualmente.', objetivos: 'Aceleración de Due Diligence y reducción de riesgos.', metodologia: 'Búsqueda de patrones en textos legales.', dificultad: 'Medio', timestamp: Date.now() + 69 },
  { id: 'LEG-3', sector: 'Legal', titulo: 'Primer Filtro Legal', herramienta: 'ChatGPT / Guardarrailes', enunciado: 'Crea un asistente para que los empleados hagan consultas legales básicas (ej. "¿puedo firmar esto?"). Debe dar orientaciones generales pero NUNCA dar consejo legal vinculante ni sustituir al abogado.', objetivos: 'Agilizar dudas sencillas sin arriesgarse.', metodologia: 'Diseño de instrucciones de seguridad (System Prompts).', dificultad: 'Medio', timestamp: Date.now() + 68 },
  { id: 'LEG-4', sector: 'Legal', titulo: 'Certificación de Transparencia', herramienta: 'Gemini', enunciado: 'Para cumplir con normas éticas, documenta cómo toma decisiones nuestra IA. Crea un informe que explique, paso a paso, por qué el algoritmo aceptó o rechazó a un cliente, de forma que un auditor lo entienda.', objetivos: 'Cumplir con el principio de explicabilidad de la IA.', metodologia: 'Auditoría de algoritmos y documentación técnica.', dificultad: 'Alto', timestamp: Date.now() + 67 },
  { id: 'LEG-N1', sector: 'Legal', titulo: 'Detector de Cláusulas de Riesgo', herramienta: 'Perplexity / Gemini', enunciado: 'Pega un contrato de proveedor y pide a la IA que extraiga y resuma solo las cláusulas sobre protección de datos y confidencialidad, alertando si alguna no cumple el estándar GDPR.', objetivos: 'Revisión rápida de cumplimiento normativo.', dificultad: 'Bajo', timestamp: Date.now() + 66, metodologia: 'Extracción y resumen de textos jurídicos.' },
  { id: 'LEG-N3', sector: 'Legal', titulo: 'Comparativa Legal Global', herramienta: 'Perplexity / Gemini', enunciado: 'Queremos contratar freelancers en 5 países diferentes. Investiga si la ley de cada país los consideraría "falsos autónomos" y genera una tabla comparativa de riesgos laborales.', objetivos: 'Evitar sanciones laborales en la expansión internacional.', dificultad: 'Alto', timestamp: Date.now() + 65, metodologia: 'Investigación multijurisdiccional.' },

  // --- EDUCACIÓN ---
  { id: 'EDU-1', sector: 'Educación', titulo: 'Material de Estudio a Medida', herramienta: 'NoteBookLM', enunciado: 'Toma varios artículos complejos sobre un tema y conviértelos en una guía de estudio fácil de leer, con resúmenes, esquemas y un test de autoevaluación adaptado al nivel de los alumnos.', objetivos: 'Facilitar el estudio de temas densos.', metodologia: 'Curación de contenidos y adaptación pedagógica.', dificultad: 'Bajo', timestamp: Date.now() + 60 },
  { id: 'EDU-2', sector: 'Educación', titulo: 'Fundamentación Científica', herramienta: 'Perplexity', enunciado: 'Queremos aplicar gamificación en clase. Busca estudios científicos recientes que demuestren si esto realmente mejora el aprendizaje o es solo una moda, para justificar la inversión.', objetivos: 'Basar las decisiones educativas en evidencias.', metodologia: 'Revisión bibliográfica académica.', dificultad: 'Bajo', timestamp: Date.now() + 59 },
  { id: 'EDU-3', sector: 'Educación', titulo: 'Tutor Socrático (Preguntas)', herramienta: 'ChatGPT / Guardarrailes', enunciado: 'Configura un tutor IA que ayude al alumno a pensar. En lugar de darle la respuesta, debe hacerle preguntas guía para que el alumno descubra la solución por sí mismo.', objetivos: 'Fomentar el pensamiento crítico, no solo memorizar.', metodologia: 'Diseño de diálogos educativos.', dificultad: 'Medio', timestamp: Date.now() + 58 },
  { id: 'EDU-4', sector: 'Educación', titulo: 'Corrección con Feedback', herramienta: 'Gemini / Guardarrailes', enunciado: 'Crea un sistema que corrija redacciones de alumnos. No solo debe poner nota, sino explicar qué han hecho bien, qué han hecho mal y cómo mejorar, detectando además si han copiado.', objetivos: 'Escalar la evaluación formativa personalizada.', metodologia: 'Evaluación basada en criterios (rúbricas).', dificultad: 'Alto', timestamp: Date.now() + 57 },
  { id: 'EDU-N1', sector: 'Educación', titulo: 'Generador de Rúbricas', herramienta: 'ChatGPT', enunciado: 'Describe un objetivo de aprendizaje (ej. "saber debatir") y pide a la IA que genere una tabla de evaluación (rúbrica) detallada para calificar a los alumnos de forma objetiva.', objetivos: 'Estandarizar y agilizar la evaluación.', dificultad: 'Bajo', timestamp: Date.now() + 56, metodologia: 'Diseño instruccional asistido.' },
  { id: 'EDU-N2', sector: 'Educación', titulo: 'Adaptación para Inclusión', herramienta: 'Gemini / NoteBookLM', enunciado: 'Toma un texto de libro de texto y adáptalo a tres formatos: lectura fácil, guion de audio y esquema visual, para que alumnos con diferentes necesidades puedan aprenderlo.', objetivos: 'Garantizar que todos los alumnos accedan al contenido.', dificultad: 'Medio', timestamp: Date.now() + 55, metodologia: 'Diversificación de formatos educativos.' },
  { id: 'EDU-N4', sector: 'Educación', titulo: 'Cuento Infantil sobre IA', herramienta: 'ChatGPT / Gemini', enunciado: 'Escribe el guion de un cuento ilustrado para niños de 5 años que explique qué es un algoritmo usando metáforas sencillas (como una receta de cocina). Define el texto y la descripción de las imágenes.', objetivos: 'Alfabetización digital temprana.', metodologia: 'Storytelling y simplificación de conceptos.', dificultad: 'Bajo', timestamp: Date.now() + 10 },
  { id: 'EDU-N5', sector: 'Educación', titulo: 'Láminas para Colorear IA', herramienta: 'Gemini / Midjourney', enunciado: 'Crea los "prompts" para generar dibujos en blanco y negro (línea clara) de robots ayudando a personas (médicos, bomberos). Deben ser sencillos para que los niños puedan colorearlos.', objetivos: 'Familiarizar a los niños con la tecnología mediante el arte.', metodologia: 'Generación de imágenes (Prompts visuales).', dificultad: 'Bajo', timestamp: Date.now() + 9 },
  { id: 'EDU-N6', sector: 'Educación', titulo: 'Simulador Científico Textual', herramienta: 'NoteBookLM / ChatGPT', enunciado: 'Crea una aventura de texto donde el alumno es una gota de agua. Según las decisiones que tome (evaporarse, congelarse), la historia cambia y explica los procesos físicos del ciclo del agua.', objetivos: 'Aprender procesos naturales mediante la experiencia.', metodologia: 'Gamificación narrativa.', dificultad: 'Medio', timestamp: Date.now() + 8 },

  // --- COMÚN ---
  { id: 'COM-1', sector: 'Común', titulo: 'Impacto Social y ODS', herramienta: 'Perplexity / Gemini', enunciado: 'Vamos a implantar IA en la gestión de residuos. Analiza cómo esto ayuda a cumplir los Objetivos de Desarrollo Sostenible (ODS) y redacta un informe de impacto positivo.', objetivos: 'Alinear tecnología con sostenibilidad.', metodologia: 'Análisis de impacto social.', dificultad: 'Medio', timestamp: Date.now() + 50 },
  { id: 'LOW-VAR-1', sector: 'Marketing', titulo: 'Boletín de Noticias Adaptable', herramienta: 'Gemini', enunciado: 'Tienes una noticia general de la empresa. Reescríbela en tres versiones: una formal para inversores, una motivadora para empleados y una comercial para clientes.', objetivos: 'Comunicar eficazmente a diferentes audiencias.', dificultad: 'Bajo', timestamp: Date.now() + 49, metodologia: 'Reescritura y adaptación de tono.' },
  { id: 'LOW-VAR-2', sector: 'Gestión', titulo: 'Actas de Reunión Automáticas', herramienta: 'ChatGPT', enunciado: 'Pega la transcripción desordenada de una reunión y pide a la IA que extraiga: decisiones tomadas, tareas asignadas a cada persona y fechas límite.', objetivos: 'Convertir conversaciones en planes de acción.', dificultad: 'Bajo', timestamp: Date.now() + 48, metodologia: 'Síntesis y extracción de información.' },
  { id: 'LOW-VAR-3', sector: 'Común', titulo: 'Noticia Multi-Formato', herramienta: 'Perplexity / Gemini', enunciado: 'Prepara una noticia relevante adaptada a diferentes redes sociales (LinkedIn, Instagram, X) ajustando el tono y el formato para maximizar el alcance en cada plataforma.', objetivos: 'Comunicar eficazmente a diferentes audiencias digitales.', dificultad: 'Bajo', timestamp: Date.now() + 47, metodologia: 'Estrategia de contenidos y adaptación de tono.' },
  { id: 'COM-N1', sector: 'Común', titulo: 'Organización Inteligente de Agenda', herramienta: 'ChatGPT / Gemini', enunciado: 'Dale a la IA tu lista de tareas y reuniones de la semana. Pídele que organice tu calendario agrupando tareas similares y reservando bloques para trabajo de concentración profunda.', objetivos: 'Mejorar la productividad personal.', dificultad: 'Bajo', timestamp: Date.now() + 46, metodologia: 'Gestión del tiempo y priorización.' },
  { id: 'COM-N3', sector: 'Común', titulo: 'Plan de Transformación Digital', herramienta: 'Gemini / Perplexity', enunciado: 'Analiza una pyme tradicional (ej. una ferretería). Propón un plan paso a paso de 12 meses para digitalizarla usando herramientas sencillas de IA, priorizando las que den beneficio rápido.', objetivos: 'Modernizar negocios tradicionales con bajo coste.', dificultad: 'Alto', timestamp: Date.now() + 45, metodologia: 'Consultoría estratégica digital.' }
];

export default function App() {
  // Eliminamos el PIN de acceso inicial forzando isAuth a true
  const [isAuth] = useState(true);

  // Estado que controla si el usuario ha desbloqueado las funciones avanzadas (Prompt Generator + AppMenu)
  // Se inicializa comprobando la sesión actual
  const [isPinUnlocked, setIsPinUnlocked] = useState(() => {
    return sessionStorage.getItem('app_prompt_auth_session') === 'true';
  });

  const [ejercicios, setEjercicios] = useState<Ejercicio[]>(() => {
    const saved = localStorage.getItem('app_ejercicios_v6'); // Versión actualizada a v6
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  const [sectores, setSectores] = useState<string[]>(() => {
    const saved = localStorage.getItem('app_sectores_v6'); // Versión actualizada a v6
    if (saved) return JSON.parse(saved);
    const fromData = Array.from(new Set(INITIAL_DATA.map(e => e.sector)));
    return Array.from(new Set([...INITIAL_SECTORES, ...fromData]));
  });

  const [filtro, setFiltro] = useState<string>('Todos');
  const [filtroDificultad, setFiltroDificultad] = useState<string>('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showVerticalsModal, setShowVerticalsModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [newSectorInput, setNewSectorInput] = useState('');
  const [editingSectorName, setEditingSectorName] = useState<string | null>(null);
  const [tempSectorName, setTempSectorName] = useState('');

  // Estados para el generador de prompts "perfectos"
  const [showPromptSecurity, setShowPromptSecurity] = useState(false);
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [promptContextInput, setPromptContextInput] = useState('');

  const [form, setForm] = useState<Omit<Ejercicio, 'id' | 'timestamp' | 'isFavorite' | 'isCompleted'>>({
    sector: 'Común', titulo: '', herramienta: '', enunciado: '', objetivos: '', metodologia: '', dificultad: 'Medio', notas: ''
  });

  useEffect(() => {
    localStorage.setItem('app_ejercicios_v6', JSON.stringify(ejercicios));
  }, [ejercicios]);

  useEffect(() => {
    localStorage.setItem('app_sectores_v6', JSON.stringify(sectores));
  }, [sectores]);

  // Funciones para Favoritos y Completado
  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setEjercicios(prev => prev.map(ex => 
      ex.id === id ? { ...ex, isFavorite: !ex.isFavorite } : ex
    ));
  };

  const toggleCompleted = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setEjercicios(prev => prev.map(ex => 
      ex.id === id ? { ...ex, isCompleted: !ex.isCompleted } : ex
    ));
  };

  const filteredEjercicios = useMemo(() => {
    return ejercicios
      .filter(e => {
        const matchSector = filtro === 'Todos' || e.sector === filtro;
        const matchDificultad = filtroDificultad === 'Todos' || e.dificultad === filtroDificultad;
        const matchText = e.titulo.toLowerCase().includes(busqueda.toLowerCase()) || 
                          e.herramienta.toLowerCase().includes(busqueda.toLowerCase()) ||
                          e.enunciado.toLowerCase().includes(busqueda.toLowerCase());
        return matchSector && matchDificultad && matchText;
      })
      .sort((a, b) => {
        // 1. Favoritos primero
        if (a.isFavorite && !b.isFavorite) return -1;
        if (!a.isFavorite && b.isFavorite) return 1;

        // 2. Prioridad Sector Común (Solo si estamos viendo Todos)
        if (filtro === 'Todos') {
            const isCommonA = a.sector === 'Común';
            const isCommonB = b.sector === 'Común';
            if (isCommonA && !isCommonB) return -1;
            if (!isCommonA && isCommonB) return 1;
        }

        // 3. Por dificultad
        const diff = DIFICULTAD_PESO[a.dificultad] - DIFICULTAD_PESO[b.dificultad];
        if (diff !== 0) return diff;

        // 4. Por fecha
        return b.timestamp - a.timestamp;
      });
  }, [ejercicios, filtro, filtroDificultad, busqueda]);

  const handleAddSector = () => {
    const s = newSectorInput.trim();
    if (s && !sectores.includes(s)) {
      setSectores(prev => [...prev, s]);
      setNewSectorInput('');
    }
  };

  const handleDeleteSector = (sectorToDelete: string) => {
    if (sectorToDelete === 'Todos' || sectorToDelete === 'Común') return;
    if (confirm(`¿Eliminar la vertical "${sectorToDelete}"?`)) {
      setSectores(prev => prev.filter(s => s !== sectorToDelete));
      setEjercicios(prev => prev.map(ej => ej.sector === sectorToDelete ? { ...ej, sector: 'Común' } : ej));
      if (filtro === sectorToDelete) setFiltro('Todos');
    }
  };

  const handleRenameSector = (oldName: string) => {
    const newName = tempSectorName.trim();
    if (!newName || newName === oldName) { setEditingSectorName(null); return; }
    if (sectores.includes(newName)) { alert("Ya existe."); return; }
    setSectores(prev => prev.map(s => s === oldName ? newName : s));
    setEjercicios(prev => prev.map(ej => ej.sector === oldName ? { ...ej, sector: newName } : ej));
    if (filtro === oldName) setFiltro(newName);
    setEditingSectorName(null);
  };

  const handleSave = () => {
    if (editingId) {
      setEjercicios(prev => prev.map(e => e.id === editingId ? { ...e, ...form } : e));
    } else {
      const newEj: Ejercicio = {
        ...form, id: Math.random().toString(36).substr(2, 9), timestamp: Date.now()
      };
      setEjercicios(prev => [newEj, ...prev]);
    }
    setShowModal(false); setEditingId(null);
    setForm({ sector: 'Común', titulo: '', herramienta: '', enunciado: '', objetivos: '', metodologia: '', dificultad: 'Medio', notas: '' });
  };

  const handleEdit = (ej: Ejercicio) => {
    setForm({ 
      sector: ej.sector, titulo: ej.titulo, herramienta: ej.herramienta, enunciado: ej.enunciado, 
      objetivos: ej.objetivos, metodologia: ej.metodologia, dificultad: ej.dificultad || 'Medio',
      notas: ej.notas || ''
    });
    setEditingId(ej.id); setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Eliminar Reto de forma permanente?')) {
      setEjercicios(prev => prev.filter(e => e.id !== id));
      setShowModal(false);
      setEditingId(null);
    }
  };

  const handleGenerateAI = async () => {
    if (!form.titulo.trim() || isGenerating) return;
    setIsGenerating(true);
    
    const prompt = `Actúa como un Senior AI Strategy Consultant de Tligent. Genera un reto de negocio detallado y fácil de entender.
    Contexto: Tema "${form.titulo}", Sector "${form.sector}", Dificultad "${form.dificultad}".
    REGLA: NO menciones herramientas específicas en el enunciado. Describe el problema de forma agnóstico pero profesional.
    Responde en JSON: { "titulo": "...", "herramienta": "IA Sugerida", "enunciado": "...", "objetivos": "...", "metodologia": "Genera 3 ideas estratégicas y detalladas para resolver este caso usando IA (texto extenso)", "dificultad": "..." }`;

    try {
      const responseText = await askGemini(prompt);
      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const data = JSON.parse(cleanJson);
      setForm(prev => ({ ...prev, ...data }));
    } catch (e) { console.error(e); } finally { setIsGenerating(false); }
  };

  // Función para abrir la seguridad del prompt
  const handleOpenPromptGenerator = () => {
    // Si ya estamos desbloqueados (por estado o sesión), abrimos directo
    if (isPinUnlocked) {
        setPromptContextInput('');
        setGeneratedPrompt('');
        setShowPromptModal(true);
    } else {
        // Si no, pedimos PIN
        setShowPromptSecurity(true);
    }
  };

  // Función cuando el PIN es correcto
  const onPromptSecuritySuccess = () => {
    // 1. Persistencia en sesión
    sessionStorage.setItem('app_prompt_auth_session', 'true');
    // 2. Actualización de estado para desbloquear la Shell (menú APP)
    setIsPinUnlocked(true);
    
    setShowPromptSecurity(false);
    setPromptContextInput(''); // Limpiar input anterior
    setGeneratedPrompt(''); // Limpiar resultado anterior
    setShowPromptModal(true);
  };

  // Generación del prompt de solución
  const generateSolutionPrompt = async () => {
    if (!promptContextInput.trim()) {
      alert("Por favor, añade un contexto para personalizar el prompt.");
      return;
    }
    setIsGeneratingPrompt(true);
    const metaPrompt = `Actúa como un Ingeniero de Prompts Experto. Tu tarea es redactar el PROMPT PERFECTO y LISTO PARA COPIAR que un usuario debería introducir en una IA (como ${form.herramienta || 'ChatGPT'}) para resolver el siguiente reto:
    
    Título: ${form.titulo}
    Sector: ${form.sector}
    Enunciado: ${form.enunciado}
    Objetivos: ${form.objetivos}
    Ideas Clave: ${form.metodologia}

    CONTEXTO ESPECÍFICO DEL USUARIO (IMPORTANTE):
    "${promptContextInput}"
    
    El prompt que generes debe ser muy detallado, estar adaptado al contexto específico proporcionado y debe incluir:
    1. Rol (Persona)
    2. Contexto
    3. Tarea Paso a Paso
    4. Formato de Salida
    5. Restricciones
    
    Escribe SOLO el prompt resultante, sin introducciones ni explicaciones extra.`;

    try {
      const response = await askGemini(metaPrompt);
      setGeneratedPrompt(response);
    } catch (e) {
      console.error(e);
      setGeneratedPrompt("Error generando el prompt. Por favor intenta de nuevo.");
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Prompt copiado al portapapeles");
  };

  const getDificultadColor = (d: Dificultad) => {
    switch(d) {
      case 'Bajo': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Medio': return 'bg-gray-900 text-white border-gray-900';
      case 'Alto': return 'bg-red-50 text-red-700 border-red-700';
      default: return 'bg-gray-50 text-gray-400 border-gray-100';
    }
  };

  const getDynamicPlaceholder = () => {
    switch (form.sector) {
      case 'Dirección': return "Ejemplo: Soy CEO de una empresa de logística buscando riesgos en la expansión a Asia...";
      case 'Marketing': return "Ejemplo: Soy Brand Manager de una marca de moda sostenible lanzando campaña en TikTok...";
      case 'Gestión': return "Ejemplo: Soy Gerente de una clínica y necesito automatizar la confirmación de citas con pacientes...";
      case 'Legal': return "Ejemplo: Soy Abogado en una startup y necesito revisar cláusulas de protección de datos en contratos...";
      case 'Educación': return "Ejemplo: Soy Profesor de Matemáticas de secundaria y mis alumnos tienen dificultades con el álgebra...";
      case 'Común': return "Ejemplo: Soy Project Manager y necesito resumir hilos de correos largos en puntos de acción...";
      case 'Salud': return "Ejemplo: Soy Enfermera y necesito explicar los cuidados post-operatorios de forma sencilla a un paciente mayor...";
      case 'Deporte': return "Ejemplo: Soy Entrenador de un equipo juvenil y necesito ejercicios para mejorar la cohesión del grupo...";
      case 'Cocina': return "Ejemplo: Soy Jefe de Partida y necesito organizar el mise en place para un evento de 200 personas...";
      case 'Creatividad': return "Ejemplo: Soy Ilustrador y tengo bloqueo creativo para diseñar un personaje de ciencia ficción...";
      case 'Inmobiliario': return "Ejemplo: Soy Agente Inmobiliario y necesito redactar un anuncio atractivo para un piso...";
      case 'Inversiones': return "Ejemplo: Soy Inversor particular y necesito analizar los resultados de una empresa...";
      default: return `Ejemplo: Soy profesional del sector ${form.sector} y necesito ayuda con...`;
    }
  };

  return (
    <>
      <div className="animate-in fade-in duration-700">
        <Shell isUnlocked={isPinUnlocked}>
          <div className="w-full max-w-7xl mx-auto px-4 pt-0 pb-8 flex flex-col items-center">
            
            <div className="w-full bg-white border border-gray-100 p-3 rounded-[2.5rem] shadow-sm mb-8 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-2">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                  <input 
                    type="text" placeholder="Buscar retos..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                    className="w-full bg-gray-50 border-none rounded-2xl py-3 pl-12 pr-4 text-[11px] font-bold outline-none focus:ring-2 focus:ring-gray-900 transition-all shadow-inner"
                  />
                </div>

                <div className="flex items-center gap-3">
                  {/* Selector de Sectores Dropdown */}
                  <div className="flex items-center bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-2xl shadow-sm gap-2">
                    <Layers size={14} className="text-red-700" />
                    <select value={filtro} onChange={(e) => setFiltro(e.target.value)} className="bg-transparent text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer text-gray-900">
                      <option value="Todos">Sector: Todos</option>
                      {sectores.filter(s => s !== 'Todos').map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  {/* Selector de Niveles Dropdown */}
                  <div className="flex items-center bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-2xl shadow-sm gap-2">
                    <Filter size={14} className="text-red-700" />
                    <select value={filtroDificultad} onChange={(e) => setFiltroDificultad(e.target.value)} className="bg-transparent text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer text-gray-900">
                      <option value="Todos">Nivel: Todos</option>
                      <option value="Bajo">Bajo</option>
                      <option value="Medio">Medio</option>
                      <option value="Alto">Alto</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3 bg-white border border-gray-200 px-5 py-2 rounded-2xl shadow-sm min-w-[80px] justify-center">
                    <span className="font-mono text-[11px] font-black text-gray-900">{filteredEjercicios.length} <span className="text-gray-300">/</span> {ejercicios.length}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
                  <button onClick={() => setViewMode('grid')} className={`p-2 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white text-red-700 shadow-sm' : 'text-gray-300'}`}><LayoutGrid size={16} /></button>
                  <button onClick={() => setViewMode('list')} className={`p-2 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white text-red-700 shadow-sm' : 'text-gray-300'}`}><List size={16} /></button>
                </div>
                
                <button 
                  onClick={() => { setEditingId(null); setShowModal(true); }} 
                  title="Crear Nuevo Reto"
                  className="w-full sm:w-auto bg-gray-900 text-white p-3.5 rounded-2xl flex items-center justify-center hover:bg-black transition-all shadow-xl active:scale-95"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 w-full auto-rows-fr">
                {filteredEjercicios.map(ej => (
                  <div 
                    key={ej.id} 
                    onClick={() => handleEdit(ej)}
                    className="group bg-white border border-gray-100 rounded-[2.5rem] p-8 flex flex-col hover:border-red-200 transition-all hover:shadow-2xl hover:shadow-gray-200 relative overflow-hidden h-full animate-in zoom-in duration-500 cursor-pointer"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex gap-2">
                        <span className="text-[9px] font-black text-red-700 bg-red-50 px-2.5 py-1 rounded-full border border-red-100 uppercase tracking-widest">{ej.sector}</span>
                        <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full border tracking-widest ${getDificultadColor(ej.dificultad)}`}>{ej.dificultad}</span>
                      </div>
                      <div className="flex gap-2 items-center">
                         {/* Toggle Favorite */}
                         <button 
                            onClick={(e) => toggleFavorite(e, ej.id)} 
                            className={`p-2 rounded-lg transition-all active:scale-90 ${ej.isFavorite ? 'text-yellow-400 bg-yellow-50' : 'text-gray-300 hover:text-yellow-400 bg-gray-50'}`}
                            title={ej.isFavorite ? "Quitar de favoritos" : "Añadir a favoritos"}
                          >
                            <Star size={16} fill={ej.isFavorite ? "currentColor" : "none"} />
                         </button>

                         {/* Toggle Completed */}
                         <button 
                            onClick={(e) => toggleCompleted(e, ej.id)} 
                            className={`p-2 rounded-lg transition-all active:scale-90 ${ej.isCompleted ? 'text-green-600 bg-green-50' : 'text-gray-300 hover:text-green-600 bg-gray-50'}`}
                            title={ej.isCompleted ? "Marcar como pendiente" : "Marcar como completado"}
                          >
                            {ej.isCompleted ? <CheckCircle2 size={16} /> : <Check size={16} />}
                         </button>

                         <div className="w-px h-4 bg-gray-200 mx-1"></div>

                        <button onClick={(e) => { e.stopPropagation(); handleEdit(ej); }} className="p-2 text-gray-400 hover:text-gray-900 bg-gray-50 rounded-lg transition-colors"><Edit3 size={14} /></button>
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-black text-gray-900 tracking-tight leading-tight mb-4 group-hover:text-red-700 transition-colors uppercase min-h-[3.5rem] line-clamp-2">
                      {ej.titulo}
                    </h3>

                    <div className="space-y-4 flex-1">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                           <BookOpen size={10} className="text-red-700" /> Caso Práctico
                        </div>
                        <p className={`text-[13px] text-gray-600 leading-relaxed italic line-clamp-6 md:line-clamp-none ${ej.isCompleted ? 'line-through opacity-50' : ''}`}>
                          "{ej.enunciado}"
                        </p>
                      </div>
                    </div>

                    <div className="mt-4"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="w-full flex flex-col gap-3">
                {filteredEjercicios.map(ej => (
                  <div 
                    key={ej.id} 
                    onClick={() => handleEdit(ej)}
                    className="group bg-white border border-gray-100 rounded-3xl p-6 flex items-center justify-between hover:border-red-200 transition-all hover:shadow-xl cursor-pointer animate-in slide-in-from-left duration-300"
                  >
                    <div className="flex items-center gap-6 flex-1 min-w-0">
                      <div className="flex flex-col gap-1.5 min-w-[120px]">
                        <span className="text-[8px] font-black text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-100 uppercase tracking-widest text-center">{ej.sector}</span>
                        <span className={`text-[8px] font-black uppercase px-3 py-1 rounded-full border tracking-widest text-center ${getDificultadColor(ej.dificultad)}`}>{ej.dificultad}</span>
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <h3 className="text-lg font-black text-gray-900 leading-tight mb-1 uppercase line-clamp-2 group-hover:text-red-700 transition-colors flex items-center gap-2">
                          {ej.titulo}
                          {ej.isFavorite && <Star size={12} className="text-yellow-400 fill-yellow-400" />}
                        </h3>
                        <p className={`text-[13px] text-gray-400 font-medium italic line-clamp-2 ${ej.isCompleted ? 'line-through' : ''}`}>
                          "{ej.enunciado}"
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-6 flex-shrink-0">
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                         {/* Toggle Favorite */}
                         <button 
                            onClick={(e) => toggleFavorite(e, ej.id)} 
                            className={`p-2 rounded-xl transition-all active:scale-90 ${ej.isFavorite ? 'text-yellow-400 bg-yellow-50' : 'text-gray-300 hover:text-yellow-400 bg-gray-50'}`}
                          >
                            <Star size={16} fill={ej.isFavorite ? "currentColor" : "none"} />
                         </button>

                         {/* Toggle Completed */}
                         <button 
                            onClick={(e) => toggleCompleted(e, ej.id)} 
                            className={`p-2 rounded-xl transition-all active:scale-90 ${ej.isCompleted ? 'text-green-600 bg-green-50' : 'text-gray-300 hover:text-green-600 bg-gray-50'}`}
                          >
                            {ej.isCompleted ? <CheckCircle2 size={16} /> : <Check size={16} />}
                         </button>

                        <button 
                          onClick={(e) => { e.stopPropagation(); handleEdit(ej); }} 
                          className="p-3 text-gray-400 hover:text-gray-900 bg-gray-50 rounded-xl transition-all"
                        >
                          <Edit3 size={16} />
                        </button>
                      </div>
                      <div className="w-12 h-12 flex items-center justify-center bg-red-50 rounded-2xl text-red-700 group-hover:bg-red-700 group-hover:text-white transition-all shadow-sm">
                        <ChevronRight size={24} className="group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Shell>
      </div>

      {showVerticalsModal && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md max-h-[80vh] overflow-hidden flex flex-col border border-gray-100 animate-in zoom-in-95">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
              <div><h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter leading-none">Verticales</h3><p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Gestión del ecosistema</p></div>
              <button onClick={() => setShowVerticalsModal(false)} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"><X size={24} /></button>
            </div>
            <div className="p-8 overflow-y-auto space-y-4 flex-1 custom-scrollbar">
               <div className="space-y-1.5 mb-6"><label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-2">Añadir Nueva</label><div className="flex gap-2"><input type="text" value={newSectorInput} onChange={e => setNewSectorInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddSector()} placeholder="Nombre..." className="flex-1 bg-gray-50 border-none rounded-xl p-4 text-xs font-black outline-none focus:ring-2 focus:ring-red-700" /><button onClick={handleAddSector} className="p-4 bg-gray-900 text-white rounded-xl hover:bg-black transition-all"><Plus size={20} /></button></div></div>
              <div className="space-y-1.5">
                {sectores.map(s => (
                  <div key={s} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl group">
                    {editingSectorName === s ? (
                      <div className="flex items-center gap-2 w-full">
                        <input type="text" autoFocus value={tempSectorName} onChange={e => setTempSectorName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleRenameSector(s)} className="flex-1 bg-white border rounded-lg px-3 py-1 text-xs font-black uppercase outline-none" />
                        <button onClick={() => handleRenameSector(s)} className="p-1.5 bg-gray-900 text-white rounded-lg"><Check size={14} /></button>
                      </div>
                    ) : (
                      <>
                        <span className="text-xs font-black uppercase text-gray-900">{s}</span>
                        {s !== 'Todos' && s !== 'Común' && (
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                            <button onClick={() => { setEditingSectorName(s); setTempSectorName(s); }} className="p-1.5 text-gray-400 hover:text-gray-900"><Edit3 size={14} /></button>
                            <button onClick={() => handleDeleteSector(s)} className="p-1.5 text-gray-400 hover:text-red-700"><Trash2 size={14} /></button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="p-8 border-t bg-gray-50/20"><button onClick={() => setShowVerticalsModal(false)} className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg">Cerrar</button></div>
          </div>
        </div>
      )}

      {/* MODAL DE GENERACIÓN DE PROMPTS */}
      {showPromptModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col border border-gray-100 animate-in zoom-in-95">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
              <div>
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-1">
                  Generador de Prompt
                </h3>
                {/* Title in red */}
                <p className="text-lg font-black text-red-700 uppercase tracking-tight leading-none">
                    {form.titulo}
                </p>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-2">
                    Personaliza y Genera tu Comando
                </p>
              </div>
              <button onClick={() => setShowPromptModal(false)} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"><X size={24} /></button>
            </div>
            <div className="p-8 overflow-y-auto flex-1 custom-scrollbar space-y-6">
                
                {/* Input Contexto Usuario */}
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">
                        Contexto Específico (Producto / Empresa / Necesidad)
                    </label>
                    <div className="relative group">
                      <textarea
                          value={promptContextInput}
                          onChange={(e) => setPromptContextInput(e.target.value)}
                          placeholder={getDynamicPlaceholder()}
                          className="w-full bg-gray-50 border-none rounded-2xl p-4 text-xs font-medium min-h-[80px] pr-20 outline-none focus:ring-2 focus:ring-red-700"
                      />
                      <button
                          onClick={generateSolutionPrompt}
                          disabled={isGeneratingPrompt || !promptContextInput.trim()}
                          className="absolute bottom-3 right-3 p-3 bg-gray-900 text-white rounded-xl shadow-lg hover:bg-black transition-all disabled:opacity-50 active:scale-95 flex items-center justify-center"
                          title="Generar Prompt"
                      >
                          {isGeneratingPrompt ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                      </button>
                    </div>
                </div>

                {(generatedPrompt || isGeneratingPrompt) && (
                    <div className="relative group animate-in slide-in-from-bottom-4 duration-500">
                        {generatedPrompt && (
                            <div className="absolute right-3 top-3 z-10">
                                <button 
                                    onClick={() => copyToClipboard(generatedPrompt)} 
                                    className="p-3 bg-gray-900 text-white rounded-xl shadow-lg hover:bg-black transition-all active:scale-95 flex items-center justify-center"
                                    title="Copiar al portapapeles"
                                >
                                <Copy size={16} /> 
                                </button>
                            </div>
                        )}
                        <div className="relative">
                            {isGeneratingPrompt && !generatedPrompt && (
                                <div className="absolute inset-0 flex items-center justify-center bg-gray-50/50 rounded-3xl z-0">
                                    <Loader2 size={32} className="animate-spin text-red-700 opacity-50" />
                                </div>
                            )}
                            <textarea 
                                readOnly 
                                value={generatedPrompt} 
                                placeholder="El prompt generado aparecerá aquí..."
                                className="w-full h-[40vh] bg-white border border-gray-200 rounded-3xl p-8 text-sm font-mono leading-relaxed outline-none resize-none focus:ring-2 focus:ring-gray-900 shadow-inner"
                            />
                        </div>
                    </div>
                )}
            </div>
            {/* Footer removed as per request */}
          </div>
        </div>
      )}

      {/* SEGURIDAD OVERLAY PARA PROMPTS */}
      {showPromptSecurity && (
        <div className="fixed inset-0 z-[400]">
          <Security onLogin={onPromptSecuritySuccess} onCancel={() => setShowPromptSecurity(false)} />
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden flex flex-col border border-gray-100 animate-in zoom-in-95">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
              <div><h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter leading-none">{editingId ? 'Editar Reto' : 'Nuevo Reto IA'}</h3><p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Sincronización Tligent</p></div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleOpenPromptGenerator} 
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-700 hover:text-white transition-all mr-2 shadow-sm active:scale-95 group"
                  title="Función que requiere acceso de profesor y tener IA activada"
                >
                  <Lightbulb size={14} className="group-hover:fill-current" />
                  <span className="text-[9px] font-black uppercase tracking-widest hidden sm:inline">Solución Docente</span>
                </button>
                {editingId && (
                  <button onClick={() => handleDelete(editingId)} className="p-2.5 text-red-700 hover:bg-red-50 rounded-full transition-all" title="Eliminar Reto">
                    <Trash2 size={22} />
                  </button>
                )}
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"><X size={24} /></button>
              </div>
            </div>
            <div className="px-8 pb-8 pt-4 overflow-y-auto space-y-6 custom-scrollbar flex-1">
              <div className="space-y-1.5"><label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-2">Título de la Actividad</label><div className="relative flex items-center"><input type="text" value={form.titulo} onChange={e => setForm({...form, titulo: e.target.value})} placeholder="Título..." className="w-full bg-gray-50 border-none rounded-2xl p-4 pr-14 text-xs font-black outline-none focus:ring-2 focus:ring-red-700 uppercase" /><button onClick={handleGenerateAI} disabled={isGenerating || !form.titulo.trim()} className="absolute right-2 p-2.5 bg-gray-900 text-white rounded-xl shadow-md">{isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} className="text-red-500 fill-red-500" />}</button></div></div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-2 flex justify-between">Sector <button onClick={() => setShowVerticalsModal(true)} className="text-red-700 hover:underline">Gestionar +</button></label>
                  <select value={form.sector} onChange={e => setForm({...form, sector: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 text-xs font-bold appearance-none outline-none focus:ring-2 focus:ring-red-700">{sectores.filter(s => s !== 'Todos').map(s => <option key={s} value={s}>{s}</option>)}</select>
                </div>
                <div className="space-y-1.5"><label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-2">Dificultad</label><select value={form.dificultad} onChange={e => setForm({...form, dificultad: e.target.value as Dificultad})} className="w-full bg-gray-50 border-none rounded-2xl p-4 text-xs font-bold appearance-none outline-none focus:ring-2 focus:ring-red-700"><option value="Bajo">Bajo</option><option value="Medio">Medio</option><option value="Alto">Alto</option></select></div>
                <div className="space-y-1.5"><label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-2">IA Sugerida</label><input type="text" value={form.herramienta} onChange={e => setForm({...form, herramienta: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 text-xs font-bold outline-none focus:ring-2 focus:ring-red-700" /></div>
              </div>
              <div className="space-y-1.5"><label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-2">Enunciado</label><textarea value={form.enunciado} onChange={e => setForm({...form, enunciado: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 text-xs font-medium min-h-[80px] outline-none focus:ring-2 focus:ring-red-700" /></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 md:col-span-1"><label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-2">KPIs / Metas</label><textarea value={form.objetivos} onChange={e => setForm({...form, objetivos: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 text-[10px] min-h-[60px] outline-none" /></div>
                <div className="space-y-1.5 md:col-span-2"><label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-2">Ideas para la Solución</label><textarea value={form.metodologia} onChange={e => setForm({...form, metodologia: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 text-[10px] min-h-[60px] outline-none" /></div>
              </div>

              {/* CAMPO DE NOTAS PERSONALES */}
              <div className="space-y-1.5 mt-4">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-2 flex items-center gap-2">
                   <PenTool size={12} className="text-red-700" /> Notas Personales / Bitácora
                </label>
                <textarea 
                  value={form.notas} 
                  onChange={e => setForm({...form, notas: e.target.value})} 
                  placeholder="Registra aquí tus prompts, resultados obtenidos o con quién realizaste este reto..." 
                  className="w-full bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl p-4 text-xs font-mono min-h-[100px] outline-none focus:border-red-700 transition-colors"
                />
              </div>

            </div>
            <div className="p-8 border-t bg-gray-50/20 flex gap-4">
              <button onClick={() => setShowModal(false)} className="flex-1 bg-white border py-4 rounded-2xl font-black text-xs uppercase">Cancelar</button>
              <button onClick={handleSave} className="flex-1 bg-gray-900 text-white py-4 rounded-2xl font-black text-xs uppercase shadow-lg active:scale-95">Guardar Reto</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}