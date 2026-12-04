
/* ══ ESPECIALIDADES ══════════════════════════════════════════════════════ */
const especialidadesLabels={
  plastica:'Cirugía plástica y reconstructiva',
  estetica:'Medicina estética',
  bariatria:'Bariatría',
  general:'Cirugía general',
  ortopedia:'Ortopedia y traumatología',
  oftalmologia:'Oftalmología',
  ginecologia:'Ginecología y obstetricia',
  orl:'Otorrinolaringología',
  dental:'Dental y maxilofacial',
  dermatologia:'Dermatología',
  urologia:'Urología',
  gastro:'Gastroenterología',
  cardiologia:'Cardiología',
  angiologia:'Angiología y vascular',
  toracica:'Cirugía torácica',
  neuro:'Neurocirugía',
  oncologia:'Oncología',
  reproduccion:'Reproducción asistida',
  postop:'Post-operatorio y rehabilitación',
  pediatria:'Pediatría y cirugía pediátrica',
  endocrino:'Endocrinología y metabolismo',
  dolor:'Medicina del dolor y algología',
  psiquiatria:'Psiquiatría',
  nutriologia:'Nutriología clínica',
  reumatologia:'Reumatología',
  nefrologia:'Nefrología',
  neumologia:'Neumología',
  geriatria:'Geriatría y cuidados paliativos',
  checkup:'Check-ups y medicina preventiva',
  otro:'Otra especialidad'
};

/* Mapa especialidad → grupo de procedimientos */
const espToProcGroup={
  plastica:'Cirugía plástica y reconstructiva',
  estetica:'Medicina estética',
  bariatria:'Bariatría',
  general:'Cirugía general',
  ortopedia:'Ortopedia y traumatología',
  oftalmologia:'Oftalmología',
  ginecologia:'Ginecología y obstetricia',
  orl:'Otorrinolaringología (ORL)',
  dental:'Dental y maxilofacial',
  dermatologia:'Dermatología',
  urologia:'Urología',
  gastro:'Gastroenterología',
  cardiologia:'Cardiología e intervencionismo',
  angiologia:'Angiología y cirugía vascular',
  toracica:'Cirugía torácica',
  neuro:'Neurocirugía',
  oncologia:'Oncología',
  reproduccion:'Reproducción asistida',
  postop:'Post-operatorio y rehabilitación',
  pediatria:'Pediatría y cirugía pediátrica',
  endocrino:'Endocrinología y metabolismo',
  dolor:'Medicina del dolor',
  psiquiatria:'Psiquiatría',
  nutriologia:'Nutriología clínica',
  reumatologia:'Reumatología',
  nefrologia:'Nefrología',
  neumologia:'Neumología',
  geriatria:'Geriatría y cuidados paliativos',
  checkup:'Check-ups y medicina preventiva',
  otro:null
};

/* ══ PROCEDIMIENTOS DATA ════════════════════════════════════════════════ */
const procedimientosData=[
  {group:'Cirugía plástica y reconstructiva', items:[
    "Abdominoplastia",
    "Abdominoplastia post-pérdida de peso masiva",
    "Aumento de glúteos con implantes",
    "Aumento de glúteos con lipotransferencia (BBL)",
    "Aveli (procedimiento para celulitis)",
    "Bichectomía",
    "Bichectomía (clínica estética)",
    "Bioestimuladores de colágeno (paquete)",
    "Blefaroplastia",
    "Body lift",
    "Body lift completo post-bariátrico",
    "BodyTite (radiofrecuencia invasiva mínima facial)",
    "BodyTite corporal (FaceTite corporal)",
    "Braquioplastia",
    "Carboxiterapia",
    "Cellfina (tratamiento quirúrgico de celulitis)",
    "Cirugía de contorno corporal",
    "Cirugía de párpados estética",
    "Cirugía reconstructiva postraumática",
    "Colgajos reconstructivos",
    "Corrección de cicatrices",
    "Corrección de quemaduras",
    "Criolipólisis (CoolSculpting y similares)",
    "Cruroplastia",
    "Depilación láser cuerpo completo (paquete)",
    "Depilación láser zona parcial",
    "Diseño de sonrisa con rellenos periorales",
    "Emsculpt / Emsculpt Neo (contracción muscular electromagnética)",
    "Exosomas inyectables para rejuvenecimiento",
    "Exosomas para rejuvenecimiento",
    "FaceTite (radiofrecuencia invasiva mínima facial)",
    "Fox eyes con hilos",
    "HIFU corporal",
    "HIFU facial / Ultherapy",
    "Hilos tensores corporales",
    "Hilos tensores faciales",
    "Injertos de piel",
    "Labioplastia",
    "Lifting de cejas",
    "Lifting de cuello",
    "Lifting de labios (lip lift quirúrgico)",
    "Lifting facial",
    "Lipoescultura",
    "Liposucción",
    "Liposucción de papada",
    "Lipotransferencia",
    "Luz pulsada intensa (IPL)",
    "Láser rejuvenecimiento facial",
    "Mamoplastia de aumento",
    "Mamoplastia de reducción",
    "Mastopexia",
    "Mentoplastia",
    "Mesoterapia corporal",
    "Mesoterapia facial",
    "Microagujamiento (microneedling)",
    "Miniabdominoplastia",
    "Mommy makeover",
    "Ninfoplastia",
    "Otoplastia",
    "Ozonioterapia estética",
    "Paquete rejuvenecimiento facial completo",
    "Paquete remodelación corporal completa",
    "Peelings químicos medianos (TCA)",
    "Peelings químicos profundos",
    "Perfiloplastia (nariz + mentón)",
    "Perfiloplastia con rellenos (paquete facial)",
    "Plasma rico en plaquetas (PRP) corporal",
    "Plasma rico en plaquetas (PRP) facial",
    "Profhilo",
    "PRP capilar",
    "Ptosis palpebral (párpado caído) quirúrgica",
    "Radiesse y Sculptra",
    "Radiofrecuencia corporal",
    "Radiofrecuencia facial",
    "Radiofrecuencia microneedling (Morpheus8 y similares)",
    "Reconstrucción de oreja (microtia)",
    "Reconstrucción mamaria",
    "Reducción de grasa localizada no quirúrgica",
    "Rejuvenecimiento vaginal no quirúrgico (láser / radiofrecuencia)",
    "Rellenos de ácido hialurónico labios",
    "Rellenos de ácido hialurónico mentón y mandíbula",
    "Rellenos de ácido hialurónico nariz (rinomodelación)",
    "Rellenos de ácido hialurónico ojeras (infraorbitario)",
    "Rellenos de ácido hialurónico pómulos y mejillas",
    "Renuvion / J-Plasma (reafirmación de piel post-lipo)",
    "Retiro o cambio de implantes mamarios",
    "Retiro o corrección de biopolímeros",
    "Rinoplastia",
    "Rinoseptoplastia estética",
    "SculpSure / láser corporal",
    "Septoplastia estética-funcional",
    "Sofwave (ultrasonido para lifting sin cirugía)",
    "Thermage (radiofrecuencia monopolar facial y corporal)",
    "Tixel (termomecánico facial)",
    "Toxina botulínica (Botox) hiperhidrosis (sudoración excesiva)",
    "Toxina botulínica (Botox) zona facial completa",
    "Tratamiento de celulitis (ondas de choque)",
    "Tratamiento de lesiones vasculares faciales",
    "Tratamiento de ojeras (paquete completo)",
    "Vaginoplastia y rejuvenecimiento vaginal",
    "Otro procedimiento plástico o reconstructivo",
    "Otro tratamiento estético"
  ]},
  {group:'Medicina estética', items:["Bichectomía (clínica estética)","Bioestimuladores de colágeno (paquete)","Carboxiterapia","Criolipólisis (CoolSculpting y similares)","Depilación láser zona parcial","Depilación láser cuerpo completo (paquete)","Diseño de sonrisa con rellenos periorales","Exosomas para rejuvenecimiento","Fox eyes con hilos","HIFU corporal","HIFU facial / Ultherapy","Hilos tensores corporales","Hilos tensores faciales","Láser rejuvenecimiento facial","Luz pulsada intensa (IPL)","Mesoterapia corporal","Mesoterapia facial","Microagujamiento (microneedling)","Ozonioterapia estética","Paquete rejuvenecimiento facial completo","Paquete remodelación corporal completa","Peelings químicos medianos (TCA)","Peelings químicos profundos","Perfiloplastia con rellenos (paquete facial)","Plasma rico en plaquetas (PRP) corporal","Plasma rico en plaquetas (PRP) facial","PRP capilar","Profhilo","Radiesse y Sculptra","Radiofrecuencia corporal","Radiofrecuencia facial","Radiofrecuencia microneedling (Morpheus8 y similares)","Reducción de grasa localizada no quirúrgica","Rellenos de ácido hialurónico labios","Rellenos de ácido hialurónico mentón y mandíbula","Rellenos de ácido hialurónico nariz (rinomodelación)","Rellenos de ácido hialurónico ojeras (infraorbitario)","Rellenos de ácido hialurónico pómulos y mejillas","Rejuvenecimiento vaginal no quirúrgico (láser / radiofrecuencia)","SculpSure / láser corporal","Toxina botulínica (Botox) hiperhidrosis (sudoración excesiva)","Toxina botulínica (Botox) zona facial completa","Tratamiento de celulitis (ondas de choque)","Tratamiento de lesiones vasculares faciales","Tratamiento de ojeras (paquete completo)","Otro tratamiento estético"]},
  {group:'Trasplante capilar y tricología', items:[
    "Exosomas capilares inyectables (tricología)",
    "Finasteride / Dutasteride programa supervisado",
    "Mesoterapia capilar",
    "Micropigmentación capilar (scalp micropigmentation)",
    "Minoxidil tópico programa supervisado",
    "PRP capilar (sesiones o paquete)",
    "Restauración capilar con células madre (stem cell)",
    "Trasplante capilar DHI (implantación directa)",
    "Trasplante capilar FUE (extracción de unidades foliculares)",
    "Trasplante capilar FUT (técnica de tira)",
    "Trasplante capilar robótico (ARTAS y similares)",
    "Trasplante de barba",
    "Trasplante de cejas",
    "Trasplante de pestañas",
    "Tratamiento de alopecia areata",
    "Tratamiento médico de alopecia androgénica",
    "Otro tratamiento tricológico"
  ]},
  {group:'Bariatría', items:[
    "Balón gástrico intragástrico",
    "Banda gástrica ajustable",
    "Bypass gástrico en Y de Roux",
    "Cirugía metabólica para diabetes tipo 2",
    "Conversión de banda a bypass",
    "Conversión de banda a manga",
    "Conversión de manga a bypass",
    "Cruce duodenal",
    "Endomanga / manga endoscópica",
    "Evaluación prequirúrgica bariátrica integral",
    "Evaluación y seguimiento post-tratamiento GLP-1",
    "Liraglutida (Saxenda) programa médico supervisado",
    "Manga gástrica",
    "Mini bypass gástrico (OAGB)",
    "Paquete bariátrico completo",
    "Plicatura gástrica",
    "Programa de pérdida de peso con agonistas GLP-1",
    "Retiro de banda gástrica",
    "SADI-S",
    "Semaglutida (Ozempic / Wegovy) programa médico supervisado",
    "Sleeve gástrico de revisión",
    "Tirzepatida (Mounjaro) programa médico supervisado",
    "Otro procedimiento bariátrico"
  ]},
  {group:'Cirugía general', items:["Apendicectomía","Biopsia quirúrgica","Cirugía de paratiroides","Cirugía de recto","Cirugía de tiroides (tiroidectomía)","Cirugía de colon","Colecistectomía laparoscópica (vesícula)","Colostomía / ileostomía","Esplenectomía","Fístula anal","Fisura anal","Hemorroides (hemorroidectomía)","Hernia de Spiegel","Hernia hiatal","Hernia incisional","Hernia inguinal","Hernia umbilical","Hernia ventral","Laparoscopía diagnóstica","PPH (hemorroidopexia)","Resección de colon","Retiro de ganglios","Retiro de lipomas","Retiro de quistes","Absceso perianal","Otro procedimiento de cirugía general"]},
  {group:'Ortopedia y traumatología', items:["Artroscopia de hombro","Artroscopia de rodilla","Artroscopia de tobillo","Cifosis / escoliosis","Cirugía de codo","Cirugía de columna cervical","Cirugía de columna lumbar","Cirugía de columna torácica","Displasia de cadera","Dupuytren","Epicondilitis quirúrgica","Estenosis espinal","Fracturas complejas","Fusión vertebral","Hernia de disco cervical","Hernia de disco lumbar","Infiltraciones ortopédicas con PRP","Instrumentación espinal","Juanetes (hallux valgus)","Lesiones deportivas complejas","Ligamentos y tendones","Luxación de hombro recurrente","Manguito rotador","Meniscectomía / reparación de menisco","Osteotomías correctivas","Prótesis parcial de cadera","Prótesis parcial de rodilla","Prótesis total de cadera","Prótesis total de rodilla","Revisión de prótesis de cadera","Revisión de prótesis de rodilla","Túnel del carpo","Dedo en gatillo","Fascitis plantar quirúrgica","Ligamento cruzado anterior (LCA)","Ligamento cruzado posterior (LCP)","Juanetes (hallux valgus)","Otro procedimiento ortopédico"]},
  {group:'Oftalmología', items:["Anillos intracorneales (INTACS)","Blefaroplastia oftálmica","Chalazión","Cirugía de cataratas con lente premium","Cirugía de cataratas estándar","Cirugía de glaucoma","Cirugía refractiva con lente ICL","Crosslinking corneal (queratocono)","Dacriocistorrinostomía (vía lagrimal)","Desprendimiento de retina","Estrabismo","Fotocoagulación con láser","Inyección intravítrea","Lente intraocular premium / trifocal","Pterigión","Ptosis palpebral oftálmica","Retina y vítreo","SMILE (extracción lenticular)","Trabeculectomía","Trasplante de córnea (queratoplastia)","Vitrectomía","Cirugía LASIK","Cirugía PRK / LASEK","Otro procedimiento oftalmológico"]},
  {group:'Ginecología y obstetricia', items:["Ablación endometrial","Biopsia ginecológica","Cesárea programada","Cirugía oncológica ginecológica","Conización cervical (LEEP / cono frío)","Endometriosis (cirugía)","Histerectomía abdominal","Histerectomía laparoscópica","Histerectomía vaginal","Histeroscopía quirúrgica","Incontinencia urinaria de esfuerzo","Laparoscopía ginecológica","Ligadura de trompas","Malla suburetral (TOT / TVT)","Miomectomía","Monitoreo de embarazo de alto riesgo","Ooforectomía","Parto humanizado privado","Piso pélvico (colpoperineorrafia)","Prolapso de órganos pélvicos","Quistes ováricos","Resección de pólipos","Reversión de ligadura de trompas","Amniocentesis / cordocentesis","Otro procedimiento ginecológico u obstétrico"]},
  {group:'Dental y maxilofacial', items:["All-on-4","All-on-6","Apicectomía","ATM (articulación temporomandibular)","Artroscopia de ATM","Biopsia oral","Blanqueamiento dental profesional","Carillas de composite","Carillas de porcelana","Cirugía mandibular","Cirugía maxilofacial","Cirugía ortognática","Cirugía periodontal","Cirugía preprotésica","Coronas y puentes","Diseño de sonrisa con carillas (smile makeover)","Elevación de seno maxilar (sinus lift)","Endodoncia (canal)","Extracción de terceros molares (juicios)","Frenectomía","Implante dental unitario","Implantes cigomáticos","Implantes con carga inmediata","Implantes múltiples","Implantes pterigoideos","Injerto óseo / regeneración ósea guiada","Osteotomía Le Fort","Overdenture sobre implantes","Prótesis híbrida sobre implantes","Prótesis total / parcial","Ortodoncia estética (brackets cerámicos / zafiro)","Ortodoncia fija (brackets metálicos)","Alineadores invisibles (Invisalign y similares)","Rehabilitación oral completa","Reconstrucción oral total","Retiro de quiste odontogénico","Sedación consciente para odontología","Trauma maxilofacial","Fracturas faciales","Otro procedimiento dental o maxilofacial"]},
  {group:'Dermatología', items:[
    "Biopsia de piel",
    "Cirugía de Mohs",
    "Clear + Brilliant (láser suave mantenimiento)",
    "Corrección de cicatrices",
    "Corrección de cicatrices de acné",
    "Crioterapia quirúrgica",
    "Dermoabrasión",
    "Electrocoagulación",
    "Exosomas capilares inyectables (dermatología)",
    "Fotodinámica (PDT)",
    "Halo láser híbrido (ablativo + no ablativo)",
    "Injertos de piel dermatológicos",
    "Láser fraccionado CO2",
    "Láser Nd:YAG",
    "Láser vascular",
    "Peelings profundos (TCA, fenol)",
    "Picosure / Picoway (láser picosegundo manchas y tatuajes)",
    "Remoción de tatuajes con láser",
    "Retiro de lipomas cutáneos",
    "Retiro de lunares (nevos)",
    "Retiro de queratosis actínicas",
    "Retiro de quistes epidérmicos",
    "Retiro de verrugas",
    "Tratamiento de alopecia areata (dermatología)",
    "Tratamiento de hiperpigmentación / melasma",
    "Tratamiento de psoriasis avanzada",
    "Tratamiento de vitiligo",
    "Otro procedimiento dermatológico"
  ]},
  {group:'Otorrinolaringología (ORL)', items:["Adenoidectomía","Amigdalectomía","Amigdalectomía + adenoidectomía","Cirugía de cuello","Cirugía de parótida","Cirugía de pólipos nasales","Estapedectomía","FESS (cirugía endoscópica de senos paranasales)","Implante coclear","Implante BAHA","Laringoscopía directa","Mastoidectomía","Microcirugía de cuerdas vocales","Miringoplastia","Rinoseptoplastia funcional-estética","Ronquido / SAOS","Septumplastia funcional","Timpanoplastia","Tubos de ventilación","Turbinoplastia (cornetes)","UPPP (úvulopalatofaringoplastia)","Otro procedimiento ORL"]},
  {group:'Urología', items:["Cistoscopía","Circuncisión","Frenuloplastia","Hidrocele","Litiasis renal nefrolitotomía percutánea","Litiasis renal ureteroscopía","Litotricia extracorpórea (LEOC)","Nefrectomía laparoscópica","Orquidopexia","Prótesis peneana inflable","Prótesis peneana malleable","Prostatectomía radical (cáncer de próstata)","Resección transuretral de próstata (RTUP)","Reversión de vasectomía","Sling masculino","Tratamiento de disfunción eréctil (PRP / ondas de choque)","Varicocele","Vasectomía","Incontinencia urinaria masculina","Otro procedimiento urológico"]},
  {group:'Gastroenterología', items:["Balón intragástrico","Cápsula endoscópica","Cirugía de colon laparoscópica","Cirugía de hígado","Cirugía de páncreas","Cirugía de reflujo","Colonoscopía diagnóstica","Colostomía / cierre de colostomía","CPRE","Disección submucosa (ESD)","Endoscopía digestiva alta (VEDA)","Enteroscopía","Esfinterotomía endoscópica","Fístula anal compleja","Funduplicatura (Nissen / Toupet)","Gastrostomía / yeyunostomía","Hemorroidectomía","Manga endoscópica / endomanga","Mucosectomía (EMR)","PPH (hemorroidopexia)","Polipectomía endoscópica","Resección anterior baja","Colocación de stent biliar","Otro procedimiento gastrointestinal"]},
  {group:'Cardiología e intervencionismo', items:["Ablación de arritmias","Ablación de fibrilación auricular","Angioplastia coronaria (PTCA) + stent","Cardioversión eléctrica","Cateterismo cardíaco diagnóstico","Cambio de generador de marcapasos","Cierre de CIA / CIV","Cierre de foramen oval (FOP)","Desfibrilador automático implantable (DAI)","Implante de marcapasos definitivo","MitraClip","Monitor de eventos implantable (Reveal)","Rehabilitación cardíaca supervisada","Resincronizador cardíaco (CRT)","TAVI / TAVR (válvula aórtica transcatéter)","Otro procedimiento cardiovascular"]},
  {group:'Angiología y cirugía vascular', items:["Ablación con radiofrecuencia venosa (RFA)","Ablación endovenosa con láser (EVLA)","Angioplastia periférica + stent","Bypass arterial periférico","Cirugía de aneurisma de aorta abdominal","Endarterectomía carotídea","EVAR (endoprótesis aórtica)","Flebectomía ambulatoria","Microescleroterapia (arañas vasculares)","Pie diabético desbridamiento / revascularización","Safenectomía clásica","Stent carotídeo","Úlceras venosas tratamiento quirúrgico","Varices escleroterapia con espuma","Accesos vasculares (fístula arteriovenosa)","Otro procedimiento vascular"]},
  {group:'Cirugía torácica', items:["Drenaje de derrame pleural","EVAR (endoprótesis aórtica)","Esofagectomía","Lobectomía pulmonar","Miotomía de Heller (acalasia)","Neumotórax (bullectomía / pleurodesis)","Pleurodesis","Resección de nódulo pulmonar","Resección de tumor mediastinal","Segmentectomía pulmonar","Timectomía","Traqueostomía quirúrgica","VATS (videotoracoscopía) diagnóstica y terapéutica","Reparación de hernia diafragmática","Otro procedimiento torácico"]},
  {group:'Neurocirugía', items:["Cirugía de epilepsia","Cirugía de hipófisis (transesfenoidal)","Clipaje / embolización de aneurisma cerebral","Craneotomía","Descompresión de nervios periféricos","Estimulación cerebral profunda (DBS)","Hidrocefalia derivación ventriculoperitoneal","Instrumentación vertebral","Laminectomía / laminoplastia","Malformación de Chiari","Microdiscectomía cervical","Microdiscectomía lumbar","Neuromodulación espinal","Neuralgia del trigémino","Radiocirugía (Gamma Knife / CyberKnife)","Revisión de derivación","Tumor cerebral","Otro procedimiento neuroquirúrgico"]},
  {group:'Oncología', items:["Biopsia quirúrgica diagnóstica","Cistectomía radical","Cirugía de conservación de mama","Disección de cuello oncológica","Gastrectomía oncológica","Ganglio centinela","Histerectomía radical (Wertheim)","Mastectomía oncológica","Melanoma resección amplia","Nefrectomía oncológica","Port / catéter venoso central","Prostatectomía radical oncológica","Reconstrucción mamaria oncológica","Resección de cáncer colorrectal","Sarcoma resección","Tiroidectomía por cáncer","Cirugía de piel oncológica (Mohs avanzado)","Otro procedimiento oncológico"]},
  {group:'Reproducción asistida', items:["Adherencias intrauterinas (histeroscopía)","Biopsia testicular (TESE / microTESE)","Cirugía de endometriosis para fertilidad","Congelación de embriones","Donación de embriones","Estudios de fertilidad avanzados","Fertilización in vitro (FIV) convencional","FIV con diagnóstico genético preimplantacional (PGT)","FIV con ICSI","Inseminación artificial con donante","Inseminación artificial con semen de pareja","Legrado uterino","Metroplastia (septo uterino)","Ovodonación (receptora)","Preservación de esperma","Preservación de óvulos (vitrificación)","Preservación oncológica de fertilidad","Transferencia embrionaria (fresca o congelada)","Varicocelectomía para fertilidad","Otro tratamiento de reproducción asistida"]},
  {group:'Post-operatorio y rehabilitación', items:["Bloqueos nerviosos terapéuticos","Cuidados postoperatorios domiciliarios","Curaciones especializadas","Fajas y prendas de compresión postquirúrgicas","Fisioterapia de columna","Fisioterapia neurológica","Fisioterapia ortopédica","Fisioterapia postquirúrgica","Fisioterapia respiratoria","Infiltraciones terapéuticas","Manejo de heridas complejas","Medicina del dolor postquirúrgico","Neurorehabilitación","Neuromodulación para dolor","Nutrición postbariátrica","Nutrición postquirúrgica","Psicología oncológica","Psicología postquirúrgica","Rehabilitación cardíaca","Rehabilitación de cadera","Rehabilitación de hombro","Rehabilitación de mano","Rehabilitación de pie y tobillo","Rehabilitación de rodilla","Terapia del lenguaje y deglución","Terapia ocupacional","Otro servicio postoperatorio o de rehabilitación"]},
  {group:'Pediatría y cirugía pediátrica', items:["Adenoidectomía pediátrica","Amigdalectomía pediátrica","Apéndice pediátrico","Circuncisión pediátrica","Cirugía de estrabismo infantil","Corrección de pie equinovaro","Craneosinostosis","Displasia del desarrollo de cadera","Escoliosis pediátrica","Estenosis pilórica","Fimosis (plastia de prepucio)","Fractura pediátrica compleja","Hernia inguinal pediátrica","Hernia umbilical pediátrica","Hidrocele pediátrico","Implante coclear pediátrico","Labio y paladar hendido","Orquidopexia (criptorquidia)","Tubos de ventilación pediátricos","Otro procedimiento pediátrico"]},
  {group:'Endocrinología y metabolismo', items:["Adenoma hipofisario (evaluación / seguimiento)","Adrenalectomía","Evaluación endocrina prequirúrgica","Hemitiroidectomía","Manejo de diabetes tipo 2 con intervención","Paratiroidectomía","Programa de pérdida de peso médico supervisado","Resección de nódulo tiroideo","Resección de tumor neuroendocrino","Terapia con yodo radioactivo","Tiroidectomía total","Cirugía de cáncer de tiroides","Otro procedimiento endocrinológico"]},
  {group:'Medicina del dolor', items:["Bloqueo de rama medial (columna)","Bloqueo del ganglio de Gasser (trigémino)","Bloqueo del nervio occipital","Bloqueo del plexo celíaco","Bloqueo nervioso diagnóstico y terapéutico","Infusión intratecal (bomba de morfina)","Infiltración epidural de esteroides","Infiltración facetaria","Ketamina intravenosa para dolor","Manejo de dolor neuropático crónico","Manejo de dolor oncológico avanzado","Neuromodulación espinal (SCS)","PRP para dolor articular","Proloterapia","Punción de puntos gatillo (trigger points)","Rizotomía por radiofrecuencia","Otro procedimiento de manejo del dolor"]},
  {group:'Psiquiatría', items:["Estimulación magnética transcraneal (TMS / rTMS)","Esketamina intranasal (Spravato)","Evaluación psiquiátrica prequirúrgica","Evaluación psiquiátrica y neuropsicológica integral","Hospital de día psiquiátrico","Internamiento hospitalario (psiquiatría)","Internamiento para desintoxicación","Ketamina para depresión resistente","Manejo de esquizofrenia","Manejo de trastorno bipolar","Programa de rehabilitación de adicciones","Programa intensivo ambulatorio (IOP)","Terapia electroconvulsiva (TEC / ECT)","Otro procedimiento o programa psiquiátrico"]},
  {group:'Nutriología clínica', items:[
    "Análisis de composición corporal (DEXA)",
    "Evaluación nutricional clínica completa",
    "Microbioma y nutrición terapéutica",
    "Nutrición deportiva clínica",
    "Nutrición enteral domiciliaria",
    "Nutrición oncológica",
    "Nutrición para diabetes / síndrome metabólico",
    "Nutrición para enfermedad renal",
    "Nutrición parenteral domiciliaria",
    "Nutrición pediátrica especializada",
    "Nutrición postbariátrica",
    "Plan nutricional personalizado",
    "Programa de control de obesidad médico supervisado",
    "Programa integral de pérdida de peso con GLP-1",
    "Semaglutida (Ozempic / Wegovy) programa nutriológico",
    "Tirzepatida (Mounjaro) programa nutriológico",
    "Tratamiento de trastornos alimentarios (anorexia / bulimia)",
    "Otro servicio de nutriología clínica"
  ]},
  {group:'Reumatología', items:["Artrocentesis (drenaje articular)","Densitometría ósea (DEXA)","Evaluación reumatológica integral","Infiltración articular con ácido hialurónico","Infiltración articular con corticoide","Infusión de medicamento biológico","JAK inhibidores","Manejo de artritis psoriásica","Manejo de esclerosis sistémica","Manejo de espondilitis anquilosante","Manejo de lupus eritematoso sistémico","Manejo de síndrome de Sjögren","Manejo de vasculitis sistémicas","PRP para articulaciones","Terapia con rituximab","Terapia con tocilizumab / abatacept","Tratamiento biológico anti-IL","Tratamiento biológico anti-TNF","Tratamiento de osteoporosis severa","Otro procedimiento reumatológico"]},
  {group:'Nefrología', items:["Acceso vascular para hemodiálisis (fístula)","Biopsia renal","Colocación de catéter de hemodiálisis","Evaluación nefrológica integral","Instalación de diálisis peritoneal","Manejo de enfermedad renal crónica avanzada","Manejo de síndrome nefrótico / nefrítico","Nutrición para enfermedad renal","Tratamiento de hipertensión arterial resistente","Otro procedimiento nefrológico"]},
  {group:'Neumología', items:["Biopsia bronquial / transbronquial","Broncoscopía diagnóstica","Broncoscopía terapéutica","Criobiopsia pulmonar","Espirometría avanzada + prueba de broncodilatador","Estudio de sueño (polisomnografía)","Evaluación y titulación de CPAP / BiPAP para apnea","Manejo de asma severa","Manejo de EPOC avanzado","Manejo de hipertensión pulmonar","Toracocentesis diagnóstica y terapéutica","Otro procedimiento neumológico"]},
  {group:'Geriatría y cuidados paliativos', items:["Evaluación geriátrica integral","Evaluación prequirúrgica geriátrica","Manejo de caídas y fracturas en adulto mayor","Manejo de demencia avanzada (Alzheimer)","Manejo de dolor crónico en adulto mayor","Manejo de fragilidad y sarcopenia","Programa de cuidados paliativos domiciliarios","Programa de rehabilitación geriátrica","Residencia médica temporal post-cirugía","Otro servicio geriátrico o paliativo"]},
  {group:'Check-ups y medicina preventiva', items:["Check-up básico (biometría, química sanguínea, ECG)","Check-up cardiovascular completo","Check-up de la mujer (Papanicolaou + mamografía + laboratorios)","Check-up del hombre (PSA + laboratorios + urología)","Check-up ejecutivo completo (paquete premium)","Check-up metabólico (diabetes, tiroides, obesidad)","Check-up oncológico (marcadores tumorales + estudios)","Check-up pediátrico integral","Colonoscopía de tamizaje","Densitometría ósea preventiva","Mastografía / mamografía digital","Tomografía de tamizaje (tórax, abdomen)","Ultrasonido abdominal preventivo","Otro estudio o programa preventivo"]}
];

/* ══ UTILIDADES ══════════════════════════════════════════════════════════ */
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}

/* ══ ESTADO ══════════════════════════════════════════════════════════════ */
let espMultiValues=[];
let tipoActual='doctor';

/* ══ ELEMENTOS ═══════════════════════════════════════════════════════════ */
const espSelectEl=document.getElementById('esp_select');
const espToggle  =document.getElementById('esp_toggle');
const espMenu    =document.getElementById('esp_menu');
const espSummary =document.getElementById('esp_summary');
const espOptions =document.getElementById('esp_options');
const espSearch  =document.getElementById('esp_search');
const espNative  =document.getElementById('esp_med');
const espHelper  =document.getElementById('esp-helper');
const espSelectAll=document.getElementById('esp_select_all');
const espClearAll=document.getElementById('esp_clear_all');
const espCount=document.getElementById('esp_count');

const procMulti  =document.getElementById('proc_multiselect');
const procToggle =document.getElementById('proc_toggle');
const procMenu   =document.getElementById('proc_menu');
const procOptions=document.getElementById('proc_options');
const procSummary=document.getElementById('proc_summary');
const procSelect =document.getElementById('proc_med');
const procClear  =document.getElementById('proc_clear');
const procSearch =document.getElementById('proc_search');
const procToolbarLabel=document.getElementById('proc-toolbar-label');
const procSelectAll=document.getElementById('proc_select_all');
const procCount=document.getElementById('proc_count');
const otroProcField=document.getElementById('otro_proc_field');
const otroProcFields=document.getElementById('otro_proc_fields');
const otherProcBySpecialty={};

/* ══ ESPECIALIDAD ════════════════════════════════════════════════════════ */
function buildEspOptions(query){
  espOptions.innerHTML='';
  const q=norm(query||'');
  let count=0;
  Object.entries(especialidadesLabels).forEach(([value,label])=>{
    if(q && !norm(label).includes(q)) return;
    const isSelected=espMultiValues.includes(value);
    const div=document.createElement('div');
    div.className='multi-option ui-choice'+(isSelected?' is-selected':'');
    div.setAttribute('data-value',value);
    const box=document.createElement('span');box.className='multi-box';
    const txt=document.createElement('span');txt.className='multi-option-text';txt.textContent=label;
    div.appendChild(box);div.appendChild(txt);
    div.addEventListener('click',(e)=>{
      e.preventDefault();
      e.stopPropagation();
      onEspClick(value);
    });
    espOptions.appendChild(div);
    count++;
  });
  if(espCount) espCount.textContent=`${espMultiValues.length} seleccionada${espMultiValues.length===1?'':'s'}`;
  if(!count){
    const no=document.createElement('div');no.className='multi-no-results';no.textContent='Sin resultados';
    espOptions.appendChild(no);
  }
}

/* Grupos activos según especialidades seleccionadas */
function getActiveGroups(){
  const seen=new Set(), result=[];
  espMultiValues.forEach(v=>{
    const g=espToProcGroup[v];
    if(!g) return;
    const groups=Array.isArray(g)?g:[g];
    groups.forEach(gr=>{ if(!seen.has(gr)){seen.add(gr);result.push(gr);} });
  });
  return result;
}

function onEspClick(value){
  const idx=espMultiValues.indexOf(value);
  if(idx!==-1){
    espMultiValues.splice(idx,1);
  } else {
    espMultiValues.push(value);
  }

  // Update native select
  espNative.innerHTML='';
  espMultiValues.forEach(v=>espNative.appendChild(new Option(especialidadesLabels[v],v,true,true)));

  updateEspSummary();
  buildEspOptions(espSearch.value);
  rebuildProcForEsp();
  window.PulzzoSharedDoctorOnboarding?.markBasicDirty();
}

function updateEspSummary(){
  if(espCount) espCount.textContent=`${espMultiValues.length} seleccionada${espMultiValues.length===1?'':'s'}`;
  if(!espMultiValues.length){
    espSummary.textContent=tipoActual==='doctor'?'Selecciona especialidades':'Selecciona especialidades';
    espSummary.classList.add('is-placeholder');
  } else {
    espSummary.classList.remove('is-placeholder');
    const labels=espMultiValues.map(v=>especialidadesLabels[v]);
    espSummary.textContent=labels.length<=2?labels.join(', '):`${labels.slice(0,2).join(', ')} +${labels.length-2} más`;
  }
}

function closeEspMenu(){
  espSelectEl.classList.remove('open');
  espMenu.classList.add('hidden');
  espToggle.setAttribute('aria-expanded','false');
}

espToggle.addEventListener('click',(e)=>{
  e.preventDefault();
  e.stopPropagation();
  const isOpen=espSelectEl.classList.toggle('open');
  espMenu.classList.toggle('hidden',!isOpen);
  espToggle.setAttribute('aria-expanded',String(isOpen));
  if(isOpen){buildEspOptions(espSearch.value);setTimeout(()=>espSearch.focus(),50);}
});
espMenu.addEventListener('click',(e)=>{
  e.stopPropagation();
});
espSearch.addEventListener('input',()=>buildEspOptions(espSearch.value));
espSearch.addEventListener('keydown',e=>{if(e.key==='Escape')closeEspMenu();});
buildEspOptions('');
if(espSelectAll) espSelectAll.addEventListener('click',(e)=>{
  e.preventDefault();
  e.stopPropagation();
  const q=norm(espSearch.value||'');
  const visible=Object.entries(especialidadesLabels).filter(([,label])=>!q || norm(label).includes(q)).map(([value])=>value);
  const changed=visible.some(value=>!espMultiValues.includes(value));
  espMultiValues=[...new Set([...espMultiValues,...visible])];
  espNative.innerHTML='';
  espMultiValues.forEach(v=>espNative.appendChild(new Option(especialidadesLabels[v],v,true,true)));
  updateEspSummary();buildEspOptions(espSearch.value);rebuildProcForEsp();
  if(changed)window.PulzzoSharedDoctorOnboarding?.markBasicDirty();
});
if(espClearAll) espClearAll.addEventListener('click',(e)=>{
  e.preventDefault();
  e.stopPropagation();
  const changed=espMultiValues.length>0;
  espMultiValues=[];espNative.innerHTML='<option value="" selected></option>';espSearch.value='';
  updateEspSummary();buildEspOptions('');rebuildProcForEsp();
  if(changed)window.PulzzoSharedDoctorOnboarding?.markBasicDirty();
});

/* ══ PROCEDIMIENTOS ══════════════════════════════════════════════════════ */
function getSelectedProcs(){return[...procSelect.options].filter(o=>o.selected).map(o=>o.value);}

function selectedSpecialtyLabels(){
  return espMultiValues.map(v=>especialidadesLabels[v]||v).filter(Boolean);
}

function selectedOtherProcedureGroups(sel){
  const selectedSet=new Set(sel||[]);
  const activeGroups=getActiveGroups();
  const groups=procedimientosData
    .filter(cat=>activeGroups.includes(cat.group))
    .filter(cat=>cat.items.some(item=>selectedSet.has(item) && norm(item).startsWith('otro')))
    .map(cat=>cat.group);

  const hasOtherSpecialty=espMultiValues.some(v=>{
    const label=especialidadesLabels[v]||v;
    return v==='otro' || norm(label)==='otra especialidad';
  });
  if(hasOtherSpecialty && !groups.includes('Otra especialidad')) groups.push('Otra especialidad');
  return groups;
}

function renderOtherProcFields(groups){
  if(!otroProcFields) return;
  const labels=groups||[];
  otroProcFields.innerHTML='';
  labels.forEach(label=>{
    const isOtherSpecialty=label==='Otra especialidad';
    const safeId='otro_proc_'+norm(label).replace(/[^a-z0-9]+/g,'_');
    const wrap=document.createElement('div');
    wrap.className='other-proc-specialty';

    const head=document.createElement('div');
    head.className='other-proc-specialty-head';

    const lab=document.createElement('label');
    lab.setAttribute('for',safeId);
    lab.textContent=label;
    head.appendChild(lab);

    if(!isOtherSpecialty){
      const removeBtn=document.createElement('button');
      removeBtn.type='button';
      removeBtn.className='other-proc-remove ui-action-danger';
      removeBtn.textContent='Quitar otros procedimientos';
      removeBtn.addEventListener('click',(e)=>{
        e.preventDefault();
        e.stopPropagation();
        const previous=getSelectedProcs().join('\u0000');
        procedimientosData.forEach(cat=>{
          if(cat.group!==label) return;
          const otherItems=cat.items.filter(item=>norm(item).startsWith('otro'));
          [...procSelect.options].forEach(opt=>{
            if(otherItems.includes(opt.value)) opt.selected=false;
          });
        });
        buildProcOptions(procSearch.value);
        setProcedureSummary();
        if(previous!==getSelectedProcs().join('\u0000'))window.PulzzoSharedDoctorOnboarding?.markBasicDirty();
      });
      head.appendChild(removeBtn);
    }

    const input=document.createElement('input');
    input.id=safeId;
    input.type='text';
    input.dataset.otherProcInput='true';
    input.dataset.specialty=label;
    input.value=otherProcBySpecialty[label]||'';
    input.placeholder=isOtherSpecialty
      ?'Escribe uno o varios procedimientos para esta especialidad'
      :'Escribe uno o varios procedimientos adicionales para esta especialidad';
    input.addEventListener('input',()=>{otherProcBySpecialty[label]=input.value;});
    wrap.appendChild(head);
    wrap.appendChild(input);
    otroProcFields.appendChild(wrap);
  });
}
function toggleOtroField(sel){
  const groups=selectedOtherProcedureGroups(sel);
  const h=groups.length>0;
  otroProcField.classList.toggle('hidden',!h);
  if(h) renderOtherProcFields(groups);
}

function setProcedureSummary(){
  const sel=getSelectedProcs();
  if(procCount){
    const label=procToolbarLabel?procToolbarLabel.textContent:'Selecciona tus procedimientos';
    procCount.textContent=`${label} · ${sel.length} seleccionado${sel.length===1?'':'s'}`;
  }
  if(!sel.length){
    procSummary.textContent=procToggle.disabled?'Primero selecciona una especialidad':'Busca o selecciona procedimientos';
    procSummary.classList.add('is-placeholder');toggleOtroField([]);return;
  }
  procSummary.classList.remove('is-placeholder');
  procSummary.textContent=sel.length<=2?sel.join(', '):`${sel.slice(0,2).join(', ')} +${sel.length-2} más`;
  toggleOtroField(sel);
}

/* Reconstruye proc select y listado según especialidades activas */
function rebuildProcForEsp(){
  const activeGroups=getActiveGroups();

  if(!activeGroups.length){
    procToggle.disabled=true;
    procSelect.innerHTML='';
    procOptions.innerHTML='';
    setProcedureSummary();
    return;
  }

  procToggle.disabled=false;

  // Guardar selecciones actuales
  const currentSel=getSelectedProcs();

  // Reconstruir native select con items de todos los grupos activos
  procSelect.innerHTML='';
  procedimientosData.forEach(cat=>{
    if(!activeGroups.includes(cat.group)) return;
    cat.items.forEach(item=>{
      const opt=new Option(item,item);
      // Restaurar selección si estaba marcado
      if(currentSel.includes(item)) opt.selected=true;
      procSelect.appendChild(opt);
    });
  });

  // Reconstruir UI visual
  buildProcOptions(procSearch.value);
  setProcedureSummary();
}

function buildProcOptions(query){
  procOptions.innerHTML='';
  const q=norm(query||''),sel=getSelectedProcs();
  const activeGroups=getActiveGroups();
  let total=0;
  let firstGroup=true;

  procedimientosData.forEach(cat=>{
    if(!activeGroups.includes(cat.group)) return;
    const filtered=q?cat.items.filter(item=>norm(item).includes(q)):cat.items;
    if(!filtered.length) return;

    const hdr=document.createElement('div');
    hdr.className='proc-group-label';
    if(firstGroup){hdr.style.borderTop='none';firstGroup=false;}
    const hdrTxt=document.createElement('span');hdrTxt.textContent=cat.group;
    hdr.appendChild(hdrTxt);

    const btn=document.createElement('button');
    btn.type='button';btn.className='proc-group-sel-all ui-action-secondary';
    const allSelected=filtered.every(item=>sel.includes(item));
    btn.textContent=allSelected?'Quitar':'Seleccionar todo';
    if(allSelected)btn.classList.add('is-all');
    btn.addEventListener('click',(e)=>{
      e.stopPropagation();
      const curSel=getSelectedProcs();
      const allNow=filtered.every(item=>curSel.includes(item));
      [...procSelect.options].forEach(opt=>{ if(filtered.includes(opt.value)) opt.selected=!allNow; });
      buildProcOptions(procSearch.value);
      setProcedureSummary();
      window.PulzzoSharedDoctorOnboarding?.markBasicDirty();
    });
    hdr.appendChild(btn);
    procOptions.appendChild(hdr);

    filtered.forEach(item=>{
      const div=document.createElement('div');
      div.className='multi-option ui-choice'+(sel.includes(item)?' is-selected':'');
      div.setAttribute('data-value',item);
      const box=document.createElement('span');box.className='multi-box';
      const txt=document.createElement('span');txt.className='multi-option-text';txt.textContent=item;
      div.appendChild(box);div.appendChild(txt);
      div.addEventListener('click',()=>{
        const opt=[...procSelect.options].find(o=>o.value===item);
        if(opt){opt.selected=!opt.selected;syncProcCheckboxes();window.PulzzoSharedDoctorOnboarding?.markBasicDirty();}
      });
      procOptions.appendChild(div);
      total++;
    });
  });

  if(procCount){
    const label=procToolbarLabel?procToolbarLabel.textContent:'Selecciona tus procedimientos';
    const n=getSelectedProcs().length;
    procCount.textContent=`${label} · ${n} seleccionado${n===1?'':'s'}`;
  }
  if(!total && espMultiValues.length){
    const no=document.createElement('div');no.className='multi-no-results';no.textContent='Sin resultados';
    procOptions.appendChild(no);
  }
}

function syncProcCheckboxes(){
  const sel=getSelectedProcs();
  procOptions.querySelectorAll('.multi-option').forEach(opt=>{
    opt.classList.toggle('is-selected',sel.includes(opt.dataset.value));
  });
  setProcedureSummary();
}

function closeProcedureMenu(){
  procMulti.classList.remove('open');
  procMenu.classList.add('hidden');
  procToggle.setAttribute('aria-expanded','false');
}

procToggle.addEventListener('click',()=>{
  if(procToggle.disabled)return;
  const o=procMulti.classList.toggle('open');
  procMenu.classList.toggle('hidden',!o);
  procToggle.setAttribute('aria-expanded',String(o));
  if(o){buildProcOptions(procSearch.value);setTimeout(()=>procSearch.focus(),50);}
});
if(procSelectAll) procSelectAll.addEventListener('click',()=>{
  const q=norm(procSearch.value||'');
  const visible=[...procSelect.options].filter(o=>!q || norm(o.value).includes(q)).map(o=>o.value);
  const allVisibleSelected=visible.length && visible.every(v=>getSelectedProcs().includes(v));
  [...procSelect.options].forEach(o=>{ if(visible.includes(o.value)) o.selected=!allVisibleSelected; });
  buildProcOptions(procSearch.value);
  setProcedureSummary();
  if(visible.length)window.PulzzoSharedDoctorOnboarding?.markBasicDirty();
});
procClear.addEventListener('click',()=>{
  const changed=getSelectedProcs().length>0;
  [...procSelect.options].forEach(o=>o.selected=false);
  procSearch.value='';
  buildProcOptions('');
  setProcedureSummary();
  if(changed)window.PulzzoSharedDoctorOnboarding?.markBasicDirty();
});
procSearch.addEventListener('input',()=>buildProcOptions(procSearch.value));
procSearch.addEventListener('keydown',e=>{if(e.key==='Escape')closeProcedureMenu();});

document.addEventListener('click',e=>{
  if(!procMulti.contains(e.target))closeProcedureMenu();
  if(!espSelectEl.contains(e.target))closeEspMenu();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeProcedureMenu();closeEspMenu();}
});

/* ══ TIPO DE CUENTA ══════════════════════════════════════════════════════ */
function updateAccountType(t,preserveSelection=false){
  tipoActual=t||'';
  const isDoctor=t==='doctor';
  const isClinic=t==='clinica';
  document.getElementById('label-nombre').textContent=isDoctor?'Nombre del doctor':(isClinic?'Nombre de la clínica, hospital o centro médico':'Nombre del doctor, clínica, hospital o centro médico');
  document.getElementById('nombre_med').placeholder=isDoctor?'Ana López':(isClinic?'Clínica Pulzzo Reforma':'Ana López o Clínica Pulzzo Reforma');
  const espLabel=document.querySelector('label[for="esp_toggle"]');
  if(espLabel)espLabel.textContent=isDoctor?'Especialidad(es)':(isClinic?'Especialidades que ofrecen':'Especialidad(es)');
  const procLabel=document.getElementById('label-proc');
  if(procLabel)procLabel.textContent=isDoctor?'Procedimientos que realizas':'Procedimientos que realizan';
  if(procToolbarLabel)procToolbarLabel.textContent=isDoctor?'Selecciona tus procedimientos':(isClinic?'Selecciona los procedimientos':'Selecciona procedimientos');
  if(procCount)procCount.textContent=(isDoctor?'Selecciona tus procedimientos':(isClinic?'Selecciona los procedimientos':'Selecciona procedimientos'))+' · 0 seleccionados';
  if(espHelper)espHelper.textContent=isDoctor?'Puedes seleccionar una o varias especialidades.':(isClinic?'Pueden seleccionar una o varias especialidades.':'Selecciona primero el tipo de cuenta.');
  // prefix
  const prefix=document.getElementById('nombre_prefijo');
  if(prefix){
    if(!isDoctor){prefix.classList.add('hidden-prefix');prefix.disabled=true;}
    else{prefix.classList.remove('hidden-prefix');prefix.disabled=false;}
  }
  const establecimientoField=document.getElementById('tipo_establecimiento_field');
  const establecimientoSelect=document.getElementById('tipo_establecimiento');
  if(establecimientoField && establecimientoSelect){
    if(isClinic){establecimientoField.classList.remove('hidden');establecimientoSelect.disabled=false;}
    else{establecimientoField.classList.add('hidden');establecimientoSelect.disabled=true;establecimientoSelect.value='';}
  }
  if(preserveSelection){updateEspSummary();setProcedureSummary();return;}
  // Reset both fields on type change
  espMultiValues=[];
  espNative.innerHTML='<option value="" selected></option>';
  updateEspSummary();
  buildEspOptions('');
  procToggle.disabled=true;
  procSelect.innerHTML='';
  procOptions.innerHTML='';
  setProcedureSummary();
}
document.getElementById('tipo').addEventListener('change',e=>updateAccountType(e.target.value,!!window.PulzzoSharedDoctorOnboarding?.context));
updateAccountType(document.getElementById('tipo').value);

/* ══ ESTADO / MUNICIPIO ══════════════════════════════════════════════════ */
var municipiosPorEstado={"Aguascalientes":["Aguascalientes","Asientos","Calvillo","Cosío","El Llano","Jesús María","Pabellón de Arteaga","Rincón de Romos","San Francisco de los Romo","San José de Gracia","Tepezalá"],"Baja California":["Ensenada","Mexicali","Playas de Rosarito","San Quintín","Tecate","Tijuana"],"Baja California Sur":["Comondú","La Paz","Loreto","Los Cabos","Mulegé"],"Campeche":["Calkiní","Campeche","Carmen","Champotón","Escárcega","Hopelchén","Palizada"],"Chiapas":["Comitán de Domínguez","San Cristóbal de las Casas","Tapachula","Tuxtla Gutiérrez","Villaflores"],"Chihuahua":["Chihuahua","Ciudad Juárez","Cuauhtémoc","Delicias","Hidalgo del Parral","Nuevo Casas Grandes"],"Ciudad de México":["Álvaro Obregón","Azcapotzalco","Benito Juárez","Coyoacán","Cuajimalpa","Cuauhtémoc","Gustavo A. Madero","Iztacalco","Iztapalapa","La Magdalena Contreras","Miguel Hidalgo","Milpa Alta","Tláhuac","Tlalpan","Venustiano Carranza","Xochimilco"],"Coahuila":["Monclova","Piedras Negras","Ramos Arizpe","Saltillo","Torreón"],"Colima":["Colima","Manzanillo","Tecomán","Villa de Álvarez"],"Durango":["Durango","Gómez Palacio","Lerdo","Santiago Papasquiaro"],"Estado de México":["Atizapán de Zaragoza","Coacalco","Ecatepec","Huixquilucan","Ixtapaluca","Metepec","Naucalpan","Nezahualcóyotl","Nicolás Romero","Tecámac","Tlalnepantla","Toluca","Tultitlán","Valle de Chalco"],"Guanajuato":["Celaya","Guanajuato","Irapuato","León","Salamanca","San Miguel de Allende","Silao"],"Guerrero":["Acapulco","Chilpancingo","Iguala","Taxco","Zihuatanejo"],"Hidalgo":["Pachuca","Tizayuca","Tula de Allende","Tulancingo"],"Jalisco":["Guadalajara","Lagos de Moreno","Puerto Vallarta","San Pedro Tlaquepaque","Tlajomulco de Zúñiga","Tonalá","Zapopan"],"Michoacán":["Lázaro Cárdenas","Morelia","Uruapan","Zamora"],"Morelos":["Cuernavaca","Cuautla","Jiutepec","Temixco","Yautepec"],"Nayarit":["Bahía de Banderas","Compostela","Tepic","Xalisco"],"Nuevo León":["Apodaca","García","General Escobedo","Guadalupe","Juárez","Monterrey","San Nicolás de los Garza","San Pedro Garza García","Santa Catarina"],"Oaxaca":["Huatulco","Juchitán","Oaxaca de Juárez","Puerto Escondido","Salina Cruz","Tuxtepec"],"Puebla":["Atlixco","Cholula","Puebla","San Andrés Cholula","Tehuacán"],"Querétaro":["Corregidora","El Marqués","Querétaro","San Juan del Río"],"Quintana Roo":["Bacalar","Benito Juárez / Cancún","Cozumel","Felipe Carrillo Puerto","Isla Mujeres","Othón P. Blanco / Chetumal","Playa del Carmen","Solidaridad","Tulum"],"San Luis Potosí":["Ciudad Valles","Matehuala","Rioverde","San Luis Potosí","Soledad de Graciano Sánchez"],"Sinaloa":["Ahome / Los Mochis","Culiacán","Guasave","Mazatlán","Navolato"],"Sonora":["Cajeme / Ciudad Obregón","Guaymas","Hermosillo","Navojoa","Nogales","San Luis Río Colorado"],"Tabasco":["Cárdenas","Centro / Villahermosa","Comalcalco","Macuspana","Paraíso"],"Tamaulipas":["Altamira","Matamoros","Nuevo Laredo","Reynosa","Tampico","Victoria"],"Tlaxcala":["Apizaco","Chiautempan","Huamantla","Tlaxcala"],"Veracruz":["Boca del Río","Coatzacoalcos","Córdoba","Minatitlán","Orizaba","Poza Rica","Tuxpan","Veracruz","Xalapa"],"Yucatán":["Kanasín","Mérida","Progreso","Tizimín","Umán","Valladolid"],"Zacatecas":["Fresnillo","Guadalupe","Jerez","Zacatecas"]};
const estados=['Aguascalientes','Baja California','Baja California Sur','Campeche','Chiapas','Chihuahua','Ciudad de México','Coahuila','Colima','Durango','Estado de México','Guanajuato','Guerrero','Hidalgo','Jalisco','Michoacán','Morelos','Nayarit','Nuevo León','Oaxaca','Puebla','Querétaro','Quintana Roo','San Luis Potosí','Sinaloa','Sonora','Tabasco','Tamaulipas','Tlaxcala','Veracruz','Yucatán','Zacatecas'];
const estadoSelect=document.getElementById('estado_med');
estados.forEach(e=>estadoSelect.appendChild(new Option(e,e)));
function updateMunicipiosRegistro(estado){
  const sel=document.getElementById('municipio_med');sel.innerHTML='';
  if(!estado){sel.disabled=true;sel.innerHTML='<option value="">Elige estado primero</option>';return;}
  sel.disabled=false;sel.appendChild(new Option('Selecciona municipio',''));
  (municipiosPorEstado[estado]||[]).forEach(m=>sel.appendChild(new Option(m,m)));
}
estadoSelect.addEventListener('change',e=>updateMunicipiosRegistro(e.target.value));

/* ══ CELULAR ══════════════════════════════════════════════════════════════ */
document.getElementById('celular_med').addEventListener('input',function(){
  let v=this.value.replace(/\D/g,'').slice(0,10);
  if(v.length>6)v=v.slice(0,2)+' '+v.slice(2,6)+' '+v.slice(6);
  else if(v.length>2)v=v.slice(0,2)+' '+v.slice(2);
  this.value=v;
});

/* ══ CONTRASEÑA ══════════════════════════════════════════════════════════ */
document.querySelectorAll('[data-toggle-password]').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const input=document.getElementById(btn.dataset.togglePassword);
    if(!input)return;
    const show=input.type==='password';
    input.type=show?'text':'password';
    btn.setAttribute('aria-label',show?'Ocultar contraseña':'Mostrar contraseña');
  });
});
function validatePasswordFields(){
  const pass=document.getElementById('pass_med');
  const pass2=document.getElementById('pass_med2');
  const passField=document.getElementById('pass_field');
  const pass2Field=document.getElementById('pass2_field');
  let ok=true;
  if(pass && pass.value.length<8){passField?.classList.add('has-error');ok=false;}else{passField?.classList.remove('has-error');}
  if(pass2 && pass2.value!==pass.value){pass2Field?.classList.add('has-error');ok=false;}else{pass2Field?.classList.remove('has-error');}
  return ok;
}
['pass_med','pass_med2'].forEach(id=>{
  const input=document.getElementById(id);
  if(input)input.addEventListener('input',validatePasswordFields);
});

document.querySelector('.form-grid').addEventListener('submit', function(e){
  e.preventDefault();
  const sharedFlow=window.PulzzoSharedDoctorOnboarding;
  if(sharedFlow?.requested&&!sharedFlow.context){sharedFlow.showError();return;}
  // Registration never destroys an existing local medical account or its files.
  const existingAccount=localStorage.getItem('pulzzo_doctor');
  const existingOnboarding=localStorage.getItem('pulzzoDoctorOnboardingCleanV3');
  if(!sharedFlow?.requested&&(existingAccount || existingOnboarding)){
    let notice=document.getElementById('doctor-registration-message');
    if(notice)notice.textContent='Ya hay un perfil médico en este navegador. Entra para retomarlo; sus datos y documentos se conservaron.';
    window.location.href='login-doctor.html';
    return;
  }
  if(!sharedFlow?.requested&&!validatePasswordFields())return;
  const tipo=document.getElementById('tipo').value || 'doctor';
  const celular=document.getElementById('celular_med')?.value || '';
  const nombrePerfil=(document.getElementById('nombre_med')?.value || '').trim();
  const correoPerfil=(document.getElementById('correo_med')?.value || '').trim();
  if(!sharedFlow?.requested){
    const notice=document.getElementById('doctor-registration-message');
    if(!nombrePerfil){if(notice)notice.textContent='Indica el nombre del doctor, clínica u hospital.';return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoPerfil)){if(notice)notice.textContent='Ingresa un correo profesional válido.';return;}
    if(String(celular).replace(/\D/g,'').length!==10){if(notice)notice.textContent='Ingresa un celular de diez dígitos.';return;}
  }
  const selectedProcedures=(typeof getSelectedProcs==='function'?getSelectedProcs():[]);
  const hasOtherProcedure=selectedProcedures.some(p=>norm(p).startsWith('otro'));
  const hasOtherSpecialty=espMultiValues.some(v=>{
    const label=especialidadesLabels[v]||v;
    return v==='otro' || norm(label)==='otra especialidad';
  });
  const extraProcedures=(hasOtherProcedure || hasOtherSpecialty)
    ? [...document.querySelectorAll('[data-other-proc-input="true"]')].flatMap(input=>{
        const specialty=input.dataset.specialty||'';
        return String(input.value||'').split(',').map(x=>x.trim()).filter(Boolean).map(x=>specialty?`${specialty}: ${x}`:x);
      })
    : [];
  const prefijoPerfil=tipo==='clinica'?'':(document.getElementById('nombre_prefijo')?.value || '').trim();
  const tipoEstablecimiento=(document.getElementById('tipo_establecimiento')?.value || '').trim();
  const estadoOperacion=(document.getElementById('estado_med')?.value || '').trim();
  const municipioOperacion=(document.getElementById('municipio_med')?.value || '').trim();
  const doctorAccountId=sharedFlow?.context?.formIdentityId||'';
  const initialOnboarding={
    doctorAccountId,
    currentStep:1,
    profile:{name:nombrePerfil,email:correoPerfil,prefix:prefijoPerfil,accountType:tipo,establishmentType:tipo==='clinica'?tipoEstablecimiento:'',state:estadoOperacion,city:municipioOperacion},
    files:{official_id:[],license:[],csf:[],office_address:[],bank_cover:[],profile_photo:[]},
    errors:{},
    fiscal:{rfc:'',banco:'',clabe:'',titular:''},
    medval:{method:'',procedureType:'',pendingQuestion:''},
    clinicDocs:{legalType:'',sanitaryDocType:'',certRequired:''},
    contact:{registered:celular,officePhone:'',officeWhats:'',visible:'registered'},
    links:{website:'',instagram:'',facebook:'',doctoralia:'',linkedin:'',other:''},
    procedures:[...new Set([...selectedProcedures.filter(p=>!norm(p).startsWith('otro')),...extraProcedures])],
    newProc:[],
    otherProc:'',
    photoMode:'',
    profilePhotoData:'',
    submitted:false
  };
  if(sharedFlow?.requested){sharedFlow.saveBasic(initialOnboarding,espMultiValues.map(v=>especialidadesLabels[v]||v));return;}
  try{window.PulzzoNativeRegistration.stage('doctor',{name:nombrePerfil,email:initialOnboarding.profile.email,phone:celular,initial:initialOnboarding,specialties:espMultiValues.map(v=>especialidadesLabels[v]||v)});}catch(error){document.getElementById('doctor-registration-message').textContent=error.message;}

});

setProcedureSummary();
window.PulzzoSharedDoctorOnboarding?.prepareBasic(function(state){
  const p=state.profile||{},contact=state.contact||{};
  Object.keys(otherProcBySpecialty).forEach(key=>{delete otherProcBySpecialty[key];});
  document.getElementById('tipo').value=p.accountType||'doctor';
  updateAccountType(p.accountType||'doctor');
  const values={nombre_med:p.name,nombre_prefijo:p.prefix||'Dr.',tipo_establecimiento:p.establishmentType,correo_med:p.email,celular_med:contact.registered,estado_med:p.state};
  Object.entries(values).forEach(([id,value])=>{document.getElementById(id).value=value||'';});
  updateMunicipiosRegistro(p.state||'');
  const city=document.getElementById('municipio_med');
  if(p.city&&!Array.from(city.options).some(option=>option.value===p.city))city.appendChild(new Option(p.city,p.city));
  city.value=p.city||'';
  espMultiValues=(state.specialties||[]).map((label,index)=>{
    let key=Object.keys(especialidadesLabels).find(key=>especialidadesLabels[key]===label);
    if(!key){key='shared_specialty_'+index;especialidadesLabels[key]=label;}
    return key;
  });
  espNative.innerHTML='';espMultiValues.forEach(key=>espNative.appendChild(new Option(especialidadesLabels[key],key,true,true)));
  updateEspSummary();buildEspOptions('');rebuildProcForEsp();
  (state.procedures||[]).forEach(value=>{let option=Array.from(procSelect.options).find(item=>item.value===value);if(!option){option=new Option(value,value);procSelect.appendChild(option);}option.selected=true;});
  if((state.procedures||[]).length)procToggle.disabled=false;
  buildProcOptions('');setProcedureSummary();
});
