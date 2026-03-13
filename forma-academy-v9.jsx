import { useState, useEffect, useRef, useCallback } from "react";

// 
// MEJORAS v7:
// 1. Comunidad — Reddit-style threads/replies/upvotes por categoría
// 2. AI Assistant — Unified Revit + IBC Building Code (modo toggle)
// 3. Critique Board — Concept board: estudiantes suben proyectos, prof critica
// 4. Exams — Mixed MC + T/F tests por curso con score y feedback
// 5. Calculadora Arquitectónica — integrada en Tools
// 6. Blog — nuevo nav item top-level con posts y detalle
// 7. Integración completa en nav y páginas existentes
// 

const C = {
  rust:"#c14a2f", gold:"#c8923a", slate:"#2a3240", paper:"#f5f0e8",
  bone:"#e8e0d0", ink:"#0e0e0e", mist:"#8a9aaa", white:"#fdfcfa", light:"#f8f4ee",
  navy:"#1a2535",
};

// Language context
const LangCtx = typeof window !== "undefined" ? { _val:"es", listeners:[] } : { _val:"es", listeners:[] };
const useLang = () => {
  const [lang, setLangState] = useState("es");
  useEffect(()=>{
    const handler = (v) => setLangState(v);
    LangCtx.listeners.push(handler);
    setLangState(LangCtx._val);
    return () => { LangCtx.listeners = LangCtx.listeners.filter(l=>l!==handler); };
  },[]);
  const setLang = (v) => { LangCtx._val=v; LangCtx.listeners.forEach(l=>l(v)); };
  return [lang, setLang];
};

const T = {
  cursos:"Cursos", herramientas:"Herramientas", comunidad:"Comunidad",
  pricing:"Pricing", blog:"Blog", conocenos:"Conócenos", signin:"Sign In",
  inicio:"Inicio",
  en:{
    cursos:"Courses", herramientas:"Tools", comunidad:"Community",
    pricing:"Pricing", blog:"Blog", conocenos:"About", signin:"Sign In",
    inicio:"Home",
  }
};

//  INJECT STYLES (inside useEffect in root component) 
const GLOBAL_CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { background: #f5f0e8; font-family: Helvetica, 'Helvetica Neue', Arial, sans-serif; overflow-x: hidden; }
  button, input, select, textarea { font-family: Helvetica, 'Helvetica Neue', Arial, sans-serif; }
  @keyframes spin-slow { to { transform: rotate(360deg); } }
  @keyframes spin-rev  { to { transform: rotate(-360deg); } }
  @keyframes marquee   { to { transform: translateX(-50%); } }
  @keyframes fadeUp    { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
  @keyframes spin      { to { transform: rotate(360deg); } }
  @keyframes tbFadeIn  { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes slideIn   { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
  @keyframes modalIn   { from { opacity:0; transform:scale(.96) translateY(8px); } to { opacity:1; transform:scale(1) translateY(0); } }
  .tb-fade { animation: tbFadeIn .4s ease both; }
  .tb-input:focus,.tb-select:focus,.tb-textarea:focus { outline:2px solid #c14a2f; outline-offset:1px; }
  .tb-input,.tb-select,.tb-textarea {
    width:100%; padding:9px 12px; border:1px solid #e8e0d0; border-radius:3px;
    font-size:.85rem; background:#fdfcfa; color:#0e0e0e; transition:border-color .2s;
    font-family:Helvetica,'Helvetica Neue',Arial,sans-serif;
  }
  .tb-input:hover,.tb-select:hover { border-color:#8a9aaa; }
  .fu  { animation: fadeUp .6s ease both; }
  .fu1 { animation: fadeUp .6s .1s ease both; }
  .fu2 { animation: fadeUp .6s .2s ease both; }
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: #f0ead8; }
  ::-webkit-scrollbar-thumb { background: #c14a2f; border-radius: 3px; }
  .dropdown-menu { display:none; position:absolute; top:100%; left:0; min-width:200px;
    background:#fff; border:1px solid #e8e0d0; border-top:2px solid #c14a2f;
    box-shadow:0 8px 24px rgba(0,0,0,.1); z-index:999; }
  .nav-item:hover .dropdown-menu { display:block; }
  .dropdown-link { display:block; padding:10px 16px; font-size:.78rem; font-weight:500;
    color:#2a3240; text-decoration:none; border-bottom:1px solid #f5f0e8; cursor:pointer;
    background:none; border-left:none; border-right:none; border-top:none; width:100%; text-align:left;
    transition:background .15s,color .15s; }
  .dropdown-link:hover { background:#2a3240; color:#fff; font-weight:700; }
  .dropdown-link.sub-label { font-size:.65rem; font-weight:700; letter-spacing:.12em;
    text-transform:uppercase; color:#8a9aaa; padding:10px 16px 4px; cursor:default; pointer-events:none; }
  .nav-btn { padding:6px 14px; border:none; background:transparent; cursor:pointer; font-size:0.76rem; font-weight:600; letter-spacing:0.06em; text-transform:uppercase; color:#0e0e0e; border-radius:3px; transition:all .18s; }
  .nav-btn:hover { background:#2a3240 !important; color:#fff !important; font-weight:700; }
  /*  RESPONSIVE  */
  .hide-mobile { display: flex; }
  .show-mobile { display: none; }
  .hero-grid { display: grid; grid-template-columns: 1fr 1fr; min-height: calc(100vh - 60px); }
  .course-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; }
  .ai-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2px; }
  .values-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; }
  .compare-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; align-items: center; }
  .instructor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
  .buy-highlight-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .page-pad { padding: 3rem 4rem; }
  .section-pad { padding: 5rem 4rem; }
  .instructor-card { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; }
  @media (max-width: 900px) {
    .hide-mobile { display: none !important; }
    .show-mobile { display: flex !important; }
    .hero-grid { grid-template-columns: 1fr; min-height: auto; }
    .hero-right { display: none !important; }
    .course-grid { grid-template-columns: 1fr; }
    .ai-grid { grid-template-columns: 1fr; }
    .values-grid { grid-template-columns: 1fr 1fr; }
    .compare-grid { grid-template-columns: 1fr; }
    .instructor-grid { grid-template-columns: 1fr; gap: 24px; }
    .buy-highlight-grid { grid-template-columns: 1fr; }
    .page-pad { padding: 2rem 1.5rem; }
    .section-pad { padding: 3rem 1.5rem; }
    .instructor-card { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 600px) {
    .values-grid { grid-template-columns: 1fr; }
    .instructor-card { grid-template-columns: 1fr; }
  }
  /* Community */
  .thread-card:hover { background: #f8f4ee !important; border-color: #c14a2f !important; }
  .vote-btn:hover { color: #c14a2f !important; }
  .tag-pill { display:inline-block; padding:2px 8px; border-radius:2px; font-size:.62rem; font-weight:700; letter-spacing:.1em; text-transform:uppercase; }
  /* Calc */
  .calc-input:focus { border-color:#c14a2f !important; outline:none; }
  /* Blog */
  .blog-card:hover { transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,.08); }
  .blog-card { transition:all .25s; }
  /* Exam */
  .opt-btn { transition:all .2s; cursor:pointer; }
  .opt-btn:hover { border-color:#c14a2f !important; background:#fce8e6 !important; }
  /* Critique board */
  .submission-card:hover { border-color:#c14a2f !important; }
  /* Modal */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,.55);
    z-index: 1000; display: flex; align-items: center; justify-content: center;
    padding: 20px;
  }
  .modal-box {
    background: #fdfcfa; border-radius: 4px; width: 100%; max-width: 440px;
    padding: 36px; animation: modalIn .25s ease both;
    box-shadow: 0 20px 60px rgba(0,0,0,.25);
  }
`;

// 
// DATA
// 
const COURSES = {
  beginner: {
    id:"beginner", label:"BEGINNER", color:"#4caf82", bg:"#e8f4ea",
    project:"Estudio Compacto — 20' × 20'",
    duration:"12 horas · 4 módulos · 1 clase/semana",
    price: null,
    description:"Desde cero hasta tu primer modelo arquitectónico completo. Sin experiencia previa requerida.",
    modules:[
      { id:"b1", num:1, title:"Introducción y Navegación", duration:"3 horas",
        objective:"Comprender la lógica BIM, familiarizarse con la interfaz y preparar el proyecto inicial.",
        commands:[{cmd:"New > Project",desc:"Nuevo proyecto"},{cmd:"Manage > Project Units",desc:"Unidades"},{cmd:"Architecture > Level",desc:"Crear niveles"},{cmd:"ZE",desc:"Zoom Extents"}],
        sections:[
          {id:"b1s1",title:"1.1 Crear un Nuevo Proyecto",
            steps:["Abre Revit 2024.","En la ventana inicial, selecciona New > Project.","En Template file, elige Architectural Template.","Haz clic en OK.","Guarda el archivo como: Estudio_Compacto_NombreAlumno.rvt","Usa File > Save As > Project para guardarlo en tu carpeta de trabajo."],
            notes:[{type:"note",text:"El Architectural Template te dará acceso a todas las herramientas arquitectónicas necesarias."},{type:"tip",text:"Revit trabaja con un solo formato .rvt que contiene todo: modelo, vistas, materiales y planos."}]},
          {id:"b1s2",title:"1.2 Conociendo la Interfaz",
            bullets:["Parte superior: Ribbon — barra de pestañas con todas las herramientas","Lado izquierdo: Project Browser — organiza vistas y hojas","Lado derecho: Properties Palette — propiedades del elemento seleccionado","Centro: Drawing Area — área de trabajo principal"],
            notes:[{type:"note",text:"El Project Browser y Properties Palette se pueden reubicar. Ve a View > User Interface para activarlos."},{type:"tip",text:"Cambia entre pestañas Architecture y View para ver cómo varían las herramientas."}]},
          {id:"b1s3",title:"1.3 Configuración de Unidades",
            steps:["Abre Manage > Project Units.","Cambia a Feet and Inches.","Ajusta el rounding a 1/8\".","Haz clic en OK."],
            notes:[{type:"tip",text:"Verifica siempre este ajuste al abrir un proyecto nuevo."}]},
          {id:"b1s4",title:"1.4 Crear Niveles",
            steps:["En Project Browser, abre Elevations (South).","Selecciona Architecture > Level.","Dibuja un nivel 10'-0\" por encima del Level 1.","Renombra: Level 1 → Piso | Level 2 → Techo","Ajusta la altura escribiendo el valor sobre la cota."]},
          {id:"b1s5",title:"1.5 Navegación 2D y 3D",
            bullets:["Rueda del mouse: zoom in/out en planta","Rueda presionada: pan (desplazamiento)","View > 3D View > Default 3D View (casita )","Shift + Scroll: orbitar en 3D","Project Browser > Floor Plan > Piso para regresar"],
            notes:[{type:"tip",text:"Atajo ZE (Zoom Extents): úsalo cuando pierdas la vista del modelo."}]},
        ],
        exercise:["Crear proyecto con Architectural Template","Configurar unidades Feet & Inches (1/8\" rounding)","Crear niveles Piso (0'-0\") y Techo (10'-0\")","Guardar como: Estudio Compacto – Módulo 1"],
      },
      { id:"b2", num:2, title:"Modelado Inicial", duration:"3 horas",
        objective:"Importar un plano CAD base y modelar muros, puertas y ventanas.",
        commands:[{cmd:"Insert > Import CAD",desc:"Importar DWG"},{cmd:"Architecture > Grid",desc:"Rejillas"},{cmd:"Architecture > Wall",desc:"Muros"},{cmd:"Space Bar",desc:"Rotar elemento"}],
        sections:[
          {id:"b2s1",title:"2.1 Importar Plano CAD",steps:["Ve a Insert > Import CAD.","Selecciona Estudio_Compacto_Base.dwg.","Positioning: Origin to Origin | Colors: Preserve | Units: Inches","Haz clic en Open.","Verifica en Floor Plan > Piso."],notes:[{type:"note",text:"Usa ZE si el plano no se muestra después de importar."}]},
          {id:"b2s2",title:"2.2 Crear Rejillas (Grids)",steps:["Ve a Architecture > Grid.","Dibuja rejilla vertical y horizontal.","Nombra: A (horizontal) y 1 (vertical).","Extiende líneas de control para cubrir todo el proyecto."]},
          {id:"b2s3",title:"2.3 Crear Muros (Walls)",steps:["Architecture > Wall > Wall: Architectural.","Selecciona Basic Wall: Generic – 8\".","Base Constraint: Piso | Top Constraint: Up to level: Techo","Usa Pick Lines o Draw para seguir el plano CAD.","Presiona Esc. Verifica en vista 3D."]},
          {id:"b2s4",title:"2.4 Insertar Puertas",steps:["Architecture > Door.","Selecciona Single-Flush 36\" x 84\".","Coloca según el plano CAD.","Space Bar para rotar la dirección de apertura."],notes:[{type:"note",text:"Las medidas temporales que aparecen ayudan a posicionar con precisión."}]},
          {id:"b2s5",title:"2.5 Insertar Ventanas",steps:["Architecture > Window.","Selecciona Fixed 36\" x 48\".","Coloca según el plano CAD. Verifica en 3D.","En Properties, ajusta Sill Height a 3'-0\"."],notes:[{type:"note",text:"Sill Height = distancia desde el piso hasta la parte inferior de la ventana."}]},
        ],
        exercise:["Importar plano CAD (Origin to Origin)","Crear rejillas A y 1","Modelar muros exteriores e interiores (Generic – 8\")","Insertar puerta Single-Flush 36\" × 84\"","Insertar dos ventanas Fixed 36\" × 48\"","Guardar como: Estudio Compacto – Módulo 2"],
      },
      { id:"b3", num:3, title:"Pisos, Techos y Mobiliario", duration:"3 horas",
        objective:"Completar el modelo con elementos constructivos y objetos de mobiliario.",
        commands:[{cmd:"Architecture > Floor",desc:"Crear piso"},{cmd:"Architecture > Roof",desc:"Crear techo"},{cmd:"MV",desc:"Move"},{cmd:"VG",desc:"Visibility/Graphics"}],
        sections:[
          {id:"b3s1",title:"3.1 Crear Piso (Floor)",steps:["Architecture > Floor > Floor: Architectural.","Selecciona Generic Floor 6\".","Dibuja el contorno cerrado del piso.","Haz clic en  (Finish Edit Mode).","Verifica en vista 3D."],notes:[{type:"tip",text:"Doble clic sobre el piso en vista 3D para editar sin cambiar de vista."}]},
          {id:"b3s2",title:"3.2 Crear Techo (Roof)",steps:["Architecture > Roof > Roof by Footprint.","Confirma nivel de referencia: Techo.","Usa Pick Walls para definir el perímetro.","Desactiva Defines Slope en todos los lados (techo plano).","Finaliza con . Verifica en 3D."]},
          {id:"b3s3",title:"3.3 Agregar Mobiliario",steps:["Architecture > Component > Place a Component.","Selecciona Furniture: Table – 36\" Round.","Coloca en el centro del modelo.","Añade cama y silla desde la misma lista.","Ajusta posiciones con Move (MV)."],notes:[{type:"note",text:"Si no encuentras mobiliario: Insert > Load Family > Furniture."}]},
          {id:"b3s4",title:"3.4 Control de Visibilidad (VG)",steps:["Presiona VG para abrir Visibility/Graphics.","Activa/desactiva: Furniture, Grids.","Cambia Detail Level a Medium o High.","Activa sombras con Shadows On/Off."],notes:[{type:"tip",text:"VG controla qué se ve en cada vista de forma independiente."}]},
        ],
        exercise:["Crear piso Generic Floor 6\" con contorno cerrado","Crear techo plano con Roof by Footprint","Agregar mínimo 3 piezas de mobiliario","Ajustar visibilidad con VG","Guardar como: Estudio Compacto – Módulo 3"],
      },
      { id:"b4", num:4, title:"Materiales, Vistas 3D y Exportación", duration:"3 horas",
        objective:"Aplicar materiales, configurar vistas realistas y exportar la imagen final.",
        commands:[{cmd:"Edit Type > Structure",desc:"Editar materiales"},{cmd:"View > Camera",desc:"Vista cámara"},{cmd:"File > Export > Image",desc:"Exportar imagen"},{cmd:"Realistic",desc:"Estilo visual realista"}],
        sections:[
          {id:"b4s1",title:"4.1 Aplicar Materiales",steps:["Selecciona un muro.","En Properties Palette: Edit Type.","Structure > Edit.","En columna Material, haz clic en (…).","Elige Paint – White o Concrete – Smooth.","Apply > OK > OK. Repite para pisos y techos."]},
          {id:"b4s2",title:"4.2 Vista Realista",steps:["Abre Default 3D View.","Cambia Visual Style a Realistic.","Activa Shadows.","Manage > Sun Settings > Single Day — ajusta hora y fecha."]},
          {id:"b4s3",title:"4.3 Crear Vista de Cámara",steps:["View > 3D View > Camera.","Haz clic en el modelo y arrastra hacia el punto focal.","Ajusta encuadre con Navigation Cube.","Visual Style: Realistic o Shaded with Edges.","Renombra: Perspectiva Principal."]},
          {id:"b4s4",title:"4.4 Exportar Imagen Final",steps:["File > Export > Images and Animations > Image.","Selecciona JPEG o PNG.","Ajusta resolución a 300 dpi.","Guarda como: Estudio_Compacto_Final.jpg"],notes:[{type:"tip",text:"Usa VG antes de exportar para ocultar rejillas y cotas."}]},
        ],
        exercise:["Aplicar materiales a muros, pisos y techo","Crear vista Realista con sombras","Crear cámara: Perspectiva Principal","Exportar JPG a 300 dpi","Guardar como: Estudio Compacto – Proyecto Final"],
      },
    ],
  },
  intermediate: {
    id:"intermediate", label:"INTERMEDIO", color:"#c8923a", bg:"#fff3e0",
    project:"Tiny House — 600 sq ft",
    duration:"12 horas · 4 semanas · 1 clase presencial/semana",
    price:"$89/mes",
    description:"Documentación técnica profesional, control gráfico avanzado y title blocks personalizados.",
    longDescription:"Este curso transforma tu dominio básico de Revit en habilidad de producción técnica profesional. Aprenderás a crear, documentar y presentar planos arquitectónicos completos — desde anotaciones avanzadas hasta title blocks institucionales.",
    highlights:["Anotaciones y símbolos arquitectónicos profesionales","View Templates para coherencia gráfica entre vistas","Secciones, elevaciones y llamadas de detalle","Title Block institucional con logo y parámetros automáticos","Exportación a PDF y DWG para entrega profesional","Estándares gráficos del CAAPPR (Puerto Rico)"],
    modules:[
      { id:"i1", num:1, title:"Preparación y Configuración del Entorno", duration:"3 horas",
        objective:"Configurar correctamente un proyecto y su entorno gráfico antes de comenzar la documentación.",
        commands:[{cmd:"Manage > Phases",desc:"Fases del proyecto"},{cmd:"VG",desc:"Visibility/Graphics"},{cmd:"View > Sheet",desc:"Nueva hoja"},{cmd:"Manage > Project Information",desc:"Info del proyecto"}],
        sections:[
          {id:"i1s1",title:"Plantillas, Unidades y Configuración Base",bullets:["Diferencia entre plantillas (.rte) y proyectos (.rvt)","Architectural Template vs Construction Template","Unidades: Feet & Inches, precisión 1/8\"","Tolerancias de snapping"]},
          {id:"i1s2",title:"Niveles y Rejillas Profesionales",steps:["Crear niveles: Piso 1, Techo, Fondo de Zapata con nombres profesionales.","Rejillas: letras A, B, C horizontal — números 1, 2, 3 vertical.","Extender burbujas para cubrir todo el proyecto.","Anclar (pin) las rejillas para evitar movimientos accidentales."],notes:[{type:"tip",text:"Las rejillas son la columna vertebral del proyecto BIM. Configúralas bien desde el inicio."}]},
          {id:"i1s3",title:"Organización por Fases",bullets:["Manage > Phases: crear fases Existing y New Construction","Asignar fases a elementos del modelo","Phase Filter en vistas: Show New Only"]},
          {id:"i1s4",title:"Control de Visibilidad y Filtros (VG)",steps:["Presiona VG para abrir Visibility/Graphics.","En Filters, crea un filtro por tipo de muro o material.","Asigna color o patrón al filtro.","Guarda como View Template."],notes:[{type:"tip",text:"Los filtros gráficos son esenciales para diagramas de programas y presentaciones de color."}]},
          {id:"i1s5",title:"Hojas y Title Block Inicial",steps:["View > Sheet > New Sheet.","Nomenclatura: A-0.01 Portada, A-1.01 Planta, etc.","Manage > Project Information para datos del proyecto."],notes:[{type:"warning",text:"En Puerto Rico, los planos deben cumplir con los estándares del CAAPPR."}]},
        ],
        exercise:["Crear proyecto con configuración profesional completa","Configurar niveles y rejillas con nomenclatura correcta","Crear filtro gráfico para muros exteriores","Crear hoja A-0.01 con title block","Guardar como: TinyHouse_Semana1_NombreAlumno.rvt"],
      },
      { id:"i2", num:2, title:"Anotaciones, Símbolos y Regiones", duration:"3 horas",
        objective:"Dominar las herramientas de documentación gráfica para planos arquitectónicos profesionales.",
        commands:[{cmd:"Annotate > Detail Line",desc:"Líneas de detalle"},{cmd:"Annotate > Region",desc:"Filled / Masking"},{cmd:"Annotate > Tag",desc:"Etiquetas"},{cmd:"Modify > Create Group",desc:"Detail Group"}],
        sections:[
          {id:"i2s1",title:"Líneas de Detalle vs Líneas de Modelo",bullets:["Model Lines: visibles en 3D, parte del modelo","Detail Lines (Annotate > Detail Line): solo en la vista activa","Line Styles: Centerline, Hidden, Medium Lines, Thin Lines","Pick Lines para seguir geometría existente"]},
          {id:"i2s2",title:"Filled Regions",steps:["Annotate > Region > Filled Region.","En Type Properties, elegir Fill Pattern.","Dibujar contorno. Finalizar con .","Repetir para cada material."],notes:[{type:"note",text:"Filled Region vacía: editar Type y verificar Fill Pattern y Background."}]},
          {id:"i2s3",title:"Masking Regions",steps:["Annotate > Region > Masking Region.","Dibujar sobre geometría 3D a ocultar.","Finish Edit. Cubre con fondo blanco del papel."]},
          {id:"i2s4",title:"Símbolos de Detalle",steps:["Annotate > Component > Place a Component.","Elegir: tornillo, anclaje, flecha, section callout.","Colocar y rotar con Modify > Rotate."]},
          {id:"i2s5",title:"Text Notes, Tags y Detail Groups",steps:["Annotate > Text para notas de material.","Annotate > Tag by Category para elementos.","Seleccionar todo → Modify > Create Group → Detail Group."]},
        ],
        exercise:["Crear Filled Regions para 3 materiales distintos","Agregar Masking Region para limpiar geometría","Insertar símbolos de detalle","Anotar con Text Notes y Tags","Crear Detail Group","Guardar como: TinyHouse_Semana2_NombreAlumno.rvt"],
      },
      { id:"i3", num:3, title:"Documentación y Control de Vistas", duration:"3 horas",
        objective:"Gestionar la presentación de planos técnicos con control gráfico y coherencia entre vistas.",
        commands:[{cmd:"Duplicate with Detailing",desc:"Duplicar con anotaciones"},{cmd:"View > View Templates",desc:"Gestión de templates"},{cmd:"Properties > View Range",desc:"Rango de corte"},{cmd:"Architecture > Section",desc:"Crear sección"}],
        sections:[
          {id:"i3s1",title:"Duplicar Vistas",bullets:["Duplicate: copia sin anotaciones","Duplicate with Detailing: incluye anotaciones","Duplicate as Dependent: hereda cambios de la vista principal"]},
          {id:"i3s2",title:"View Templates",steps:["View > View Templates > Create Template from Current View.","Nombre: VT_Presentation_Plan.","Aplicar: Properties > View Template."],notes:[{type:"tip",text:"Los View Templates garantizan consistencia gráfica en todo el set de láminas."}]},
          {id:"i3s3",title:"View Range y Nivel de Detalle",steps:["Properties > View Range: ajustar Top, Cut Plane, Bottom, View Depth.","Ajustar Detail Level por vista: Coarse, Medium, Fine."]},
          {id:"i3s4",title:"Organización de Hojas",steps:["View > Sheet > New Sheet.","Drag & Drop de vistas desde Project Browser.","Viewport en la hoja → Properties > Scale."]},
        ],
        exercise:["Crear y aplicar View Template VT_Presentation_Plan","Crear sección transversal y longitudinal","Organizar set: mínimo 4 hojas","Guardar como: TinyHouse_Semana3_NombreAlumno.rvt"],
      },
      { id:"i4", num:4, title:"Title Block y Exportación Final", duration:"3 horas",
        objective:"Crear title blocks personalizados con parámetros automáticos y exportar el set final de planos.",
        commands:[{cmd:"New > Family > Title Block",desc:"Nueva familia"},{cmd:"Create > Label",desc:"Campos automáticos"},{cmd:"Manage > Shared Parameters",desc:"Parámetros compartidos"},{cmd:"File > Export > PDF",desc:"Exportar PDF"}],
        sections:[
          {id:"i4s1",title:"Estructura del Title Block",steps:["New > Family > Title Block.","Dibujar borde con Detail Lines.","Reference Planes para márgenes."]},
          {id:"i4s2",title:"Logo y Campos Automáticos",steps:["Insert > Image → cargar logo.","Create > Label: Project Name, Sheet Number, Sheet Name.","Formatear con Text Type apropiado."]},
          {id:"i4s3",title:"Shared Parameters",steps:["Manage > Shared Parameters > crear nuevo archivo.","New Parameter: Course_Name (Type: Text).","Guardar como: ARPR_TitleBlock_A3.rfa"]},
          {id:"i4s4",title:"Exportar a PDF y DWG",steps:["File > Export > PDF. Seleccionar todas las hojas.","300 dpi, Raster Quality High.","File > Export > CAD Formats > DWG para AutoCAD."],notes:[{type:"warning",text:"Al exportar DWG, verifica que las capas se exporten correctamente."}]},
        ],
        exercise:["Crear title block con logo y campos automáticos","Crear Shared Parameter: Course_Name","Exportar set completo a PDF (300 dpi)","Guardar como: TinyHouse_ProyectoFinal_NombreAlumno.rvt"],
      },
    ],
    exercises:[
      {id:"ex1",num:1,title:"Detalle Constructivo con Filled Regions y Symbols",duration:"1.5 – 2 horas",difficulty:"Intermedio",objective:"Practicar herramientas 2D de documentación dentro de una vista de detalle.",file:"Ejercicio_01_BaseDetalle.rvt",
        phases:[
          {phase:"A. Preparar la Vista",items:["Seleccionar vista de sección.","Confirmar Scale (¼\" o ½\") y Detail Level = Fine.","Activar Crop View y ajustar Crop Region."]},
          {phase:"B. Líneas de Detalle",items:["Annotate > Detail Line.","Dibujar líneas para perfiles finos.","Usar Line Styles: Centerline, Hidden."]},
          {phase:"C. Filled Regions",items:["Annotate > Region > Filled Region.","Elegir Fill Pattern.","Dibujar contorno. Finalizar con ."]},
          {phase:"D. Masking Region",items:["Annotate > Region > Masking Region.","Dibujar sobre geometría 3D a ocultar."]},
          {phase:"E. Símbolos y Tags",items:["Annotate > Component > Place a Component.","Annotate > Text para notas de material."]},
          {phase:"F. Detail Group",items:["Seleccionar todas las anotaciones y regiones.","Modify > Create Group > Detail Group."]},
        ],
        troubleshooting:["Filled Region vacía → editar Type y verificar Fill Pattern.","Components muy grandes → verificar escala de la vista.","Detail Group con elementos faltantes → verificar que son Detail Lines."],
      },
      {id:"ex2",num:2,title:"Plano de Presentación con View Templates",duration:"2 – 2.5 horas",difficulty:"Intermedio",objective:"Aplicar control gráfico y coherencia entre vistas.",file:"Ejercicio_02_PresentacionVistas.rvt",
        phases:[
          {phase:"A. Crear View Template",items:["View > View Templates > Create Template from Current View.","Nombre: VT_Presentation_Plan."]},
          {phase:"B. View Range",items:["Properties > View Range: ajustar Top, Cut Plane, Bottom, View Depth."]},
          {phase:"C. Crear Sección",items:["Architecture > Section: dibujar línea en planta.","Aplicar View Template a la sección."]},
          {phase:"D. Preparar la Sheet",items:["View > Sheets > New Sheet.","Drag & Drop de planta, elevación y sección."]},
        ],
        troubleshooting:["Vista no respeta View Template → verificar opción Overrides.","Elementos desaparecen → abrir VG y activar categoría."],
      },
    ],
  },
  advanced: {
    id:"advanced", label:"AVANZADO", color:"#c14a2f", bg:"#fce8e6",
    project:"Proyecto Profesional — Edificio Multifamiliar",
    duration:"12 horas · 4 semanas · 1 clase presencial/semana",
    price:"$149/mes",
    description:"Familias paramétricas, Dynamo scripting, coordinación BIM y model health. Para profesionales que quieren dominar Revit completamente.",
    longDescription:"El nivel avanzado convierte al profesional en un usuario experto de Revit. Crearás familias paramétricas desde cero, automatizarás tareas con Dynamo, coordinarás modelos multidisciplinarios y dominarás el diagnóstico y optimización del modelo BIM.",
    highlights:["Familias paramétricas con parámetros de instancia y tipo","Dynamo: automatización de tareas repetitivas","Revit Links: coordinación con estructuras y MEP","Clash Detection y revisión de interferencias","Model Health: naming conventions, organización de vistas","Workflows de entrega BIM para constructores"],
    modules:[
      { id:"a1", num:1, title:"Familias Paramétricas desde Cero", duration:"3 horas",
        objective:"Comprender la arquitectura de familias en Revit y crear familias paramétricas funcionales con parámetros de instancia y tipo.",
        commands:[{cmd:"New > Family",desc:"Nueva familia"},{cmd:"Create > Extrusion",desc:"Geometría sólida"},{cmd:"Create > Reference Plane",desc:"Planos de referencia"},{cmd:"Create > Parameter",desc:"Agregar parámetro"}],
        sections:[
          {id:"a1s1",title:"1.1 Anatomía de una Familia",
            bullets:["Diferencia entre System Family, Loadable Family y In-Place Family","Family Editor: Reference Planes, Reference Lines, Dimensions","Parámetros de Tipo vs Parámetros de Instancia","Categorías de familia: Doors, Windows, Furniture, Generic Model"],
            notes:[{type:"note",text:"Las familias loadable (.rfa) son la base de la personalización en Revit. Un buen dominio de familias te diferencia como profesional BIM."}]},
          {id:"a1s2",title:"1.2 Crear una Familia de Mueble",
            steps:["New > Family > Metric Generic Model.rft","Definir Reference Planes: Front/Back y Left/Right.","Create > Extrusion para el cuerpo principal.","Agregar dimensiones y asociarlas a Reference Planes.","Create > Parameter: Width (Instance), Depth (Instance), Height (Type).","Flexiona la familia con diferentes valores — verifica que no haya errores.","Guarda como: Mesa_Personalizada.rfa"],
            notes:[{type:"tip",text:"Siempre flexiona la familia antes de cargarla en el proyecto. Una familia que no flexiona correctamente causará errores en producción."}]},
          {id:"a1s3",title:"1.3 Parámetros de Tipo vs Instancia",
            steps:["Parámetros de Tipo: cambian todas las instancias de ese tipo simultáneamente.","Parámetros de Instancia: cada elemento puede tener un valor diferente.","En Family Editor: Manage > Family Types para crear múltiples tipos.","Ejemplo: Mesa_Oficina_60x120, Mesa_Oficina_60x180 como tipos separados."],
            notes:[{type:"tip",text:"Usa parámetros de Tipo para dimensiones estándar y de Instancia para ajustes caso a caso."}]},
          {id:"a1s4",title:"1.4 Fórmulas en Parámetros",
            steps:["En Manage > Family Types, escribe fórmulas en el campo de valor.","Ejemplo: Height = Width / 2","Ejemplo: Area = Width * Depth","Prueba con diferentes valores de Width — Height debe actualizarse automáticamente."],
            notes:[{type:"warning",text:"Las fórmulas circulares (A depende de B que depende de A) causarán error. Revisa la lógica antes de guardar."}]},
          {id:"a1s5",title:"1.5 Cargar y Usar la Familia",
            steps:["Insert > Load Family > selecciona Mesa_Personalizada.rfa.","Architecture > Component > Place a Component.","Selecciona el tipo en el dropdown del Properties Palette.","Modifica instancias individuales desde Properties.","Crea un nuevo tipo: Manage > Edit Family > Manage > Family Types."]},
        ],
        exercise:["Crear familia de ventana fija con parámetro Width y Height","Agregar un parámetro de tipo para Frame Material","Crear mínimo 3 tipos: 24x36, 36x48, 48x60","Cargar en el proyecto del módulo anterior","Verificar que flexiona correctamente en todas sus dimensiones","Guardar como: Familia_Ventana_Personalizada.rfa"],
      },
      { id:"a2", num:2, title:"Dynamo: Automatización y Scripting", duration:"3 horas",
        objective:"Usar Dynamo para automatizar tareas repetitivas y manipular datos del modelo de forma programática.",
        commands:[{cmd:"Manage > Dynamo",desc:"Abrir Dynamo"},{cmd:"Select Model Elements",desc:"Seleccionar elementos"},{cmd:"Element.GetParameterValueByName",desc:"Leer parámetro"},{cmd:"Element.SetParameterByName",desc:"Escribir parámetro"}],
        sections:[
          {id:"a2s1",title:"2.1 Introducción a Dynamo",
            bullets:["Dynamo es un entorno visual de programación (Visual Programming Language)","Los nodos representan operaciones; las conexiones representan flujo de datos","Tipos de nodos: Input, Action, Output","Diferencia entre Dynamo Sandbox y Dynamo for Revit"],
            notes:[{type:"note",text:"Dynamo está integrado en Revit desde la versión 2015. Accede desde Manage > Dynamo."}]},
          {id:"a2s2",title:"2.2 Primer Script: Renombrar Vistas",
            steps:["Manage > Dynamo > New.","Agrega nodo: Revit > Selection > All Elements of Category.","Category: Views.","Conecta a Element.GetParameterValueByName — Parameter Name: 'View Name'.","Agrega nodo String.Replace para modificar el nombre.","Conecta a Element.SetParameterByName para escribir el nuevo nombre.","Run — verifica en Project Browser."],
            notes:[{type:"tip",text:"Usa 'Automatic' run solo para scripts de lectura. Para scripts que modifican el modelo, usa 'Manual' para controlar cuándo se ejecutan."}]},
          {id:"a2s3",title:"2.3 Colocar Elementos en Grid",
            steps:["Agrega nodo: Geometry > Point > ByCoordinates.","Usa nodos Number Sequence para crear coordenadas en grilla.","Conecta a FamilyInstance.ByPoint con la familia deseada.","Ajusta el número de filas y columnas con sliders.","Run — verifica en vista 3D."]},
          {id:"a2s4",title:"2.4 Exportar Datos a Excel",
            steps:["Selecciona todos los muros con All Elements of Category > Walls.","Extrae: Wall.Type, Wall.Volume, Level con GetParameterValueByName.","Usa nodo: List.Transpose para organizar columnas.","Conecta a Data.ExportExcel — define ruta del archivo.","Run — abre el archivo Excel generado."],
            notes:[{type:"note",text:"Requiere tener Excel instalado. El nodo Data.ExportExcel sobreescribe el archivo existente."}]},
          {id:"a2s5",title:"2.5 Guardar y Compartir Scripts",
            steps:["File > Save As — guarda como: Dynamo_RenombrarVistas.dyn","Los archivos .dyn son portables entre proyectos.","Dynamo Player: Manage > Dynamo Player para ejecutar scripts sin abrir el editor.","Comparte con tu equipo copiando el archivo .dyn."]},
        ],
        exercise:["Crear script que liste todos los muros con su tipo y área","Exportar la lista a Excel","Crear script que renombre 10 vistas con prefijo 'PR_'","Usar Dynamo Player para ejecutar el script de renombrar","Guardar ambos scripts como: Dynamo_Muros.dyn y Dynamo_Vistas.dyn"],
      },
      { id:"a3", num:3, title:"Revit Links y Coordinación BIM", duration:"3 horas",
        objective:"Coordinar modelos multidisciplinarios usando Revit Links, Copy/Monitor y Clash Detection con Navisworks.",
        commands:[{cmd:"Insert > Link Revit",desc:"Vincular modelo"},{cmd:"Collaborate > Copy/Monitor",desc:"Copiar y monitorear"},{cmd:"Collaborate > Interference Check",desc:"Detección de interferencias"},{cmd:"VG > Revit Links",desc:"Visibilidad de links"}],
        sections:[
          {id:"a3s1",title:"3.1 Insertar un Revit Link",
            steps:["Insert > Link Revit.","Selecciona el modelo estructural o MEP.","Positioning: Auto — Origin to Origin.","Verifica en vista 3D — el modelo vinculado aparece en gris.","VG > Revit Links para controlar visibilidad por categoría."],
            notes:[{type:"note",text:"Los Revit Links no se editan desde el modelo huésped. Para modificar un link, abre el archivo original."}]},
          {id:"a3s2",title:"3.2 Copy/Monitor",
            steps:["Collaborate > Copy/Monitor > Select Link.","Selecciona el modelo vinculado.","Copy — selecciona elementos a copiar: grids, levels, columns.","Finish — los elementos copiados quedan monitoreados.","Si el link se actualiza: Collaborate > Coordination Review para ver cambios."],
            notes:[{type:"tip",text:"Copy/Monitor los niveles y rejillas del modelo estructural al inicio del proyecto. Esto garantiza que todos los modelos compartan la misma referencia."}]},
          {id:"a3s3",title:"3.3 Interference Check (Clash Detection)",
            steps:["Collaborate > Interference Check > Run Interference Check.","Categoría A: Ducts, Pipes (MEP).","Categoría B: Structural Framing, Walls (Arquitectura).","Run — Revit genera lista de interferencias.","Haz clic en cada interferencia para navegar al elemento.","Documenta y reporta al equipo correspondiente."],
            notes:[{type:"warning",text:"El Interference Check de Revit es básico. Para proyectos complejos, usa Autodesk Navisworks para clash detection avanzado con más categorías y filtros."}]},
          {id:"a3s4",title:"3.4 Gestión de Worksets",
            steps:["Collaborate > Worksets > New Workset.","Crea: Architecture, Structure, MEP, Site.","Asigna elementos al workset correcto desde Properties.","Abre y cierra worksets para mejorar rendimiento del modelo.","Editable/Not Editable para control de acceso en trabajo colaborativo."]},
        ],
        exercise:["Vincular un modelo estructural al proyecto","Copiar y monitorear grids y levels del structural link","Correr Interference Check entre muros y vigas","Documentar mínimo 3 interferencias encontradas","Crear 3 worksets: Architecture, Structure, MEP","Guardar como: Edificio_Multifamiliar_Coordinacion.rvt"],
      },
      { id:"a4", num:4, title:"Model Health y Entrega BIM Profesional", duration:"3 horas",
        objective:"Auditar, optimizar y preparar un modelo BIM para entrega profesional según estándares de la industria.",
        commands:[{cmd:"Manage > Purge Unused",desc:"Limpiar modelo"},{cmd:"Manage > Review Warnings",desc:"Revisar advertencias"},{cmd:"File > Export > IFC",desc:"Exportar IFC"},{cmd:"eTransmit",desc:"Paquete de entrega"}],
        sections:[
          {id:"a4s1",title:"4.1 Auditoría del Modelo",
            steps:["Manage > Review Warnings — lista todas las advertencias activas.","Prioriza: Room Separation Lines, Highlighted Elements, Unjoined Geometry.","Resuelve advertencias en orden de severidad.","Exporta reporte: Warnings > Export.","Meta: cero advertencias críticas antes de entregar."],
            notes:[{type:"warning",text:"Las advertencias acumuladas degradan el rendimiento del modelo. Un modelo con más de 500 advertencias se considera no saludable."}]},
          {id:"a4s2",title:"4.2 Purge Unused",
            steps:["Manage > Purge Unused.","Selecciona todo: familias no usadas, tipos, materiales, vistas.","Haz clic en OK — Revit limpia automáticamente.","Guarda y verifica la reducción de tamaño del archivo.","Repite periódicamente durante el proyecto."],
            notes:[{type:"tip",text:"Purge Unused puede reducir el tamaño del archivo hasta un 40% en proyectos con muchas familias importadas."}]},
          {id:"a4s3",title:"4.3 Naming Conventions Profesionales",
            bullets:["Vistas: A_PL_01 Planta Nivel 1, A_EL_N Elevación Norte","Sheets: A-1.01 Planta Arquitectónica Nivel 1","Familias: ARPR_Puerta_Corrediza_72x84","Tipos: GW-EXT-6 (Generic Wall Exterior 6\")","Worksets: Z_Architecture, Z_Structure (prefijo para ordenar)"],
            notes:[{type:"note",text:"Las naming conventions son el contrato implícito del equipo BIM. Defínelas en el BIM Execution Plan (BEP) al inicio del proyecto."}]},
          {id:"a4s4",title:"4.4 Exportar a IFC",
            steps:["File > Export > IFC.","IFC Version: IFC 2x3 (más compatible) o IFC 4.","Modify Setup — configura qué categorías exportar.","Descarga: IFC Exporter for Revit para mejor compatibilidad.","Verifica en un visor IFC: BIMvision, Solibri, o Autodesk Viewer."],
            notes:[{type:"note",text:"IFC (Industry Foundation Classes) es el formato abierto BIM. Úsalo para compartir con consultores que no usan Revit."}]},
          {id:"a4s5",title:"4.5 Paquete de Entrega con eTransmit",
            steps:["Instala: Autodesk eTransmit for Revit.","File > eTransmit.","Incluye: modelo principal, links, familias, imágenes.","Selecciona carpeta de destino.","eTransmit crea un paquete .zip auto-contenido.","Verifica que el destinatario pueda abrir el modelo sin links rotos."]},
        ],
        exercise:["Auditar el modelo — resolver mínimo 5 advertencias","Correr Purge Unused y documentar reducción de tamaño","Aplicar naming conventions a todas las vistas y sheets","Exportar a IFC 2x3 y verificar en BIMvision","Crear paquete de entrega con eTransmit","Entregar: Edificio_Multifamiliar_Final.rvt + reporte de warnings + IFC"],
      },
    ],
    exercises:[
      {id:"a_ex1",num:1,title:"Familia Paramétrica de Columna Arquitectónica",duration:"2 – 3 horas",difficulty:"Avanzado",objective:"Crear una familia de columna con perfil paramétrico y múltiples tipos.",file:"Ejercicio_A01_ColumnBase.rft",
        phases:[
          {phase:"A. Configurar el Family Editor",items:["New > Family > Metric Column.rft","Definir Reference Planes para el perfil.","Asociar dimensiones a los Reference Planes."]},
          {phase:"B. Crear la Geometría",items:["Create > Extrusion para el fuste.","Create > Blend para la base y el capitel.","Verificar que la geometría es correcta en vista 3D."]},
          {phase:"C. Parametrizar",items:["Agregar parámetros: Width, Depth, Height (todos de instancia).","Agregar parámetro de tipo: Material.","Crear fórmula: Base_Height = Height * 0.15"]},
          {phase:"D. Tipos y Pruebas",items:["Manage > Family Types: crear 3 tipos (30x30, 40x40, 60x60).","Flexionar cada tipo — verificar sin errores.","Load into Project y colocar en el modelo."]},
        ],
        troubleshooting:["Geometría no flexiona → verificar que las dimensiones están correctamente asociadas a Reference Planes.","Extrusion desaparece → el valor del parámetro es cero o negativo.","Cannot make type → nombre de tipo duplicado, usar nombre único."],
      },
      {id:"a_ex2",num:2,title:"Script Dynamo: Crear Grilla de Columnas",duration:"2 horas",difficulty:"Avanzado",objective:"Usar Dynamo para colocar columnas automáticamente en una grilla estructural.",file:"Ejercicio_A02_Proyecto_Base.rvt",
        phases:[
          {phase:"A. Configurar el Script",items:["Manage > Dynamo > New.","Agregar sliders: Rows (1–10), Columns (1–10), Spacing (1000–5000mm)."]},
          {phase:"B. Generar Coordenadas",items:["Number Sequence para filas y columnas.","List.Create y List.CartesianProduct para la grilla completa.","Point.ByCoordinates para crear los puntos."]},
          {phase:"C. Colocar Columnas",items:["FamilyTypes nodo — seleccionar tipo de columna.","FamilyInstance.ByPoint para colocar en cada punto.","Level input para el nivel correcto."]},
          {phase:"D. Verificar y Guardar",items:["Run — verificar que las columnas aparecen en el modelo.","Ajustar sliders y re-run para diferentes configuraciones.","File > Save As: Dynamo_GrillaColumnas.dyn"]},
        ],
        troubleshooting:["Columnas no aparecen → verificar que el Level input está correcto.","Error en FamilyInstance.ByPoint → la familia debe ser de categoría Structural Column.","Script muy lento → reducir el número de columnas en las pruebas."],
      },
    ],
  },
};

const SHORTCUTS = [
  {key:"ZE",desc:"Zoom Extents"},{key:"ZF",desc:"Zoom to Fit"},{key:"VG",desc:"Visibility/Graphics"},
  {key:"MV",desc:"Move"},{key:"RO",desc:"Rotate"},{key:"MM",desc:"Mirror"},
  {key:"CO",desc:"Copy"},{key:"TR",desc:"Trim/Extend"},{key:"AL",desc:"Align"},
  {key:"DI",desc:"Dimension (Aligned)"},{key:"DL",desc:"Detail Line"},{key:"WA",desc:"Wall"},
  {key:"DR",desc:"Door"},{key:"WN",desc:"Window"},{key:"FL",desc:"Floor"},
  {key:"RF",desc:"Roof"},{key:"CM",desc:"Place Component"},{key:"SL",desc:"Split Element"},
  {key:"KS",desc:"Keyboard Shortcuts"},{key:"WT",desc:"Tile Windows"},
  {key:"Ctrl+Z",desc:"Undo"},{key:"Ctrl+S",desc:"Guardar"},{key:"Esc",desc:"Salir / Deseleccionar"},
  {key:"Space",desc:"Rotar al colocar"},{key:"Tab",desc:"Ciclar selección"},
];
const TIPS = [
  {title:"Guarda constantemente",body:"Usa Ctrl+S después de cada operación importante. Revit puede ser exigente con la memoria en modelos grandes."},
  {title:"Siempre revisa en 3D",body:"Después de cada módulo, cambia a la vista 3D para detectar errores de geometría antes de continuar."},
  {title:"VG es tu mejor herramienta",body:"Visibility/Graphics (VG) controla qué se ve en cada vista. Domínalo desde el principio."},
  {title:"Usa ZE cuando te pierdas",body:"Presiona Z luego E (Zoom Extents) para ver todo el modelo de una vez. Funciona en 2D y 3D."},
  {title:"Nombra todo correctamente",body:"Vistas, niveles, rejillas, familias — nómbralas desde el inicio. En proyectos grandes, la organización lo es todo."},
  {title:"Practica Move, Rotate, Mirror",body:"Los comandos MV, RO y MM son los que más usarás. Practica hasta que sean automáticos."},
  {title:"El Tab key es tu amigo",body:"Usa Tab para ciclar entre los elementos superpuestos en esa área."},
  {title:"Duplicate with Detailing",body:"Cuando dupliques vistas que ya tienen anotaciones, usa siempre 'Duplicate with Detailing' para no perder el trabajo."},
];
const LIBRARY = [
  {category:"Mobiliario",items:["Table – Round 36\"","Table – Rectangular 30\" × 60\"","Chair – Dining","Chair – Lounge","Sofa – 3 Seat","Bed – Full/Queen/King","Desk – Single Pedestal"]},
  {category:"Plomería",items:["Water Closet – Residential","Lavatory – Rectangular","Shower","Bathtub","Kitchen Sink – Double","Urinal","Floor Drain"]},
  {category:"Luminarias",items:["Light Fixture – Ceiling","Recessed Light – Round","Wall Sconce","Pendant Light","Fluorescent – 2×4","Track Light","Exterior Wall Light"]},
  {category:"Puertas",items:["Single-Flush 36\" × 84\"","Double-Flush 72\" × 84\"","Sliding Door","Bifold Door","Entry Door – Decorative","Garage Door","Pocket Door"]},
  {category:"Ventanas",items:["Fixed 36\" × 48\"","Casement 24\" × 48\"","Double-Hung 30\" × 54\"","Sliding 48\" × 36\"","Skylight","Bay Window","Jalousie Window"]},
  {category:"Estructural",items:["Column – Round","Column – Rectangular","Beam","Footing – Isolated","Footing – Wall","Slab Edge","Stair – Concrete"]},
];
const GLOSSARY = [
  {en:"Wall",es:"Muro / Pared"},{en:"Floor",es:"Piso / Losa"},{en:"Roof",es:"Techo / Cubierta"},
  {en:"Ceiling",es:"Cielo raso"},{en:"Level",es:"Nivel"},{en:"Grid",es:"Rejilla"},
  {en:"View Template",es:"Plantilla de vista"},{en:"Sheet",es:"Hoja"},{en:"Title Block",es:"Rótulo"},
  {en:"Viewport",es:"Vista en hoja"},{en:"Phase",es:"Fase"},{en:"Workset",es:"Conjunto de trabajo"},
  {en:"Filled Region",es:"Región sombreada"},{en:"Masking Region",es:"Región de máscara"},
  {en:"Detail Line",es:"Línea de detalle"},{en:"Detail Group",es:"Grupo de detalle"},
  {en:"Shared Parameter",es:"Parámetro compartido"},{en:"Family",es:"Familia"},
  {en:"Instance",es:"Instancia"},{en:"Type",es:"Tipo"},{en:"Crop Region",es:"Región de recorte"},
  {en:"View Range",es:"Rango de vista"},{en:"Section Box",es:"Caja de sección 3D"},
  {en:"Sill Height",es:"Altura de antepecho"},{en:"Base Constraint",es:"Restricción base"},
  {en:"Top Constraint",es:"Restricción superior"},
];

// 
// HASH ROUTER HOOK
// 
function useHashRouter() {
  const parseHash = () => {
    const h = window.location.hash.replace("#","") || "home";
    const parts = h.split("/");
    return { page: parts[0]||"home", courseId: parts[1]||null, modId: parts[2]||null, exId: parts[3]||null };
  };
  const [state, setState] = useState(parseHash);

  useEffect(() => {
    const handler = () => setState(parseHash());
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  const go = (page, courseId, modId, exId) => {
    let hash = page;
    if(courseId) hash += "/" + courseId;
    if(modId)   hash += "/" + modId;
    if(exId)    hash += "/" + exId;
    window.location.hash = hash;
  };

  return [state, go];
}

// 
// PAGE LAYOUT WRAPPER  (eliminates duplicated padding)
// 
function PageLayout({ children, maxWidth, dark, noPad }) {
  return (
    <div style={{background: dark ? C.navy : C.paper, minHeight:"100%"}}>
      <div className={noPad?"":"page-pad"} style={{ maxWidth: maxWidth||860, margin:"0 auto" }}>
        {children}
      </div>
    </div>
  );
}

// 
// SMALL UI COMPONENTS
// 
function NoteBox({type,text}){
  const s={note:{bg:"#fff8e6",bar:"#f0c040",label:"Nota",lc:"#8a5000"},tip:{bg:"#e8f4ea",bar:"#4caf82",label:"Consejo",lc:"#2d6e3e"},warning:{bg:"#fce8e6",bar:"#c14a2f",label:"Importante",lc:"#8b2018"}}[type]||{bg:"#fff8e6",bar:"#f0c040",label:"Nota",lc:"#8a5000"};
  return <div style={{background:s.bg,borderLeft:`3px solid ${s.bar}`,padding:"10px 14px",borderRadius:"0 4px 4px 0",margin:"10px 0",fontSize:"0.82rem",lineHeight:1.65}}><span style={{fontWeight:700,color:s.lc,marginRight:6}}>{s.label}:</span><span style={{color:"#444",fontStyle:"italic"}}>{text}</span></div>;
}
function Cmd({cmd,desc}){
  return <div style={{display:"inline-flex",flexDirection:"column",background:C.slate,borderRadius:3,padding:"6px 12px",margin:"3px"}}><code style={{fontSize:"0.74rem",fontWeight:700,color:C.gold,fontFamily:"monospace"}}>{cmd}</code><span style={{fontSize:"0.62rem",color:"rgba(255,255,255,.4)",marginTop:1}}>{desc}</span></div>;
}
function ExerciseChecklist({items}){
  const [done,setDone]=useState({});
  const count=Object.values(done).filter(Boolean).length;
  return(
    <div style={{border:`1px solid ${C.bone}`,borderRadius:4,overflow:"hidden",marginTop:24}}>
      <div style={{background:C.slate,padding:"10px 18px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{color:"#fff",fontWeight:700,fontSize:"0.76rem",letterSpacing:"0.1em",textTransform:"uppercase"}}> Ejercicio del Módulo</span>
        <span style={{fontSize:"0.7rem",color:C.gold}}>{count}/{items.length} completados</span>
      </div>
      {items.map((item,i)=>(
        <div key={i} onClick={()=>setDone(p=>({...p,[i]:!p[i]}))}
          role="checkbox" aria-checked={!!done[i]}
          style={{display:"flex",alignItems:"center",gap:12,padding:"10px 18px",cursor:"pointer",
            background:done[i]?"#e8f4ea":i%2===0?"#f8f2e8":C.white,borderBottom:i<items.length-1?`1px solid ${C.bone}`:"none",transition:"background .15s"}}>
          <div style={{width:22,height:22,borderRadius:"50%",border:`2px solid ${done[i]?"#4caf82":C.rust}`,background:done[i]?"#4caf82":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s"}}>
            {done[i]&&<span style={{color:"#fff",fontSize:"0.7rem"}}></span>}
          </div>
          <span style={{fontSize:"0.84rem",color:done[i]?"#2d6e3e":"#333",textDecoration:done[i]?"line-through":"none",transition:"all .2s"}}>{item}</span>
        </div>
      ))}
    </div>
  );
}
function Accordion({title,children}){
  const [open,setOpen]=useState(false);
  return(
    <div style={{border:`1px solid ${C.bone}`,borderRadius:4,overflow:"hidden",marginBottom:8}}>
      <button onClick={()=>setOpen(p=>!p)} aria-expanded={open} style={{width:"100%",padding:"12px 18px",background:open?C.slate:C.light,border:"none",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",transition:"background .2s"}}>
        <span style={{fontWeight:700,fontSize:"0.88rem",color:open?"#fff":C.slate,textAlign:"left"}}>{title}</span>
        <span style={{color:open?C.gold:C.mist,transition:"transform .2s",display:"inline-block",transform:open?"rotate(180deg)":"none",flexShrink:0,marginLeft:8}}></span>
      </button>
      {open&&<div style={{padding:"14px 18px",background:C.white}}>{children}</div>}
    </div>
  );
}

//  SIGN IN MODAL 
function SignInModal({ onClose, navigate }) {
  const [form, setForm] = useState({ email:"", password:"" });
  const set = (k,v) => setForm(p=>({...p,[k]:v}));

  return (
    <div className="modal-overlay" onClick={e=>{ if(e.target===e.currentTarget) onClose(); }} role="dialog" aria-modal="true" aria-label="Iniciar sesión">
      <div className="modal-box">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:28}}>
          <div>
            <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.6rem",letterSpacing:"0.1em",color:C.ink}}>FOR<span style={{color:C.rust}}>M</span>A</span>
            <div style={{fontSize:"0.68rem",color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase",marginTop:2}}>Academia de Arquitectura</div>
          </div>
          <button onClick={onClose} aria-label="Cerrar" style={{background:"none",border:"none",cursor:"pointer",fontSize:"1.2rem",color:C.mist,lineHeight:1,padding:4}}>✕</button>
        </div>
        <div style={{marginBottom:16}}>
          <label style={{display:"block",fontSize:".72rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:C.slate,marginBottom:5}}>Correo Electrónico</label>
          <input className="tb-input" type="email" value={form.email} onChange={e=>set("email",e.target.value)} placeholder="correo@ejemplo.com"/>
        </div>
        <div style={{marginBottom:24}}>
          <label style={{display:"block",fontSize:".72rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:C.slate,marginBottom:5}}>Contraseña</label>
          <input className="tb-input" type="password" value={form.password} onChange={e=>set("password",e.target.value)} placeholder="••••••••"/>
        </div>
        <button style={{width:"100%",padding:"12px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.84rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"background .2s"}}
          onMouseEnter={e=>e.currentTarget.style.background=C.slate}
          onMouseLeave={e=>e.currentTarget.style.background=C.rust}>
          Entrar →
        </button>
        <div style={{textAlign:"center",marginTop:18,paddingTop:16,borderTop:`1px solid ${C.bone}`,fontSize:"0.78rem",color:C.mist}}>
          ¿No tienes cuenta?{" "}
          <button onClick={()=>{onClose();navigate("register");}} style={{background:"none",border:"none",cursor:"pointer",color:C.rust,fontWeight:700,fontSize:"0.78rem",padding:0}}>
            Crear cuenta aquí →
          </button>
        </div>
      </div>
    </div>
  );
}

// 
// PAGES
// 

function HomePage({navigate}){
  return(
    <div>
      {/* HERO */}
      <div className="hero-grid">
        <div style={{padding:"clamp(3rem,8vw,7rem) clamp(1.5rem,4vw,4rem) 4rem",display:"flex",flexDirection:"column",justifyContent:"center",background:C.paper}}>
          <div className="fu" style={{display:"flex",alignItems:"center",gap:8,marginBottom:22}}>
            <div style={{width:28,height:1,background:C.rust}}/>
            <span style={{fontSize:"0.7rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.rust}}>Revit & Architecture Academy</span>
          </div>
          <h1 className="fu1" style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(4rem,9vw,7rem)",lineHeight:.9,letterSpacing:"0.02em",color:C.ink,marginBottom:18}}>
            MASTER<br/><em style={{fontFamily:"'DM Serif Display',serif",color:C.rust,fontStyle:"italic"}}>THE</em><br/>CRAFT
          </h1>
          <p className="fu2" style={{fontSize:"0.95rem",lineHeight:1.8,color:C.slate,maxWidth:420,marginBottom:32,fontWeight:300}}>
            Desde tu primer muro en Revit hasta presentar tu diseño en realidad aumentada — FORMA es la plataforma para la próxima generación de arquitectos de Puerto Rico.
          </p>
          <div className="fu2" style={{display:"flex",gap:12,flexWrap:"wrap"}}>
            <button onClick={()=>navigate("register")} style={{background:C.rust,color:C.white,padding:"12px 28px",border:"none",cursor:"pointer",fontSize:"0.8rem",fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",transition:"background .2s",borderRadius:2}}
              onMouseEnter={e=>e.currentTarget.style.background=C.slate}
              onMouseLeave={e=>e.currentTarget.style.background=C.rust}>
              Create Account →
            </button>
            <button onClick={()=>navigate("signin")} style={{background:"transparent",color:C.slate,padding:"12px 24px",border:`1.5px solid ${C.bone}`,cursor:"pointer",fontSize:"0.8rem",fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase",transition:"all .2s",borderRadius:2}}
              onMouseEnter={e=>e.currentTarget.style.borderColor=C.slate}
              onMouseLeave={e=>e.currentTarget.style.borderColor=C.bone}>
              Sign In
            </button>
          </div>
        </div>
        {/* Blueprint panel */}
        <div className="hero-right" style={{background:C.slate,position:"relative",overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px)",backgroundSize:"48px 48px"}}/>
          <div style={{position:"absolute",width:1,height:"100%",left:"50%",background:"rgba(200,146,58,.12)"}}/>
          <div style={{position:"absolute",height:1,width:"100%",top:"50%",background:"rgba(200,146,58,.12)"}}/>
          {[70,90,50].map((sz,i)=>(
            <div key={i} style={{position:"absolute",width:`${sz}%`,height:`${sz}%`,borderRadius:"50%",border:`1px solid rgba(200,146,58,${[.3,.15,.4][i]})`,animation:`${i===0?"spin-rev":"spin-slow"} ${[20,30,15][i]}s linear infinite`}}/>
          ))}
          <div style={{position:"relative",zIndex:2,textAlign:"center"}}>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"9rem",lineHeight:1,color:"transparent",WebkitTextStroke:"1.5px rgba(200,146,58,.65)",letterSpacing:"0.05em"}}>F</div>
            <div style={{color:"rgba(255,255,255,.3)",fontSize:"0.63rem",letterSpacing:"0.2em",textTransform:"uppercase"}}>FORMA · REVIT ACADEMY</div>
          </div>
        </div>
      </div>

      {/* MARQUEE */}
      <div style={{background:C.rust,padding:"10px 0",overflow:"hidden",whiteSpace:"nowrap"}}>
        <div style={{display:"inline-flex",animation:"marquee 30s linear infinite"}}>
          {["CURSOS REVIT","·","AI CRÍTICO DE PROYECTOS","·","TITLE BLOCK GENERATOR","·","FAMILIAS EXCLUSIVAS","·","AR SITE VIEWER","·","BIM ASSISTANT","·","CURSOS REVIT","·","AI CRÍTICO DE PROYECTOS","·","TITLE BLOCK GENERATOR","·","FAMILIAS EXCLUSIVAS","·","AR SITE VIEWER","·","BIM ASSISTANT","·"].map((t,i)=>(
            <span key={i} style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1rem",letterSpacing:"0.14em",color:t==="·"?"rgba(255,255,255,.4)":"rgba(255,255,255,.9)",padding:"0 18px"}}>{t}</span>
          ))}
        </div>
      </div>

      {/* LEARNING TRACKS */}
      <div className="section-pad" style={{background:C.white}}>
        <div style={{marginBottom:40}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <div style={{width:20,height:1,background:C.rust}}/>
            <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.rust}}>Learning Tracks</span>
          </div>
          <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(2.5rem,5vw,4rem)",lineHeight:.95,color:C.ink}}>
            TRES CAMINOS,<br/><em style={{fontFamily:"'DM Serif Display',serif",color:C.rust,fontStyle:"italic"}}>UNA</em> META
          </h2>
        </div>
        <div className="course-grid" style={{background:C.bone}}>
          {[
            {id:"beginner",color:"#4caf82",bg:"#e8f4ea",label:"BEGINNER",title:"Fundamentos de Revit",
              desc:"Aprende la interfaz, lógica BIM, muros, puertas, ventanas, pisos, techos y exportación básica. Construyes un Estudio Compacto de 20'×20' desde cero.",
              meta:"4 módulos · 12 horas"},
            {id:"intermediate",color:C.gold,bg:"#fff3e0",label:"INTERMEDIO",title:"BIM y Documentación",
              desc:"Domina anotaciones, view templates, secciones, elevaciones, title blocks y exportación a PDF/DWG. Proyecto: Tiny House 600 sq ft.",
              meta:"4 semanas · 12 horas"},
            {id:"advanced",color:C.rust,bg:"#fce8e6",label:"AVANZADO",title:"Familias y Coordinación BIM",
              desc:"Familias paramétricas, automatización con Dynamo, coordinación multidisciplinaria, clash detection y model health profesional.",
              meta:"4 semanas · 12 horas"},
          ].map(c=>(
            <div key={c.id} style={{background:C.white,padding:"2.4rem 2rem",position:"relative",overflow:"hidden",display:"flex",flexDirection:"column"}}>
              <div style={{display:"inline-block",fontSize:"0.62rem",fontWeight:700,letterSpacing:"0.14em",textTransform:"uppercase",padding:"3px 10px",borderRadius:2,background:c.bg,color:c.color,marginBottom:14,alignSelf:"flex-start"}}>{c.label}</div>
              <h3 style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.35rem",lineHeight:1.2,marginBottom:10,color:C.ink}}>{c.title}</h3>
              <p style={{fontSize:"0.83rem",lineHeight:1.75,color:"#555",fontWeight:300,marginBottom:16,flex:1}}>{c.desc}</p>
              <div style={{borderTop:`1px solid ${C.bone}`,paddingTop:16,marginTop:"auto"}}>
                <div style={{fontSize:"0.72rem",color:C.mist,marginBottom:14}}>{c.meta}</div>
                <button onClick={()=>navigate("course",c.id)} style={{width:"100%",padding:"10px 0",background:"transparent",border:`1.5px solid ${c.color}`,color:c.color,cursor:"pointer",fontSize:"0.72rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"all .2s"}}
                  onMouseEnter={e=>{e.currentTarget.style.background=c.color;e.currentTarget.style.color="#fff"}}
                  onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color=c.color}}>
                  Más Información →
                </button>
              </div>
              <div style={{position:"absolute",bottom:0,left:0,right:0,height:3,background:c.color}}/>
            </div>
          ))}
        </div>
      </div>

      {/* AI SECTION */}
      <div className="section-pad" style={{background:C.slate,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",right:"-2rem",top:"50%",transform:"translateY(-50%)",fontFamily:"'Bebas Neue',sans-serif",fontSize:"28vw",color:"rgba(255,255,255,.02)",lineHeight:1,pointerEvents:"none",userSelect:"none"}}>AI</div>
        <div style={{position:"relative",zIndex:2}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <div style={{width:20,height:1,background:C.gold}}/>
            <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.gold}}>Powered by AI</span>
          </div>
          <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(2.5rem,5vw,4rem)",lineHeight:.95,color:C.white,marginBottom:40}}>
            TU PROFESOR<br/><em style={{fontFamily:"'DM Serif Display',serif",color:C.rust,fontStyle:"italic"}}>DIGITAL</em>
          </h2>
          <div className="ai-grid" style={{background:"rgba(255,255,255,.06)"}}>
            {[
              {n:"01",title:"AI Assistant",desc:"Pregunta sobre Revit, BIM o el Código IBC. Errores, mejores prácticas y referencias de código — disponible 24/7.",tag:"Revit + IBC",featured:true,action:()=>navigate("ai-assistant"),
                img:"https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=400&q=80",imgAlt:"AI chat"},
              {n:"02",title:"Critique Board",desc:"Sube tus planos o renders. AI y profesores analizan jerarquía espacial, circulación y composición.",tag:"Subir y Analizar",featured:false,action:()=>navigate("critique-board"),
                img:"https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=80",imgAlt:"Architecture plans"},
              {n:"03",title:"Comunidad",desc:"Foro de discusión para Revit, IBC y proyectos. Haz preguntas, comparte proyectos y aprende de otros.",tag:"Reddit-Style",featured:false,action:()=>navigate("community"),
                img:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80",imgAlt:"Blueprint"},
              {n:"04",title:"AR Site Viewer",desc:"Sube tu modelo Revit, ve al terreno, abre la cámara y ve el edificio superpuesto a escala real en tu sitio.",tag:"Próximamente",featured:false,action:()=>navigate("siteviewer"),
                img:"https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&q=80",imgAlt:"AR"},
            ].map(f=>(
              <div key={f.n} onClick={f.action} style={{background:f.featured?C.rust:C.slate,border:`1px solid ${f.featured?"transparent":"rgba(255,255,255,.06)"}`,overflow:"hidden",transition:"background .2s",cursor:"pointer"}}
                onMouseEnter={e=>{if(!f.featured)e.currentTarget.style.background="rgba(255,255,255,.04)"}}
                onMouseLeave={e=>{if(!f.featured)e.currentTarget.style.background=C.slate}}>
                <div style={{height:160,overflow:"hidden",position:"relative"}}>
                  <img src={f.img} alt={f.imgAlt} style={{width:"100%",height:"100%",objectFit:"cover",opacity:f.featured?.5:.3,filter:"grayscale(40%)"}} onError={e=>e.currentTarget.style.display="none"}/>
                  <div style={{position:"absolute",inset:0,background:f.featured?"rgba(193,74,47,.4)":"rgba(42,50,64,.6)"}}/>
                  <div style={{position:"absolute",top:14,left:16,fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:`rgba(255,255,255,${f.featured?".35":".2"})`,lineHeight:1}}>{f.n}</div>
                </div>
                <div style={{padding:"1.6rem 1.8rem"}}>
                  <h3 style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.25rem",color:"#fff",marginBottom:8}}>{f.title}</h3>
                  <p style={{fontSize:"0.83rem",lineHeight:1.75,color:`rgba(255,255,255,${f.featured?.82:.45})`,marginBottom:14,fontWeight:300}}>{f.desc}</p>
                  <span style={{display:"inline-block",fontSize:"0.62rem",letterSpacing:"0.12em",textTransform:"uppercase",padding:"3px 8px",borderRadius:2,background:f.featured?"rgba(0,0,0,.2)":"rgba(200,146,58,.15)",color:f.featured?"rgba(255,255,255,.75)":C.gold}}>{f.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MEMBERSHIP TEASER */}
      <div className="section-pad" style={{background:C.bone}} id="pricing">
        <div style={{marginBottom:40}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <div style={{width:20,height:1,background:C.rust}}/>
            <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.rust}}>Membresía</span>
          </div>
          <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(2.5rem,5vw,4rem)",lineHeight:.95,color:C.ink}}>
            ACCESO<br/><em style={{fontFamily:"'DM Serif Display',serif",color:C.rust,fontStyle:"italic"}}>COMPLETO</em>
          </h2>
        </div>
        <div className="compare-grid" style={{background:C.ink,borderRadius:4,padding:"2.4rem 2.8rem",marginBottom:3}}>
          <div>
            <div style={{display:"inline-block",fontSize:"0.62rem",fontWeight:700,letterSpacing:"0.14em",textTransform:"uppercase",padding:"3px 10px",borderRadius:2,background:C.gold+"22",color:C.gold,marginBottom:14}}>MEMBRESÍA DIGITAL</div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.8rem",color:"#fff",lineHeight:1.1,marginBottom:12}}>Todas las herramientas de FORMA en un solo lugar</div>
            <p style={{fontSize:"0.86rem",color:"rgba(255,255,255,.5)",fontWeight:300,lineHeight:1.75,marginBottom:20,maxWidth:400}}>Accede a los AI Tools exclusivos, la librería de familias, title blocks descargables y el AR Site Viewer desde cualquier dispositivo.</p>
            <button onClick={()=>navigate("pricing-membership")} style={{padding:"11px 28px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.78rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"background .2s"}}
              onMouseEnter={e=>e.currentTarget.style.background=C.gold} onMouseLeave={e=>e.currentTarget.style.background=C.rust}>
              Más Información →
            </button>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {["Revit AI Assistant 24/7","Title Blocks descargables (.rfa)","Librería de familias exclusivas","AR Site Viewer","Acceso inmediato · Sin contratos"].map((f,i)=>(
              <div key={i} style={{display:"flex",gap:10,alignItems:"center"}}>
                <span style={{color:C.gold,flexShrink:0}}>—</span>
                <span style={{fontSize:"0.83rem",color:"rgba(255,255,255,.65)"}}>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* QUOTE */}
      <div style={{background:C.rust,padding:"4rem",textAlign:"center"}}>
        <p style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(1.4rem,2.5vw,2.2rem)",fontStyle:"italic",color:"rgba(255,255,255,.95)",maxWidth:700,margin:"0 auto 18px",lineHeight:1.5}}>
          "Después de un mes en FORMA, navegaba Revit más rápido que estudiantes que llevaban un año aprendiendo solos."
        </p>
        <p style={{fontSize:"0.74rem",letterSpacing:"0.14em",textTransform:"uppercase",color:"rgba(255,255,255,.55)"}}>Estudiante · Track Intermedio</p>
      </div>
    </div>
  );
}

// ─── SIGN IN PAGE ──────────────────────────────────────────────
function SignInPage({navigate}){
  const [form, setForm] = useState({email:"", password:""});
  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  return(
    <div style={{minHeight:"calc(100vh - 120px)",display:"flex",alignItems:"center",justifyContent:"center",background:C.paper,padding:"2rem"}}>
      <div style={{width:"100%",maxWidth:420}}>
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.4rem",letterSpacing:"0.1em",color:C.ink}}>FOR<span style={{color:C.rust}}>M</span>A</div>
          <div style={{fontSize:"0.68rem",color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase",marginTop:2}}>Academia de Arquitectura</div>
        </div>
        <div style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"2.4rem 2.6rem"}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.6rem",color:C.ink,marginBottom:6}}>INICIAR SESIÓN</div>
          <p style={{fontSize:"0.78rem",color:C.mist,marginBottom:24,fontWeight:300}}>Bienvenido de vuelta. Ingresa tus credenciales para continuar.</p>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:".72rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:C.slate,marginBottom:5}}>Correo Electrónico</label>
            <input className="tb-input" type="email" value={form.email} onChange={e=>set("email",e.target.value)} placeholder="correo@ejemplo.com"/>
          </div>
          <div style={{marginBottom:8}}>
            <label style={{display:"block",fontSize:".72rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:C.slate,marginBottom:5}}>Contraseña</label>
            <input className="tb-input" type="password" value={form.password} onChange={e=>set("password",e.target.value)} placeholder="••••••••"/>
          </div>
          <div style={{textAlign:"right",marginBottom:24}}>
            <button style={{background:"none",border:"none",cursor:"pointer",fontSize:"0.74rem",color:C.mist,padding:0}}>¿Olvidaste tu contraseña?</button>
          </div>
          <button style={{width:"100%",padding:"12px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.84rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"background .2s"}}
            onMouseEnter={e=>e.currentTarget.style.background=C.slate}
            onMouseLeave={e=>e.currentTarget.style.background=C.rust}>
            Entrar →
          </button>
          <div style={{textAlign:"center",marginTop:20,paddingTop:18,borderTop:`1px solid ${C.bone}`,fontSize:"0.78rem",color:C.mist}}>
            ¿No tienes cuenta?{" "}
            <button onClick={()=>navigate("register")} style={{background:"none",border:"none",cursor:"pointer",color:C.rust,fontWeight:700,fontSize:"0.78rem",padding:0}}>
              Crear cuenta →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── REGISTER PAGE ─────────────────────────────────────────────
function RegisterPage({navigate}){
  const [form, setForm] = useState({
    firstName:"", lastName:"", company:"", role:"",
    phone:"", email:"", password:"", confirm:"", country:"Puerto Rico", terms:false
  });
  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if(!form.firstName.trim()) e.firstName = "Requerido";
    if(!form.lastName.trim())  e.lastName  = "Requerido";
    if(!form.email.trim())     e.email     = "Requerido";
    if(!form.password)         e.password  = "Requerido";
    if(form.password !== form.confirm) e.confirm = "Las contraseñas no coinciden";
    if(!form.terms)            e.terms     = "Debes aceptar los términos";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if(Object.keys(e).length){ setErrors(e); return; }
    setSubmitted(true);
  };

  const Field = ({k, label, type="text", placeholder, half=false}) => (
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      <label style={{fontSize:".72rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:errors[k]?C.rust:C.slate}}>{label}{errors[k]&&<span style={{fontWeight:400,textTransform:"none",letterSpacing:0,marginLeft:6,color:C.rust}}>— {errors[k]}</span>}</label>
      <input className="tb-input" type={type} value={form[k]} onChange={e=>set(k,e.target.value)}
        placeholder={placeholder}
        style={{borderColor:errors[k]?C.rust:undefined}}
        onFocus={()=>setErrors(p=>({...p,[k]:undefined}))}/>
    </div>
  );

  if(submitted){
    return(
      <div style={{minHeight:"calc(100vh - 120px)",display:"flex",alignItems:"center",justifyContent:"center",background:C.paper,padding:"2rem"}}>
        <div style={{width:"100%",maxWidth:480,textAlign:"center"}}>
          <div style={{width:64,height:64,borderRadius:"50%",background:"#4caf82",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px",fontSize:"1.6rem",color:"#fff",fontWeight:700}}>✓</div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.4rem",color:C.ink,marginBottom:8}}>CUENTA CREADA</div>
          <p style={{fontSize:"0.88rem",color:C.mist,lineHeight:1.75,marginBottom:28,fontWeight:300}}>
            Bienvenido a FORMA, <strong>{form.firstName}</strong>. Te enviamos un correo de confirmación a <strong>{form.email}</strong>.<br/>Revisa tu bandeja de entrada para activar tu cuenta.
          </p>
          <button onClick={()=>navigate("home")} style={{padding:"12px 32px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.82rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"background .2s"}}
            onMouseEnter={e=>e.currentTarget.style.background=C.slate}
            onMouseLeave={e=>e.currentTarget.style.background=C.rust}>
            Ir al Inicio →
          </button>
        </div>
      </div>
    );
  }

  return(
    <div style={{background:C.paper,padding:"3rem clamp(1rem,4vw,3rem)"}}>
      <div style={{maxWidth:680,margin:"0 auto"}}>
        {/* Header */}
        <div style={{textAlign:"center",marginBottom:36}}>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.4rem",letterSpacing:"0.1em",color:C.ink}}>FOR<span style={{color:C.rust}}>M</span>A</div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.8rem",color:C.ink,marginTop:4}}>CREAR CUENTA</div>
          <p style={{fontSize:"0.82rem",color:C.mist,marginTop:6,fontWeight:300}}>Completa el formulario para acceder a la plataforma.</p>
        </div>

        <div style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"2.4rem 2.8rem"}}>

          {/* SECCIÓN — INFORMACIÓN PERSONAL */}
          <div style={{fontSize:"0.68rem",fontWeight:700,color:C.rust,letterSpacing:"0.14em",textTransform:"uppercase",paddingBottom:10,borderBottom:`2px solid ${C.rust}`,marginBottom:20}}>Información Personal</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
            <Field k="firstName" label="Nombre *" placeholder="Tu nombre"/>
            <Field k="lastName"  label="Apellido *" placeholder="Tu apellido"/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:24}}>
            <Field k="phone" label="Teléfono" placeholder="(787) 555-0000"/>
            <Field k="email" label="Correo Electrónico *" type="email" placeholder="correo@ejemplo.com"/>
          </div>

          {/* SECCIÓN — INFORMACIÓN PROFESIONAL */}
          <div style={{fontSize:"0.68rem",fontWeight:700,color:C.rust,letterSpacing:"0.14em",textTransform:"uppercase",paddingBottom:10,borderBottom:`2px solid ${C.rust}`,marginBottom:20}}>Información Profesional</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
            <Field k="company" label="Firma / Empresa" placeholder="García & Asociados, AIA"/>
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              <label style={{fontSize:".72rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:C.slate}}>Rol Profesional</label>
              <select className="tb-select" value={form.role} onChange={e=>set("role",e.target.value)}>
                <option value="">Seleccionar...</option>
                {["Arquitecto Licenciado","Estudiante de Arquitectura","Diseñador","Dibujante / CAD","Gerente de Proyectos","Contratista","Otro"].map(r=><option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:24}}>
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              <label style={{fontSize:".72rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:C.slate}}>País / Región</label>
              <select className="tb-select" value={form.country} onChange={e=>set("country",e.target.value)}>
                {["Puerto Rico","Estados Unidos","República Dominicana","México","Colombia","Venezuela","España","Otro"].map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              <label style={{fontSize:".72rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:C.slate}}>¿Cómo nos conociste?</label>
              <select className="tb-select" value={form.source||""} onChange={e=>set("source",e.target.value)}>
                <option value="">Seleccionar...</option>
                {["Instagram","LinkedIn","Recomendación de un colega","Google","CAAPPR","Evento / Conferencia","Otro"].map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* SECCIÓN — ACCESO */}
          <div style={{fontSize:"0.68rem",fontWeight:700,color:C.rust,letterSpacing:"0.14em",textTransform:"uppercase",paddingBottom:10,borderBottom:`2px solid ${C.rust}`,marginBottom:20}}>Acceso</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:24}}>
            <Field k="password" label="Contraseña *" type="password" placeholder="Mínimo 8 caracteres"/>
            <Field k="confirm"  label="Confirmar Contraseña *" type="password" placeholder="Repetir contraseña"/>
          </div>

          {/* TÉRMINOS */}
          <div style={{display:"flex",gap:10,alignItems:"flex-start",marginBottom:28,padding:"14px 16px",background:errors.terms?"#fce8e6":C.light,border:`1px solid ${errors.terms?C.rust:C.bone}`,borderRadius:3,cursor:"pointer"}} onClick={()=>set("terms",!form.terms)}>
            <div style={{width:20,height:20,borderRadius:3,border:`2px solid ${form.terms?"#4caf82":errors.terms?C.rust:C.bone}`,background:form.terms?"#4caf82":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1,transition:"all .2s"}}>
              {form.terms&&<span style={{color:"#fff",fontSize:"0.7rem",fontWeight:700}}>✓</span>}
            </div>
            <span style={{fontSize:"0.78rem",color:C.slate,lineHeight:1.6}}>
              Acepto los <button style={{background:"none",border:"none",cursor:"pointer",color:C.rust,fontWeight:700,fontSize:"0.78rem",padding:0,textDecoration:"underline"}}>Términos de Uso</button> y la <button style={{background:"none",border:"none",cursor:"pointer",color:C.rust,fontWeight:700,fontSize:"0.78rem",padding:0,textDecoration:"underline"}}>Política de Privacidad</button> de FORMA Academia.
            </span>
          </div>

          <button onClick={handleSubmit} style={{width:"100%",padding:"14px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.88rem",fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",borderRadius:2,transition:"background .2s"}}
            onMouseEnter={e=>e.currentTarget.style.background=C.slate}
            onMouseLeave={e=>e.currentTarget.style.background=C.rust}>
            Crear Cuenta →
          </button>

          <div style={{textAlign:"center",marginTop:20,paddingTop:18,borderTop:`1px solid ${C.bone}`,fontSize:"0.78rem",color:C.mist}}>
            ¿Ya tienes una cuenta?{" "}
            <button onClick={()=>navigate("signin")} style={{background:"none",border:"none",cursor:"pointer",color:C.rust,fontWeight:700,fontSize:"0.78rem",padding:0}}>
              Iniciar sesión →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PRICING SUB-PAGES ─────────────────────────────────────────

function PricingMembershipPage({navigate}){
  return(
    <PageLayout maxWidth={860}>
      <div style={{borderLeft:`4px solid ${C.gold}`,paddingLeft:20,marginBottom:36}}>
        <div style={{fontSize:"0.68rem",fontWeight:700,color:C.gold,letterSpacing:"0.16em",textTransform:"uppercase",marginBottom:6}}>Membresía Digital</div>
        <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(2.8rem,5vw,4.5rem)",lineHeight:.92,color:C.ink,marginBottom:8}}>
          ACCESO<br/><em style={{fontFamily:"'DM Serif Display',serif",color:C.rust,fontStyle:"italic"}}>COMPLETO</em>
        </h1>
        <p style={{fontSize:"0.9rem",color:C.mist,fontWeight:300,lineHeight:1.7,maxWidth:520}}>Todas las herramientas de FORMA disponibles desde cualquier dispositivo, sin contratos ni compromisos.</p>
      </div>

      {/* PRICE CARD */}
      <div style={{background:C.ink,borderRadius:4,padding:"2.4rem 2.8rem",marginBottom:3,display:"grid",gridTemplateColumns:"1fr 1fr",gap:32,alignItems:"center"}}>
        <div>
          <div style={{display:"flex",alignItems:"baseline",gap:8,marginBottom:6}}>
            <span style={{fontFamily:"'DM Serif Display',serif",fontSize:"4rem",color:"#fff",lineHeight:1}}>$10</span>
            <span style={{fontSize:"0.9rem",color:C.mist}}>/mes</span>
          </div>
          <div style={{fontSize:"0.76rem",color:"rgba(255,255,255,.35)",marginBottom:24}}>Cancela cuando quieras · Sin cargos ocultos</div>
          <button style={{padding:"13px 32px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.82rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"background .2s",width:"100%"}}
            onMouseEnter={e=>e.currentTarget.style.background=C.gold} onMouseLeave={e=>e.currentTarget.style.background=C.rust}>
            Comenzar Ahora →
          </button>
          <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.25)",marginTop:10,textAlign:"center"}}>Acceso inmediato tras el pago</div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {[
            {label:"Revit AI Assistant",desc:"Chat 24/7 especializado en Revit"},
            {label:"Title Blocks (.rfa)",desc:"Descarga directa a Revit"},
            {label:"Librería de Familias",desc:"Familias exclusivas para PR"},
            {label:"AR Site Viewer",desc:"Visualización en realidad aumentada"},
            {label:"Acceso inmediato",desc:"Sin contratos ni períodos mínimos"},
          ].map((f,i)=>(
            <div key={i} style={{display:"flex",gap:12,alignItems:"flex-start"}}>
              <span style={{color:C.gold,flexShrink:0,marginTop:1}}>—</span>
              <div>
                <div style={{fontSize:"0.82rem",color:"rgba(255,255,255,.85)",fontWeight:600}}>{f.label}</div>
                <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.35)"}}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* QUOTE */}
      <div style={{background:C.rust,borderRadius:4,padding:"2.8rem",textAlign:"center",marginTop:3}}>
        <p style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(1.2rem,2.5vw,1.8rem)",fontStyle:"italic",color:"rgba(255,255,255,.95)",maxWidth:560,margin:"0 auto 14px",lineHeight:1.5}}>
          "Después de un mes en FORMA, navegaba Revit más rápido que estudiantes que llevaban un año aprendiendo solos."
        </p>
        <p style={{fontSize:"0.74rem",letterSpacing:"0.14em",textTransform:"uppercase",color:"rgba(255,255,255,.55)"}}>Estudiante · Track Intermedio</p>
      </div>
    </PageLayout>
  );
}

function PricingCoursesPage({navigate}){
  return(
    <PageLayout>
      <div style={{borderLeft:`4px solid ${C.rust}`,paddingLeft:20,marginBottom:36}}>
        <div style={{fontSize:"0.68rem",fontWeight:700,color:C.rust,letterSpacing:"0.16em",textTransform:"uppercase",marginBottom:6}}>Cursos Escritos</div>
        <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(2.8rem,5vw,4.5rem)",lineHeight:.92,color:C.ink,marginBottom:8}}>
          APRENDE A TU<br/><em style={{fontFamily:"'DM Serif Display',serif",color:C.rust,fontStyle:"italic"}}>RITMO</em>
        </h1>
        <p style={{fontSize:"0.9rem",color:C.mist,fontWeight:300,lineHeight:1.7,maxWidth:520}}>Cursos escritos con ejercicios prácticos, archivos .rvt descargables y acceso de por vida. Pago único, sin suscripción.</p>
      </div>

      <div className="course-grid" style={{background:C.bone,marginBottom:3}}>
        {[
          {id:"beginner",color:"#4caf82",bg:"#e8f4ea",label:"BEGINNER",title:"Fundamentos de Revit",
            price:"$30",duration:"4 módulos · 12 horas",project:"Estudio Compacto 20'×20'",
            includes:["4 módulos escritos completos","Archivos .rvt de práctica por módulo","Ejercicios guiados con checklist","Acceso de por vida · Sin suscripción"]},
          {id:"intermediate",color:C.gold,bg:"#fff3e0",label:"INTERMEDIO",title:"BIM y Documentación",
            price:"$40",duration:"4 semanas · 12 horas",project:"Tiny House 600 sq ft",
            includes:["4 módulos escritos completos","2 ejercicios integradores","Archivos .rvt del proyecto completo","Acceso de por vida · Sin suscripción"]},
          {id:"advanced",color:C.rust,bg:"#fce8e6",label:"AVANZADO",title:"Familias y Coordinación BIM",
            price:"$50",duration:"4 semanas · 12 horas",project:"Edificio Multifamiliar",
            includes:["4 módulos escritos completos","Scripts Dynamo incluidos","Familias .rfa de práctica","Acceso de por vida · Sin suscripción"]},
        ].map(c=>(
          <div key={c.id} style={{background:C.white,padding:"2.4rem 2rem",position:"relative",overflow:"hidden",display:"flex",flexDirection:"column"}}>
            <div style={{display:"inline-block",fontSize:"0.62rem",fontWeight:700,letterSpacing:"0.14em",textTransform:"uppercase",padding:"3px 10px",borderRadius:2,background:c.bg,color:c.color,marginBottom:14,alignSelf:"flex-start"}}>{c.label}</div>
            <h3 style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.3rem",lineHeight:1.2,marginBottom:6,color:C.ink}}>{c.title}</h3>
            <div style={{fontSize:"0.72rem",color:C.mist,marginBottom:14}}>{c.duration} · Proyecto: {c.project}</div>
            <div style={{flex:1,marginBottom:20}}>
              {c.includes.map((f,i)=>(
                <div key={i} style={{display:"flex",gap:8,fontSize:"0.78rem",color:C.slate,padding:"4px 0",borderBottom:i<c.includes.length-1?`1px solid ${C.bone}`:"none"}}>
                  <span style={{color:c.color,flexShrink:0}}>—</span><span>{f}</span>
                </div>
              ))}
            </div>
            <div style={{borderTop:`2px solid ${c.color}`,paddingTop:16,marginTop:"auto"}}>
              <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:12}}>
                <span style={{fontFamily:"'DM Serif Display',serif",fontSize:"2.4rem",color:C.ink,lineHeight:1}}>{c.price}</span>
                <span style={{fontSize:"0.76rem",color:C.mist}}>pago único</span>
              </div>
              <button onClick={()=>navigate("buy",c.id)} style={{width:"100%",padding:"10px 0",background:c.color,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.74rem",fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",borderRadius:2,transition:"opacity .2s"}}
                onMouseEnter={e=>e.currentTarget.style.opacity=".8"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                Comprar Ahora
              </button>
            </div>
            <div style={{position:"absolute",bottom:0,left:0,right:0,height:3,background:c.color}}/>
          </div>
        ))}
      </div>

      <div style={{background:C.light,border:`1px solid ${C.bone}`,borderRadius:4,padding:"16px 20px",display:"flex",gap:12,alignItems:"center"}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:C.gold,flexShrink:0}}/>
        <span style={{fontSize:"0.82rem",color:C.slate}}>¿Prefieres aprender con un instructor? <button onClick={()=>navigate("pricing-instructor")} style={{background:"none",border:"none",cursor:"pointer",color:C.rust,fontWeight:700,fontSize:"0.82rem",padding:0,textDecoration:"underline"}}>Ver clases personalizadas →</button></span>
      </div>
    </PageLayout>
  );
}

function PricingInstructorPage({navigate}){
  return(
    <PageLayout>
      <div style={{borderLeft:`4px solid ${C.slate}`,paddingLeft:20,marginBottom:36}}>
        <div style={{fontSize:"0.68rem",fontWeight:700,color:C.slate,letterSpacing:"0.16em",textTransform:"uppercase",marginBottom:6}}>Con Instructor</div>
        <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(2.8rem,5vw,4.5rem)",lineHeight:.92,color:C.ink,marginBottom:8}}>
          CLASES<br/><em style={{fontFamily:"'DM Serif Display',serif",color:C.rust,fontStyle:"italic"}}>PERSONALIZADAS</em>
        </h1>
        <p style={{fontSize:"0.9rem",color:C.mist,fontWeight:300,lineHeight:1.7,maxWidth:520}}>Aprende con instructor dedicado — en persona en Puerto Rico o por video chat. 4 sesiones de 3 horas cada una.</p>
      </div>

      <div style={{background:C.slate,borderRadius:4,padding:"2rem 2.4rem 0",marginBottom:3}}>
        <div className="instructor-card" style={{background:"rgba(255,255,255,.04)"}}>
          {[
            {level:"BEGINNER",price:"$250",color:"#4caf82",includes:["4 sesiones de 3 hrs","En persona o video chat","Proyecto: Estudio Compacto","Archivos .rvt del proyecto","Certificado de completación"]},
            {level:"INTERMEDIO",price:"$350",color:C.gold,includes:["4 sesiones de 3 hrs","En persona o video chat","Proyecto: Tiny House 600 sqft","Ejercicios prácticos","Certificado + carta de recomendación"]},
            {level:"AVANZADO",price:"$450",color:C.rust,includes:["4 sesiones de 3 hrs","En persona o video chat","Edificio multifamiliar","Families + Dynamo","Certificado + carta de recomendación"]},
            {level:"CONSULTORÍA",price:"Cotizar",color:"#9b59b6",includes:["Para firmas de arquitectura","Evaluación BIM de tu oficina","Entrenamientos grupales","Auditoría de modelos existentes","Soporte continuo mensual"]},
          ].map((c,i)=>(
            <div key={i} style={{padding:"2rem 1.6rem",background:"rgba(255,255,255,.03)",borderTop:`3px solid ${c.color}`,display:"flex",flexDirection:"column"}}>
              <div style={{fontSize:"0.65rem",fontWeight:700,color:c.color,letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:6}}>{c.level}</div>
              <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2rem",color:"#fff",marginBottom:14}}>{c.price}</div>
              <div style={{flex:1}}>
                {c.includes.map((f,j)=>(
                  <div key={j} style={{display:"flex",gap:8,fontSize:"0.78rem",color:"rgba(255,255,255,.5)",padding:"4px 0",lineHeight:1.5}}>
                    <span style={{color:c.color,flexShrink:0}}>—</span><span>{f}</span>
                  </div>
                ))}
              </div>
              <button style={{width:"100%",marginTop:16,padding:"9px 0",background:"transparent",border:`1px solid ${c.color}44`,color:c.color,cursor:"pointer",fontSize:"0.72rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"all .2s"}}
                onMouseEnter={e=>{e.currentTarget.style.background=c.color;e.currentTarget.style.color="#fff"}}
                onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color=c.color}}>
                {c.price==="Cotizar"?"Contáctanos":"Reservar"}
              </button>
            </div>
          ))}
        </div>
        <div style={{padding:"1.6rem 0",borderTop:"1px solid rgba(255,255,255,.08)"}}>
          <p style={{fontSize:"0.78rem",color:"rgba(255,255,255,.35)",margin:0}}>Las clases se coordinan por correo o WhatsApp. Disponibilidad sujeta a agenda del instructor.</p>
        </div>
      </div>

      <div style={{background:C.light,border:`1px solid ${C.bone}`,borderRadius:4,padding:"16px 20px",marginTop:3,display:"flex",gap:12,alignItems:"center"}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:C.rust,flexShrink:0}}/>
        <span style={{fontSize:"0.82rem",color:C.slate}}>¿Solo necesitas el material escrito? <button onClick={()=>navigate("pricing-courses")} style={{background:"none",border:"none",cursor:"pointer",color:C.rust,fontWeight:700,fontSize:"0.82rem",padding:0,textDecoration:"underline"}}>Ver cursos escritos →</button></span>
      </div>
    </PageLayout>
  );
}

function PricingPage({navigate}){
  return(
    <PageLayout>
      {/* HEADER */}
      <div style={{marginBottom:40}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
          <div style={{width:20,height:1,background:C.rust}}/>
          <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.rust}}>Precios</span>
        </div>
        <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(2.8rem,5vw,4.5rem)",lineHeight:.92,color:C.ink,marginBottom:8}}>
          ELIGE TU<br/><em style={{fontFamily:"'DM Serif Display',serif",color:C.rust,fontStyle:"italic"}}>CAMINO</em>
        </h1>
        <p style={{fontSize:"0.9rem",color:C.mist,fontWeight:300,lineHeight:1.7,maxWidth:520}}>Tres formas de aprender Revit con FORMA. Elige la que mejor se adapte a ti.</p>
      </div>

      {/* ── SECCIÓN 1: MEMBRESÍA ── */}
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
        <div style={{width:16,height:1,background:C.gold}}/>
        <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.16em",textTransform:"uppercase",color:C.gold}}>Membresía Digital</span>
      </div>
      <div style={{background:C.ink,borderRadius:4,padding:"2.4rem 2.8rem",marginBottom:3,display:"grid",gridTemplateColumns:"1fr 1fr",gap:32,alignItems:"center"}}>
        <div>
          <div style={{display:"inline-block",fontSize:"0.62rem",fontWeight:700,letterSpacing:"0.14em",textTransform:"uppercase",padding:"3px 10px",borderRadius:2,background:C.gold+"22",color:C.gold,marginBottom:14}}>MEMBRESÍA DIGITAL</div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.8rem",color:"#fff",lineHeight:1.1,marginBottom:10}}>Acceso Completo a la Plataforma</div>
          <div style={{display:"flex",alignItems:"baseline",gap:8,marginBottom:4}}>
            <span style={{fontFamily:"'DM Serif Display',serif",fontSize:"3.8rem",color:"#fff",lineHeight:1}}>$10</span>
            <span style={{fontSize:"0.85rem",color:C.mist}}>/mes · cancela cuando quieras</span>
          </div>
          <div style={{fontSize:"0.76rem",color:"rgba(255,255,255,.3)",marginBottom:22}}>Acceso inmediato · Sin contratos</div>
          <button style={{padding:"12px 32px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.8rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"background .2s"}}
            onMouseEnter={e=>e.currentTarget.style.background=C.gold} onMouseLeave={e=>e.currentTarget.style.background=C.rust}>
            Comenzar Ahora →
          </button>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {[
            {label:"Revit AI Assistant 24/7",desc:"Chat especializado en Revit, siempre disponible"},
            {label:"Title Blocks (.rfa)",desc:"Descarga directa, listos para cargar en Revit"},
            {label:"Librería de Familias",desc:"Familias exclusivas para arquitectura en PR"},
            {label:"AR Site Viewer",desc:"Ve tu modelo en realidad aumentada en el sitio"},
            {label:"Acceso inmediato",desc:"Sin períodos mínimos ni cargos ocultos"},
          ].map((f,i)=>(
            <div key={i} style={{display:"flex",gap:12,alignItems:"flex-start"}}>
              <span style={{color:C.gold,flexShrink:0,marginTop:2}}>—</span>
              <div>
                <div style={{fontSize:"0.82rem",fontWeight:600,color:"rgba(255,255,255,.85)"}}>{f.label}</div>
                <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.35)"}}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SECCIÓN 2: CURSOS ESCRITOS ── */}
      <div style={{display:"flex",alignItems:"center",gap:8,margin:"36px 0 16px"}}>
        <div style={{width:16,height:1,background:C.rust}}/>
        <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.16em",textTransform:"uppercase",color:C.rust}}>Cursos Escritos</span>
        <span style={{fontSize:"0.72rem",color:C.mist,marginLeft:4}}>— Pago único · Acceso de por vida</span>
      </div>
      <div className="course-grid" style={{background:C.bone,marginBottom:3}}>
        {[
          {id:"beginner",color:"#4caf82",bg:"#e8f4ea",label:"BEGINNER",title:"Fundamentos de Revit",
            price:"$30",duration:"4 módulos · 12 horas",project:"Estudio Compacto 20'×20'",
            includes:["4 módulos escritos completos","Archivos .rvt de práctica","Ejercicios con checklist","Acceso de por vida"]},
          {id:"intermediate",color:C.gold,bg:"#fff3e0",label:"INTERMEDIO",title:"BIM y Documentación",
            price:"$40",duration:"4 semanas · 12 horas",project:"Tiny House 600 sq ft",
            includes:["4 módulos escritos completos","2 ejercicios integradores","Archivos .rvt del proyecto","Acceso de por vida"]},
          {id:"advanced",color:C.rust,bg:"#fce8e6",label:"AVANZADO",title:"Familias y Coordinación BIM",
            price:"$50",duration:"4 semanas · 12 horas",project:"Edificio Multifamiliar",
            includes:["4 módulos escritos completos","Scripts Dynamo incluidos","Familias .rfa de práctica","Acceso de por vida"]},
        ].map(c=>(
          <div key={c.id} style={{background:C.white,padding:"2.2rem 2rem",position:"relative",overflow:"hidden",display:"flex",flexDirection:"column"}}>
            <div style={{display:"inline-block",fontSize:"0.62rem",fontWeight:700,letterSpacing:"0.14em",textTransform:"uppercase",padding:"3px 10px",borderRadius:2,background:c.bg,color:c.color,marginBottom:12,alignSelf:"flex-start"}}>{c.label}</div>
            <h3 style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.25rem",lineHeight:1.2,marginBottom:4,color:C.ink}}>{c.title}</h3>
            <div style={{fontSize:"0.7rem",color:C.mist,marginBottom:14}}>{c.duration} · {c.project}</div>
            <div style={{flex:1,marginBottom:18}}>
              {c.includes.map((f,i)=>(
                <div key={i} style={{display:"flex",gap:8,fontSize:"0.76rem",color:C.slate,padding:"3px 0",borderBottom:i<c.includes.length-1?`1px solid ${C.bone}`:"none"}}>
                  <span style={{color:c.color,flexShrink:0}}>—</span><span>{f}</span>
                </div>
              ))}
            </div>
            <div style={{borderTop:`2px solid ${c.color}`,paddingTop:14}}>
              <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:12}}>
                <span style={{fontFamily:"'DM Serif Display',serif",fontSize:"2.4rem",color:C.ink,lineHeight:1}}>{c.price}</span>
                <span style={{fontSize:"0.74rem",color:C.mist}}>pago único</span>
              </div>
              <button onClick={()=>navigate("buy",c.id)} style={{width:"100%",padding:"10px 0",background:c.color,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.74rem",fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",borderRadius:2,transition:"opacity .2s"}}
                onMouseEnter={e=>e.currentTarget.style.opacity=".8"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                Comprar Ahora
              </button>
            </div>
            <div style={{position:"absolute",bottom:0,left:0,right:0,height:3,background:c.color}}/>
          </div>
        ))}
      </div>

      {/* ── SECCIÓN 3: CON INSTRUCTOR ── */}
      <div style={{display:"flex",alignItems:"center",gap:8,margin:"36px 0 16px"}}>
        <div style={{width:16,height:1,background:C.slate}}/>
        <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.16em",textTransform:"uppercase",color:C.slate}}>Clases con Instructor</span>
        <span style={{fontSize:"0.72rem",color:C.mist,marginLeft:4}}>— En persona o video chat · Puerto Rico</span>
      </div>
      <div style={{background:C.slate,borderRadius:4,padding:"2rem 2.4rem 0",marginBottom:3}}>
        <p style={{fontSize:"0.86rem",color:"rgba(255,255,255,.45)",marginBottom:24,fontWeight:300,maxWidth:600}}>Aprende con instructor dedicado. 4 sesiones de 3 horas cada una, con proyecto completo y certificado.</p>
        <div className="instructor-card" style={{background:"rgba(255,255,255,.04)"}}>
          {[
            {level:"BEGINNER",price:"$250",color:"#4caf82",includes:["4 sesiones de 3 hrs","En persona o video chat","Proyecto: Estudio Compacto","Archivos .rvt del proyecto","Certificado de completación"]},
            {level:"INTERMEDIO",price:"$350",color:C.gold,includes:["4 sesiones de 3 hrs","En persona o video chat","Proyecto: Tiny House 600 sqft","Ejercicios prácticos","Certificado + carta de recomendación"]},
            {level:"AVANZADO",price:"$450",color:C.rust,includes:["4 sesiones de 3 hrs","En persona o video chat","Edificio multifamiliar","Families + Dynamo","Certificado + carta de recomendación"]},
            {level:"CONSULTORÍA",price:"Cotizar",color:"#9b59b6",includes:["Para firmas de arquitectura","Evaluación BIM de tu oficina","Entrenamientos grupales","Auditoría de modelos existentes","Soporte continuo mensual"]},
          ].map((c,i)=>(
            <div key={i} style={{padding:"2rem 1.6rem",background:"rgba(255,255,255,.03)",borderTop:`3px solid ${c.color}`,display:"flex",flexDirection:"column"}}>
              <div style={{fontSize:"0.65rem",fontWeight:700,color:c.color,letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:6}}>{c.level}</div>
              <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2rem",color:"#fff",marginBottom:14}}>{c.price}</div>
              <div style={{flex:1}}>
                {c.includes.map((f,j)=>(
                  <div key={j} style={{display:"flex",gap:8,fontSize:"0.78rem",color:"rgba(255,255,255,.5)",padding:"4px 0",lineHeight:1.5}}>
                    <span style={{color:c.color,flexShrink:0}}>—</span><span>{f}</span>
                  </div>
                ))}
              </div>
              <button style={{width:"100%",marginTop:16,padding:"9px 0",background:"transparent",border:`1px solid ${c.color}44`,color:c.color,cursor:"pointer",fontSize:"0.72rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"all .2s"}}
                onMouseEnter={e=>{e.currentTarget.style.background=c.color;e.currentTarget.style.color="#fff"}}
                onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color=c.color}}>
                {c.price==="Cotizar"?"Contáctanos":"Reservar"}
              </button>
            </div>
          ))}
        </div>
        <div style={{padding:"1.4rem 0",borderTop:"1px solid rgba(255,255,255,.08)"}}>
          <p style={{fontSize:"0.76rem",color:"rgba(255,255,255,.3)",margin:0}}>Las clases se coordinan por correo o WhatsApp. Disponibilidad sujeta a agenda del instructor.</p>
        </div>
      </div>

      {/* QUOTE */}
      <div style={{background:C.rust,borderRadius:4,padding:"3.2rem",textAlign:"center",marginTop:3}}>
        <p style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(1.3rem,2.5vw,1.9rem)",fontStyle:"italic",color:"rgba(255,255,255,.95)",maxWidth:580,margin:"0 auto 14px",lineHeight:1.5}}>
          "Después de un mes en FORMA, navegaba Revit más rápido que estudiantes que llevaban un año aprendiendo solos."
        </p>
        <p style={{fontSize:"0.74rem",letterSpacing:"0.14em",textTransform:"uppercase",color:"rgba(255,255,255,.55)"}}>Estudiante · Track Intermedio</p>
      </div>
    </PageLayout>
  );
}

function BuyPage({courseId, navigate}){
  const course = COURSES[courseId];
  if(!course) return null;
  return(
    <PageLayout maxWidth={800}>
      <div style={{borderLeft:`4px solid ${course.color}`,paddingLeft:20,marginBottom:32}}>
        <div style={{fontSize:"0.68rem",fontWeight:700,color:course.color,letterSpacing:"0.16em",textTransform:"uppercase",marginBottom:6}}>Curso {course.label}</div>
        <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"3rem",color:C.ink,margin:"0 0 6px",lineHeight:1}}>{course.project}</h1>
        <p style={{fontSize:"0.86rem",color:C.mist,margin:0}}>{course.duration}</p>
      </div>
      <p style={{fontSize:"0.95rem",lineHeight:1.8,color:C.slate,marginBottom:28,fontWeight:300}}>{course.longDescription}</p>
      {course.highlights&&(
        <div style={{marginBottom:28}}>
          <div style={{fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:12}}>Lo que aprenderás</div>
          <div className="buy-highlight-grid">
            {course.highlights.map((h,i)=>(
              <div key={i} style={{display:"flex",gap:10,alignItems:"flex-start",background:C.light,padding:"10px 14px",borderRadius:3}}>
                <span style={{color:course.color,flexShrink:0,marginTop:1}}></span>
                <span style={{fontSize:"0.84rem",color:C.slate,lineHeight:1.5}}>{h}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"24px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:20,flexWrap:"wrap"}}>
        <div>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2.8rem",color:C.ink,lineHeight:1}}>{course.price||"Gratis"}</div>
          <div style={{fontSize:"0.78rem",color:C.mist,marginTop:4}}>{course.price?"Acceso completo · Cancela cuando quieras":"Acceso completo sin costo"}</div>
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          <button onClick={()=>navigate("course",courseId)} style={{padding:"12px 24px",background:"transparent",border:`1.5px solid ${C.bone}`,cursor:"pointer",fontSize:"0.78rem",fontWeight:600,color:C.slate,borderRadius:2,transition:"all .2s"}}
            onMouseEnter={e=>e.currentTarget.style.borderColor=C.mist} onMouseLeave={e=>e.currentTarget.style.borderColor=C.bone}>
            Ver Contenido
          </button>
          <button style={{padding:"12px 28px",background:course.color,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.78rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"opacity .2s"}}
            onMouseEnter={e=>e.currentTarget.style.opacity=".85"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
            {course.price?"Comprar Ahora":"Empezar Gratis"}
          </button>
        </div>
      </div>
    </PageLayout>
  );
}

function CoursePage({course, navigate}){
  const isInt = course.id==="intermediate";
  return(
    <PageLayout>
      <div style={{borderLeft:`4px solid ${course.color}`,paddingLeft:20,marginBottom:32}}>
        <div style={{fontSize:"0.68rem",fontWeight:700,color:course.color,letterSpacing:"0.16em",textTransform:"uppercase",marginBottom:6}}>Curso {course.label}</div>
        <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"3rem",color:C.ink,margin:"0 0 4px",lineHeight:1}}>{course.project}</h1>
        <p style={{fontSize:"0.84rem",color:C.mist,margin:"0 0 8px"}}>{course.duration}</p>
        <p style={{fontSize:"0.9rem",color:C.slate,margin:0,lineHeight:1.7,fontWeight:300,maxWidth:560}}>{course.description}</p>
      </div>
      {course.modules.length>0?(
        <>
          <div style={{marginBottom:10,fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase"}}>{isInt?"Semanas":"Módulos"}</div>
          {course.modules.map(mod=>(
            <div key={mod.id} onClick={()=>navigate("module",course.id,mod.id)} style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"18px 22px",marginBottom:8,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",transition:"all .2s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=course.color;e.currentTarget.style.background=C.light}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bone;e.currentTarget.style.background=C.white}}>
              <div style={{display:"flex",gap:16,alignItems:"center"}}>
                <div style={{width:38,height:38,background:course.color+"18",borderRadius:4,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.2rem",fontWeight:900,color:course.color}}>{mod.num}</span>
                </div>
                <div>
                  <div style={{fontWeight:700,fontSize:"0.9rem",color:C.slate}}>{isInt?`Semana ${mod.num}`:`Módulo ${mod.num}`} — {mod.title}</div>
                  <div style={{fontSize:"0.75rem",color:C.mist,marginTop:2}}>{mod.duration} · {mod.sections.length} secciones</div>
                </div>
              </div>
              <span style={{color:course.color,fontSize:"1.1rem",flexShrink:0}}>›</span>
            </div>
          ))}
          {course.exercises&&course.exercises.length>0&&(<>
            <div style={{margin:"24px 0 10px",fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase"}}>Ejercicios Prácticos</div>
            {course.exercises.map(ex=>(
              <div key={ex.id} onClick={()=>navigate("exercise",course.id,ex.id)} style={{background:C.white,border:`1px solid ${C.bone}`,borderLeft:`4px solid ${C.rust}`,borderRadius:4,padding:"16px 20px",marginBottom:8,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",transition:"background .2s"}}
                onMouseEnter={e=>e.currentTarget.style.background=C.light}
                onMouseLeave={e=>e.currentTarget.style.background=C.white}>
                <div>
                  <div style={{fontWeight:700,fontSize:"0.9rem",color:C.slate}}>Ejercicio {ex.num}: {ex.title}</div>
                  <div style={{fontSize:"0.75rem",color:C.mist,marginTop:2}}>{ex.duration} · <span style={{color:C.rust}}>{ex.difficulty}</span></div>
                </div>
                <span style={{color:C.rust,fontSize:"1.1rem",flexShrink:0}}>›</span>
              </div>
            ))}
          </>)}
          {/* EXAM LINK */}
          {EXAMS[course.id]&&(
            <div style={{marginTop:24}}>
              <div style={{margin:"0 0 10px",fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase"}}>Evaluación</div>
              <div onClick={()=>navigate("exam",course.id)} style={{background:course.color+"12",border:`2px solid ${course.color}`,borderRadius:4,padding:"18px 22px",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",transition:"all .2s"}}
                onMouseEnter={e=>{e.currentTarget.style.background=course.color+"22"}}
                onMouseLeave={e=>{e.currentTarget.style.background=course.color+"12"}}>
                <div style={{display:"flex",gap:14,alignItems:"center"}}>
                  <div style={{width:42,height:42,background:course.color,borderRadius:4,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:"1.4rem"}}>🎓</div>
                  <div>
                    <div style={{fontWeight:700,fontSize:"0.9rem",color:C.slate}}>{EXAMS[course.id].title}</div>
                    <div style={{fontSize:"0.75rem",color:C.mist,marginTop:2}}>{EXAMS[course.id].questions.length} preguntas · {EXAMS[course.id].time} min · MC + V/F</div>
                  </div>
                </div>
                <span style={{color:course.color,fontSize:"1.1rem",flexShrink:0}}>›</span>
              </div>
            </div>
          )}
        </>
      ):(
        <div style={{background:C.light,border:`1px solid ${C.bone}`,borderRadius:4,padding:"3rem",textAlign:"center"}}>
          <div style={{fontSize:"2rem",marginBottom:12}}></div>
          <div style={{fontWeight:700,color:C.slate,marginBottom:6}}>Contenido en preparación</div>
          <p style={{fontSize:"0.86rem",color:C.mist,maxWidth:400,margin:"0 auto"}}>El curso Avanzado estará disponible próximamente. Únete a la membresía para acceso anticipado.</p>
          <button onClick={()=>navigate("pricing")} style={{marginTop:16,padding:"10px 24px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.78rem",fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",borderRadius:2}}>
            Ver Membresía
          </button>
        </div>
      )}
    </PageLayout>
  );
}

function ModulePage({course, mod}){
  const isInt = course.id==="intermediate";
  return(
    <PageLayout>
      <div style={{borderLeft:`4px solid ${course.color}`,paddingLeft:20,marginBottom:28}}>
        <div style={{fontSize:"0.68rem",fontWeight:700,color:course.color,letterSpacing:"0.16em",textTransform:"uppercase",marginBottom:6}}>{isInt?`Semana ${mod.num}`:`Módulo ${mod.num}`} · {mod.duration}</div>
        <h1 style={{fontFamily:"'DM Serif Display',serif",fontSize:"2rem",color:C.ink,margin:"0 0 6px"}}>{mod.title}</h1>
        <p style={{fontSize:"0.86rem",color:C.mist,margin:0,fontStyle:"italic"}}>{mod.objective}</p>
      </div>
      <div style={{marginBottom:22}}>
        <div style={{fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:8}}>Herramientas y Comandos</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:4}}>{mod.commands.map((c,i)=><Cmd key={i} cmd={c.cmd} desc={c.desc}/>)}</div>
      </div>
      <div style={{fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:10}}>Contenido</div>
      {mod.sections.map(sec=>(
        <Accordion key={sec.id} title={sec.title}>
          {sec.steps&&<ol style={{paddingLeft:"1.3rem",margin:0}}>{sec.steps.map((s,i)=><li key={i} style={{fontSize:"0.85rem",lineHeight:1.75,color:"#333",padding:"2px 0"}}>{s}</li>)}</ol>}
          {sec.bullets&&<ul style={{listStyle:"none",margin:0,padding:0}}>{sec.bullets.map((b,i)=><li key={i} style={{display:"flex",gap:8,fontSize:"0.85rem",lineHeight:1.75,color:"#333",padding:"2px 0"}}><span style={{color:C.rust,flexShrink:0}}>—</span><span>{b}</span></li>)}</ul>}
          {sec.notes&&sec.notes.map((n,i)=><NoteBox key={i} type={n.type} text={n.text}/>)}
        </Accordion>
      ))}
      <ExerciseChecklist items={mod.exercise}/>
    </PageLayout>
  );
}

function ExercisePage({ex}){
  const dc=ex.difficulty==="Avanzado"?C.rust:C.gold;
  return(
    <PageLayout>
      <div style={{borderLeft:`4px solid ${C.rust}`,paddingLeft:20,marginBottom:28}}>
        <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:8,flexWrap:"wrap"}}>
          <span style={{fontSize:"0.65rem",fontWeight:700,color:dc,background:dc+"18",padding:"3px 10px",borderRadius:2,letterSpacing:"0.1em",textTransform:"uppercase"}}>{ex.difficulty}</span>
          <span style={{fontSize:"0.72rem",color:C.mist}}>{ex.duration}</span>
          <code style={{background:"#f0ead8",color:C.rust,padding:"2px 8px",borderRadius:2,fontSize:"0.72rem",fontFamily:"monospace"}}> {ex.file}</code>
        </div>
        <h1 style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.9rem",color:C.ink,margin:"0 0 6px"}}>Ejercicio {ex.num}: {ex.title}</h1>
        <p style={{fontSize:"0.86rem",color:C.mist,margin:0,fontStyle:"italic"}}>{ex.objective}</p>
      </div>
      <div style={{fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:10}}>Fases del Ejercicio</div>
      {ex.phases.map((phase,i)=>(
        <Accordion key={i} title={phase.phase}>
          <ol style={{paddingLeft:"1.3rem",margin:0}}>{phase.items.map((item,j)=><li key={j} style={{fontSize:"0.85rem",lineHeight:1.75,color:"#333",padding:"2px 0"}}>{item}</li>)}</ol>
        </Accordion>
      ))}
      <div style={{marginTop:20,background:"#fce8e6",border:"1px solid #f0c0b8",borderRadius:4,padding:"14px 18px"}}>
        <div style={{fontWeight:700,fontSize:"0.72rem",color:"#8b2018",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:10}}> Troubleshooting</div>
        {ex.troubleshooting.map((t,i)=><div key={i} style={{display:"flex",gap:8,fontSize:"0.83rem",color:"#5c1010",lineHeight:1.7,padding:"2px 0"}}><span style={{color:C.rust,flexShrink:0}}>→</span><span>{t}</span></div>)}
      </div>
    </PageLayout>
  );
}

//  TOOLS PAGES 
function ShortcutsPage(){
  return(
    <PageLayout>
      <div style={{marginBottom:28}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:6}}>ATAJOS DE TECLADO</div>
        <p style={{fontSize:"0.86rem",color:C.mist}}>Los atajos más usados en Autodesk Revit 2024.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:8,marginBottom:20}}>
        {SHORTCUTS.map((s,i)=>(
          <div key={i} style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"12px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
            <code style={{background:C.slate,color:C.gold,padding:"4px 10px",borderRadius:3,fontSize:"0.76rem",fontWeight:700,fontFamily:"monospace",flexShrink:0}}>{s.key}</code>
            <span style={{fontSize:"0.78rem",color:"#555",textAlign:"right"}}>{s.desc}</span>
          </div>
        ))}
      </div>
      <div style={{background:C.slate,borderRadius:4,padding:"14px 18px"}}>
        <span style={{fontSize:"0.82rem",color:"rgba(255,255,255,.6)"}}> <strong style={{color:C.gold}}>Pro tip:</strong> Para ver todos los atajos en Revit, presiona <code style={{background:"rgba(255,255,255,.12)",padding:"1px 6px",borderRadius:2,color:"#fff"}}>KS</code> en el teclado.</span>
      </div>
    </PageLayout>
  );
}

function TipsPage(){
  return(
    <PageLayout>
      <div style={{marginBottom:28}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:6}}>TIPS DE REVIT</div>
        <p style={{fontSize:"0.86rem",color:C.mist}}>Consejos prácticos para trabajar más eficientemente.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {TIPS.map((tip,i)=>(
          <div key={i} style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"20px 22px",borderTop:`3px solid ${C.gold}`}}>
            <div style={{fontWeight:700,fontSize:"0.9rem",color:C.slate,marginBottom:8}}> {tip.title}</div>
            <p style={{fontSize:"0.84rem",lineHeight:1.75,color:"#555",fontWeight:300,margin:0}}>{tip.body}</p>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}

function LibraryPage(){
  const [active,setActive]=useState(0);
  return(
    <PageLayout>
      <div style={{marginBottom:28}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:6}}>LIBRERÍA DE FAMILIAS</div>
        <p style={{fontSize:"0.86rem",color:C.mist}}>Familias disponibles en la librería estándar de Revit.</p>
      </div>
      <div style={{display:"flex",gap:4,marginBottom:24,flexWrap:"wrap"}}>
        {LIBRARY.map((cat,i)=>(
          <button key={i} onClick={()=>setActive(i)} style={{padding:"7px 16px",border:"none",borderRadius:2,cursor:"pointer",fontSize:"0.76rem",fontWeight:600,letterSpacing:"0.05em",background:active===i?C.slate:C.bone,color:active===i?"#fff":C.slate,transition:"all .2s"}}>
            {cat.category}
          </button>
        ))}
      </div>
      <div style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,overflow:"hidden"}}>
        <div style={{background:C.slate,padding:"10px 18px"}}>
          <span style={{fontSize:"0.7rem",fontWeight:700,color:C.gold,letterSpacing:"0.12em",textTransform:"uppercase"}}>{LIBRARY[active].category}</span>
        </div>
        {LIBRARY[active].items.map((item,i)=>(
          <div key={i} style={{padding:"11px 18px",background:i%2===0?C.light:C.white,borderBottom:`1px solid ${C.bone}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:"0.86rem",color:"#333"}}>{item}</span>
            <code style={{fontSize:"0.72rem",color:C.mist,fontFamily:"monospace"}}>Insert &gt; Load Family</code>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}

function GlossaryPage(){
  const [q,setQ]=useState("");
  const filtered=GLOSSARY.filter(g=>g.en.toLowerCase().includes(q.toLowerCase())||g.es.toLowerCase().includes(q.toLowerCase()));
  return(
    <PageLayout>
      <div style={{marginBottom:28}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:6}}>GLOSARIO REVIT</div>
        <p style={{fontSize:"0.86rem",color:C.mist,marginBottom:16}}>Términos en inglés y su equivalente en español.</p>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar término..." aria-label="Buscar en el glosario" style={{width:"100%",maxWidth:360,padding:"10px 16px",border:`1px solid ${C.bone}`,background:C.white,fontSize:"0.86rem",borderRadius:4,outline:"none"}}/>
      </div>
      <div style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,overflow:"hidden"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",background:C.slate,padding:"10px 18px"}}>
          <span style={{fontSize:"0.68rem",fontWeight:700,color:C.gold,letterSpacing:"0.12em",textTransform:"uppercase"}}>Inglés (Revit)</span>
          <span style={{fontSize:"0.68rem",fontWeight:700,color:C.gold,letterSpacing:"0.12em",textTransform:"uppercase"}}>Español</span>
        </div>
        {filtered.map((g,i)=>(
          <div key={i} style={{display:"grid",gridTemplateColumns:"1fr 1fr",padding:"11px 18px",background:i%2===0?C.light:C.white,borderBottom:`1px solid ${C.bone}`}}>
            <code style={{fontSize:"0.86rem",color:C.rust,fontFamily:"monospace",fontWeight:600}}>{g.en}</code>
            <span style={{fontSize:"0.86rem",color:"#333"}}>{g.es}</span>
          </div>
        ))}
        {filtered.length===0&&<div style={{padding:24,textAlign:"center",color:C.mist,fontSize:"0.86rem"}}>No se encontraron resultados.</div>}
      </div>
    </PageLayout>
  );
}

// ─── UNIFIED AI ASSISTANT (REVIT + IBC) ───────────────────────
function AiAssistantPage(){
  const [mode, setMode] = useState("revit");
  const [msgs, setMsgs] = useState({
    revit:[{role:"assistant",text:"¡Hola! Soy tu asistente de Revit. Pregúntame sobre comandos, flujos de trabajo, errores o mejores prácticas BIM."}],
    ibc:[{role:"assistant",text:"¡Hola! Soy experto en el International Building Code (IBC). Pregúntame sobre clasificación de ocupación, requisitos de salidas, carga de ocupantes, alturas y áreas, separación de usos, y más."}]
  });
  const [inputs, setInputs] = useState({revit:"",ibc:""});
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const SYSTEMS = {
    revit:"Eres un experto en Autodesk Revit 2024 y BIM para arquitectura. Responde en español. Sé conciso, práctico y directo. Cuando menciones comandos de Revit, escríbelos en formato: Menú > Submenú. Incluye atajos de teclado cuando sean relevantes. Cuando des listas de pasos usa formato numerado.",
    ibc:"Eres un experto en el International Building Code (IBC) edición 2021 y sus aplicaciones en Puerto Rico y Estados Unidos. Responde en español de forma clara y precisa. Cuando cites secciones del código usa el formato: IBC §XXXX.X. Incluye siempre: la sección del código aplicable, el requisito específico, y cuando sea relevante las excepciones. Para tablas usa formato claro con sus referencias. Responde como consultor de código profesional."
  };

  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); },[msgs, loading]);

  const send = async () => {
    const input = inputs[mode].trim();
    if(!input || loading) return;
    setInputs(p=>({...p,[mode]:""}));
    setMsgs(p=>({...p,[mode]:[...p[mode],{role:"user",text:input}]}));
    setLoading(true);
    try {
      const history = msgs[mode].slice(1).map(m=>({role:m.role,content:m.text}));
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1000, system:SYSTEMS[mode], messages:[...history,{role:"user",content:input}] })
      });
      const data = await res.json();
      const reply = data.content?.map(c=>c.text||"").join("")||"Lo siento, hubo un error.";
      setMsgs(p=>({...p,[mode]:[...p[mode],{role:"assistant",text:reply}]}));
    } catch(e) {
      setMsgs(p=>({...p,[mode]:[...p[mode],{role:"assistant",text:"Error de conexión. Por favor intenta de nuevo."}]}));
    }
    setLoading(false);
  };

  const MODES = [
    {k:"revit", label:"Revit & BIM", icon:"⚙", color:C.rust, desc:"Comandos, errores, flujos BIM"},
    {k:"ibc",   label:"Código IBC", icon:"📋", color:C.slate, desc:"IBC 2021 — ocupación, salidas, áreas"}
  ];

  return(
    <div style={{padding:"2rem clamp(1.5rem,4vw,4rem)",display:"flex",flexDirection:"column",height:"calc(100vh - 120px)"}}>
      <div style={{marginBottom:14}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:4}}>AI ASSISTANT</div>
        <p style={{fontSize:"0.86rem",color:C.mist,marginBottom:12}}>Experto en Revit y en el International Building Code — un solo asistente, dos especialidades.</p>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          {MODES.map(m=>(
            <button key={m.k} onClick={()=>setMode(m.k)} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 16px",border:`2px solid ${mode===m.k?m.color:C.bone}`,borderRadius:4,background:mode===m.k?m.color:"transparent",color:mode===m.k?"#fff":C.slate,cursor:"pointer",transition:"all .2s",fontFamily:"Helvetica,sans-serif"}}>
              <span>{m.icon}</span>
              <div style={{textAlign:"left"}}>
                <div style={{fontSize:"0.76rem",fontWeight:700}}>{m.label}</div>
                <div style={{fontSize:"0.62rem",opacity:.7}}>{m.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div style={{flex:1,background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,overflowY:"auto",padding:"16px 20px",marginBottom:10,minHeight:0}}>
        {msgs[mode].map((m,i)=>(
          <div key={i} style={{display:"flex",gap:10,marginBottom:16,flexDirection:m.role==="user"?"row-reverse":"row",alignItems:"flex-start"}}>
            <div style={{width:32,height:32,borderRadius:"50%",background:m.role==="user"?C.slate:(mode==="revit"?C.rust:C.slate),display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:"0.65rem",fontWeight:700,color:"#fff"}}>
              {m.role==="user"?"TÚ":mode==="revit"?"RVT":"IBC"}
            </div>
            <div style={{maxWidth:"75%",background:m.role==="user"?C.slate:C.light,color:m.role==="user"?"#fff":C.ink,padding:"10px 14px",borderRadius:4,fontSize:"0.86rem",lineHeight:1.7,whiteSpace:"pre-wrap"}}>{m.text}</div>
          </div>
        ))}
        {loading&&(
          <div style={{display:"flex",gap:10,alignItems:"flex-start",marginBottom:16}}>
            <div style={{width:32,height:32,borderRadius:"50%",background:mode==="revit"?C.rust:C.slate,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.65rem",fontWeight:700,color:"#fff"}}>{mode==="revit"?"RVT":"IBC"}</div>
            <div style={{background:C.light,padding:"10px 14px",borderRadius:4,color:C.mist,fontSize:"0.86rem",display:"flex",alignItems:"center",gap:8}}>
              <span style={{width:12,height:12,border:"2px solid rgba(0,0,0,.15)",borderTopColor:C.rust,borderRadius:"50%",display:"inline-block",animation:"spin .65s linear infinite"}}/>
              Consultando {mode==="revit"?"Revit":"el Código"}...
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>
      <div style={{display:"flex",gap:6,marginBottom:8,flexWrap:"wrap"}}>
        {(mode==="revit"
          ? ["¿Cómo crear un view template?","Error: constraints not satisfied","Atajos más útiles","¿Qué es Dynamo?"]
          : ["Clasificación A-2 restaurante","Carga de ocupantes oficina","Separación de usos IBC §508","Requisitos salidas §1006"]
        ).map((q,i)=>(
          <button key={i} onClick={()=>setInputs(p=>({...p,[mode]:q}))} style={{padding:"4px 11px",border:`1px solid ${C.bone}`,borderRadius:20,background:"transparent",cursor:"pointer",fontSize:"0.71rem",color:C.mist,transition:"all .2s",fontFamily:"Helvetica,sans-serif"}}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.rust;e.currentTarget.style.color=C.rust}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bone;e.currentTarget.style.color=C.mist}}>{q}</button>
        ))}
      </div>
      <div style={{display:"flex",gap:8}}>
        <input value={inputs[mode]} onChange={e=>setInputs(p=>({...p,[mode]:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()} placeholder={mode==="revit"?"Pregunta sobre Revit o BIM...":"Pregunta sobre el IBC 2021..."} style={{flex:1,padding:"11px 16px",border:`1px solid ${C.bone}`,borderRadius:4,fontSize:"0.86rem",outline:"none",transition:"border-color .2s",fontFamily:"Helvetica,sans-serif"}}
          onFocus={e=>e.target.style.borderColor=C.rust} onBlur={e=>e.target.style.borderColor=C.bone}/>
        <button onClick={send} disabled={loading||!inputs[mode].trim()} style={{padding:"11px 24px",background:loading||!inputs[mode].trim()?C.mist:C.rust,color:"#fff",border:"none",cursor:loading||!inputs[mode].trim()?"not-allowed":"pointer",borderRadius:4,fontSize:"0.82rem",fontWeight:700,transition:"background .2s",flexShrink:0}}>Enviar</button>
      </div>
    </div>
  );
}

// ─── COMMUNITY PAGE ────────────────────────────────────────────
const COMMUNITY_DATA = {
  categories:[
    {id:"revit",label:"Revit & BIM",color:C.rust,icon:"⚙"},
    {id:"tips",label:"Tips & Trucos",color:C.gold,icon:"💡"},
    {id:"proyectos",label:"Proyectos",color:"#4caf82",icon:"🏛"},
    {id:"ibc",label:"Código IBC",color:C.slate,icon:"📋"},
    {id:"general",label:"General",color:C.mist,icon:"💬"},
  ],
  threads:[
    {id:"t1",cat:"revit",author:"Carlos M.",time:"hace 2h",title:"¿Cómo hacer que las paredes se unan correctamente en esquinas?",body:"Estoy modelando muros en ángulo y las uniones no se ven bien en 3D. He probado con Edit Joins pero sigo teniendo problemas. ¿Alguien tiene un workflow?",votes:12,replies:[
      {author:"Ana R.",time:"hace 1h",text:"Usa Architecture > Wall > Edit Join y selecciona cada esquina. Cambia de Butt a Miter o Bevel dependiendo del ángulo. Para 90° yo siempre uso Butt con la pared exterior por encima.",votes:8},
      {author:"Prof. Luis",time:"hace 45min",text:"Lo que menciona Ana es correcto. Además asegúrate de que los muros compartan el mismo nivel y restricción de techo. Si sigues con el problema, puede ser un tema de orden de modelado — dibuja siempre los muros exteriores primero.",votes:5,prof:true},
    ]},
    {id:"t2",cat:"proyectos",author:"María T.",time:"hace 5h",title:"Compartiendo mi proyecto final — Estudio Compacto completado 🎉",body:"Después de 4 semanas terminé el módulo Beginner. Aquí va un screenshot del modelo con materiales y cámara perspectiva. ¡Gracias al equipo de FORMA!",votes:34,replies:[
      {author:"Pedro A.",time:"hace 4h",text:"¡Excelente trabajo! Los materiales se ven muy bien. ¿Usaste el Realistic visual style para el render o algo externo?",votes:3},
      {author:"Prof. Luis",time:"hace 3h",text:"¡Felicidades María! El modelo luce muy sólido. Para la próxima entrega, considera agregar Shadows y ajustar el Sun Settings para que la luz sea más dramática.",votes:7,prof:true},
    ]},
    {id:"t3",cat:"ibc",author:"Roberto S.",time:"hace 1d",title:"Duda: clasificación de ocupación para espacio de co-working",body:"Tengo un proyecto de co-working en Santurce. ¿Aplica como B (Business) o como A-3? Hay área para presentaciones y reuniones grandes.",votes:18,replies:[
      {author:"Ing. Carmen V.",time:"hace 20h",text:"Depende de la carga de ocupantes. Si el área de reuniones/presentaciones tiene 50+ ocupantes, esa porción clasifica A-3 per IBC §303.1. El resto de oficinas/co-working sería B. Puedes tener usos mixtos bajo IBC §508.",votes:11},
      {author:"Prof. Luis",time:"hace 18h",text:"Exacto. Usa el principio de uso accesorio (IBC §508.2): si el área A-3 es menos del 10% del área del piso y no excede los límites de §508.2.1, puede clasificar como uso accesorio del B principal.",votes:9,prof:true},
    ]},
    {id:"t4",cat:"tips",author:"Luis P.",time:"hace 2d",title:"Truco: usar Design Options para presentar alternativas al cliente",body:"Descubrí que Design Options en Revit es increíble para mostrar alternativas de distribución sin duplicar el modelo. Aquí van los pasos básicos...",votes:22,replies:[
      {author:"Ana R.",time:"hace 1d",text:"¡Gracias por compartir! Yo lo uso también para comparar fachadas. Un tip extra: puedes hacer Scope Boxes para que las vistas solo muestren el área de la opción.",votes:6},
    ]},
  ]
};

function CommunityPage(){
  const [cat, setCat] = useState("all");
  const [expanded, setExpanded] = useState(null);
  const [votes, setVotes] = useState({});
  const [newPost, setNewPost] = useState(false);
  const [postForm, setPostForm] = useState({title:"",body:"",cat:"revit"});
  const [replyInputs, setReplyInputs] = useState({});
  const [localThreads, setLocalThreads] = useState(COMMUNITY_DATA.threads);

  const visible = cat==="all" ? localThreads : localThreads.filter(t=>t.cat===cat);
  const catMeta = (id) => COMMUNITY_DATA.categories.find(c=>c.id===id)||{label:id,color:C.mist,icon:"💬"};
  const vote = (id,delta) => setVotes(p=>({...p,[id]:(p[id]||0)+delta}));

  const submitPost = () => {
    if(!postForm.title.trim()) return;
    const newT = {id:"t"+(Date.now()),cat:postForm.cat,author:"Tú",time:"ahora mismo",title:postForm.title,body:postForm.body,votes:0,replies:[]};
    setLocalThreads(p=>[newT,...p]);
    setNewPost(false); setPostForm({title:"",body:"",cat:"revit"}); setExpanded(newT.id);
  };

  const submitReply = (threadId) => {
    const text = replyInputs[threadId]||"";
    if(!text.trim()) return;
    setLocalThreads(p=>p.map(t=>t.id===threadId?{...t,replies:[...t.replies,{author:"Tú",time:"ahora",text,votes:0}]}:t));
    setReplyInputs(p=>({...p,[threadId]:""}));
  };

  return(
    <PageLayout maxWidth={860}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:28,flexWrap:"wrap",gap:12}}>
        <div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:4}}>COMUNIDAD</div>
          <p style={{fontSize:"0.86rem",color:C.mist}}>Haz preguntas, comparte proyectos y aprende de otros estudiantes y profesores.</p>
        </div>
        <button onClick={()=>setNewPost(p=>!p)} style={{padding:"10px 22px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.78rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,flexShrink:0}}>+ Nueva Discusión</button>
      </div>
      {newPost&&(
        <div style={{background:C.white,border:`1px solid ${C.bone}`,borderLeft:`4px solid ${C.rust}`,borderRadius:4,padding:"20px 22px",marginBottom:20,animation:"fadeUp .3s ease both"}}>
          <div style={{fontWeight:700,fontSize:"0.9rem",color:C.ink,marginBottom:14}}>Nueva Discusión</div>
          <div style={{marginBottom:10}}>
            <label style={{display:"block",fontSize:".72rem",fontWeight:700,color:C.mist,letterSpacing:".08em",textTransform:"uppercase",marginBottom:4}}>Categoría</label>
            <select value={postForm.cat} onChange={e=>setPostForm(p=>({...p,cat:e.target.value}))} className="tb-select" style={{maxWidth:240}}>
              {COMMUNITY_DATA.categories.map(c=><option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
            </select>
          </div>
          <div style={{marginBottom:10}}>
            <label style={{display:"block",fontSize:".72rem",fontWeight:700,color:C.mist,letterSpacing:".08em",textTransform:"uppercase",marginBottom:4}}>Título</label>
            <input className="tb-input" value={postForm.title} onChange={e=>setPostForm(p=>({...p,title:e.target.value}))} placeholder="¿Cuál es tu pregunta o tema?"/>
          </div>
          <div style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:".72rem",fontWeight:700,color:C.mist,letterSpacing:".08em",textTransform:"uppercase",marginBottom:4}}>Descripción</label>
            <textarea className="tb-textarea" value={postForm.body} onChange={e=>setPostForm(p=>({...p,body:e.target.value}))} rows={3} placeholder="Explica con más detalle..."/>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={submitPost} style={{padding:"9px 22px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.78rem",fontWeight:700,borderRadius:2}}>Publicar</button>
            <button onClick={()=>setNewPost(false)} style={{padding:"9px 18px",background:"transparent",color:C.mist,border:`1px solid ${C.bone}`,cursor:"pointer",fontSize:"0.78rem",borderRadius:2}}>Cancelar</button>
          </div>
        </div>
      )}
      <div style={{display:"flex",gap:6,marginBottom:20,flexWrap:"wrap"}}>
        {[{id:"all",label:"Todos",color:C.ink,icon:"🗂"},...COMMUNITY_DATA.categories].map(c=>(
          <button key={c.id} onClick={()=>setCat(c.id)} style={{padding:"6px 14px",border:`1.5px solid ${cat===c.id?c.color:C.bone}`,borderRadius:20,background:cat===c.id?c.color+"15":"transparent",cursor:"pointer",fontSize:"0.72rem",fontWeight:cat===c.id?700:400,color:cat===c.id?c.color:C.mist,transition:"all .2s",fontFamily:"Helvetica,sans-serif"}}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {visible.map(thread=>{
          const meta = catMeta(thread.cat);
          const isOpen = expanded===thread.id;
          const totalVotes = (thread.votes||0)+(votes[thread.id]||0);
          return(
            <div key={thread.id} className="thread-card" style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,overflow:"hidden",transition:"border-color .2s"}}>
              <div style={{display:"flex",gap:12,padding:"14px 18px",cursor:"pointer"}} onClick={()=>setExpanded(p=>p===thread.id?null:thread.id)}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2,flexShrink:0,minWidth:32}}>
                  <button className="vote-btn" onClick={e=>{e.stopPropagation();vote(thread.id,1);}} style={{background:"none",border:"none",cursor:"pointer",color:C.mist,fontSize:"0.9rem",lineHeight:1,padding:2}}>▲</button>
                  <span style={{fontSize:"0.78rem",fontWeight:700,color:C.ink}}>{totalVotes}</span>
                  <button className="vote-btn" onClick={e=>{e.stopPropagation();vote(thread.id,-1);}} style={{background:"none",border:"none",cursor:"pointer",color:C.mist,fontSize:"0.9rem",lineHeight:1,padding:2}}>▼</button>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:5,flexWrap:"wrap"}}>
                    <span className="tag-pill" style={{background:meta.color+"18",color:meta.color}}>{meta.icon} {meta.label}</span>
                    <span style={{fontSize:"0.7rem",color:C.mist}}>{thread.author} · {thread.time}</span>
                    <span style={{fontSize:"0.7rem",color:C.mist,marginLeft:"auto"}}>{thread.replies.length} respuestas · {isOpen?"▲ cerrar":"▼ leer"}</span>
                  </div>
                  <div style={{fontWeight:700,fontSize:"0.9rem",color:C.ink,lineHeight:1.4}}>{thread.title}</div>
                  {!isOpen&&<p style={{fontSize:"0.81rem",color:C.mist,marginTop:4,lineHeight:1.6,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{thread.body}</p>}
                </div>
              </div>
              {isOpen&&(
                <div style={{borderTop:`1px solid ${C.bone}`,background:C.light,padding:"16px 18px 18px"}}>
                  <p style={{fontSize:"0.86rem",lineHeight:1.75,color:C.slate,marginBottom:16}}>{thread.body}</p>
                  {thread.replies.length>0&&(
                    <div style={{marginBottom:14}}>
                      <div style={{fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8}}>{thread.replies.length} Respuestas</div>
                      {thread.replies.map((r,i)=>(
                        <div key={i} style={{background:r.prof?C.slate:C.white,border:`1px solid ${r.prof?"transparent":C.bone}`,borderRadius:3,padding:"11px 14px",marginBottom:6,display:"flex",gap:10}}>
                          <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:1,flexShrink:0,minWidth:24}}>
                            <button className="vote-btn" onClick={()=>vote(thread.id+"r"+i,1)} style={{background:"none",border:"none",cursor:"pointer",color:r.prof?"rgba(255,255,255,.4)":C.mist,fontSize:"0.75rem",lineHeight:1,padding:1}}>▲</button>
                            <span style={{fontSize:"0.7rem",fontWeight:700,color:r.prof?"rgba(255,255,255,.7)":C.ink}}>{(r.votes||0)+(votes[thread.id+"r"+i]||0)}</span>
                          </div>
                          <div style={{flex:1}}>
                            <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:4,flexWrap:"wrap"}}>
                              <span style={{fontSize:"0.74rem",fontWeight:700,color:r.prof?"rgba(255,255,255,.9)":C.ink}}>{r.author}</span>
                              {r.prof&&<span style={{fontSize:"0.6rem",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",padding:"1px 7px",borderRadius:2,background:C.rust,color:"#fff"}}>PROF</span>}
                              <span style={{fontSize:"0.7rem",color:r.prof?"rgba(255,255,255,.35)":C.mist}}>{r.time}</span>
                            </div>
                            <p style={{fontSize:"0.84rem",lineHeight:1.7,color:r.prof?"rgba(255,255,255,.8)":C.slate,margin:0}}>{r.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{display:"flex",gap:8}}>
                    <input value={replyInputs[thread.id]||""} onChange={e=>setReplyInputs(p=>({...p,[thread.id]:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&submitReply(thread.id)} placeholder="Escribe una respuesta..." className="tb-input" style={{flex:1}}/>
                    <button onClick={()=>submitReply(thread.id)} style={{padding:"9px 18px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.76rem",fontWeight:700,borderRadius:2,flexShrink:0}}>Responder</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {visible.length===0&&(
          <div style={{textAlign:"center",padding:"3rem",background:C.white,borderRadius:4,border:`1px solid ${C.bone}`}}>
            <div style={{fontSize:"2rem",marginBottom:8}}>💬</div>
            <div style={{fontWeight:700,color:C.slate}}>No hay discusiones en esta categoría todavía.</div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}

// ─── CRITIQUE BOARD ────────────────────────────────────────────
const SAMPLE_SUBMISSIONS = [
  {id:"s1",author:"María T.",course:"Beginner — Módulo 4",title:"Estudio Compacto — Vista Final",time:"hace 2 días",img:"https://images.unsplash.com/photo-1486325212027-8081e485255e?w=500&q=70",critique:"PRIMERA IMPRESIÓN: Planta clara con buena organización espacial. Los materiales están bien seleccionados y la iluminación es consistente.\n\nJERARQUÍA ESPACIAL: El área social domina correctamente el 60% del espacio. La zona de dormir está bien separada del área de trabajo.\n\nFORTALEZAS:\n— Materiales coherentes\n— Sombras activadas\n— Perspectiva bien encuadrada\n\nMEJORAS:\n— Agrega vegetación para dar escala\n— El techo podría mostrar más detalle",status:"critiqued",prof:"Prof. Luis"},
  {id:"s2",author:"Carlos M.",course:"Intermedio — Semana 3",title:"Tiny House — Sección Longitudinal",time:"hace 1 día",img:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=70",critique:null,status:"pending"},
];

function CritiqueBoardPage(){
  const [tab, setTab] = useState("gallery");
  const [submissions, setSubmissions] = useState(SAMPLE_SUBMISSIONS);
  const [selected, setSelected] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({title:"",course:"",notes:""});
  const [loading, setLoading] = useState(false);
  const [critique, setCritique] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const handleFile = (f) => { if(!f) return; setFile(f); setCritique(null); setError(null); setPreview(URL.createObjectURL(f)); };
  const handleDrop = (e) => { e.preventDefault(); const f=e.dataTransfer.files[0]; if(f&&f.type.startsWith("image/")) handleFile(f); };

  const submitForCritique = async () => {
    if(!file) return;
    setLoading(true); setCritique(null); setError(null);
    try {
      const base64 = await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result.split(",")[1]); r.onerror=()=>rej(new Error("Error")); r.readAsDataURL(file); });
      const response = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          system:"Eres un crítico de arquitectura y profesor experto. Analiza el trabajo arquitectónico y proporciona una crítica pedagógica detallada en español. Estructura exactamente así:\n\nPRIMERA IMPRESIÓN (2-3 oraciones)\n\nJERARQUÍA ESPACIAL Y PROGRAMA\n\nCIRCULACIÓN Y FLUJOS\n\nPROPORCIONES Y COMPOSICIÓN\n\nFORTALEZAS:\n— item\n\nÁREAS DE MEJORA:\n— item",
          messages:[{role:"user",content:[
            {type:"image",source:{type:"base64",media_type:file.type||"image/jpeg",data:base64}},
            {type:"text",text:`Curso: ${form.course||"No especificado"}. Título: ${form.title||"Sin título"}. ${form.notes?"Notas: "+form.notes:""}. Proporciona tu crítica arquitectónica.`}
          ]}]
        })
      });
      const data = await response.json();
      if(data.error) throw new Error(data.error.message);
      const text = data.content?.map(c=>c.text||"").join("")||"No se pudo generar la crítica.";
      setCritique(text);
      const newSub = {id:"s"+Date.now(),author:"Tú",course:form.course,title:form.title||"Mi Proyecto",time:"ahora mismo",img:preview,critique:text,status:"critiqued",prof:"AI Critic"};
      setSubmissions(p=>[newSub,...p]);
    } catch(e) { setError("Error al analizar: "+e.message); }
    setLoading(false);
  };

  return(
    <PageLayout maxWidth={900}>
      <div style={{marginBottom:24}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:4}}>CRITIQUE BOARD</div>
        <p style={{fontSize:"0.86rem",color:C.mist}}>Sube tu proyecto y recibe crítica arquitectónica de AI o del profesor. Inspírate en el trabajo de otros estudiantes.</p>
      </div>
      <div style={{display:"flex",gap:2,marginBottom:24,background:C.bone,borderRadius:3,padding:3,width:"fit-content"}}>
        {[{k:"gallery",label:"📌 Galería"},{k:"upload",label:"⬆ Subir Proyecto"}].map(t=>(
          <button key={t.k} onClick={()=>setTab(t.k)} style={{padding:"9px 20px",border:"none",borderRadius:2,cursor:"pointer",fontSize:"0.76rem",fontWeight:700,background:tab===t.k?C.slate:"transparent",color:tab===t.k?"#fff":C.mist,transition:"all .2s",fontFamily:"Helvetica,sans-serif"}}>{t.label}</button>
        ))}
      </div>
      {tab==="gallery"&&(
        !selected ? (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:14}}>
            {submissions.map(s=>(
              <div key={s.id} className="submission-card" onClick={()=>setSelected(s)} style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,overflow:"hidden",cursor:"pointer",transition:"all .2s"}}>
                <div style={{height:160,overflow:"hidden",position:"relative"}}>
                  {s.img&&<img src={s.img} alt={s.title} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.currentTarget.style.display="none"}/>}
                  <div style={{position:"absolute",top:8,right:8}}>
                    <span style={{fontSize:"0.62rem",fontWeight:700,padding:"3px 8px",borderRadius:2,background:s.status==="critiqued"?"#4caf82":C.gold,color:"#fff",letterSpacing:"0.08em",textTransform:"uppercase"}}>
                      {s.status==="critiqued"?"Criticado":"Pendiente"}
                    </span>
                  </div>
                </div>
                <div style={{padding:"12px 14px"}}>
                  <div style={{fontWeight:700,fontSize:"0.88rem",color:C.ink,marginBottom:3}}>{s.title}</div>
                  <div style={{fontSize:"0.72rem",color:C.mist,marginBottom:6}}>{s.author} · {s.course}</div>
                  <div style={{fontSize:"0.7rem",color:C.mist}}>{s.time}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <button onClick={()=>setSelected(null)} style={{background:"none",border:"none",cursor:"pointer",fontSize:"0.8rem",color:C.rust,fontWeight:700,marginBottom:16,padding:0}}>← Volver a Galería</button>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
              <div>
                {selected.img&&<img src={selected.img} alt={selected.title} style={{width:"100%",borderRadius:4,marginBottom:12,border:`1px solid ${C.bone}`}} onError={e=>e.currentTarget.style.display="none"}/>}
                <div style={{fontWeight:700,fontSize:"1rem",color:C.ink,marginBottom:2}}>{selected.title}</div>
                <div style={{fontSize:"0.76rem",color:C.mist}}>{selected.author} · {selected.course} · {selected.time}</div>
              </div>
              <div>
                {selected.critique ? (
                  <div style={{background:C.white,border:`1px solid ${C.bone}`,borderLeft:`4px solid ${C.rust}`,borderRadius:4,padding:"16px 18px"}}>
                    <div style={{fontSize:"0.68rem",fontWeight:700,color:C.rust,letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:10}}>Crítica de {selected.prof}</div>
                    <div style={{fontSize:"0.83rem",lineHeight:1.8,color:C.slate,whiteSpace:"pre-wrap"}}>{selected.critique}</div>
                  </div>
                ) : (
                  <div style={{background:C.light,border:`1px solid ${C.bone}`,borderRadius:4,padding:"2rem",textAlign:"center"}}>
                    <div style={{fontSize:"1.8rem",marginBottom:8}}>⏳</div>
                    <div style={{fontWeight:700,color:C.slate}}>Crítica pendiente</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      )}
      {tab==="upload"&&(
        <div style={{maxWidth:600}}>
          <div style={{marginBottom:12}}><label style={{display:"block",fontSize:".72rem",fontWeight:700,color:C.mist,letterSpacing:".08em",textTransform:"uppercase",marginBottom:4}}>Título del Proyecto</label><input className="tb-input" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="Ej: Estudio Compacto — Módulo 4"/></div>
          <div style={{marginBottom:12}}><label style={{display:"block",fontSize:".72rem",fontWeight:700,color:C.mist,letterSpacing:".08em",textTransform:"uppercase",marginBottom:4}}>Curso / Módulo</label><input className="tb-input" value={form.course} onChange={e=>setForm(p=>({...p,course:e.target.value}))} placeholder="Ej: Beginner — Módulo 4"/></div>
          <div style={{marginBottom:16}}><label style={{display:"block",fontSize:".72rem",fontWeight:700,color:C.mist,letterSpacing:".08em",textTransform:"uppercase",marginBottom:4}}>Notas (opcional)</label><textarea className="tb-textarea" value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} rows={2} placeholder="Áreas donde quieres feedback..."/></div>
          <div onDrop={handleDrop} onDragOver={e=>e.preventDefault()} onClick={()=>!file&&fileRef.current?.click()} style={{border:`2px dashed ${file?C.rust:C.bone}`,borderRadius:4,padding:"2rem",textAlign:"center",background:file?"#fce8e6":C.white,marginBottom:14,cursor:file?"default":"pointer",transition:"all .2s"}}>
            {preview?(<div><img src={preview} alt="preview" style={{maxHeight:200,maxWidth:"100%",objectFit:"contain",borderRadius:3,marginBottom:10}}/><div style={{fontSize:"0.8rem",color:C.slate,fontWeight:600,marginBottom:8}}>{file.name}</div><div style={{display:"flex",gap:8,justifyContent:"center"}}><button onClick={e=>{e.stopPropagation();fileRef.current?.click();}} style={{padding:"6px 14px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.72rem",fontWeight:700,borderRadius:2}}>Cambiar</button><button onClick={e=>{e.stopPropagation();setFile(null);setPreview(null);setCritique(null);}} style={{padding:"6px 14px",background:"transparent",color:C.mist,border:`1px solid ${C.bone}`,cursor:"pointer",fontSize:"0.72rem",borderRadius:2}}>Remover</button></div></div>
            ):(<><div style={{fontSize:"2.5rem",marginBottom:10}}>🏛</div><div style={{fontWeight:700,fontSize:"0.9rem",color:C.slate,marginBottom:4}}>Arrastra tu imagen aquí o haz clic</div><div style={{fontSize:"0.8rem",color:C.mist}}>JPG, PNG · Planos, renders o capturas del modelo</div></>)}
            <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>handleFile(e.target.files[0])}/>
          </div>
          {file&&!loading&&!critique&&<button onClick={submitForCritique} style={{width:"100%",padding:"13px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.84rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,marginBottom:12}}>Recibir Crítica AI →</button>}
          {loading&&<div style={{textAlign:"center",padding:"1.5rem",background:C.light,borderRadius:4,marginBottom:12}}><div style={{width:36,height:36,border:`3px solid ${C.bone}`,borderTopColor:C.rust,borderRadius:"50%",animation:"spin .8s linear infinite",margin:"0 auto 12px"}}/><div style={{fontWeight:700,color:C.slate}}>Analizando tu proyecto...</div></div>}
          {critique&&<div style={{background:C.white,border:`1px solid ${C.bone}`,borderLeft:`4px solid ${C.rust}`,borderRadius:4,padding:"18px 20px",marginBottom:12,animation:"slideIn .4s ease both"}}><div style={{fontSize:"0.68rem",fontWeight:700,color:C.rust,letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:10}}>🎨 Crítica Arquitectónica AI</div><div style={{fontSize:"0.85rem",lineHeight:1.85,color:C.slate,whiteSpace:"pre-wrap"}}>{critique}</div><button onClick={()=>{setTab("gallery");setSelected(submissions[0]);}} style={{marginTop:14,padding:"8px 20px",background:C.slate,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.76rem",fontWeight:700,borderRadius:2}}>Ver en Galería →</button></div>}
          {error&&<div style={{background:"#fce8e6",border:`1px solid ${C.rust}44`,borderRadius:4,padding:"12px 16px",fontSize:"0.84rem",color:"#8b2018"}}>{error}</div>}
        </div>
      )}
    </PageLayout>
  );
}

// ─── EXAMS DATA ────────────────────────────────────────────────
const EXAMS = {
  beginner:{
    title:"Examen Final — Beginner",course:"Fundamentos de Revit",time:15,
    questions:[
      {id:"q1",type:"mc",q:"¿Qué comando se usa para crear un nuevo proyecto en Revit?",opts:["File > New > Project","File > Open > Template","Insert > New Project","Manage > New BIM"],ans:0},
      {id:"q2",type:"tf",q:"En Revit, el archivo de proyecto tiene la extensión .rvt.",ans:true},
      {id:"q3",type:"mc",q:"¿Cuál es el atajo de teclado para hacer Zoom Extents en Revit?",opts:["ZA","ZE","ZF","ZR"],ans:1},
      {id:"q4",type:"tf",q:"'Base Constraint' define el nivel inferior del muro y 'Top Constraint' define el nivel superior.",ans:true},
      {id:"q5",type:"mc",q:"¿Qué plantilla usamos en el curso Beginner?",opts:["Construction Template","Structural Template","Architectural Template","MEP Template"],ans:2},
      {id:"q6",type:"mc",q:"¿Qué comando abre Visibility/Graphics?",opts:["VG","VR","VF","VT"],ans:0},
      {id:"q7",type:"tf",q:"Space Bar rota un elemento mientras lo estás colocando en Revit.",ans:true},
      {id:"q8",type:"mc",q:"¿Cuál es el atajo de teclado para Move en Revit?",opts:["MO","MV","MM","MC"],ans:1},
      {id:"q9",type:"mc",q:"¿Qué menú se usa para configurar las unidades del proyecto?",opts:["Architecture > Units","View > Units","Manage > Project Units","Insert > Settings"],ans:2},
      {id:"q10",type:"tf",q:"Sill Height define la distancia del piso a la parte superior de la ventana.",ans:false},
    ]
  },
  intermediate:{
    title:"Examen Final — Intermedio",course:"BIM y Documentación",time:20,
    questions:[
      {id:"q1",type:"mc",q:"¿Qué es un View Template en Revit?",opts:["Un tipo de ventana en 3D","Un conjunto guardado de configuraciones gráficas de vista","Una plantilla de proyecto vacía","Un tipo de hoja de presentación"],ans:1},
      {id:"q2",type:"tf",q:"Las anotaciones de Revit se crean directamente en las vistas y son visibles en todas las vistas automáticamente.",ans:false},
      {id:"q3",type:"mc",q:"¿Cuál es la función de un Title Block en Revit?",opts:["Es un tipo de muro de borde","El marco institucional de una hoja de presentación","Una vista de corte especial","Un tipo de cota automática"],ans:1},
      {id:"q4",type:"mc",q:"¿Qué comando se usa para crear una sección en Revit?",opts:["View > Section","Architecture > Section","Insert > Section View","Annotate > Section"],ans:0},
      {id:"q5",type:"tf",q:"Un Scope Box en Revit controla el área visible en múltiples vistas simultáneamente.",ans:true},
      {id:"q6",type:"mc",q:"¿Qué significa BIM?",opts:["Building Information Management","Building Integrated Model","Building Information Modeling","Basic Infrastructure Model"],ans:2},
      {id:"q7",type:"tf",q:"En Revit, los niveles (Levels) solo se pueden ver en vistas de planta.",ans:false},
      {id:"q8",type:"mc",q:"¿Cuál es el atajo para abrir Visibility/Graphics Override?",opts:["VV o VG","VS","VA","VO"],ans:0},
      {id:"q9",type:"mc",q:"¿Qué extensión tienen los archivos de familia de Revit?",opts:[".rvt",".rte",".rfa",".rfm"],ans:2},
      {id:"q10",type:"tf",q:"Al exportar a DWG, Revit preserva automáticamente todas las capas y colores originales sin configuración adicional.",ans:false},
    ]
  },
  advanced:{
    title:"Examen Final — Avanzado",course:"Familias y Coordinación BIM",time:25,
    questions:[
      {id:"q1",type:"mc",q:"¿Qué tipo de familia se utiliza para crear elementos que se insertan en muros (como ventanas)?",opts:["Face-Based Family","Host-Based Family","Wall-Based Family","Free-Standing Family"],ans:2},
      {id:"q2",type:"tf",q:"Dynamo es un lenguaje de programación visual integrado en Revit que permite automatizar tareas.",ans:true},
      {id:"q3",type:"mc",q:"¿Qué es un Clash Detection en BIM?",opts:["Una forma de exportar PDFs","La detección de conflictos entre diferentes disciplinas del modelo","Un tipo de anotación","Un reporte de materiales"],ans:1},
      {id:"q4",type:"mc",q:"¿Qué formato se usa para intercambio BIM entre diferentes softwares?",opts:["DWG","PDF","IFC","RFA"],ans:2},
      {id:"q5",type:"tf",q:"En Revit, los parámetros compartidos pueden usarse en múltiples familias y proyectos.",ans:true},
      {id:"q6",type:"mc",q:"¿Qué es un modelo federado en BIM?",opts:["Un modelo con muchas familias","La combinación de múltiples modelos de diferentes disciplinas","Un modelo con animaciones","Un archivo de backup"],ans:1},
      {id:"q7",type:"tf",q:"Design Options en Revit permite tener múltiples alternativas de diseño dentro de un mismo proyecto.",ans:true},
      {id:"q8",type:"mc",q:"¿Cuál herramienta se usa para alinear y distribuir elementos uniformemente?",opts:["Move (MV)","Align (AL) y Array (AR)","Mirror (MM)","Rotate (RO)"],ans:1},
      {id:"q9",type:"mc",q:"¿Qué es un LOD en BIM?",opts:["Level of Design","Level of Detail/Development","Level of Documentation","Layer of Data"],ans:1},
      {id:"q10",type:"tf",q:"En Revit, los Worksets permiten trabajar colaborativamente en un mismo modelo con múltiples usuarios simultáneamente.",ans:true},
    ]
  }
};

function ExamPage({courseId}){
  const exam = EXAMS[courseId];
  const course = COURSES[courseId];
  if(!exam) return <PageLayout><div style={{textAlign:"center",padding:"3rem",color:C.mist}}>Examen no disponible todavía.</div></PageLayout>;

  const [phase, setPhase] = useState("intro");
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(exam.time*60);
  const timerRef = useRef(null);

  useEffect(()=>{
    if(phase==="taking"){
      timerRef.current = setInterval(()=>{
        setTimeLeft(t=>{ if(t<=1){ clearInterval(timerRef.current); setPhase("results"); return 0; } return t-1; });
      },1000);
    }
    return()=>clearInterval(timerRef.current);
  },[phase]);

  const answer = (qid, val) => setAnswers(p=>({...p,[qid]:val}));
  const submit = () => { clearInterval(timerRef.current); setPhase("results"); };
  const calcScore = () => { let c=0; exam.questions.forEach(q=>{ const a=answers[q.id]; if(a===q.ans) c++; }); return {correct:c,total:exam.questions.length,pct:Math.round(c/exam.questions.length*100)}; };
  const fmt = (s) => `${Math.floor(s/60).toString().padStart(2,"0")}:${(s%60).toString().padStart(2,"0")}`;

  if(phase==="intro") return(
    <PageLayout maxWidth={640}>
      <div style={{borderLeft:`4px solid ${course?.color||C.rust}`,paddingLeft:20,marginBottom:28}}>
        <div style={{fontSize:"0.68rem",fontWeight:700,color:course?.color||C.rust,letterSpacing:"0.16em",textTransform:"uppercase",marginBottom:6}}>{exam.course}</div>
        <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,margin:"0 0 6px",lineHeight:1}}>{exam.title}</h1>
      </div>
      <div style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"24px 28px",marginBottom:20}}>
        {[{label:"Preguntas",val:`${exam.questions.length}`},{label:"Tiempo",val:`${exam.time} minutos`},{label:"Formato",val:"MC + Verdadero/Falso"},{label:"Pasado",val:"70% o más"}].map((r,i)=>(
          <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:i<3?`1px solid ${C.bone}`:"none"}}>
            <span style={{fontSize:"0.82rem",color:C.mist,fontWeight:600}}>{r.label}</span>
            <span style={{fontSize:"0.82rem",color:C.slate,fontWeight:700}}>{r.val}</span>
          </div>
        ))}
      </div>
      <p style={{fontSize:"0.86rem",color:C.mist,lineHeight:1.7,marginBottom:24}}>Examen de práctica. Responde honestamente para evaluar tu aprendizaje. Puedes tomarlo las veces que quieras.</p>
      <button onClick={()=>setPhase("taking")} style={{padding:"13px 36px",background:course?.color||C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.84rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2}}>Comenzar Examen →</button>
    </PageLayout>
  );

  if(phase==="taking") return(
    <PageLayout maxWidth={700}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24,position:"sticky",top:0,background:C.paper,padding:"8px 0",zIndex:10}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.6rem",color:C.ink}}>{exam.title}</div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{fontSize:"0.8rem",color:C.mist}}>{Object.keys(answers).length}/{exam.questions.length}</div>
          <div style={{background:timeLeft<60?C.rust:C.slate,color:"#fff",padding:"6px 14px",borderRadius:3,fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.4rem",letterSpacing:"0.1em"}}>{fmt(timeLeft)}</div>
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:14,marginBottom:24}}>
        {exam.questions.map((q,idx)=>(
          <div key={q.id} style={{background:C.white,border:`1px solid ${answers[q.id]!==undefined?course?.color||C.rust:C.bone}`,borderRadius:4,padding:"18px 20px",transition:"border-color .2s"}}>
            <div style={{display:"flex",gap:10,marginBottom:12}}>
              <span style={{width:26,height:26,borderRadius:"50%",background:course?.color||C.rust,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.72rem",fontWeight:700,color:"#fff",flexShrink:0}}>{idx+1}</span>
              <div>
                <span style={{fontSize:"0.62rem",fontWeight:700,color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase",display:"block",marginBottom:3}}>{q.type==="tf"?"Verdadero / Falso":"Selección Múltiple"}</span>
                <p style={{fontSize:"0.9rem",color:C.ink,fontWeight:600,lineHeight:1.5,margin:0}}>{q.q}</p>
              </div>
            </div>
            {q.type==="tf" ? (
              <div style={{display:"flex",gap:8,paddingLeft:36}}>
                {[{v:true,l:"Verdadero"},{v:false,l:"Falso"}].map(opt=>(
                  <button key={String(opt.v)} className="opt-btn" onClick={()=>answer(q.id,opt.v)} style={{flex:1,padding:"10px",border:`2px solid ${answers[q.id]===opt.v?(course?.color||C.rust):C.bone}`,borderRadius:3,background:answers[q.id]===opt.v?(course?.color||C.rust)+"15":"transparent",cursor:"pointer",fontSize:"0.84rem",fontWeight:answers[q.id]===opt.v?700:400,color:answers[q.id]===opt.v?(course?.color||C.rust):C.slate,fontFamily:"Helvetica,sans-serif"}}>{opt.l}</button>
                ))}
              </div>
            ) : (
              <div style={{display:"flex",flexDirection:"column",gap:6,paddingLeft:36}}>
                {q.opts.map((opt,oi)=>(
                  <button key={oi} className="opt-btn" onClick={()=>answer(q.id,oi)} style={{padding:"10px 14px",border:`2px solid ${answers[q.id]===oi?(course?.color||C.rust):C.bone}`,borderRadius:3,background:answers[q.id]===oi?(course?.color||C.rust)+"15":"transparent",cursor:"pointer",fontSize:"0.84rem",textAlign:"left",fontWeight:answers[q.id]===oi?700:400,color:answers[q.id]===oi?(course?.color||C.rust):C.slate,transition:"all .2s",fontFamily:"Helvetica,sans-serif",display:"flex",alignItems:"center",gap:10}}>
                    <span style={{width:20,height:20,borderRadius:"50%",border:`2px solid ${answers[q.id]===oi?(course?.color||C.rust):C.bone}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:"0.6rem",background:answers[q.id]===oi?(course?.color||C.rust):"transparent",color:answers[q.id]===oi?"#fff":"transparent"}}>✓</span>
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <button onClick={submit} style={{width:"100%",padding:"14px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.84rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,marginBottom:12}}>Entregar Examen →</button>
    </PageLayout>
  );

  const score = calcScore();
  const passed = score.pct>=70;
  return(
    <PageLayout maxWidth={700}>
      <div style={{textAlign:"center",marginBottom:32}}>
        <div style={{width:80,height:80,borderRadius:"50%",background:passed?"#4caf82":C.rust,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",fontSize:"2rem",color:"#fff"}}>{passed?"🎓":"📚"}</div>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"3rem",color:passed?"#4caf82":C.rust,lineHeight:1,marginBottom:4}}>{score.pct}%</div>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.6rem",color:C.ink,marginBottom:8}}>{passed?"¡APROBADO!":"NECESITAS REPASAR"}</div>
        <p style={{fontSize:"0.9rem",color:C.mist,maxWidth:400,margin:"0 auto"}}>{passed?"Excelente trabajo. Dominaste los conceptos del curso.":"Repasa los módulos y vuelve a intentarlo. Necesitas 70% para aprobar."}</p>
      </div>
      <div style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"20px 24px",marginBottom:20}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,textAlign:"center",marginBottom:20}}>
          {[{v:score.correct,l:"Correctas",c:"#4caf82"},{v:score.total-score.correct,l:"Incorrectas",c:C.rust},{v:score.pct+"%",l:"Puntuación",c:passed?"#4caf82":C.rust}].map((s,i)=>(
            <div key={i} style={{padding:"14px",background:C.light,borderRadius:3}}>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2rem",color:s.c}}>{s.v}</div>
              <div style={{fontSize:"0.72rem",color:C.mist,textTransform:"uppercase",letterSpacing:"0.08em"}}>{s.l}</div>
            </div>
          ))}
        </div>
        <div style={{fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:10}}>Repaso de Respuestas</div>
        <div style={{display:"flex",flexDirection:"column",gap:7}}>
          {exam.questions.map((q,i)=>{
            const userAns = answers[q.id];
            const correct = userAns===q.ans;
            const correctLabel = q.type==="mc" ? q.opts[q.ans] : (q.ans?"Verdadero":"Falso");
            const userLabel = userAns===undefined ? "Sin responder" : (q.type==="mc" ? q.opts[userAns] : (userAns?"Verdadero":"Falso"));
            return(
              <div key={q.id} style={{background:correct?"#f0faf4":userAns===undefined?C.light:"#fce8e6",border:`1px solid ${correct?"#4caf82":userAns===undefined?C.bone:"#f5a099"}`,borderRadius:3,padding:"10px 14px",display:"flex",gap:10,alignItems:"flex-start"}}>
                <span style={{color:correct?"#4caf82":userAns===undefined?C.mist:C.rust,fontSize:"1rem",flexShrink:0,marginTop:1}}>{correct?"✓":userAns===undefined?"—":"✗"}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:"0.82rem",fontWeight:600,color:C.ink,marginBottom:correct||userAns===undefined?0:4}}>{i+1}. {q.q}</div>
                  {!correct&&userAns!==undefined&&<div style={{fontSize:"0.76rem",color:"#8b2018"}}>Tu respuesta: {userLabel} · Correcta: <strong>{correctLabel}</strong></div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
        <button onClick={()=>{setAnswers({});setTimeLeft(exam.time*60);setPhase("intro");}} style={{padding:"11px 24px",background:C.slate,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.78rem",fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",borderRadius:2}}>Volver a Intentar</button>
      </div>
    </PageLayout>
  );
}

// ─── ARCHITECTURAL CALCULATOR ─────────────────────────────────
const CALC_TOOLS = [
  {id:"area",label:"Área de Habitación",icon:"📐",desc:"Calcula área, perímetro y relación largo/ancho"},
  {id:"occupancy",label:"Carga de Ocupantes IBC",icon:"👥",desc:"Calcula ocupantes por IBC §1004 según uso"},
  {id:"stairs",label:"Escaleras IBC",icon:"🪜",desc:"Huella, contrahuella y número de escalones"},
  {id:"parking",label:"Estacionamientos",icon:"🚗",desc:"Cantidad de espacios requeridos por uso"},
  {id:"ramp",label:"Rampas ADA/IBC",icon:"♿",desc:"Pendiente, descansos y longitud máxima"},
];

const OCC_LOADS = [
  {use:"Sala de Espera / Lobby",factor:15},{use:"Oficina General",factor:100},{use:"Sala de Conferencias",factor:15},{use:"Restaurante (comensales)",factor:15},{use:"Cocina Comercial",factor:200},{use:"Tienda / Retail",factor:60},{use:"Almacén",factor:500},{use:"Dormitorio / Hotel",factor:200},{use:"Sala de Clases",factor:20},{use:"Asamblea sin asientos fijos",factor:7},
];

function ArchCalculatorPage(){
  const [tool, setTool] = useState("area");
  const [areaL, setAreaL] = useState(""); const [areaW, setAreaW] = useState("");
  const [occArea, setOccArea] = useState(""); const [occUse, setOccUse] = useState(0);
  const [stFloorH, setStFloorH] = useState("");
  const [pkArea, setPkArea] = useState(""); const [pkUse, setPkUse] = useState("office");
  const [rampRise, setRampRise] = useState(""); const [rampRun, setRampRun] = useState("");

  const aR = () => { const l=parseFloat(areaL),w=parseFloat(areaW); if(!l||!w) return null; return {area:(l*w).toFixed(2),perim:(2*(l+w)).toFixed(2),ratio:(Math.max(l,w)/Math.min(l,w)).toFixed(2)}; };
  const oR = () => { const a=parseFloat(occArea); if(!a) return null; const u=OCC_LOADS[occUse]; return {occ:Math.ceil(a/u.factor),factor:`1/${u.factor} sf`,ref:"IBC §1004.5",use:u.use}; };
  const stR = () => { const h=parseFloat(stFloorH)*12; if(!h) return null; const steps=Math.ceil(h/7); return {steps,actualRiser:(h/steps).toFixed(2),tread:11,totalRun:((steps-1)*11/12).toFixed(2),ref:"IBC §1011.5"}; };
  const pkR = () => { const a=parseFloat(pkArea); if(!a) return null; const r={office:{rate:1,per:300},retail:{rate:1,per:200},restaurant:{rate:1,per:100},residential:{rate:2,per:1}}[pkUse]; const sp=pkUse==="residential"?Math.ceil(a*r.rate):Math.ceil(a/r.per*r.rate); return {spaces:sp,rate:`${r.rate} esp./${r.per} sf`}; };
  const rrR = () => { const rise=parseFloat(rampRise),run=parseFloat(rampRun); if(!rise||!run) return null; const slope=rise/run; return {pct:(slope*100).toFixed(1),ok:slope<=1/12,neededRun:Math.ceil(rise*12),ref:"IBC §1012 / ADA 4.8.2"}; };

  const InputRow = ({label,val,set,unit,placeholder}) => (
    <div style={{marginBottom:12}}>
      <label style={{display:"block",fontSize:".72rem",fontWeight:700,color:C.mist,letterSpacing:".08em",textTransform:"uppercase",marginBottom:4}}>{label}{unit&&<span style={{fontWeight:400,textTransform:"none",letterSpacing:0,marginLeft:4}}>({unit})</span>}</label>
      <input className="tb-input calc-input" value={val} onChange={e=>set(e.target.value)} placeholder={placeholder||"0"} type="number" style={{maxWidth:220}}/>
    </div>
  );
  const ResultBox = ({children}) => (<div style={{background:C.white,border:`1px solid ${C.bone}`,borderLeft:`4px solid ${C.rust}`,borderRadius:4,padding:"16px 18px",marginTop:16}}><div style={{fontSize:"0.68rem",fontWeight:700,color:C.rust,letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:10}}>Resultado</div>{children}</div>);
  const Row = ({label,val,highlight}) => (<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0",borderBottom:`1px solid ${C.bone}`}}><span style={{fontSize:"0.82rem",color:C.mist}}>{label}</span><span style={{fontSize:"0.9rem",fontWeight:700,color:highlight?C.rust:C.ink}}>{val}</span></div>);

  const refData = {
    area:[["Dormitorio","1:1 a 1:1.5"],["Sala","1:1 a 1:2"],["Cocina","1:1.5 a 1:2"],["Oficina privada","1:1 a 1:1.5"]],
    occupancy:[["Oficina","100 sf/persona"],["Sala de clases","20 sf/persona"],["Restaurante","15 sf/persona"],["Asamblea s/asientos","7 sf/persona"]],
    stairs:[["Contrahuella máx.","7\" IBC"],["Huella mínima","11\" IBC"],["Ancho mínimo","44\""],["Pasamano","34\"–38\""]],
    parking:[["Espacio estándar","8.5' × 18'"],["Espacio ADA","13' × 18'"],["Carril 2 dir.","24'"],["Carril 1 dir.","12'"]],
    ramp:[["Pendiente máx.","1:12 (8.33%)"],["Ancho mínimo","44\" IBC"],["Descanso","60\" × 60\""],["Pasamano","requerido >6\" rise"]],
  };

  return(
    <PageLayout maxWidth={820}>
      <div style={{marginBottom:24}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:4}}>CALCULADORA ARQUITECTÓNICA</div>
        <p style={{fontSize:"0.86rem",color:C.mist}}>Herramientas de cálculo rápido para arquitectura y cumplimiento del Código IBC.</p>
      </div>
      <div style={{display:"flex",gap:6,marginBottom:24,flexWrap:"wrap"}}>
        {CALC_TOOLS.map(t=>(
          <button key={t.id} onClick={()=>setTool(t.id)} style={{padding:"8px 16px",border:`1.5px solid ${tool===t.id?C.rust:C.bone}`,borderRadius:4,background:tool===t.id?"#fce8e6":"transparent",cursor:"pointer",fontSize:"0.76rem",fontWeight:tool===t.id?700:400,color:tool===t.id?C.rust:C.slate,transition:"all .2s",fontFamily:"Helvetica,sans-serif",display:"flex",alignItems:"center",gap:6}}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
        <div style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"20px 22px"}}>
          <div style={{fontWeight:700,fontSize:"0.9rem",color:C.ink,marginBottom:4}}>{CALC_TOOLS.find(t=>t.id===tool)?.label}</div>
          <div style={{fontSize:"0.78rem",color:C.mist,marginBottom:16}}>{CALC_TOOLS.find(t=>t.id===tool)?.desc}</div>
          {tool==="area"&&<>{<InputRow label="Largo" val={areaL} set={setAreaL} unit="ft" placeholder="20"/>}<InputRow label="Ancho" val={areaW} set={setAreaW} unit="ft" placeholder="20"/>{aR()&&<ResultBox><Row label="Área" val={`${aR().area} sf`} highlight/><Row label="Perímetro" val={`${aR().perim} ft`}/><Row label="Relación" val={`${aR().ratio} : 1`}/></ResultBox>}</>}
          {tool==="occupancy"&&<><InputRow label="Área del espacio" val={occArea} set={setOccArea} unit="sf" placeholder="1500"/><div style={{marginBottom:12}}><label style={{display:"block",fontSize:".72rem",fontWeight:700,color:C.mist,letterSpacing:".08em",textTransform:"uppercase",marginBottom:4}}>Uso del espacio</label><select value={occUse} onChange={e=>setOccUse(Number(e.target.value))} className="tb-select">{OCC_LOADS.map((o,i)=><option key={i} value={i}>{o.use}</option>)}</select></div>{oR()&&<ResultBox><Row label="Carga de Ocupantes" val={`${oR().occ} personas`} highlight/><Row label="Factor IBC" val={oR().factor}/><Row label="Referencia" val={oR().ref}/></ResultBox>}</>}
          {tool==="stairs"&&<><InputRow label="Altura piso a piso" val={stFloorH} set={setStFloorH} unit="ft" placeholder="10"/>{stR()&&<ResultBox><Row label="Número de escalones" val={stR().steps} highlight/><Row label="Contrahuella real" val={`${stR().actualRiser}"`}/><Row label="Huella mínima" val={`${stR().tread}"`}/><Row label="Carrera horizontal" val={`${stR().totalRun} ft`}/><Row label="Referencia" val={stR().ref}/></ResultBox>}</>}
          {tool==="parking"&&<><InputRow label="Área del edificio" val={pkArea} set={setPkArea} unit="sf" placeholder="5000"/><div style={{marginBottom:12}}><label style={{display:"block",fontSize:".72rem",fontWeight:700,color:C.mist,letterSpacing:".08em",textTransform:"uppercase",marginBottom:4}}>Tipo de uso</label><select value={pkUse} onChange={e=>setPkUse(e.target.value)} className="tb-select"><option value="office">Oficina</option><option value="retail">Tienda / Retail</option><option value="restaurant">Restaurante</option><option value="residential">Residencial</option></select></div>{pkR()&&<ResultBox><Row label="Espacios requeridos" val={pkR().spaces} highlight/><Row label="Ratio" val={pkR().rate}/></ResultBox>}</>}
          {tool==="ramp"&&<><InputRow label="Diferencia de nivel" val={rampRise} set={setRampRise} unit="ft" placeholder="1"/><InputRow label="Longitud horizontal" val={rampRun} set={setRampRun} unit="ft" placeholder="12"/>{rrR()&&<ResultBox><Row label="Pendiente" val={`${rrR().pct}%`} highlight/><Row label={rrR().ok?"✓ Cumple ADA/IBC":"✗ No cumple"} val={rrR().ok?"Máx 8.33%":"Demasiado inclinada"} highlight={!rrR().ok}/>{!rrR().ok&&<Row label="Run mínimo requerido" val={`${rrR().neededRun} ft`}/>}<Row label="Referencia" val={rrR().ref}/></ResultBox>}</>}
        </div>
        <div style={{background:C.slate,borderRadius:4,padding:"20px 22px"}}>
          <div style={{fontWeight:700,fontSize:"0.82rem",color:C.gold,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:12}}>Referencia Rápida</div>
          {(refData[tool]||[]).map(([n,r],i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid rgba(255,255,255,.07)",fontSize:"0.79rem"}}>
              <span style={{color:"rgba(255,255,255,.5)"}}>{n}</span><span style={{color:C.gold,fontWeight:600}}>{r}</span>
            </div>
          ))}
          <div style={{marginTop:16,padding:"10px 12px",background:"rgba(200,146,58,.1)",borderRadius:3,borderLeft:`2px solid ${C.gold}`}}>
            <p style={{fontSize:"0.74rem",color:"rgba(255,255,255,.4)",margin:0,lineHeight:1.6}}>Cálculos estimados para referencia rápida. Verifica con el código local y el IBC vigente antes de diseñar.</p>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

// ─── BLOG DATA & PAGES ────────────────────────────────────────
const BLOG_POSTS = [
  {id:"b1",cat:"Revit",tag_color:C.rust,date:"15 Feb 2025",author:"Prof. Luis",title:"Revit 2024: Las 5 Novedades que Más Usarás en tu Práctica",excerpt:"Autodesk lanzó Revit 2024 con mejoras importantes. Te explico cuáles son las funciones que realmente vas a usar en proyectos reales en Puerto Rico.",img:"https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=700&q=75",
    content:`Revit 2024 llegó con varias actualizaciones importantes. Como instructor, he probado cada función nueva para darte mi opinión honesta.\n\n**1. Improved Wall Join Tools**\nLas uniones de muros fueron mejoradas significativamente. Ahora puedes controlar las uniones directamente desde el canvas sin entrar al Edit Join tool. Esto solo ya te ahorra tiempo cada semana.\n\n**2. Toposolid — El Nuevo Topography**\nAdiós Toposurface, hola Toposolid. El nuevo sistema de topografía permite mucho mejor integración con el modelo. Si haces proyectos con terreno irregular — que en Puerto Rico es casi siempre — esto es un cambio enorme.\n\n**3. Point Cloud Enhancements**\nPara los que trabajamos con levantamientos existentes, los Point Clouds en Revit 2024 son mucho más manejables. Mejor rendimiento y mejor integración.\n\n**4. Improved Performance en Grandes Modelos**\nAutodesk promete hasta 30% mejor rendimiento en modelos grandes. En mi experiencia, el mejoramiento es real.\n\n**¿Vale la pena actualizar?**\nSi estás en Revit 2022 o 2023, sí — especialmente por el Toposolid y las mejoras de rendimiento.`},
  {id:"b2",cat:"Código IBC",tag_color:C.slate,date:"28 Ene 2025",author:"Prof. Luis",title:"Cómo Clasificar la Ocupación de un Restaurante según el IBC",excerpt:"Una de las dudas más comunes: ¿A-2, B, o mixto? Te explico paso a paso cómo determinar la clasificación de ocupación correcta para un restaurante en Puerto Rico.",img:"https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700&q=75",
    content:`La clasificación de ocupación de un restaurante tiene varios factores a considerar.\n\n**¿Es A-2 o B?**\nSegún IBC §303.1, la clasificación A-2 aplica para "assembly uses with consumption of food and drink." Si la gente come y bebe ahí, es A-2.\n\n**La Carga de Ocupantes Define la Clasificación**\nSi el espacio tiene menos de 50 ocupantes (per IBC §1004), puede tratar como B bajo §303.1.1. Si tiene 50 o más, es definitivamente A-2.\n\n**Usos Mixtos**\nSi el restaurante tiene área de bar separada o área de banquetes, puedes tener usos mixtos bajo IBC §508.\n\n**Implicaciones Prácticas**\nA-2 tiene requisitos más estrictos: más salidas, distancias de viaje más cortas, posibles sistemas de supresión.\n\n**Conclusión**\nPara la mayoría de restaurantes en PR: si tiene más de 50 asientos → A-2. Consulta con un especialista de código para casos límite.`},
  {id:"b3",cat:"BIM",tag_color:"#4caf82",date:"10 Ene 2025",author:"Prof. Luis",title:"BIM en Puerto Rico: ¿Dónde Estamos y Hacia Dónde Vamos?",excerpt:"Puerto Rico está adoptando BIM más rápido de lo que muchos piensan. Un análisis del estado de la industria y lo que necesitas saber para no quedarte atrás.",img:"https://images.unsplash.com/photo-1486325212027-8081e485255e?w=700&q=75",
    content:`La adopción de BIM en Puerto Rico aceleró significativamente después del huracán María. Los proyectos de reconstrucción financiados por CDBG-DR requirieron niveles de documentación que impulsaron la adopción masiva.\n\n**El Estado Actual**\nLas firmas grandes (HLM, Camacho, LMT) ya operan completamente en BIM. Las medianas están en transición. Las pequeñas y arquitectos independientes mayormente trabajan en 2D CAD todavía.\n\n**¿Qué Está Impulsando el Cambio?**\nTres factores: proyectos federales que requieren BIM, clientes corporativos que lo exigen, y la generación nueva que sale de las universidades sabiendo Revit.\n\n**Hacia Dónde Vamos**\nProyección para 2027: proyectos mayores de $5M en PR requerirán BIM para permisos. Esto va a forzar un cambio masivo.\n\n**Mi Recomendación**\nSi estás en los primeros 10 años de carrera: domina Revit, aprende Dynamo básico, familiarízate con Navisworks.`},
  {id:"b4",cat:"Recursos",tag_color:C.gold,date:"5 Dic 2024",author:"Prof. Luis",title:"Las Mejores Librerías de Familias Gratuitas para Revit en 2025",excerpt:"No tienes que comprar todo. Las mejores fuentes de familias Revit gratuitas que realmente son de calidad y útiles para proyectos en Puerto Rico.",img:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=700&q=75",
    content:`Las familias de Revit son la columna vertebral de un buen modelo BIM. Aquí mis recomendaciones de dónde conseguir familias gratuitas de calidad.\n\n**1. Autodesk Seek / BIM Content**\nFuente oficial de Autodesk. Miles de familias de fabricantes reales. La calidad varía — siempre prueba en proyecto pequeño primero.\n\n**2. BIMObject**\nUna de las mejores plataformas. Fabricantes reales suben sus productos como familias certificadas. Para MEP (equipos, luminarias) es excelente.\n\n**3. Revit City**\nComunidad antigua de familias gratuitas. Muchas son viejas pero hay gems. Útil para mobiliario genérico.\n\n**4. La Librería de FORMA**\nEn nuestra plataforma encontrarás familias específicas para Puerto Rico: elementos CAAPPR, mobiliario típico local, y elementos del Caribe.\n\n**Consejos para Familias Externas**\nSiempre audita el tamaño del .rfa — familias sobre 2MB son sospechosas. Revisa el LOD. Mantén tu propia librería curada.`},
];

function BlogPage({navigate}){
  const [selected, setSelected] = useState(null);
  const [filterCat, setFilterCat] = useState("Todos");
  const cats = ["Todos",...[...new Set(BLOG_POSTS.map(p=>p.cat))]];
  const visible = filterCat==="Todos" ? BLOG_POSTS : BLOG_POSTS.filter(p=>p.cat===filterCat);

  if(selected){
    const post = BLOG_POSTS.find(p=>p.id===selected);
    if(!post) return null;
    const renderContent = (text) => text.split("\n\n").map((para,i)=>{
      const parts = para.split(/(\*\*[^*]+\*\*)/g);
      const isHeading = para.startsWith("**") && para.endsWith("**") && parts.length===1;
      if(isHeading) return <h3 key={i} style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.2rem",color:C.ink,margin:"22px 0 8px"}}>{para.replace(/\*\*/g,"")}</h3>;
      return <p key={i} style={{fontSize:"0.92rem",lineHeight:1.85,color:C.slate,marginBottom:14,fontWeight:300}}>{parts.map((pt,j)=>pt.startsWith("**")?<strong key={j} style={{color:C.ink,fontWeight:700}}>{pt.replace(/\*\*/g,"")}</strong>:<span key={j}>{pt}</span>)}</p>;
    });
    return(
      <PageLayout maxWidth={720}>
        <button onClick={()=>setSelected(null)} style={{background:"none",border:"none",cursor:"pointer",fontSize:"0.8rem",color:C.rust,fontWeight:700,marginBottom:20,padding:0}}>← Volver al Blog</button>
        <span className="tag-pill" style={{background:post.tag_color+"18",color:post.tag_color,marginBottom:10,display:"inline-block"}}>{post.cat}</span>
        <h1 style={{fontFamily:"'DM Serif Display',serif",fontSize:"clamp(1.8rem,4vw,2.6rem)",lineHeight:1.2,color:C.ink,margin:"10px 0 12px"}}>{post.title}</h1>
        <div style={{fontSize:"0.76rem",color:C.mist,marginBottom:20}}>{post.author} · {post.date}</div>
        {post.img&&<img src={post.img} alt={post.title} style={{width:"100%",borderRadius:4,marginBottom:28,maxHeight:340,objectFit:"cover"}} onError={e=>e.currentTarget.style.display="none"}/>}
        <div>{renderContent(post.content)}</div>
        <div style={{marginTop:32,paddingTop:24,borderTop:`1px solid ${C.bone}`,display:"flex",gap:12,flexWrap:"wrap"}}>
          <button onClick={()=>setSelected(null)} style={{padding:"10px 22px",background:C.slate,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.78rem",fontWeight:700,borderRadius:2}}>← Todos los artículos</button>
          <button onClick={()=>navigate("ai-assistant")} style={{padding:"10px 22px",background:"transparent",border:`1.5px solid ${C.bone}`,cursor:"pointer",fontSize:"0.78rem",fontWeight:600,color:C.slate,borderRadius:2}}>Pregunta al AI →</button>
        </div>
      </PageLayout>
    );
  }

  return(
    <PageLayout>
      <div style={{marginBottom:28}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:4}}>BLOG</div>
        <p style={{fontSize:"0.86rem",color:C.mist}}>Artículos sobre Revit, BIM, Código IBC y arquitectura en Puerto Rico.</p>
      </div>
      <div style={{display:"flex",gap:6,marginBottom:24,flexWrap:"wrap"}}>
        {cats.map(c=>(
          <button key={c} onClick={()=>setFilterCat(c)} style={{padding:"6px 14px",border:`1.5px solid ${filterCat===c?C.rust:C.bone}`,borderRadius:20,background:filterCat===c?"#fce8e6":"transparent",cursor:"pointer",fontSize:"0.74rem",fontWeight:filterCat===c?700:400,color:filterCat===c?C.rust:C.mist,transition:"all .2s",fontFamily:"Helvetica,sans-serif"}}>{c}</button>
        ))}
      </div>
      {filterCat==="Todos"&&(
        <div className="blog-card" onClick={()=>setSelected(BLOG_POSTS[0].id)} style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,overflow:"hidden",cursor:"pointer",marginBottom:14,display:"grid",gridTemplateColumns:"1fr 1fr"}}>
          <div style={{height:260,overflow:"hidden"}}><img src={BLOG_POSTS[0].img} alt={BLOG_POSTS[0].title} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.currentTarget.style.display="none"}/></div>
          <div style={{padding:"24px 26px",display:"flex",flexDirection:"column",justifyContent:"center"}}>
            <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:10}}>
              <span className="tag-pill" style={{background:BLOG_POSTS[0].tag_color+"18",color:BLOG_POSTS[0].tag_color}}>{BLOG_POSTS[0].cat}</span>
              <span style={{fontSize:"0.62rem",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",padding:"2px 8px",background:"#f0faf4",color:"#4caf82",borderRadius:2}}>DESTACADO</span>
            </div>
            <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.5rem",lineHeight:1.3,color:C.ink,marginBottom:10}}>{BLOG_POSTS[0].title}</h2>
            <p style={{fontSize:"0.83rem",lineHeight:1.7,color:C.mist,marginBottom:14,fontWeight:300}}>{BLOG_POSTS[0].excerpt}</p>
            <div style={{fontSize:"0.72rem",color:C.mist}}>{BLOG_POSTS[0].author} · {BLOG_POSTS[0].date}</div>
          </div>
        </div>
      )}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
        {(filterCat==="Todos"?visible.slice(1):visible).map(post=>(
          <div key={post.id} className="blog-card" onClick={()=>setSelected(post.id)} style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,overflow:"hidden",cursor:"pointer"}}>
            <div style={{height:160,overflow:"hidden"}}><img src={post.img} alt={post.title} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.currentTarget.style.display="none"}/></div>
            <div style={{padding:"16px 18px"}}>
              <span className="tag-pill" style={{background:post.tag_color+"18",color:post.tag_color,marginBottom:8,display:"inline-block"}}>{post.cat}</span>
              <h3 style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.05rem",lineHeight:1.35,color:C.ink,marginBottom:8}}>{post.title}</h3>
              <p style={{fontSize:"0.78rem",lineHeight:1.65,color:C.mist,marginBottom:10,fontWeight:300,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:3,WebkitBoxOrient:"vertical"}}>{post.excerpt}</p>
              <div style={{fontSize:"0.7rem",color:C.mist}}>{post.author} · {post.date}</div>
            </div>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}

// ─── CRITIQUE BOARD — INFINITE CANVAS ────────────────────────
function AiCriticPage(){
  const canvasRef = useRef(null);
  const [tool, setTool] = useState("pen");
  const [color, setColor] = useState("#c14a2f");
  const [size, setSize] = useState(3);
  const [drawing, setDrawing] = useState(false);
  const [lastPos, setLastPos] = useState(null);
  const [images, setImages] = useState([]);
  const [pan, setPan] = useState({x:0,y:0});
  const [zoom, setZoom] = useState(1);
  const [panning, setPanning] = useState(false);
  const [panStart, setPanStart] = useState(null);
  const [history, setHistory] = useState([]);
  const fileRef = useRef(null);
  const containerRef = useRef(null);
  const [critique, setCritique] = useState(null);
  const [loadingCritique, setLoadingCritique] = useState(false);
  const [selectedImg, setSelectedImg] = useState(null);
  const [draggingImg, setDraggingImg] = useState(null);

  const COLORS = ["#c14a2f","#0e0e0e","#2a3240","#4caf82","#c8923a","#ffffff","#4a90d9","#e91e8c","#9b59b6","#f5f5f5"];
  const TOOLS = [
    {id:"pen",icon:"✏",label:"Pluma"},
    {id:"marker",icon:"🖊",label:"Marcador"},
    {id:"eraser",icon:"⬜",label:"Borrador"},
    {id:"arrow",icon:"↗",label:"Flecha"},
    {id:"text",icon:"T",label:"Texto"},
    {id:"hand",icon:"✋",label:"Mover"},
  ];

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x:(clientX-rect.left)/zoom - pan.x, y:(clientY-rect.top)/zoom - pan.y };
  };

  const saveHistory = () => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    setHistory(p=>[...p.slice(-19), canvas.toDataURL()]);
  };

  const undo = () => {
    if(history.length===0) return;
    const prev = history[history.length-1];
    const img = new Image(); img.onload=()=>{ const ctx=canvasRef.current.getContext("2d"); ctx.clearRect(0,0,canvasRef.current.width,canvasRef.current.height); ctx.drawImage(img,0,0); }; img.src=prev;
    setHistory(p=>p.slice(0,-1));
  };

  const clearCanvas = () => { saveHistory(); const ctx=canvasRef.current.getContext("2d"); ctx.clearRect(0,0,canvasRef.current.width,canvasRef.current.height); };

  const startDraw = (e) => {
    if(tool==="hand"){ setPanning(true); setPanStart({x:e.clientX-pan.x*zoom, y:e.clientY-pan.y*zoom}); return; }
    saveHistory();
    setDrawing(true);
    const pos = getPos(e);
    setLastPos(pos);
    if(tool==="text"){
      const text = prompt("Texto:");
      if(text){ const ctx=canvasRef.current.getContext("2d"); ctx.font=`${size*5+10}px Helvetica`; ctx.fillStyle=color; ctx.fillText(text,pos.x,pos.y); }
      return;
    }
    const ctx = canvasRef.current.getContext("2d");
    ctx.beginPath(); ctx.moveTo(pos.x,pos.y);
  };

  const draw = (e) => {
    if(panning && panStart){
      setPan({x:(e.clientX-panStart.x)/zoom, y:(e.clientY-panStart.y)/zoom});
      return;
    }
    if(!drawing || !lastPos) return;
    const pos = getPos(e);
    const ctx = canvasRef.current.getContext("2d");
    ctx.lineWidth = tool==="marker"?size*4:tool==="eraser"?size*8:size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = tool==="eraser"?"rgba(255,255,255,1)":color;
    ctx.globalAlpha = tool==="marker"?0.5:1;
    if(tool==="arrow"){
      ctx.clearRect(0,0,canvasRef.current.width,canvasRef.current.height);
      // redraw from history
      if(history.length>0){ const img=new Image(); img.onload=()=>ctx.drawImage(img,0,0); img.src=history[history.length-1]; }
      const dx=pos.x-lastPos.x, dy=pos.y-lastPos.y, angle=Math.atan2(dy,dx);
      ctx.beginPath(); ctx.moveTo(lastPos.x,lastPos.y); ctx.lineTo(pos.x,pos.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pos.x,pos.y); ctx.lineTo(pos.x-20*Math.cos(angle-0.4),pos.y-20*Math.sin(angle-0.4)); ctx.lineTo(pos.x-20*Math.cos(angle+0.4),pos.y-20*Math.sin(angle+0.4)); ctx.closePath(); ctx.fillStyle=color; ctx.fill();
    } else {
      ctx.lineTo(pos.x,pos.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    setLastPos(pos);
  };

  const endDraw = () => { setDrawing(false); setLastPos(null); setPanning(false); };

  const addImage = (f) => {
    if(!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const maxW=400, maxH=300;
      const scale=Math.min(maxW/img.width,maxH/img.height,1);
      setImages(p=>[...p,{id:Date.now(),url,x:60,y:60,w:img.width*scale,h:img.height*scale}]);
    };
    img.src=url;
  };

  const getAICritique = async () => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    setLoadingCritique(true); setCritique(null);
    try {
      const dataUrl = canvas.toDataURL("image/jpeg",0.8);
      const base64 = dataUrl.split(",")[1];
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          system:"Eres un crítico de arquitectura y profesor. Analiza el trabajo arquitectónico y proporciona crítica pedagógica en español. Estructura: PRIMERA IMPRESIÓN, JERARQUÍA ESPACIAL, CIRCULACIÓN, PROPORCIONES, FORTALEZAS (lista con —), ÁREAS DE MEJORA (lista con —). Sé constructivo y específico.",
          messages:[{role:"user",content:[{type:"image",source:{type:"base64",media_type:"image/jpeg",data:base64}},{type:"text",text:"Analiza este trabajo arquitectónico."}]}]
        })
      });
      const data=await res.json();
      setCritique(data.content?.map(c=>c.text||"").join("")||"Sin respuesta.");
    } catch(e){ setCritique("Error al conectar con AI."); }
    setLoadingCritique(false);
  };

  const downloadCanvas = () => {
    const link=document.createElement("a"); link.download="critique-board.png"; link.href=canvasRef.current.toDataURL(); link.click();
  };

  return(
    <div style={{display:"flex",height:"calc(100vh - 60px)",overflow:"hidden",background:"#1a1a2e"}}>
      {/* LEFT TOOLBAR */}
      <div style={{width:56,background:C.slate,display:"flex",flexDirection:"column",alignItems:"center",padding:"12px 0",gap:4,flexShrink:0,borderRight:"1px solid rgba(255,255,255,.06)",zIndex:10}}>
        {TOOLS.map(t=>(
          <button key={t.id} title={t.label} onClick={()=>setTool(t.id)} style={{width:40,height:40,border:`1.5px solid ${tool===t.id?C.rust:"transparent"}`,borderRadius:4,background:tool===t.id?"rgba(193,74,47,.2)":"transparent",cursor:"pointer",color:"#fff",fontSize:"1rem",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .15s"}}
            onMouseEnter={e=>tool!==t.id&&(e.currentTarget.style.background="rgba(255,255,255,.06)")}
            onMouseLeave={e=>tool!==t.id&&(e.currentTarget.style.background="transparent")}>
            {t.icon}
          </button>
        ))}
        <div style={{width:32,height:1,background:"rgba(255,255,255,.1)",margin:"4px 0"}}/>
        {/* SIZE */}
        <div style={{display:"flex",flexDirection:"column",gap:4,alignItems:"center"}}>
          {[1,3,6].map(s=>(
            <button key={s} onClick={()=>setSize(s)} style={{width:size===s?28:20,height:size===s?28:20,borderRadius:"50%",background:size===s?C.rust:"rgba(255,255,255,.3)",border:"none",cursor:"pointer",transition:"all .15s"}}/>
          ))}
        </div>
        <div style={{width:32,height:1,background:"rgba(255,255,255,.1)",margin:"4px 0"}}/>
        {/* UNDO/CLEAR */}
        <button title="Deshacer" onClick={undo} style={{width:40,height:40,border:"none",borderRadius:4,background:"transparent",cursor:"pointer",color:"rgba(255,255,255,.6)",fontSize:"0.9rem",transition:"color .15s"}} onMouseEnter={e=>e.currentTarget.style.color="#fff"} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.6)"}>↩</button>
        <button title="Limpiar" onClick={clearCanvas} style={{width:40,height:40,border:"none",borderRadius:4,background:"transparent",cursor:"pointer",color:"rgba(255,255,255,.6)",fontSize:"0.9rem"}} onMouseEnter={e=>e.currentTarget.style.color="#fff"} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.6)"}>🗑</button>
        <button title="Subir imagen" onClick={()=>fileRef.current?.click()} style={{width:40,height:40,border:"none",borderRadius:4,background:"transparent",cursor:"pointer",color:"rgba(255,255,255,.6)",fontSize:"0.9rem"}} onMouseEnter={e=>e.currentTarget.style.color="#fff"} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.6)"}>🖼</button>
        <button title="Descargar" onClick={downloadCanvas} style={{width:40,height:40,border:"none",borderRadius:4,background:"transparent",cursor:"pointer",color:"rgba(255,255,255,.6)",fontSize:"0.9rem"}} onMouseEnter={e=>e.currentTarget.style.color="#fff"} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,.6)"}>⬇</button>
        <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>addImage(e.target.files[0])}/>
      </div>

      {/* MAIN CANVAS AREA */}
      <div ref={containerRef} style={{flex:1,position:"relative",overflow:"hidden",cursor:tool==="hand"?"grab":tool==="eraser"?"cell":"crosshair"}}>
        {/* HEADER BAR */}
        <div style={{position:"absolute",top:0,left:0,right:0,height:44,background:"rgba(26,26,46,.92)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",gap:12,padding:"0 16px",zIndex:20,borderBottom:"1px solid rgba(255,255,255,.06)"}}>
          <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1rem",color:"rgba(255,255,255,.5)",letterSpacing:"0.1em"}}>CRITIQUE BOARD</span>
          <div style={{flex:1}}/>
          {/* COLOR PALETTE */}
          <div style={{display:"flex",gap:4,alignItems:"center"}}>
            {COLORS.map(c=>(
              <button key={c} onClick={()=>setColor(c)} style={{width:18,height:18,borderRadius:"50%",background:c,border:`2px solid ${color===c?"#fff":"transparent"}`,cursor:"pointer",transition:"transform .15s",transform:color===c?"scale(1.3)":"scale(1)",flexShrink:0}}/>
            ))}
            <input type="color" value={color} onChange={e=>setColor(e.target.value)} style={{width:24,height:24,borderRadius:"50%",border:"none",cursor:"pointer",background:"none",padding:0}} title="Color personalizado"/>
          </div>
          <div style={{width:1,height:20,background:"rgba(255,255,255,.1)"}}/>
          {/* ZOOM */}
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <button onClick={()=>setZoom(z=>Math.max(.25,z-.25))} style={{width:24,height:24,background:"rgba(255,255,255,.08)",border:"none",color:"#fff",cursor:"pointer",borderRadius:3,fontSize:"0.9rem"}}>−</button>
            <span style={{fontSize:"0.72rem",color:"rgba(255,255,255,.5)",minWidth:40,textAlign:"center"}}>{Math.round(zoom*100)}%</span>
            <button onClick={()=>setZoom(z=>Math.min(4,z+.25))} style={{width:24,height:24,background:"rgba(255,255,255,.08)",border:"none",color:"#fff",cursor:"pointer",borderRadius:3,fontSize:"0.9rem"}}>+</button>
          </div>
          <button onClick={()=>{setZoom(1);setPan({x:0,y:0});}} style={{padding:"4px 10px",background:"rgba(255,255,255,.06)",border:"none",color:"rgba(255,255,255,.5)",cursor:"pointer",borderRadius:3,fontSize:"0.7rem"}}>Reset</button>
          <button onClick={getAICritique} disabled={loadingCritique} style={{padding:"5px 14px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",borderRadius:3,fontSize:"0.72rem",fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",display:"flex",alignItems:"center",gap:6}}>
            {loadingCritique?<><span style={{width:10,height:10,border:"2px solid rgba(255,255,255,.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .65s linear infinite",display:"inline-block"}}/>Analizando...</>:"✨ AI Critica"}
          </button>
        </div>

        {/* CANVAS + IMAGES */}
        <div style={{position:"absolute",top:44,left:0,right:0,bottom:0,overflow:"hidden"}}
          onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw}>
          {/* GRID BACKGROUND */}
          <svg style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:.15}} xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width={40*zoom} height={40*zoom} patternUnits="userSpaceOnUse" x={pan.x*zoom%( 40*zoom)} y={pan.y*zoom%(40*zoom)}>
                <path d={`M ${40*zoom} 0 L 0 0 0 ${40*zoom}`} fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)"/>
          </svg>

          {/* UPLOADED IMAGES */}
          {images.map(img=>(
            <div key={img.id} style={{position:"absolute",left:img.x*zoom+pan.x*zoom,top:(img.y+44/zoom)*zoom+pan.y*zoom-44,cursor:"move",userSelect:"none",border:selectedImg===img.id?"2px solid #c14a2f":"2px solid transparent"}}
              onMouseDown={e=>{e.stopPropagation();setSelectedImg(img.id);setDraggingImg({id:img.id,sx:e.clientX-img.x*zoom,sy:e.clientY-img.y*zoom});}}>
              <img src={img.url} style={{width:img.w*zoom,height:img.h*zoom,display:"block",pointerEvents:"none"}} alt="board"/>
              {selectedImg===img.id&&<button onClick={e=>{e.stopPropagation();setImages(p=>p.filter(i=>i.id!==img.id));setSelectedImg(null);}} style={{position:"absolute",top:-10,right:-10,width:20,height:20,borderRadius:"50%",background:"#c14a2f",border:"none",color:"#fff",cursor:"pointer",fontSize:"0.7rem",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>}
            </div>
          ))}

          {/* DRAWING CANVAS */}
          <canvas ref={canvasRef} width={3000} height={2000}
            style={{position:"absolute",top:0,left:0,transform:`scale(${zoom}) translate(${pan.x}px,${pan.y}px)`,transformOrigin:"0 0",imageRendering:"pixelated"}}/>
        </div>

        {/* CURRENT TOOL LABEL */}
        <div style={{position:"absolute",bottom:12,left:68,background:"rgba(0,0,0,.5)",padding:"4px 10px",borderRadius:20,fontSize:"0.68rem",color:"rgba(255,255,255,.5)",pointerEvents:"none"}}>
          {TOOLS.find(t=>t.id===tool)?.label} · {tool!=="eraser"&&tool!=="hand"?<span style={{color:color,fontWeight:700}}>■ </span>:""} Tamaño {size}
        </div>
      </div>

      {/* RIGHT PANEL — AI CRITIQUE */}
      {critique&&(
        <div style={{width:300,background:C.slate,borderLeft:"1px solid rgba(255,255,255,.06)",display:"flex",flexDirection:"column",flexShrink:0,overflow:"hidden"}}>
          <div style={{padding:"14px 16px",borderBottom:"1px solid rgba(255,255,255,.06)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:"0.72rem",fontWeight:700,color:C.rust,letterSpacing:"0.1em",textTransform:"uppercase"}}>AI Crítica</span>
            <button onClick={()=>setCritique(null)} style={{background:"none",border:"none",color:"rgba(255,255,255,.4)",cursor:"pointer",fontSize:"1rem"}}>×</button>
          </div>
          <div style={{flex:1,overflowY:"auto",padding:"16px",fontSize:"0.8rem",lineHeight:1.75,color:"rgba(255,255,255,.7)",whiteSpace:"pre-wrap"}}>
            {critique}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── TITLE BLOCK LIBRARY DATA ─────────────────────────────────
// Reemplaza las URLs de download_url con los links reales de tus archivos .rfa
// (Google Drive, Dropbox, GitHub Releases, etc.)
const TB_LIBRARY = [
  {
    id:"tb01",
    name:"CAAPPR Estándar A",
    style:"CAAPPR (Puerto Rico)",
    sizes:["Arch D 24×36\"","Arch E 36×48\""],
    description:"Title block institucional con cajetín completo, tabla de revisiones, espacio para logo y campos CAAPPR. Ideal para entrega de permisos en Puerto Rico.",
    features:["Campos automáticos Project Name, Sheet Number, Scale","Tabla de revisiones con 5 filas","Espacio para logo de firma","Compatible con Revit 2022–2024"],
    preview_color:"#1a3a6b",
    tag:"CAAPPR",
    tag_color:"#1a3a6b",
    download_url:"https://drive.google.com/uc?export=download&id=TU_ID_AQUI_01",
    file:"FORMA_TitleBlock_CAAPPR_A.rfa",
    free: true,
  },
  {
    id:"tb02",
    name:"CAAPPR Estándar B",
    style:"CAAPPR (Puerto Rico)",
    sizes:["Letter 8.5×11\"","Tabloid 11×17\""],
    description:"Versión compacta del title block CAAPPR para formatos Letter y Tabloid. Para reportes, memos técnicos y planos de detalle.",
    features:["Optimizado para formatos pequeños","Campos esenciales sin elementos innecesarios","Borde doble con margen reglamentario","Compatible con Revit 2022–2024"],
    preview_color:"#1a3a6b",
    tag:"CAAPPR",
    tag_color:"#1a3a6b",
    download_url:"https://drive.google.com/uc?export=download&id=TU_ID_AQUI_02",
    file:"FORMA_TitleBlock_CAAPPR_B.rfa",
    free: true,
  },
  {
    id:"tb03",
    name:"Moderno Minimalista",
    style:"Moderno",
    sizes:["Arch D 24×36\"","Arch E 36×48\""],
    description:"Diseño limpio y contemporáneo con tipografía sans-serif, líneas finas y énfasis en el número de lámina. Para estudios de arquitectura con identidad visual moderna.",
    features:["Tipografía Helvetica / Arial","Número de lámina prominente","Banda de color personalizable","Compatible con Revit 2022–2024"],
    preview_color:"#c14a2f",
    tag:"Moderno",
    tag_color:"#c14a2f",
    download_url:"https://drive.google.com/uc?export=download&id=TU_ID_AQUI_03",
    file:"FORMA_TitleBlock_Moderno.rfa",
    free: false,
  },
  {
    id:"tb04",
    name:"Clásico Institucional",
    style:"Clásico",
    sizes:["Arch D 24×36\"","Arch E 36×48\""],
    description:"Estilo formal con doble borde, cajetín estructurado y espacio amplio para sello profesional. Para firmas establecidas y documentación de construcción.",
    features:["Doble borde exterior","Espacio para sello profesional","Cajetín con subdivisiones detalladas","Compatible con Revit 2022–2024"],
    preview_color:"#2a3240",
    tag:"Clásico",
    tag_color:"#2a3240",
    download_url:"https://drive.google.com/uc?export=download&id=TU_ID_AQUI_04",
    file:"FORMA_TitleBlock_Clasico.rfa",
    free: false,
  },
  {
    id:"tb05",
    name:"Multifamiliar / Comercial",
    style:"Profesional",
    sizes:["Arch D 24×36\"","Arch E 36×48\""],
    description:"Title block para proyectos de mayor escala. Incluye campos para coordinador BIM, múltiples disciplinas y bloque de aprobaciones.",
    features:["Bloque de aprobaciones multidisciplinario","Campo para coordinador BIM","Revisiones ampliadas (8 filas)","Compatible con Revit 2022–2024"],
    preview_color:"#8a5000",
    tag:"Profesional",
    tag_color:"#8a5000",
    download_url:"https://drive.google.com/uc?export=download&id=TU_ID_AQUI_05",
    file:"FORMA_TitleBlock_Multifamiliar.rfa",
    free: false,
  },
  {
    id:"tb06",
    name:"Residencial Compact",
    style:"Residencial",
    sizes:["Tabloid 11×17\"","Letter 8.5×11\""],
    description:"Diseñado específicamente para proyectos residenciales menores. Simple, directo y con espacio para la información esencial de una vivienda.",
    features:["Campos para número de permiso municipal","Espacio para AOR y firma","Sencillo de completar","Compatible con Revit 2022–2024"],
    preview_color:"#4caf82",
    tag:"Residencial",
    tag_color:"#4caf82",
    download_url:"https://drive.google.com/uc?export=download&id=TU_ID_AQUI_06",
    file:"FORMA_TitleBlock_Residencial.rfa",
    free: false,
  },
];

// ─── NEW TITLE BLOCK PAGE ──────────────────────────────────────
function TitleBlockPage(){
  const [filter, setFilter] = useState("Todos");
  const [downloaded, setDownloaded] = useState({});
  const [tab, setTab] = useState("library"); // "library" | "custom"
  const [form, setForm] = useState({name:"",firm:"",email:"",phone:"",style:"",sizes:"",notes:""});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const setF = (k,v) => setForm(p=>({...p,[k]:v}));

  const filters = ["Todos","CAAPPR","Moderno","Clásico","Profesional","Residencial"];
  const visible = filter==="Todos" ? TB_LIBRARY : TB_LIBRARY.filter(t=>t.tag===filter);

  const handleDownload = (tb) => {
    setDownloaded(p=>({...p,[tb.id]:true}));
    window.open(tb.download_url, "_blank");
  };

  const handleSubmit = async () => {
    if(!form.name||!form.email) return;
    setSending(true);
    try {
      // Formspree — reemplaza YOUR_FORM_ID con tu ID de formspree.io
      await fetch("https://formspree.io/f/YOUR_FORM_ID", {
        method:"POST",
        headers:{"Content-Type":"application/json","Accept":"application/json"},
        body:JSON.stringify({
          nombre: form.name,
          firma: form.firm,
          email: form.email,
          telefono: form.phone,
          estilo: form.style,
          tamanos: form.sizes,
          notas: form.notes,
          _subject: `FORMA — Solicitud de Title Block Personalizado: ${form.firm||form.name}`,
        })
      });
      setSent(true);
    } catch(e) {
      setSent(true); // show success anyway for demo
    }
    setSending(false);
  };

  return (
    <PageLayout>
      {/* HEADER */}
      <div style={{borderLeft:`4px solid ${C.rust}`,paddingLeft:20,marginBottom:32}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:4}}>TITLE BLOCKS</div>
        <p style={{fontSize:"0.88rem",color:C.mist,fontWeight:300}}>Descarga title blocks profesionales listos para Revit o solicita uno personalizado para tu firma.</p>
      </div>

      {/* TAB SWITCHER */}
      <div style={{display:"flex",gap:2,marginBottom:32,background:C.bone,borderRadius:3,padding:3,alignSelf:"flex-start",width:"fit-content"}}>
        {[{k:"library",label:"Librería de Descarga"},{k:"custom",label:"Servicio Personalizado"}].map(t=>(
          <button key={t.k} onClick={()=>setTab(t.k)} style={{padding:"9px 22px",border:"none",borderRadius:2,cursor:"pointer",fontSize:"0.76rem",fontWeight:700,letterSpacing:"0.05em",textTransform:"uppercase",background:tab===t.k?C.slate:"transparent",color:tab===t.k?"#fff":C.mist,transition:"all .2s"}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── LIBRARY TAB ── */}
      {tab==="library"&&(
        <div>
          {/* FILTER BAR */}
          <div style={{display:"flex",gap:6,marginBottom:24,flexWrap:"wrap",alignItems:"center"}}>
            <span style={{fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase",marginRight:4}}>Filtrar:</span>
            {filters.map(f=>(
              <button key={f} onClick={()=>setFilter(f)} style={{padding:"5px 14px",border:`1px solid ${filter===f?C.rust:C.bone}`,borderRadius:2,cursor:"pointer",fontSize:"0.72rem",fontWeight:filter===f?700:400,background:filter===f?C.rust:"transparent",color:filter===f?"#fff":C.slate,transition:"all .2s"}}>
                {f}
              </button>
            ))}
          </div>

          {/* FREE BADGE NOTICE */}
          <div style={{background:C.light,border:`1px solid ${C.bone}`,borderRadius:4,padding:"10px 16px",marginBottom:20,display:"flex",gap:10,alignItems:"center"}}>
            <div style={{width:8,height:8,borderRadius:"50%",background:"#4caf82",flexShrink:0}}/>
            <span style={{fontSize:"0.78rem",color:C.slate}}>Los title blocks marcados como <strong>Gratis</strong> están disponibles para todos. Los demás requieren membresía activa.</span>
          </div>

          {/* GRID */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:16,marginBottom:32}}>
            {visible.map(tb=>(
              <div key={tb.id} style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,overflow:"hidden",display:"flex",flexDirection:"column",transition:"box-shadow .2s",boxShadow:"0 1px 4px rgba(0,0,0,.04)"}}
                onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,.1)"}
                onMouseLeave={e=>e.currentTarget.style.boxShadow="0 1px 4px rgba(0,0,0,.04)"}>

                {/* PREVIEW PANEL */}
                <div style={{height:140,background:C.slate,position:"relative",overflow:"hidden",flexShrink:0}}>
                  {/* Blueprint grid */}
                  <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px)",backgroundSize:"20px 20px"}}/>
                  {/* Simulated title block layout */}
                  <div style={{position:"absolute",inset:12,border:`1.5px solid rgba(255,255,255,.18)`,borderRadius:2}}>
                    <div style={{position:"absolute",right:0,top:0,bottom:0,width:"28%",background:`${tb.preview_color}cc`,borderLeft:"1px solid rgba(255,255,255,.15)",display:"flex",flexDirection:"column",padding:6,gap:3}}>
                      <div style={{height:28,background:"rgba(255,255,255,.12)",borderRadius:1}}/>
                      <div style={{height:2,background:`rgba(255,255,255,.25)`}}/>
                      <div style={{height:8,background:"rgba(255,255,255,.08)",borderRadius:1}}/>
                      <div style={{height:8,background:"rgba(255,255,255,.08)",borderRadius:1}}/>
                      <div style={{flex:1,background:"rgba(255,255,255,.04)",borderRadius:1,marginTop:4}}/>
                      <div style={{height:16,background:tb.preview_color,borderRadius:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <div style={{fontSize:"0.45rem",color:"rgba(255,255,255,.7)",letterSpacing:"0.1em",fontWeight:700}}>A-1.01</div>
                      </div>
                    </div>
                    <div style={{position:"absolute",left:6,top:6,bottom:6,right:"30%",display:"flex",alignItems:"center",justifyContent:"center"}}>
                      <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.8rem",color:"rgba(255,255,255,.06)",letterSpacing:"0.05em"}}>FORMA</div>
                    </div>
                  </div>
                  {/* FREE badge */}
                  {tb.free&&(
                    <div style={{position:"absolute",top:8,left:8,background:"#4caf82",color:"#fff",fontSize:"0.58rem",fontWeight:700,padding:"2px 8px",borderRadius:2,letterSpacing:"0.08em",textTransform:"uppercase"}}>Gratis</div>
                  )}
                  {downloaded[tb.id]&&(
                    <div style={{position:"absolute",top:8,right:8,background:"rgba(0,0,0,.5)",color:"#fff",fontSize:"0.58rem",fontWeight:700,padding:"2px 8px",borderRadius:2,letterSpacing:"0.08em"}}>Descargado</div>
                  )}
                </div>

                {/* CONTENT */}
                <div style={{padding:"16px 18px",flex:1,display:"flex",flexDirection:"column"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8,gap:8}}>
                    <h3 style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.1rem",color:C.ink,lineHeight:1.2,flex:1}}>{tb.name}</h3>
                    <span style={{fontSize:"0.58rem",fontWeight:700,padding:"2px 8px",borderRadius:2,background:tb.tag_color+"18",color:tb.tag_color,letterSpacing:"0.08em",textTransform:"uppercase",flexShrink:0}}>{tb.tag}</span>
                  </div>
                  <p style={{fontSize:"0.78rem",lineHeight:1.7,color:"#666",fontWeight:300,marginBottom:12,flex:1}}>{tb.description}</p>
                  <div style={{marginBottom:12}}>
                    <div style={{fontSize:"0.62rem",fontWeight:700,color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:6}}>Incluye</div>
                    {tb.features.map((f,i)=>(
                      <div key={i} style={{display:"flex",gap:6,fontSize:"0.74rem",color:C.slate,padding:"2px 0"}}>
                        <span style={{color:C.rust,flexShrink:0}}>—</span><span>{f}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{marginBottom:14}}>
                    <div style={{fontSize:"0.62rem",fontWeight:700,color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>Formatos</div>
                    <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                      {tb.sizes.map((s,i)=>(
                        <span key={i} style={{fontSize:"0.62rem",padding:"2px 8px",background:C.light,border:`1px solid ${C.bone}`,borderRadius:2,color:C.slate}}>{s}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}>
                    <button onClick={()=>handleDownload(tb)} style={{flex:1,padding:"9px 0",background:downloaded[tb.id]?C.slate:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.72rem",fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",borderRadius:2,transition:"background .2s"}}
                      onMouseEnter={e=>e.currentTarget.style.background=C.slate}
                      onMouseLeave={e=>e.currentTarget.style.background=downloaded[tb.id]?C.slate:C.rust}>
                      {downloaded[tb.id]?"Descargar de nuevo":"Descargar .rfa"}
                    </button>
                    <div style={{fontSize:"0.6rem",color:C.mist,textAlign:"right",lineHeight:1.4}}>
                      <code style={{display:"block",fontFamily:"monospace",color:C.rust,fontSize:"0.62rem"}}>.rfa</code>
                      Revit Family
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* HOW TO USE */}
          <div style={{background:C.slate,borderRadius:4,padding:"1.8rem 2rem"}}>
            <div style={{fontSize:"0.68rem",fontWeight:700,color:C.gold,letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:16}}>Cómo usar un .rfa en Revit</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:16}}>
              {[
                {n:"01",text:"Descarga el archivo .rfa a tu computadora"},
                {n:"02",text:"En Revit: Insert > Load Family > selecciona el .rfa"},
                {n:"03",text:"View > New > Sheet — en el dropdown elige el title block cargado"},
                {n:"04",text:"Manage > Project Information para llenar los campos automáticos"},
              ].map((s,i)=>(
                <div key={i} style={{display:"flex",gap:12,alignItems:"flex-start"}}>
                  <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.6rem",color:C.rust,lineHeight:1,flexShrink:0}}>{s.n}</div>
                  <p style={{fontSize:"0.78rem",color:"rgba(255,255,255,.55)",lineHeight:1.65,margin:0}}>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── CUSTOM SERVICE TAB ── */}
      {tab==="custom"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:32,alignItems:"flex-start"}}>

          {/* LEFT — INFO */}
          <div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2rem",color:C.ink,lineHeight:1,marginBottom:8}}>TITLE BLOCK PERSONALIZADO</div>
            <p style={{fontSize:"0.88rem",lineHeight:1.8,color:C.slate,fontWeight:300,marginBottom:24}}>
              Creamos el title block de tu firma desde cero — con tu logo, colores, tipografía y todos los campos que necesitas. Entrega en formato <strong>.rfa</strong> nativo de Revit, listo para cargar en cualquier proyecto.
            </p>
            <div style={{marginBottom:28}}>
              <div style={{fontSize:"0.68rem",fontWeight:700,color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:12}}>El servicio incluye</div>
              {[
                "Diseño basado en identidad visual de tu firma",
                "Logo, colores y tipografía personalizados",
                "Todos los campos automáticos de Revit (Project Name, Sheet Number, etc.)",
                "Tabla de revisiones configurable",
                "Compatibilidad verificada Revit 2022–2024",
                "Entrega en 5–7 días hábiles",
                "Una ronda de revisiones incluida",
              ].map((f,i)=>(
                <div key={i} style={{display:"flex",gap:10,padding:"6px 0",borderBottom:`1px solid ${C.bone}`,fontSize:"0.83rem",color:C.slate}}>
                  <span style={{color:C.rust,flexShrink:0}}>—</span><span>{f}</span>
                </div>
              ))}
            </div>
            <div style={{background:C.ink,borderRadius:4,padding:"20px 22px"}}>
              <div style={{fontSize:"0.62rem",fontWeight:700,color:C.gold,letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:6}}>Precio</div>
              <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2.4rem",color:"#fff",lineHeight:1,marginBottom:4}}>$150</div>
              <div style={{fontSize:"0.76rem",color:"rgba(255,255,255,.45)"}}>pago único · entrega en .rfa nativo</div>
              <div style={{marginTop:12,fontSize:"0.72rem",color:"rgba(255,255,255,.3)",lineHeight:1.6}}>
                Miembros activos de FORMA reciben un 20% de descuento.
              </div>
            </div>
          </div>

          {/* RIGHT — FORM */}
          <div>
            {sent?(
              <div style={{background:"#e8f4ea",border:"1px solid #4caf8244",borderRadius:4,padding:"2.5rem",textAlign:"center"}}>
                <div style={{width:52,height:52,borderRadius:"50%",background:"#4caf82",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",fontSize:"1.4rem",color:"#fff",fontWeight:700}}>✓</div>
                <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.6rem",color:"#1a4d2a",marginBottom:8}}>SOLICITUD ENVIADA</div>
                <p style={{fontSize:"0.84rem",color:"#2d6e3e",lineHeight:1.75,maxWidth:320,margin:"0 auto 20px"}}>
                  Recibimos tu solicitud. Te contactaremos en las próximas 24–48 horas hábiles para coordinar los detalles.
                </p>
                <button onClick={()=>{setSent(false);setForm({name:"",firm:"",email:"",phone:"",style:"",sizes:"",notes:""});}} style={{padding:"9px 22px",background:"#2d6e3e",color:"#fff",border:"none",cursor:"pointer",fontSize:"0.74rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2}}>
                  Nueva Solicitud
                </button>
              </div>
            ):(
              <div style={{background:C.white,border:`1px solid ${C.bone}`,borderRadius:4,padding:"24px 26px"}}>
                <div style={{fontSize:"0.72rem",fontWeight:700,color:C.rust,letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:20,paddingBottom:10,borderBottom:`2px solid ${C.rust}`}}>Formulario de Solicitud</div>
                <div style={{display:"flex",flexDirection:"column",gap:14}}>
                  {[
                    {k:"name",label:"Nombre completo *",ph:"Tu nombre",required:true},
                    {k:"firm",label:"Nombre de la firma",ph:"García & Asociados, AIA"},
                    {k:"email",label:"Correo electrónico *",ph:"correo@firma.pr",type:"email",required:true},
                    {k:"phone",label:"Teléfono / WhatsApp",ph:"(787) 555-0000"},
                  ].map(f=>(
                    <div key={f.k}>
                      <label style={{display:"block",fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:C.slate,marginBottom:5}}>{f.label}</label>
                      <input className="tb-input" type={f.type||"text"} value={form[f.k]} onChange={e=>setF(f.k,e.target.value)} placeholder={f.ph} required={f.required}/>
                    </div>
                  ))}
                  <div>
                    <label style={{display:"block",fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:C.slate,marginBottom:5}}>Estilo preferido</label>
                    <select className="tb-select" value={form.style} onChange={e=>setF("style",e.target.value)}>
                      <option value="">Seleccionar...</option>
                      {["CAAPPR (Puerto Rico)","Moderno / Minimalista","Clásico / Formal","Según mi identidad de marca","No estoy seguro — necesito orientación"].map(s=><option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{display:"block",fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:C.slate,marginBottom:5}}>Formatos / Tamaños necesarios</label>
                    <select className="tb-select" value={form.sizes} onChange={e=>setF("sizes",e.target.value)}>
                      <option value="">Seleccionar...</option>
                      {["Arch D (24×36\") solamente","Arch D + Arch E (24×36\" y 36×48\")","Tabloid (11×17\") solamente","Letter + Tabloid","Todos los tamaños","No estoy seguro"].map(s=><option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{display:"block",fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:C.slate,marginBottom:5}}>Notas adicionales</label>
                    <textarea className="tb-input tb-textarea" value={form.notes} onChange={e=>setF("notes",e.target.value)} placeholder="Describe elementos especiales, campos adicionales, colores de marca, o cualquier requerimiento específico..." rows={4} style={{resize:"vertical",minHeight:80}}/>
                  </div>
                  <div style={{background:C.light,border:`1px solid ${C.bone}`,borderRadius:3,padding:"10px 14px",fontSize:"0.74rem",color:C.mist,lineHeight:1.6}}>
                    Al enviar, recibirás una confirmación y te contactaremos para coordinar el pago y el envío de tu logo y assets.
                  </div>
                  <button onClick={handleSubmit} disabled={sending||!form.name||!form.email} style={{padding:"12px",background:sending||!form.name||!form.email?C.mist:C.rust,color:"#fff",border:"none",cursor:sending||!form.name||!form.email?"not-allowed":"pointer",fontSize:"0.82rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"background .2s",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}
                    onMouseEnter={e=>{if(form.name&&form.email&&!sending)e.currentTarget.style.background=C.slate}}
                    onMouseLeave={e=>{if(form.name&&form.email&&!sending)e.currentTarget.style.background=C.rust}}>
                    {sending&&<span style={{width:14,height:14,border:"2px solid rgba(255,255,255,.35)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .65s linear infinite",display:"inline-block"}}/>}
                    {sending?"Enviando...":"Enviar Solicitud →"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </PageLayout>
  );
}

function SiteViewerPage(){
  return(
    <PageLayout maxWidth={700}>
      <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.8rem",color:C.ink,lineHeight:1,marginBottom:6}}>AR SITE VIEWER</div>
      <p style={{fontSize:"0.86rem",color:C.mist,marginBottom:28}}>Ve tu edificio superpuesto en el terreno real a escala completa desde tu smartphone.</p>
      <div style={{background:C.slate,borderRadius:6,padding:"3rem",textAlign:"center",marginBottom:24,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)",backgroundSize:"32px 32px"}}/>
        <div style={{position:"relative",zIndex:2}}>
          <div style={{width:100,height:160,margin:"0 auto 20px",background:"#1a2535",borderRadius:20,border:"2px solid rgba(255,255,255,.15)",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:8}}>
            <div style={{width:50,border:"1px solid rgba(200,146,58,.7)",display:"flex",flexDirection:"column"}}>
              <div style={{height:8,background:"rgba(200,146,58,.2)"}}/>
              <div style={{height:30,background:"rgba(200,146,58,.08)"}}/>
            </div>
            <div style={{fontSize:"0.6rem",color:"rgba(255,255,255,.3)",letterSpacing:"0.1em",textTransform:"uppercase"}}>AR Active</div>
          </div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.8rem",color:C.white,marginBottom:8}}>PRÓXIMAMENTE</div>
          <p style={{fontSize:"0.84rem",color:"rgba(255,255,255,.5)",fontWeight:300,maxWidth:420,margin:"0 auto"}}>
            Disponible para iOS y Android. Sube tu modelo Revit, ve al sitio y ve el edificio a escala real.
          </p>
        </div>
      </div>
      {["Escala real en tu sitio de construcción","Compatible con iOS y Android","No requiere equipo especial — solo tu teléfono","Ideal para presentaciones a clientes en sitio"].map((f,i)=>(
        <div key={i} style={{display:"flex",gap:12,padding:"12px 0",borderBottom:i<3?`1px solid ${C.bone}`:"none"}}>
          <span style={{width:28,height:28,background:C.rust+"18",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:C.rust,fontSize:"0.8rem"}}></span>
          <span style={{fontSize:"0.86rem",color:C.slate,lineHeight:1.6}}>{f}</span>
        </div>
      ))}
    </PageLayout>
  );
}

// ─── COURSES INDEX PAGE ───────────────────────────────────────
function CoursesIndexPage({navigate}){
  const [lang] = useLang();
  const tl = (es,en) => lang==="en"?(en||es):es;
  const [hovered, setHovered] = useState(null);
  const levels = [
    {id:"beginner",label:"BEGINNER",icon:"01",color:"#4caf82",desc:tl("Desde cero. Interfaz, familias básicas y documentación residencial.","From scratch. Interface, basic families and residential documentation."),modules:8,hrs:"12 hrs",prereq:tl("Ninguno","None")},
    {id:"intermediate",label:tl("INTERMEDIO","INTERMEDIATE"),icon:"02",color:C.gold,desc:tl("Modelado avanzado, MEP básico, coordinación entre disciplinas y gestión de vistas.","Advanced modeling, basic MEP, cross-discipline coordination."),modules:10,hrs:"18 hrs",prereq:tl("Nivel Beginner","Beginner level")},
    {id:"advanced",label:tl("AVANZADO","ADVANCED"),icon:"03",color:C.rust,desc:tl("Dynamo, BIM management, familias paramétricas complejas y workflows profesionales.","Dynamo, BIM management, complex parametric families and professional workflows."),modules:12,hrs:"24 hrs",prereq:tl("Nivel Intermedio","Intermediate level")},
  ];
  return(
    <div style={{background:C.navy, minHeight:"100%"}}>
      {/* HERO HEADER */}
      <div style={{background:C.slate,padding:"4rem clamp(1.5rem,5vw,5rem)",position:"relative",overflow:"hidden",borderBottom:"1px solid rgba(255,255,255,.06)"}}>
        <div style={{position:"absolute",right:0,top:0,bottom:0,width:"55%",backgroundImage:"linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px)",backgroundSize:"40px 40px"}}/>
        <div style={{position:"absolute",right:"clamp(2rem,8vw,6rem)",top:"50%",transform:"translateY(-50%)",fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(8rem,18vw,14rem)",lineHeight:1,color:"transparent",WebkitTextStroke:"1px rgba(200,146,58,.1)",userSelect:"none"}}>01</div>
        <div style={{position:"relative",zIndex:2,maxWidth:600}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
            <div style={{width:20,height:1,background:C.gold}}/>
            <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.gold}}>{tl("Programas de Estudio","Study Programs")}</span>
          </div>
          <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(3rem,7vw,5rem)",lineHeight:.9,color:"#fff",marginBottom:16}}>
            {tl("CURSOS","COURSES")}
          </h1>
          <p style={{fontSize:"0.95rem",lineHeight:1.8,color:"rgba(255,255,255,.55)",fontWeight:300,maxWidth:480}}>
            {tl("Tres niveles progresivos. Desde tu primer muro en Revit hasta BIM management profesional — en español, con estándares de Puerto Rico.","Three progressive levels. From your first Revit wall to professional BIM management — in Spanish, with Puerto Rico standards.")}
          </p>
        </div>
      </div>

      {/* COURSE CARDS — FULL BLEED ROWS */}
      {levels.map((l,i)=>(
        <div key={l.id}
          style={{display:"grid",gridTemplateColumns:"1fr 1fr",borderBottom:"1px solid rgba(255,255,255,.05)",background:hovered===l.id?"rgba(255,255,255,.03)":i%2===0?"rgba(255,255,255,.01)":"transparent",transition:"background .2s",cursor:"pointer"}}
          onMouseEnter={()=>setHovered(l.id)} onMouseLeave={()=>setHovered(null)}
          onClick={()=>navigate("course",l.id)}>
          {/* LEFT */}
          <div style={{padding:"clamp(2rem,5vw,4rem) clamp(1.5rem,5vw,5rem)",borderRight:"1px solid rgba(255,255,255,.05)"}}>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"5rem",color:l.color,opacity:.2,lineHeight:1,marginBottom:8}}>{l.icon}</div>
            <div style={{display:"inline-block",padding:"3px 10px",background:l.color+"22",color:l.color,fontSize:"0.66rem",fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",borderRadius:2,marginBottom:16}}>{l.label}</div>
            <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(2rem,4vw,3.2rem)",color:"#fff",lineHeight:.95,marginBottom:14}}>{l.label}</h2>
            <p style={{fontSize:"0.9rem",lineHeight:1.8,color:"rgba(255,255,255,.5)",fontWeight:300,maxWidth:400}}>{l.desc}</p>
          </div>
          {/* RIGHT */}
          <div style={{padding:"clamp(2rem,5vw,4rem) clamp(1.5rem,5vw,5rem)",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
            <div>
              {[
                [tl("Módulos","Modules"), l.modules],
                [tl("Duración","Duration"), l.hrs],
                [tl("Prerequisito","Prerequisite"), l.prereq],
              ].map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"12px 0",borderBottom:"1px solid rgba(255,255,255,.06)"}}>
                  <span style={{fontSize:"0.76rem",color:"rgba(255,255,255,.35)",textTransform:"uppercase",letterSpacing:"0.08em"}}>{k}</span>
                  <span style={{fontSize:"0.86rem",fontWeight:700,color:"#fff"}}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:10,marginTop:28,flexWrap:"wrap"}}>
              <button onClick={e=>{e.stopPropagation();navigate("course",l.id);}} style={{padding:"11px 28px",background:l.color,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.76rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"opacity .15s"}}
                onMouseEnter={e=>e.currentTarget.style.opacity=".85"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                {tl("Ver Curso →","View Course →")}
              </button>
              <button onClick={e=>{e.stopPropagation();navigate("exam",l.id);}} style={{padding:"11px 24px",background:"transparent",border:"1px solid rgba(255,255,255,.15)",color:"rgba(255,255,255,.5)",cursor:"pointer",fontSize:"0.72rem",fontWeight:600,borderRadius:2,transition:"all .15s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,.4)";e.currentTarget.style.color="#fff"}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,.15)";e.currentTarget.style.color="rgba(255,255,255,.5)"}}>
                {tl("Tomar Examen","Take Exam")}
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* EXAMS FOOTER STRIP */}
      <div style={{background:C.rust,padding:"3rem clamp(1.5rem,5vw,5rem)",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:16}}>
        <div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.6rem",color:"#fff",marginBottom:4}}>{tl("EXÁMENES FINALES","FINAL EXAMS")}</div>
          <p style={{fontSize:"0.82rem",color:"rgba(255,255,255,.7)",margin:0}}>{tl("Pon a prueba tus conocimientos con 10 preguntas y timer.","Test your knowledge with 10 questions and a timer.")}</p>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {[{id:"beginner",label:tl("Beginner","Beginner"),c:"rgba(76,175,130,.85)"},{id:"intermediate",label:tl("Intermedio","Intermediate"),c:"rgba(200,146,58,.85)"},{id:"advanced",label:tl("Avanzado","Advanced"),c:"rgba(255,255,255,.15)"}].map(e=>(
            <button key={e.id} onClick={()=>navigate("exam",e.id)} style={{padding:"9px 20px",background:e.c,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.74rem",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",borderRadius:2,transition:"opacity .15s"}}
              onMouseEnter={e=>e.currentTarget.style.opacity=".8"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
              {e.label} →
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── TOOLS INDEX PAGE ─────────────────────────────────────────
function ToolsIndexPage({navigate}){
  const [lang] = useLang();
  const tl = (es,en) => lang==="en"?(en||es):es;
  const [hov,setHov]=useState(null);
  const tools = [
    {id:"shortcuts",icon:"⌨",label:tl("Atajos de Teclado","Keyboard Shortcuts"),desc:tl("Más de 80 shortcuts esenciales de Revit organizados por categoría.","80+ essential Revit shortcuts organized by category."),color:C.gold},
    {id:"tips",icon:"💡",label:tl("Tips de Revit","Revit Tips"),desc:tl("Consejos prácticos para sacar el máximo provecho de Revit 2024.","Practical tips to get the most out of Revit 2024."),color:"#4caf82"},
    {id:"library",icon:"📦",label:tl("Librería de Familias","Family Library"),desc:tl("Familias .rfa curadas y listas para descargar.","Curated .rfa families ready to download."),color:C.rust},
    {id:"glossary",icon:"📖",label:tl("Glosario BIM/Revit","BIM/Revit Glossary"),desc:tl("Términos técnicos de BIM en español con contexto para Puerto Rico.","BIM technical terms in Spanish with Puerto Rico context."),color:"#4a90d9"},
    {id:"calculator",icon:"📐",label:tl("Calculadora Arquitectónica","Arch Calculator"),desc:tl("Área, ocupantes IBC, escaleras, estacionamientos y rampas ADA.","Area, IBC occupancy, stairs, parking and ADA ramps."),color:C.gold},
    {id:"titleblock",icon:"📄",label:"Title Blocks",desc:tl("Title blocks CAAPPR y personalizados para Revit.","CAAPPR and custom title blocks for Revit."),color:"rgba(255,255,255,.7)"},
    {id:"ai-assistant",icon:"⚙",label:"AI Assistant",desc:tl("Asistente de Revit + Código IBC disponible 24/7.","Revit + IBC Building Code assistant available 24/7."),color:C.rust},
    {id:"critique-board",icon:"🖊",label:"Critique Board",desc:tl("Canvas infinito para anotar y recibir crítica arquitectónica.","Infinite canvas to annotate and receive architectural critique."),color:"#9b59b6"},
    {id:"siteviewer",icon:"📱",label:"AR Site Viewer",desc:tl("Ve tu edificio superpuesto en el sitio real.","See your building overlaid on the real site."),color:"#4caf82"},
  ];
  return(
    <div style={{background:C.navy,minHeight:"100%"}}>
      {/* HEADER */}
      <div style={{background:C.slate,padding:"4rem clamp(1.5rem,5vw,5rem)",borderBottom:"1px solid rgba(255,255,255,.06)",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",right:0,top:0,bottom:0,width:"50%",backgroundImage:"linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px)",backgroundSize:"40px 40px"}}/>
        <div style={{position:"absolute",right:"clamp(2rem,8vw,6rem)",top:"50%",transform:"translateY(-50%)",fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(8rem,18vw,14rem)",lineHeight:1,color:"transparent",WebkitTextStroke:"1px rgba(200,146,58,.08)",userSelect:"none"}}>⚙</div>
        <div style={{position:"relative",zIndex:2}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
            <div style={{width:20,height:1,background:C.gold}}/>
            <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.gold}}>{tl("Recursos & Herramientas","Resources & Tools")}</span>
          </div>
          <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(3rem,7vw,5rem)",lineHeight:.9,color:"#fff",marginBottom:16}}>{tl("HERRAMIENTAS","TOOLS")}</h1>
          <p style={{fontSize:"0.9rem",color:"rgba(255,255,255,.5)",fontWeight:300,maxWidth:480}}>{tl("Todo lo que necesitas para dominar Revit y BIM en Puerto Rico.","Everything you need to master Revit and BIM in Puerto Rico.")}</p>
        </div>
      </div>
      {/* GRID */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",borderTop:"1px solid rgba(255,255,255,.04)"}}>
        {tools.map((t,i)=>(
          <div key={t.id} onClick={()=>navigate(t.id)}
            style={{padding:"2.5rem 2.2rem",borderRight:i%3!==2?"1px solid rgba(255,255,255,.05)":"none",borderBottom:"1px solid rgba(255,255,255,.05)",cursor:"pointer",background:hov===t.id?"rgba(255,255,255,.04)":"transparent",transition:"background .18s"}}
            onMouseEnter={()=>setHov(t.id)} onMouseLeave={()=>setHov(null)}>
            <div style={{fontSize:"2rem",marginBottom:16}}>{t.icon}</div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.25rem",color:hov===t.id?t.color:"#fff",marginBottom:8,letterSpacing:"0.04em",transition:"color .18s"}}>{t.label}</div>
            <p style={{fontSize:"0.8rem",lineHeight:1.7,color:"rgba(255,255,255,.4)",margin:"0 0 16px",fontWeight:300}}>{t.desc}</p>
            <div style={{fontSize:"0.68rem",color:t.color,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",opacity:hov===t.id?1:0,transition:"opacity .18s"}}>{tl("Abrir →","Open →")}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConocenosPage(){
  const [lang] = useLang();
  const tl = (es,en) => lang==="en"?(en||es):es;
  const [activeExp, setActiveExp] = useState(0);

  const experience = [
    {year:"2017–2018",role:tl("Diseño Residencial","Residential Design"),desc:tl("Desarrollé modelos 3D y documentos de construcción personalizados usando Revit, colaborando directamente con clientes para adaptar diseños unifamiliares a sus necesidades específicas.","Developed custom 3D models and construction documents using Revit, collaborating directly with clients to tailor single-family designs to their specific needs.")},
    {year:"2018–2019",role:tl("Coordinador de Equipo","Team Coordinator"),desc:tl("Lideré la transformación de bocetos conceptuales en modelos 3D cumpliendo regulaciones municipales. Coordiné al equipo de diseño para asegurar precisión técnica y consistencia en cada detalle del proyecto.","Led the transformation of conceptual sketches into 3D models meeting municipal regulations. Coordinated the design team to ensure technical precision and consistency in every project detail.")},
    {year:"2019–2023",role:tl("Diseñador & Team Leader","Designer & Team Leader"),desc:tl("Dirigí el desarrollo completo de proyectos multifamiliares desde concepto hasta construcción. Guié al equipo para mantener consistencia y calidad en toda la documentación BIM, asegurando que el diseño se ejecutara con fidelidad.","Led full development of multifamily projects from concept to construction. Guided the team to maintain consistency and quality across all BIM documentation, ensuring design intent was carried through to final execution.")},
    {year:"2023–Presente",role:tl("Project Manager","Project Manager"),desc:tl("Especializado en proyectos de restaurantes y espacios comerciales. Manejo el desarrollo de planos, facilito comunicación entre clientes, ingenieros y propietarios, y superviso timelines para cumplir fechas de entrega con excelencia.","Specialized in restaurant and commercial space projects. I manage drawing development, facilitate communication between clients, engineers and landowners, and oversee project timelines to ensure deadlines are met with excellence.")},
  ];

  const education = [
    {deg:tl("Bachelor of Architecture","Bachelor of Architecture"),school:"PUCPR University"},
    {deg:tl("Minor — Representación Arquitectónica","Minor — Architectural Representation"),school:"PUCPR University"},
    {deg:tl("B.S. Diseño Industrial","B.S. Industrial Design"),school:"The Art Institute of Fort Lauderdale"},
    {deg:tl("Minor — Business, Comercio & Exportación","Minor — Business, Commerce & Exportation"),school:tl("Instituto de Comercio y Exportación","Commerce & Exportation Institute")},
  ];

  const publications = [
    {title:tl("Tiempos del cambio en la Arquitectura","Times of Change in Architecture"),pub:"El Nuevo Día",date:"Jul. 2012"},
    {title:tl("Los 'Makers' revolucionan la manufactura","'Makers' revolutionize manufacturing"),pub:"El Nuevo Día",date:"Ene. 2015"},
    {title:tl("Skates a tu estilo","Skates your way"),pub:"Índice",date:"Abr. 2015"},
    {title:tl("La técnica y el arte en la nueva joyería","Technique and art in new jewelry"),pub:"Belleza Magazine",date:"2011"},
  ];

  return(
    <div style={{background:C.navy,minHeight:"100%"}}>
      {/* HERO */}
      <div style={{background:C.slate,padding:"5rem clamp(1.5rem,5vw,5rem)",position:"relative",overflow:"hidden",borderBottom:"1px solid rgba(255,255,255,.06)"}}>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px)",backgroundSize:"40px 40px"}}/>
        <div style={{position:"absolute",right:"clamp(2rem,8vw,6rem)",top:"50%",transform:"translateY(-50%)",fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(10rem,22vw,18rem)",lineHeight:1,color:"transparent",WebkitTextStroke:"1px rgba(200,146,58,.08)",userSelect:"none",letterSpacing:"0.05em"}}>OA</div>
        <div style={{position:"relative",zIndex:2,maxWidth:680}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
            <div style={{width:20,height:1,background:C.gold}}/>
            <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.gold}}>{tl("Instructor Principal","Lead Instructor")}</span>
          </div>
          <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(3.5rem,8vw,6.5rem)",lineHeight:.88,color:"#fff",marginBottom:10}}>
            OMAR<br/><span style={{color:C.rust}}>APONTE</span>
          </h1>
          <div style={{fontSize:"0.78rem",color:"rgba(255,255,255,.4)",letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:24}}>{tl("Arquitecto · Diseñador · Artista · Río Grande, PR","Architect · Designer · Artist · Río Grande, PR")}</div>
          <p style={{fontSize:"1rem",lineHeight:1.85,color:"rgba(255,255,255,.65)",fontWeight:300,maxWidth:520,marginBottom:28}}>
            {tl("Arquitecto con doble formación en arquitectura y diseño industrial. Más de 8 años liderando proyectos residenciales, multifamiliares y comerciales en entornos BIM — es la experiencia que traigo a FORMA.","Architect with dual training in architecture and industrial design. 8+ years leading residential, multifamily and commercial projects in BIM environments — that's the experience I bring to FORMA.")}
          </p>
          <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
            <a href="mailto:oaponte005@gmail.com" style={{color:C.gold,fontSize:"0.82rem",textDecoration:"none",display:"flex",alignItems:"center",gap:6,padding:"8px 16px",border:"1px solid rgba(200,146,58,.3)",borderRadius:2,transition:"all .18s"}}
              onMouseEnter={e=>{e.currentTarget.style.background="rgba(200,146,58,.1)"}} onMouseLeave={e=>{e.currentTarget.style.background="transparent"}}>
              ✉ oaponte005@gmail.com
            </a>
            <a href="https://omaraponte5.wixsite.com/omaraponte" target="_blank" rel="noreferrer" style={{color:"rgba(255,255,255,.5)",fontSize:"0.82rem",textDecoration:"none",display:"flex",alignItems:"center",gap:6,padding:"8px 16px",border:"1px solid rgba(255,255,255,.1)",borderRadius:2,transition:"all .18s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,.3)";e.currentTarget.style.color="#fff"}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,.1)";e.currentTarget.style.color="rgba(255,255,255,.5)"}}>
              🌐 {tl("Ver Portfolio","View Portfolio")}
            </a>
          </div>
        </div>
      </div>

      {/* BIO */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",borderBottom:"1px solid rgba(255,255,255,.05)"}}>
        <div style={{padding:"4rem clamp(1.5rem,5vw,5rem)",borderRight:"1px solid rgba(255,255,255,.05)"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:24}}>
            <div style={{width:16,height:1,background:C.rust}}/>
            <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.16em",textTransform:"uppercase",color:C.rust}}>{tl("Sobre Mí","About Me")}</span>
          </div>
          <p style={{fontSize:"0.95rem",lineHeight:1.9,color:"rgba(255,255,255,.55)",fontWeight:300,marginBottom:16}}>
            {tl("Soy Omar Aponte, arquitecto oriundo de Río Grande, Puerto Rico. Me formé con un Bachillerato en Arquitectura y un Bachillerato en Diseño Industrial — una combinación que me dio una perspectiva única donde la técnica y el arte convergen.","I'm Omar Aponte, an architect from Río Grande, Puerto Rico. I hold a Bachelor of Architecture and a B.S. in Industrial Design — a combination that gave me a unique perspective where technique and art converge.")}
          </p>
          <p style={{fontSize:"0.95rem",lineHeight:1.9,color:"rgba(255,255,255,.55)",fontWeight:300,marginBottom:16}}>
            {tl("A lo largo de mi carrera he liderado proyectos desde concepto hasta construcción — unifamiliares, multifamiliares y comerciales — usando Revit como herramienta principal en todas las etapas del proceso BIM.","Throughout my career I've led projects from concept to construction — single-family, multifamily and commercial — using Revit as the primary tool across all stages of the BIM process.")}
          </p>
          <p style={{fontSize:"0.95rem",lineHeight:1.9,color:"rgba(255,255,255,.55)",fontWeight:300}}>
            {tl("FORMA nació de una necesidad que viví en carne propia: la falta de recursos de calidad en español que enseñen BIM con estándares relevantes para Puerto Rico.","FORMA was born from a need I experienced firsthand: the lack of quality resources in Spanish teaching BIM with standards relevant to Puerto Rico.")}
          </p>
        </div>
        <div style={{padding:"4rem clamp(1.5rem,5vw,5rem)"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:24}}>
            <div style={{width:16,height:1,background:C.gold}}/>
            <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.16em",textTransform:"uppercase",color:C.gold}}>{tl("Formación Académica","Education")}</span>
          </div>
          {education.map((e,i)=>(
            <div key={i} style={{padding:"14px 0",borderBottom:i<education.length-1?"1px solid rgba(255,255,255,.06)":"none"}}>
              <div style={{fontWeight:700,fontSize:"0.88rem",color:"#fff",marginBottom:2}}>{e.deg}</div>
              <div style={{fontSize:"0.76rem",color:"rgba(255,255,255,.35)"}}>{e.school}</div>
            </div>
          ))}
          <div style={{marginTop:28,background:"rgba(200,146,58,.1)",border:"1px solid rgba(200,146,58,.2)",borderRadius:3,padding:"16px 18px"}}>
            <div style={{fontSize:"0.62rem",fontWeight:700,color:C.gold,letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:8}}>{tl("Logro Destacado","Notable Achievement")}</div>
            <p style={{fontSize:"0.84rem",color:"rgba(255,255,255,.7)",lineHeight:1.7,margin:0}}>
              🏆 {tl("Ganador del Casa Pueblo Water Classroom — diseño y construcción de un espacio de estudio científico en medio del bosque.","Winner of the Casa Pueblo Water Classroom — design and construction of a science study space in the middle of the forest.")}
            </p>
          </div>
        </div>
      </div>

      {/* EXPERIENCE — INTERACTIVE TABS */}
      <div style={{borderBottom:"1px solid rgba(255,255,255,.05)"}}>
        <div style={{padding:"4rem clamp(1.5rem,5vw,5rem) 0"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:32,padding:"0 0"}}>
            <div style={{width:20,height:1,background:C.rust}}/>
            <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.rust}}>{tl("Trayectoria","Experience")}</span>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            {/* TAB BUTTONS */}
            <div style={{display:"flex",flexDirection:"column",borderRight:"1px solid rgba(255,255,255,.06)"}}>
              {experience.map((e,i)=>(
                <button key={i} onClick={()=>setActiveExp(i)}
                  style={{padding:"20px clamp(1.5rem,5vw,5rem)",textAlign:"left",background:activeExp===i?"rgba(193,74,47,.12)":"transparent",border:"none",cursor:"pointer",borderBottom:"1px solid rgba(255,255,255,.05)",borderLeft:activeExp===i?`3px solid ${C.rust}`:"3px solid transparent",transition:"all .2s"}}>
                  <div style={{fontSize:"0.7rem",color:activeExp===i?C.rust:"rgba(255,255,255,.3)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>{e.year}</div>
                  <div style={{fontSize:"0.92rem",fontWeight:700,color:activeExp===i?"#fff":"rgba(255,255,255,.5)"}}>{e.role}</div>
                </button>
              ))}
            </div>
            {/* CONTENT */}
            <div style={{padding:"2.5rem clamp(1.5rem,5vw,5rem)"}}>
              <div style={{fontSize:"0.7rem",color:C.rust,letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:8}}>{experience[activeExp].year}</div>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2rem",color:"#fff",marginBottom:16,lineHeight:1}}>{experience[activeExp].role}</div>
              <p style={{fontSize:"0.9rem",lineHeight:1.85,color:"rgba(255,255,255,.55)",fontWeight:300}}>{experience[activeExp].desc}</p>
            </div>
          </div>
        </div>
      </div>

      {/* PUBLICATIONS */}
      <div style={{padding:"4rem clamp(1.5rem,5vw,5rem)",borderBottom:"1px solid rgba(255,255,255,.05)"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:32}}>
          <div style={{width:20,height:1,background:C.gold}}/>
          <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.gold}}>{tl("Publicaciones","Publications")}</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:1}}>
          {publications.map((p,i)=>(
            <div key={i} style={{padding:"20px 24px",background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.04)"}}>
              <div style={{fontWeight:700,fontSize:"0.88rem",color:"#fff",marginBottom:6}}>"{p.title}"</div>
              <div style={{fontSize:"0.72rem",color:"rgba(255,255,255,.35)"}}>{p.pub} · {p.date}</div>
            </div>
          ))}
        </div>
      </div>

      {/* VALUES GRID */}
      <div style={{padding:"4rem clamp(1.5rem,5vw,5rem)",borderBottom:"1px solid rgba(255,255,255,.05)"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:32}}>
          <div style={{width:20,height:1,background:C.gold}}/>
          <span style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:C.gold}}>{tl("Lo que nos define","What defines us")}</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:1}}>
          {[
            {title:tl("Experiencia Real","Real Experience"),text:tl("FORMA no es teoría. Es lo que aprendí en proyectos reales, aplicado a los estándares de Puerto Rico.","FORMA isn't theory. It's what I learned in real projects, applied to Puerto Rico's standards.")},
            {title:tl("Enfoque Práctico","Practical Focus"),text:tl("Cada módulo termina con un ejercicio aplicado. Aprendes haciendo.","Every module ends with an applied exercise. You learn by doing.")},
            {title:"AI Integrada",text:tl("Primeros en integrar AI especializado en Revit e IBC en una plataforma educativa en español.","First to integrate AI specialized in Revit and IBC into a Spanish-language educational platform.")},
            {title:tl("Estándares CAAPPR","CAAPPR Standards"),text:tl("Enseñamos con los estándares vigentes de Puerto Rico — nomenclatura, escalas y rótulos reales.","We teach with Puerto Rico's current standards — real nomenclature, scales and title blocks.")},
            {title:tl("Español Primero","Spanish First"),text:tl("100% del contenido en español. Sin barreras de idioma para dominar Revit y BIM.","100% of content in Spanish. No language barriers to master Revit and BIM.")},
            {title:tl("Arte + Técnica","Art + Technique"),text:tl("Con formación en arquitectura y diseño industrial, entiendo que el buen diseño vive en la intersección de ambos.","With training in architecture and industrial design, I understand great design lives at the intersection of both.")},
          ].map((v,i)=>(
            <div key={i} style={{padding:"2rem 1.8rem",background:"rgba(255,255,255,.02)",borderRight:i%3!==2?"1px solid rgba(255,255,255,.04)":"none",borderBottom:i<3?"1px solid rgba(255,255,255,.04)":"none"}}>
              <div style={{fontWeight:700,fontSize:"0.88rem",color:C.gold,marginBottom:10}}>{v.title}</div>
              <p style={{fontSize:"0.82rem",lineHeight:1.75,color:"rgba(255,255,255,.45)",fontWeight:300,margin:0}}>{v.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{background:C.rust,padding:"4rem clamp(1.5rem,5vw,5rem)",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:20}}>
        <div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"2.4rem",color:"#fff",lineHeight:1,marginBottom:4}}>{tl("¿LISTO PARA EMPEZAR?","READY TO START?")}</div>
          <p style={{fontSize:"0.88rem",color:"rgba(255,255,255,.7)",margin:0}}>{tl("Aprende Revit con alguien que lo usa en proyectos reales. Únete a FORMA hoy.","Learn Revit from someone who uses it in real projects. Join FORMA today.")}</p>
        </div>
        <button style={{padding:"14px 36px",background:"#fff",color:C.rust,border:"none",cursor:"pointer",fontSize:"0.82rem",fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",borderRadius:2,transition:"all .2s"}}
          onMouseEnter={e=>{e.currentTarget.style.background=C.navy;e.currentTarget.style.color="#fff"}}
          onMouseLeave={e=>{e.currentTarget.style.background="#fff";e.currentTarget.style.color=C.rust}}>
          {tl("Comenzar por $10/mes →","Start for $10/mo →")}
        </button>
      </div>
    </div>
  );
}
    {year:"2017–2018", role:"Single Family Designer", firm:"Strand AE", city:"Dallas, TX", desc:"Desarrollé modelos 3D personalizados y documentos de construcción usando Revit, colaborando directamente con clientes para personalizar diseños residenciales unifamiliares."},
    {year:"2018–2019", role:"Team Coordinator / Ad Spec Architecture", firm:"Strand AE", city:"Dallas, TX", desc:"Lideré la transformación de bocetos en modelos 3D con Revit cumpliendo regulaciones municipales. Coordiné al equipo de diseño para asegurar precisión en cada detalle."},
    {year:"2019–2023", role:"Multi-Family Designer & Team Leader", firm:"HLR Architects", city:"Dallas, TX", desc:"Dirigí el desarrollo completo de proyectos desde concepto hasta construcción. Guié al equipo para mantener consistencia y calidad en toda la documentación BIM."},
    {year:"2023–Presente", role:"Project Manager / Coordinator", firm:"ID-STUDIO 4", city:"Dallas, TX", desc:"Especializado en proyectos de restaurantes. Manejo el desarrollo de planos, facilito comunicación entre clientes, ingenieros y propietarios, y superviso timelines para cumplir fechas de entrega."},
  ];
  const skills = ["Revit","AutoCAD","Rhino","SketchUp","Photoshop","Illustrator","Microsoft Suite"];
  const education = [
    {deg:"Bachelor of Architecture", school:"PUCPR University", city:"Ponce, PR"},
    {deg:"Minor — Representación Arquitectónica", school:"PUCPR University", city:"Ponce, PR"},
    {deg:"B.S. Industrial Design", school:"The Art Institute of Fort Lauderdale", city:"Fort Lauderdale, FL"},
    {deg:"Minor — Business, Commerce & Export", school:"Commerce & Exportation Institute", city:"San Juan, PR"},
  ];
  const publications = [
    {title:"Tiempos del cambio en la Arquitectura", pub:"El Nuevo Día", date:"Jul. 2012"},
    {title:"Los 'Makers' revolucionan la manufactura", pub:"El Nuevo Día", date:"Ene. 2015"},
    {title:"Skates a tu estilo", pub:"Índice", date:"Abr. 2015"},
    {title:"La técnica y el arte en la nueva joyería", pub:"Belleza Magazine", date:"2011"},
  ];


// 
// ROOT APP  — hash routing, responsive nav, modal
// 
export default function FormaApp(){
  const [state, go] = useHashRouter();
  const mainRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);

  // INJECT FONTS + CSS once on mount (no DOM side effects at module level)
  useEffect(()=>{
    if(!document.getElementById("forma-fonts")){
      const link = document.createElement("link");
      link.id = "forma-fonts";
      link.href = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Serif+Display:ital@0;1&display=swap";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if(!document.getElementById("forma-styles")){
      const style = document.createElement("style");
      style.id = "forma-styles";
      style.textContent = GLOBAL_CSS;
      document.head.appendChild(style);
    }
  },[]);

  // Scroll listener
  useEffect(()=>{
    const el = mainRef.current;
    if(!el) return;
    const h = () => setScrolled(el.scrollTop > 20);
    el.addEventListener("scroll", h);
    return () => el.removeEventListener("scroll", h);
  },[]);

  // Scroll to top on page change
  useEffect(()=>{
    if(mainRef.current) mainRef.current.scrollTop = 0;
    setMobileMenuOpen(false);
  },[state.page, state.courseId, state.modId, state.exId]);

  const course = state.courseId ? COURSES[state.courseId] : null;
  const mod = (course && state.modId) ? course.modules.find(m=>m.id===state.modId) : null;
  const ex  = (course && state.exId)  ? course.exercises?.find(e=>e.id===state.exId) : null;

  // Breadcrumb
  const crumbs = [];
  if(state.page !== "home"){
    crumbs.push({label:"Inicio", action:()=>go("home")});
    if(["course","buy","module","exercise","exam"].includes(state.page)){
      if(course) crumbs.push({label:course.label, action:()=>go(["buy","exam"].includes(state.page)?"buy":"course",state.courseId)});
      if(state.page==="exam") crumbs.push({label:"Examen Final", action:null});
      if(mod)    crumbs.push({label:mod.title, action:null});
      if(ex)     crumbs.push({label:`Ejercicio ${ex.num}`, action:null});
    } else {
      const labels={"shortcuts":"Atajos","tips":"Tips","library":"Librería","glossary":"Glosario","calculator":"Calculadora","ai-assistant":"AI Assistant","ai-critic":"Critique Board","titleblock":"Title Blocks","siteviewer":"AR Site Viewer","pricing":"Pricing","pricing-membership":"Membresía","pricing-courses":"Cursos Escritos","pricing-instructor":"Clases con Instructor","conocenos":"Conócenos","signin":"Sign In","register":"Crear Cuenta","community":"Comunidad","critique-board":"Critique Board","blog":"Blog","exam":"Examen","courses-index":"Cursos","tools-index":"Tools"};
      if(labels[state.page]) crumbs.push({label:labels[state.page], action:null});
    }
  }

  const [lang, setLang] = useLang();
  const tl = (es,en) => lang==="en"?(en||es):es;

  const NAV = [
    {id:"courses",   label:tl("Cursos","Courses"),       action:()=>go("courses-index")},
    {id:"tools",     label:tl("Herramientas","Tools"),   children:[
      {label:tl("Atajos de Teclado","Keyboard Shortcuts"), action:()=>go("shortcuts")},
      {label:tl("Tips de Revit","Revit Tips"),             action:()=>go("tips")},
      {label:tl("Librería de Familias","Family Library"),  action:()=>go("library")},
      {label:tl("Glosario","Glossary"),                    action:()=>go("glossary")},
      {label:tl("Calculadora Arquitectónica","Arch Calculator"), action:()=>go("calculator")},
      {label:tl("Title Blocks","Title Blocks"),            action:()=>go("titleblock")},
      {sublabel:true, label:tl("AI Tools","AI Tools")},
      {label:"AI Assistant (Revit + IBC)",                 action:()=>go("ai-assistant")},
      {label:tl("Critique Board","Critique Board"),        action:()=>go("critique-board")},
      {label:"AR Site Viewer",                             action:()=>go("siteviewer")},
    ], action:()=>go("tools-index")},
    {id:"comunidad", label:tl("Comunidad","Community"),  children:[
      {label:tl("Foro de Discusión","Discussion Forum"),   action:()=>go("community")},
      {label:"Critique Board",                             action:()=>go("critique-board")},
    ], action:()=>go("community")},
    {id:"pricing",   label:"Pricing",                     action:()=>go("pricing")},
    {id:"blog",      label:"Blog",                        action:()=>go("blog")},
    {id:"conocenos", label:tl("Conócenos","About"),       action:()=>go("conocenos")},
  ];

  return(
    <div style={{height:"100vh",display:"flex",flexDirection:"column",background:C.paper,overflow:"hidden"}}>
      {/* MODAL */}
      {showSignIn && <SignInModal onClose={()=>setShowSignIn(false)} navigate={go}/>}

      {/* NAV */}
      <nav role="navigation" aria-label="Navegación principal" style={{background:scrolled?"rgba(245,240,232,.97)":"rgba(245,240,232,.92)",backdropFilter:"blur(12px)",borderBottom:`1px solid rgba(0,0,0,${scrolled?.1:.05})`,padding:"0 clamp(16px,3vw,28px)",height:60,display:"flex",alignItems:"center",justifyContent:"space-between",position:"relative",zIndex:200,flexShrink:0,boxShadow:scrolled?"0 2px 20px rgba(0,0,0,.08)":"none",transition:"all .3s"}}>

        {/* LOGO */}
        <button onClick={()=>go("home")} aria-label="Ir al inicio - FORMA Academia" style={{background:"none",border:"none",cursor:"pointer",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.8rem",letterSpacing:"0.1em",color:C.ink}}>FOR<span style={{color:C.rust}}>M</span>A</span>
          <span className="hide-mobile" style={{fontSize:"0.58rem",color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase",paddingLeft:10,borderLeft:"1px solid rgba(0,0,0,.1)"}}>Academia de Arquitectura</span>
        </button>

        {/* DESKTOP LINKS */}
        <div className="hide-mobile" style={{gap:2,alignItems:"center"}}>
          {NAV.map(item=>(
            <div key={item.id} className="nav-item" style={{position:"relative"}}>
              <button
                onClick={item.action?()=>item.action():undefined}
                className="nav-btn"
                style={{display:"flex",alignItems:"center",gap:4}}>
                {item.label}
                {item.children&&<span style={{fontSize:"0.6rem",opacity:.5}}>▾</span>}
              </button>
              {item.children&&(
                <div className="dropdown-menu" role="menu">
                  {item.children.map((child,i)=>(
                    child.sublabel
                      ? <div key={i} className="dropdown-link sub-label">{child.label}</div>
                      : <button key={i} className="dropdown-link" onClick={child.action} role="menuitem">{child.label}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {/* TRANSLATE BUTTON */}
          <button onClick={()=>setLang(lang==="es"?"en":"es")}
            className="nav-btn"
            style={{marginLeft:4,display:"flex",alignItems:"center",gap:4,opacity:.7}}>
            🌐 {lang==="es"?"EN":"ES"}
          </button>
          <button onClick={()=>setShowSignIn(true)} style={{marginLeft:6,padding:"7px 18px",background:C.rust,color:C.white,border:"none",cursor:"pointer",fontSize:"0.74rem",fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",borderRadius:2,transition:"all .18s"}}
            onMouseEnter={e=>{e.currentTarget.style.background=C.slate;e.currentTarget.style.color="#fff"}}
            onMouseLeave={e=>{e.currentTarget.style.background=C.rust;e.currentTarget.style.color=C.white}}>
            {tl("Sign In","Sign In")}
          </button>
        </div>

        {/* MOBILE CONTROLS */}
        <div className="show-mobile" style={{alignItems:"center",gap:8}}>
          <button onClick={()=>setShowSignIn(true)} style={{padding:"6px 14px",background:C.rust,color:"#fff",border:"none",cursor:"pointer",fontSize:"0.72rem",fontWeight:700,borderRadius:2}}>Sign In</button>
          <button onClick={()=>setMobileMenuOpen(p=>!p)} aria-expanded={mobileMenuOpen} aria-label="Abrir menú de navegación" style={{background:"none",border:`1px solid ${C.bone}`,cursor:"pointer",padding:"6px 10px",borderRadius:3,display:"flex",flexDirection:"column",gap:4}}>
            <span style={{display:"block",width:18,height:2,background:C.slate,transition:"all .2s"}}/>
            <span style={{display:"block",width:18,height:2,background:C.slate,transition:"all .2s"}}/>
            <span style={{display:"block",width:18,height:2,background:C.slate,transition:"all .2s"}}/>
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      {mobileMenuOpen&&(
        <div style={{background:C.white,borderBottom:`2px solid ${C.rust}`,zIndex:199,flexShrink:0,maxHeight:"70vh",overflowY:"auto"}}>
          {NAV.flatMap(item=>
            item.children
              ? [<div key={item.id+"hdr"} style={{padding:"8px 20px",fontSize:"0.62rem",fontWeight:700,color:C.mist,letterSpacing:"0.14em",textTransform:"uppercase",background:C.light,borderBottom:`1px solid ${C.bone}`}}>{item.label}</div>,
                 ...item.children.map((child,j)=>(
                   <button key={item.id+j} onClick={child.action} style={{display:"block",width:"100%",padding:"11px 28px",background:"none",border:"none",cursor:"pointer",textAlign:"left",fontSize:"0.84rem",color:C.slate,borderBottom:`1px solid ${C.bone}`,fontWeight:500}}>{child.label}</button>
                 ))]
              : [<button key={item.id} onClick={item.action} style={{display:"block",width:"100%",padding:"11px 20px",background:"none",border:"none",cursor:"pointer",textAlign:"left",fontSize:"0.84rem",fontWeight:700,color:C.slate,borderBottom:`1px solid ${C.bone}`,textTransform:"uppercase",letterSpacing:"0.06em"}}>{item.label}</button>]
          )}
        </div>
      )}

      {/* BREADCRUMB */}
      {crumbs.length>0&&(
        <div style={{background:C.white,borderBottom:`1px solid ${C.bone}`,padding:"7px clamp(16px,3vw,28px)",display:"flex",gap:8,alignItems:"center",fontSize:"0.75rem",color:C.mist,flexShrink:0}} aria-label="Ruta de navegación" role="navigation">
          {crumbs.map((c,i)=>(
            <span key={i} style={{display:"flex",gap:8,alignItems:"center"}}>
              {i>0&&<span aria-hidden="true">›</span>}
              {c.action
                ? <button onClick={c.action} style={{background:"none",border:"none",cursor:"pointer",color:C.rust,fontWeight:700,fontSize:"0.75rem"}}>{c.label}</button>
                : <span style={{color:C.slate,fontWeight:700}}>{c.label}</span>
              }
            </span>
          ))}
        </div>
      )}

      {/* MAIN */}
      <main ref={mainRef} style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column"}}>
        <div style={{flex:1}}>
          {state.page==="home"             && <HomePage navigate={go}/>}
          {state.page==="signin"           && <SignInPage navigate={go}/>}
          {state.page==="register"         && <RegisterPage navigate={go}/>}
          {state.page==="pricing"          && <PricingPage navigate={go}/>}
          {state.page==="pricing-membership" && <PricingMembershipPage navigate={go}/>}
          {state.page==="pricing-courses"  && <PricingCoursesPage navigate={go}/>}
          {state.page==="pricing-instructor" && <PricingInstructorPage navigate={go}/>}
          {state.page==="conocenos"        && <ConocenosPage/>}
          {state.page==="courses-index"    && <CoursesIndexPage navigate={go}/>}
          {state.page==="tools-index"      && <ToolsIndexPage navigate={go}/>}
          {state.page==="buy"              && course && <BuyPage courseId={state.courseId} navigate={go}/>}
          {state.page==="course"           && course && !mod && !ex && <CoursePage course={course} navigate={go}/>}
          {state.page==="module"           && course && mod && <ModulePage course={course} mod={mod}/>}
          {state.page==="exercise"         && course && ex  && <ExercisePage ex={ex}/>}
          {state.page==="exam"             && <ExamPage courseId={state.courseId}/>}
          {state.page==="shortcuts"        && <ShortcutsPage/>}
          {state.page==="tips"             && <TipsPage/>}
          {state.page==="library"          && <LibraryPage/>}
          {state.page==="glossary"         && <GlossaryPage/>}
          {state.page==="calculator"       && <ArchCalculatorPage/>}
          {state.page==="ai-assistant"     && <AiAssistantPage/>}
          {state.page==="ai-critic"        && <AiCriticPage/>}
          {state.page==="critique-board"   && <AiCriticPage/>}
          {state.page==="titleblock"       && <TitleBlockPage/>}
          {state.page==="siteviewer"       && <SiteViewerPage/>}
          {state.page==="community"        && <CommunityPage/>}
          {state.page==="critique-board"   && <CritiqueBoardPage/>}
          {state.page==="blog"             && <BlogPage navigate={go}/>}
        </div>

        {/* FOOTER — outside flex item so it stays at bottom */}
        <footer style={{background:C.slate,padding:"22px clamp(16px,3vw,28px)",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10,flexShrink:0}}>
          <button onClick={()=>go("home")} style={{background:"none",border:"none",cursor:"pointer"}}>
            <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.3rem",letterSpacing:"0.1em",color:C.white}}>FOR<span style={{color:C.rust}}>M</span>A</span>
          </button>
          <span style={{fontSize:"0.66rem",color:"rgba(255,255,255,.3)",letterSpacing:"0.1em",textTransform:"uppercase"}}>Academia de Arquitectura · Revit 2024 · Puerto Rico</span>
          <span style={{fontSize:"0.66rem",color:"rgba(255,255,255,.2)"}}>© 2025 FORMA</span>
        </footer>
      </main>
    </div>
  );
}
