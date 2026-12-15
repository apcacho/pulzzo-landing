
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



const sharedPatientContext=window.PulzzoPatientOnboarding.open(window);
let sharedPatientPendingFiles=0;
let sharedPatientCaptureInitialized=false;
const sharedPatientFileOperations=new Map();
let sharedPatientPreviewEpoch=0,sharedPatientPreviewURL=null;
const sharedPatientIdentityPreviewURLs=new Map(),sharedPatientIdentityPreviewRequests=new Map();
let sharedPatientIdentityPreviewEpoch=0;
function getPatientPortalContext(){return typeof sharedPatientContext!=='undefined'?sharedPatientContext:null;}
function getPatientPortalStorage(){return getPatientPortalContext()?.storage||localStorage;}
function getPatientTransientStorage(){return getPatientPortalContext()?.sessionStorage||sessionStorage;}
function isSharedPatientCapture(){return !!getPatientPortalContext();}
function isPersonalIdentityDocument(key){return ['ineFront','ineBack','selfieVideo'].includes(key);}
function canCapturePatientIdentity(key){return !isSharedPatientCapture() || !isPersonalIdentityDocument(key) || getPatientPortalContext().isHolder;}
function patientIdentityFileComplete(key){
  if(isSharedPatientCapture()&&isPersonalIdentityDocument(key))return getPatientPortalContext().holderIdentityFileComplete?.(key)===true;
  const status=document.getElementById(key+'Status');
  return !!(state.identityFiles?.[key]&&status&&status.textContent.trim().toLowerCase()==='listo');
}
function syncSharedPersonalIdentityStatus(){
  if(!isSharedPatientCapture())return;
  ['ineFront','ineBack','selfieVideo'].forEach(key=>{
    const complete=patientIdentityFileComplete(key),status=document.getElementById(key+'Status');
    if(status){status.textContent=complete?'Listo':(getPatientPortalContext().isHolder?'Pendiente':'Pendiente: lo hace el paciente');status.classList.toggle('ready',complete);}
    document.querySelector('[data-doc="'+key+'"]')?.classList.toggle('ready',complete);
  });
}
function requirePatientIdentityCapture(key){
  if(canCapturePatientIdentity(key))return true;
  showValidationGuide('identidad','Pendiente de completar por el cliente. La INE y el video selfie los carga personalmente el titular.',document.querySelector('[data-doc="'+key+'"]'));
  return false;
}
function patientHolderActionAllowed(){
  if(!isSharedPatientCapture())return true;
  showValidationGuide(state.lastView||'documentos','La verificación, autorizaciones y decisiones se completan personalmente por el titular en la revisión del expediente.',null);
  return false;
}
if(!isSharedPatientCapture())PulzzoPatientDemo.scrubKnownStorage(getPatientPortalStorage());
let patientAccountMigrationError='';
try{if(!isSharedPatientCapture())PulzzoPatientDemo.migratePatientAccount(getPatientPortalStorage());}catch(error){patientAccountMigrationError=error.message||'No se pudo vincular la cuenta local.';}
const patientFromStorage = PulzzoPatientDemo.readStorage(getPatientPortalStorage(), 'pulzzo_patient');
const isVerifiedAccount = getPatientPortalStorage().getItem('pulzzo_verified') === 'true';
if(!isSharedPatientCapture() && !patientFromStorage.correo && !patientFromStorage.email){
  window.location.href = 'registro-paciente.html';
}
if((patientFromStorage.correo || patientFromStorage.email) && !isVerifiedAccount && !(getPatientPortalContext()?.isAssistant===true)){
  window.location.href = 'verificacion-cuenta.html';
}

/* La contraseña del SAT (CIEC) no se guarda en el navegador: sigue en memoria mientras la persona llena la solicitud, pero se quita de todo lo que se escribe en localStorage. */
const CIEC_SECRET_KEYS=['ciecpassword','satpassword','cieccredential','satcredential','campo_ciec'];
function isCiecSecretKey(key){ return CIEC_SECRET_KEYS.includes(String(key).toLowerCase()); }
function stripCiecSecrets(value){
  if(Array.isArray(value)) return value.map(stripCiecSecrets);
  if(value && typeof value==='object'){
    const out={};
    Object.keys(value).forEach(k=>{ if(!isCiecSecretKey(k)) out[k]=stripCiecSecrets(value[k]); });
    return out;
  }
  return value;
}
function stripCiecFromStoredJson(raw){
  if(typeof raw!=='string') return raw;
  let parsed;
  try{ parsed=JSON.parse(raw); }catch(e){ return raw; }
  if(!parsed || typeof parsed!=='object') return raw;
  const clean=stripCiecSecrets(parsed);
  /* Dentro del registro de cuentas, cada llave guardada es a su vez texto JSON. */
  Object.keys(clean).forEach(k=>{
    const v=clean[k];
    if(typeof v==='string' && /^\s*[\[{]/.test(v)) clean[k]=stripCiecFromStoredJson(v);
    else if(v && typeof v==='object'){
      Object.keys(v).forEach(kk=>{ const vv=v[kk]; if(typeof vv==='string' && /^\s*[\[{]/.test(vv)) v[kk]=stripCiecFromStoredJson(vv); });
    }
  });
  const out=JSON.stringify(clean);
  return out===JSON.stringify(parsed)?raw:out;
}
function clearSavedCiecFromBrowser(){
  try{
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(!k || !/^pulzzo_/i.test(k)) continue;
      const raw=localStorage.getItem(k);
      const clean=stripCiecFromStoredJson(raw);
      if(clean!==raw) localStorage.setItem(k,clean);
    }
  }catch(e){}
}
clearSavedCiecFromBrowser();
let applicationStorageSnapshot=getPatientPortalStorage().getItem('pulzzo_application');
const patientStorageSnapshot=getPatientPortalStorage().getItem('pulzzo_patient');
const verifiedStorageSnapshot=getPatientPortalStorage().getItem('pulzzo_verified');
const state = PulzzoPatientDemo.readStorage(getPatientPortalStorage(), 'pulzzo_application', {procedureDone:false,estimateDone:false,geoDone:false,creditAuthConfirmed:false});
if(!state.patientAccountId && patientFromStorage.patientAccountId)state.patientAccountId=patientFromStorage.patientAccountId;
let applicationMemorySnapshot=JSON.stringify(state);
if(!PulzzoPatientDemo.patientSubmitted(state))state.documentFiles=PulzzoPatientDemo.normalizeDocuments(state.documentFiles||{});
const pendingEstimate=PulzzoPatientDemo.readStorage(getPatientTransientStorage(),'pulzzo_pending_estimate');
if(!PulzzoPatientDemo.patientSubmitted(state) && !state.procedureDone && !state.procedure?.amount && PulzzoPatientDemo.quote(pendingEstimate.amount,pendingEstimate.termMonths)){
  state.requestedAmount=pendingEstimate.amount;
  state.selectedTerm=pendingEstimate.termMonths;
}


/* Limpieza inicial: el módulo de procedimiento no debe abrir con especialidad/procedimiento precargados.
   Solo conserva esos datos si el usuario ya guardó formalmente el módulo. */
if(!isSharedPatientCapture() && !PulzzoPatientDemo.patientSubmitted(state) && !state.procedureDone && !state.estimateDone){
  state.specialties = [];
  state.procedures = [];
  state.otherProcedure = '';
  delete state.procedure;
  persistApplicationState();
}

if(!PulzzoPatientDemo.patientSubmitted(state))ensureApplicationBaseState();
const patient = patientFromStorage;

// Submitted application inputs are read-only; corrections use a separate observed-field draft.
function syncPatientSubmissionLock(){
  const locked=PulzzoPatientDemo.patientSubmitted(state);
  document.querySelectorAll('#view-geolocalizacion input,#view-geolocalizacion select,#view-geolocalizacion textarea,#view-procedimiento input,#view-procedimiento select,#view-procedimiento textarea,#view-estimacion input,#view-estimacion select,#view-identidad input,#view-identidad select,#view-identidad textarea,#view-ingresos input,#view-ingresos select,#view-ingresos textarea,#view-documentos input,#view-documentos select,.references-section-card input,.references-section-card select,[data-stage-action="save-references"]').forEach(el=>{
    if(locked){el.disabled=true;el.dataset.submissionLocked='true';el.setAttribute('aria-disabled','true');}
    else if(el.dataset.submissionLocked){el.disabled=false;delete el.dataset.submissionLocked;el.removeAttribute('aria-disabled');}
  });
}
function canEditPatientObservedField(path){
  const api=window.PulzzoDemoServicing;
  return !!api?.canEditPatientCorrection?.(state,state.patientAccountId,path,getPatientPortalStorage());
}
function savePatientObservedField(path,value){
  if(!canEditPatientObservedField(path))throw Error('Este campo no está habilitado para corrección.');
  state.demoPatientCorrectionDraft=state.demoPatientCorrectionDraft||{};
  state.demoPatientCorrectionDraft[path]=value;
  saveState();
  renderPatientCorrectionEditor();
}
function patientCorrectionRequirements(){
  const draft=state.demoPatientCorrectionDraft||{},profile=draft.incomeType??state.incomeType,choice=draft.ciecChoice??state.ciecChoice;
  const keys=profile==='nomina'?['bank','payroll']:profile==='independiente'&&choice!=='yes'?['bank','csf','annualReturns','monthlyReturn','complianceOpinion']:['bank'];
  return keys.map(k=>({key:k,min:k==='bank'||k==='payroll'?3:k==='annualReturns'?2:1}));
}
function patientCorrectionFieldLabel(path){
  const labels={incomeType:'Tipo de ingreso',incomeMonthly:'Ingreso mensual',comfortablePayment:'Pago mensual estimado',ciecChoice:'Recorrido fiscal demo',name:'Nombre completo',curp:'CURP',rfc:'RFC',rfcBase:'RFC sin homoclave',homoclave:'Homoclave',housingStatus:'Tipo de vivienda',housingPayment:'Pago de vivienda',first:'Primer nombre',second:'Segundo nombre',paternal:'Apellido paterno',maternal:'Apellido materno',street:'Calle',exterior:'Número exterior',interior:'Número interior',zip:'Código postal',colony:'Colonia',city:'Ciudad',state:'Estado',phone:'Teléfono',relationship:'Parentesco',relationshipType:'Tipo de parentesco',relationshipOther:'Otro parentesco',bank:'Estados de cuenta',payroll:'Recibos de nómina',csf:'Constancia fiscal',annualReturns:'Declaraciones anuales',monthlyReturn:'Declaración mensual',complianceOpinion:'Opinión de cumplimiento',ineFront:'INE frente',ineBack:'INE reverso',proofAddress:'Comprobante de domicilio',selfieVideo:'Video selfie'};
  const keys=path.split('.');return (keys[0]==='references'?'Referencia '+(Number(keys[1])+1)+': ':'')+(labels[keys.at(-1)]||path);
}
function renderPatientCorrectionEditor(){
  const host=document.getElementById('demo-servicing-panel')||document.getElementById('portalShell');
  if(!host)return;
  let panel=document.getElementById('patient-observed-fields');
  if(!panel){panel=document.createElement('section');panel.id='patient-observed-fields';host.appendChild(panel);}
  const r=state.demoPatientCorrection;
  if(!r){panel.innerHTML=PulzzoPatientDemo.patientSubmitted(state)?'<p>Datos enviados: bloqueados durante la revisión. Solo se habilitarán campos observados por backoffice.</p>':'';return;}
  const draft=state.demoPatientCorrectionDraft||{},base=r.baseline||PulzzoPatientDemo.patientSnapshot(state);
  panel.innerHTML='<h3>Correcciones del expediente</h3><p>'+escapeHtml(r.reason||'')+'</p><p>'+escapeHtml(r.status==='requested'?'Edita únicamente los campos observados. Los datos enviados se conservan hasta aprobación.':'Campos bloqueados: corrección '+r.status)+ '</p>';
  for(const path of r.allowedFields||[]){
    if(!(path in PulzzoPatientDemo.patientCorrectionFields))continue;
    const row=document.createElement('label');row.style.cssText='display:block;margin:12px 0';
    const title=document.createElement('span');title.textContent=patientCorrectionFieldLabel(path);row.appendChild(title);
    const value=draft[path]??base[path];let input;
    if(path.startsWith('documentFiles.')||path.startsWith('identityFiles.')){
      input=document.createElement('input');input.type='file';input.multiple=path.startsWith('documentFiles.');input.accept='.pdf,image/*,video/*';
      input.addEventListener('change',()=>{const files=Array.from(input.files||[]).map(f=>({name:f.name,type:f.type,size:f.size,lastModified:f.lastModified}));savePatientObservedField(path,input.multiple?files:files[0]||null);});
      const description=document.createElement('small');description.textContent=(Array.isArray(value)?value:[value]).filter(Boolean).map(f=>f.name).join(', ');row.appendChild(description);
    }else if(path==='incomeType'||path==='ciecChoice'){
      input=document.createElement('select');const options=path==='incomeType'?[['nomina','Empleado con nómina'],['independiente','Independiente o negocio propio']]:[['yes','Consulta fiscal simulada'],['no','Carga de documentos']];
      for(const [val,label]of options){const option=document.createElement('option');option.value=val;option.textContent=label;input.appendChild(option);}input.value=value||'';
      input.addEventListener('change',()=>savePatientObservedField(path,input.value));
    }else{input=document.createElement('input');input.type='text';input.value=value||'';input.maxLength=500;input.addEventListener('change',()=>savePatientObservedField(path,input.value));}
    input.dataset.patientObservedField=path;input.disabled=!canEditPatientObservedField(path);row.appendChild(input);panel.appendChild(row);
  }
  const requirements=document.createElement('p');requirements.textContent='Requisitos según el ingreso corregido: '+patientCorrectionRequirements().map(x=>patientCorrectionFieldLabel(x.key)+' ('+x.min+')').join(', ')+'. Si falta observar un documento necesario, solicita su habilitación a backoffice.';panel.appendChild(requirements);
}
function getPatientNameParts(){
  return {
    first: patient.primerNombre || patient.nombre || '',
    second: patient.segundoNombre || '',
    paternal: patient.apellidoPaterno || patient.apellido_paterno || '',
    maternal: patient.apellidoMaterno || patient.apellido_materno || ''
  };
}
function joinNameParts(parts){return [parts.first,parts.second,parts.paternal,parts.maternal].filter(Boolean).join(' ').trim();}
function splitFullNameForEdit(fullName){
  const parts=String(fullName||'').trim().split(/\s+/).filter(Boolean);
  if(!parts.length) return {first:'',second:'',paternal:'',maternal:''};
  if(parts.length===1) return {first:parts[0],second:'',paternal:'',maternal:''};
  if(parts.length===2) return {first:parts[0],second:'',paternal:parts[1],maternal:''};
  if(parts.length===3) return {first:parts[0],second:'',paternal:parts[1],maternal:parts[2]};
  return {first:parts[0],second:parts.slice(1,-2).join(' '),paternal:parts[parts.length-2],maternal:parts[parts.length-1]};
}
function getRegisteredFullName(){return patient.fullName || joinNameParts(getPatientNameParts()) || 'No capturado';}
function getEditedNameParts(){return {
  first:document.getElementById('nameFirst')?.value.trim()||'',
  second:document.getElementById('nameSecond')?.value.trim()||'',
  paternal:document.getElementById('namePaternal')?.value.trim()||'',
  maternal:document.getElementById('nameMaternal')?.value.trim()||''
};}
function getFinalIdentityName(){return joinNameParts(getEditedNameParts()) || getRegisteredFullName();}
function fillNameEditFromDetected(){
  const registered=getRegisteredFullName();
  const detected=state.identityDetectedName || state.identity?.detectedName || registered;
  const parts=state.identity?.nameParts || splitFullNameForEdit(detected);
  const map={nameFirst:parts.first,nameSecond:parts.second,namePaternal:parts.paternal,nameMaternal:parts.maternal};
  Object.entries(map).forEach(([id,val])=>{const el=document.getElementById(id); if(el && !el.value) el.value=val||'';});
}
function updateNameReviewDisplays(){
  fillNameEditFromDetected();
  const registered=getRegisteredFullName();
  const detected=state.identityDetectedName || state.identity?.detectedName || registered;
  const regEl=document.getElementById('registeredNameDisplay'); if(regEl) regEl.textContent=registered;
  const detEl=document.getElementById('detectedNameDisplay'); if(detEl) detEl.textContent=detected || 'Pendiente de lectura';
}

const hello = document.getElementById('hello');
function updateOnboardingHeroHello(){
  if(!hello || !(patient.nombre || patient.primerNombre)) return;
  const displayName = patient.primerNombre || patient.nombre;
  const isMobile = window.matchMedia && window.matchMedia('(max-width: 900px)').matches;
  hello.textContent = isMobile
    ? displayName + ', completa tu solicitud paso a paso.'
    : displayName + ', vamos paso a paso para completar tu solicitud.';
}
updateOnboardingHeroHello();
window.addEventListener('resize', updateOnboardingHeroHello);

const estadosMexico=['Aguascalientes','Baja California','Baja California Sur','Campeche','Chiapas','Chihuahua','Ciudad de México','Coahuila','Colima','Durango','Estado de México','Guanajuato','Guerrero','Hidalgo','Jalisco','Michoacán','Morelos','Nayarit','Nuevo León','Oaxaca','Puebla','Querétaro','Quintana Roo','San Luis Potosí','Sinaloa','Sonora','Tabasco','Tamaulipas','Tlaxcala','Veracruz','Yucatán','Zacatecas'];
const doctorDirectory=[
  {id:'dr-1',displayName:'Clínica Pulzzo Reforma',providerType:'Clínica',state:'Ciudad de México',municipality:'Cuauhtémoc',city:'Ciudad de México',specialties:['plastica','estetica','dermatologia'],services:'Procedimientos estéticos y reconstructivos',visibleContactType:'Teléfono y/o WhatsApp del consultorio',visibleContactValue:'55 1234 5678',website:'www.pulzzo.mx',instagram:'@pulzzo.reforma',instagramUrl:'https://www.instagram.com/pulzzo.reforma'},
  {id:'dr-2',displayName:'Dra. Ana López',providerType:'Doctor independiente',state:'Ciudad de México',municipality:'Miguel Hidalgo',city:'Ciudad de México',specialties:['plastica','estetica'],services:'Cirugía plástica y reconstructiva',visibleContactType:'Celular registrado',visibleContactValue:'55 9876 5432',instagram:'@dra.ana.lopez',instagramUrl:'https://www.instagram.com/dra.ana.lopez'},
  {id:'dr-3',displayName:'Hospital Pulzzo Satélite',providerType:'Hospital',state:'Estado de México',municipality:'Naucalpan',city:'Estado de México',specialties:['ortopedia'],services:'Ortopedia y traumatología',visibleContactType:'Teléfono del consultorio',visibleContactValue:'55 2468 1357',website:'www.pulzzo.mx'},
  {id:'dr-4',displayName:'Clínica Pulzzo Guadalajara',providerType:'Clínica',state:'Jalisco',municipality:'Guadalajara',city:'Jalisco',specialties:['bariatria','general'],services:'Bariatría y cirugía general',visibleContactType:'Teléfono y/o WhatsApp del consultorio',visibleContactValue:'33 1234 5678',instagram:'@pulzzo.gdl',instagramUrl:'https://www.instagram.com/pulzzo.gdl'},
  {id:'dr-5',displayName:'Dr. Roberto Salinas',providerType:'Doctor independiente',state:'Nuevo León',municipality:'Monterrey',city:'Nuevo León',specialties:['ortopedia'],services:'Ortopedia y traumatología',visibleContactType:'Celular registrado',visibleContactValue:'81 2345 6789'}
];

function money(n){return Number(n||0).toLocaleString('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2,maximumFractionDigits:2})}
function visibleDateMX(value){
  const raw=String(value||'').trim();
  const match=raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(!match)return raw;
  const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]);
  const date=new Date(year,month-1,day);
  if(date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day)return raw;
  return String(day).padStart(2,'0')+'/'+String(month).padStart(2,'0')+'/'+year;
}
function parseMoney(value){
  if(typeof value==='number') return Number.isFinite(value)?value:0;
  const raw=String(value??'').trim().replace(/^MXN\s*/i,'').replace(/^\$\s*/,'').replace(/\s*MXN$/i,'').trim();
  if(!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?|\.\d{1,2})$/.test(raw)) return 0;
  const amount=Number(raw.replace(/,/g,''));
  return Number.isFinite(amount)?amount:0;
}
function formatMoneyInput(el){const n=parseMoney(el.value); el.value=n?money(n):''; return n}
function formatMxPhone(value){const d=String(value||'').replace(/\D/g,'').slice(0,10); if(d.length<=2) return d; if(d.length<=6) return d.slice(0,2)+' '+d.slice(2); return d.slice(0,2)+' '+d.slice(2,6)+' '+d.slice(6);}
function formatMxPhoneInput(el){el.value=formatMxPhone(el.value); return el.value}

const AUTH_LEGAL_VERSION='PULZZO_CREDIT_AUTH_V1_2026-05';
function backendNow(){return new Date().toISOString();}

function getExistingApplicationCreatedAt(){
  try{
    const existing = JSON.parse(getPatientPortalStorage().getItem('pulzzo_backend_payload') || '{}');
    return existing?.application?.applicationCreatedAt || existing?.application?.createdAt || existing?.applicationCreatedAt || existing?.createdAt || state?.applicationCreatedAt || state?.createdAt || '';
  }catch(e){
    return state?.applicationCreatedAt || state?.createdAt || '';
  }
}

function buildApplicationTimestamps(){
  const now = new Date().toISOString();
  const applicationCreatedAt = getExistingApplicationCreatedAt() || now;
  const applicationSubmittedAt = state?.applicationSubmittedAt || state?.submittedAt || (state.applicationSubmitted?now:null);
  return {
    applicationCreatedAt,
    applicationSubmittedAt,
    createdAt: applicationCreatedAt,
    submittedAt: applicationSubmittedAt
  };
}

function prepareBackendPayload(){
  if(isSharedPatientCapture())return {demo:true,patient:patientFromStorage,application:state};
  PulzzoPatientDemo.scrubSecrets(state);
  const applicationTimestamps=buildApplicationTimestamps();
  const payload={
    version:'demo_connected_flow_v1',
    demo:true,
    patient: JSON.parse(getPatientPortalStorage().getItem('pulzzo_patient') || '{}'),
    verified: getPatientPortalStorage().getItem('pulzzo_verified') === 'true',
    application:{...state,...applicationTimestamps},
    postApproval: getPostApprovalPayload(),
    backendReady:{
      geolocation: !!state.geoDone,
      creditAuthorization: !!state.creditAuthConfirmed,
      nip: !!state.creditAuth?.nipValidated,
      documents: !!state.documentFiles,
      generatedAt: backendNow(),
      userAgent: navigator.userAgent,
      language: navigator.language
    }
  };
  getPatientPortalStorage().setItem('pulzzo_backend_payload', JSON.stringify(stripCiecSecrets(payload)));
  return payload;
}
function clearGeoGuide(){
  const guide=document.getElementById('geoValidation');
  if(guide){ guide.classList.add('hidden'); guide.innerHTML=''; }
}
function showGeoGuide(message, allowDemo=false){
  const guide=document.getElementById('geoValidation');
  if(!guide) return;
  guide.classList.remove('hidden');
  guide.innerHTML=`<span>${message}</span>${allowDemo ? '<button type="button" class="doc-action primary ui-action-primary" id="geoDemoBtn" style="margin-top:10px;width:100%">Continuar sin ubicación</button>' : ''}`;
  if(allowDemo){
    guide.querySelector('#geoDemoBtn')?.addEventListener('click',()=>{
      setDemoGeolocation('manual_demo');
      saveState();
      updateGeoUI();
      try{ prepareBackendPayload(); }catch(e){}
      showView('procedimiento');
    });
  }
}
function canCapturePatientLocation(){return !isSharedPatientCapture()||getPatientPortalContext().isHolder;}
function setDemoGeolocation(reason){
  if(!canCapturePatientLocation())return;
  state.geoDone=false;state.geoError='Ubicación pendiente: continuar sin ubicación no autoriza ni captura tu ubicación.';
  state.geolocation={consent:false,status:'pending',latitude:null,longitude:null,accuracy:null,capturedAt:backendNow(),source:'frontend_demo_mode',reason:reason||'manual_demo'};
}
function hasValidGeo(){const g=state.geolocation;return !!(state.geoDone&&g?.consent===true&&g.status==='authorized'&&g.source==='browser_geolocation'&&Number.isFinite(g.latitude)&&Math.abs(g.latitude)<=90&&Number.isFinite(g.longitude)&&Math.abs(g.longitude)<=180);}
function updateGeoUI(){
  const status=document.getElementById('geoStatus'), textEl=document.getElementById('geoStatusText'), chip=document.getElementById('geoChip'), btn=document.getElementById('requestGeoBtn');
  if(!status||!textEl) return;
  status.classList.remove('ready','error');
  if(hasValidGeo()){
    status.classList.add('ready');
    textEl.textContent=state.geolocation?.status==='authorized_demo' ? 'Ubicación de ejemplo (no se capturó tu ubicación real)' : 'Ubicación autorizada';
    clearGeoGuide();
    if(chip){chip.textContent='Lista'; chip.className='chip ready';}
    if(btn) btn.textContent='Ubicación activada';
  }
  else if(state.geoError){
    status.classList.add('error');
    textEl.textContent='Ubicación pendiente';
    showGeoGuide(state.geoError,true);
    if(chip){chip.textContent='Requerida'; chip.className='chip active';}
    if(btn) btn.textContent='Activar ubicación';
  }
  else {
    textEl.textContent='Ubicación pendiente';
    clearGeoGuide();
    if(chip){chip.textContent='Requerida'; chip.className='chip active';}
    if(btn) btn.textContent='Activar ubicación';
  }
}
function persistGeoState(){
  saveState();
  updateGeoUI();
  try{ prepareBackendPayload(); }catch(e){}
}
function requestGeolocation(){
  if(!canCapturePatientLocation())return;
  if(isSharedPatientCapture())getPatientPortalContext().assertFresh();
  clearGeoGuide();
  if(!navigator.geolocation){setDemoGeolocation('unavailable');persistGeoState();return;}
  const route=location.href,snapshot=applicationMemorySnapshot;
  const current=()=>{if(route!==location.href||snapshot!==applicationMemorySnapshot)return false;if(isSharedPatientCapture())getPatientPortalContext().assertFresh();return canCapturePatientLocation();};
  navigator.geolocation.getCurrentPosition(pos=>{
    try{if(!current())return;state.geoDone=true;state.geoError='';state.geolocation={consent:true,status:'authorized',latitude:pos.coords.latitude,longitude:pos.coords.longitude,accuracy:pos.coords.accuracy,capturedAt:backendNow(),source:'browser_geolocation',...(isSharedPatientCapture()?{actorId:getPatientPortalContext().actor.id}:{})};persistGeoState();}catch(error){showGeoGuide(error.message);}
  },err=>{try{if(!current())return;setDemoGeolocation(err?.code===1?'permission_denied':'geolocation_error');persistGeoState();}catch(error){showGeoGuide(error.message);}},{enableHighAccuracy:true,timeout:12000,maximumAge:0});
}
function continueAfterGeo(){
  if(!canCapturePatientLocation()){showView('procedimiento');return;}
  if(!hasValidGeo()){
    setDemoGeolocation('continue_demo_fallback');
    persistGeoState();
  }
  showView('procedimiento');
}
function initGeoEvents(){
  const geoBtn=document.getElementById('requestGeoBtn');
  const continueBtn=document.getElementById('continueGeoBtn');
  if(geoBtn){ geoBtn.onclick=requestGeolocation; }
  if(continueBtn){ continueBtn.onclick=continueAfterGeo; }
  updateGeoUI();
}
window.requestGeolocation=requestGeolocation;
window.continueAfterGeo=continueAfterGeo;
function selectedAuthChannel(){return state.creditAuthChannel==='email'?'email':'sms';}
function channelLabel(ch){return ch==='email'?'correo electrónico':'SMS';}
function maskPhone(value){const digits=String(value||'').replace(/\D/g,''); if(!digits) return 'tu número registrado'; const last=digits.slice(-4); return `•••• ${last}`;}
function maskEmail(value){const email=String(value||'').trim(); if(!email || !email.includes('@')) return 'tu correo registrado'; const [name,domain]=email.split('@'); const visible=(name||'').slice(0,Math.min(3,(name||'').length)); return `${visible}${'*'.repeat(Math.max(2,(name||'').length-3))}@${domain}`;}
function authDestinationText(ch){const patient=state.patient||patientFromStorage||{}; const phone=patient.celular||patient.phone||''; const email=patient.email||patient.correo||''; if(ch==='email') return `por correo electrónico a ${maskEmail(email)}`; return `por SMS al número ${maskPhone(phone)}`;}
function syncAuthCheckboxClasses(){document.querySelectorAll('.auth-check').forEach(label=>{const input=label.querySelector('input'); label.classList.toggle('checked',!!input?.checked);});}
function initAuthUI(){
  const host=document.getElementById('view-autorizacion');
  if(host && !PulzzoPatientDemo.patientSubmitted(state) && !host.querySelector('#preSubmitReferences')){const refs=document.createElement('div');refs.id='preSubmitReferences';refs.innerHTML=renderReferencesCard();host.appendChild(refs);}

  ['authCheckConsult','authCheckElectronic','authCheckValidity'].forEach(id=>{const el=document.getElementById(id); if(el) el.checked=!!state.creditAuthChecks?.[id];});
  const channel=selectedAuthChannel();
  document.querySelectorAll('[data-auth-channel]').forEach(btn=>btn.classList.toggle('selected',btn.dataset.authChannel===channel));
  const panel=document.getElementById('nipPanel'); if(panel) panel.classList.toggle('hidden', !state.nipSent);
  const sent=document.getElementById('nipSentText'); if(sent) sent.textContent='Demo sin envío ni consulta crediticia. Usa el código de prueba 123456.';
  syncAuthCheckboxClasses();
  updateNipTimer(); updateAuthStatusUI();
  if(isSharedPatientCapture())document.querySelectorAll('#view-autorizacion .auth-check input,#view-autorizacion [data-auth-channel],#sendNipBtn,#confirmNipBtn,#resendNipBtn,#changeChannelBtn,#nipInput').forEach(control=>{control.disabled=true;control.title='El titular completa la autorización desde la revisión del expediente.';});
}
function updateAuthStatusUI(){
  const chip=document.getElementById('authStatusChip'); if(!chip) return;
  if(state.creditAuthConfirmed){chip.textContent='Confirmada'; chip.className='chip ready';}
  else if(state.nipSent){chip.textContent='NIP enviado'; chip.className='chip active';}
  else {chip.textContent='Pendiente'; chip.className='chip active';}
}
function authFirstMissing(){
  const checks=['authCheckConsult','authCheckElectronic','authCheckValidity'];
  for(const id of checks){ const el=document.getElementById(id); if(!el?.checked) return {target:el?.closest('.auth-check')||el,msg:'Acepta las autorizaciones obligatorias para enviar el NIP.'}; }
  return null;
}
let nipTimerInterval=null;
function sendNip(){
  if(!patientHolderActionAllowed())return;
  const missing=authFirstMissing(); const guide=document.getElementById('authValidation');
  document.querySelectorAll('.auth-check').forEach(x=>x.classList.remove('ux-missing'));
  if(missing){ showValidationGuide('autorizacion',missing.msg,missing.target); return; }
  if(guide) guide.classList.add('hidden');
  const ch=selectedAuthChannel();
  state.creditAuthChecks={authCheckConsult:true,authCheckElectronic:true,authCheckValidity:true};
  state.nipSent=true; state.nipAttempts=0; state.nipResends=state.nipResends||0; state.nipCanResendAt=Date.now()+60000;
  state.nipDemoCode='123456';
  state.creditAuthDraft={legalEntity:'Pulzzo Capital SAPI de CV',tradeName:'PULZZO',authorizationVersion:AUTH_LEGAL_VERSION,channel:ch,requestedAt:backendNow(),userAgent:navigator.userAgent,geolocation:state.geolocation||null};
  saveState(); prepareBackendPayload(); initAuthUI(); startNipTimer();
  const sent=document.getElementById('nipSentText'); if(sent) sent.textContent='Demo sin envío ni consulta crediticia. Usa el código de prueba 123456 para simular el envío a evaluación.';
}
function updateNipTimer(){
  const timer=document.getElementById('nipTimer'), resend=document.getElementById('resendNipBtn'), change=document.getElementById('changeChannelBtn');
  if(!timer) return;
  if(!state.nipSent){ timer.textContent=''; if(resend) resend.disabled=true; if(change) change.disabled=true; return; }
  const remaining=Math.max(0, Math.ceil(((state.nipCanResendAt||0)-Date.now())/1000));
  if(remaining>0){ timer.textContent=`Reenviar NIP en 00:${String(remaining).padStart(2,'0')}`; if(resend) resend.disabled=true; if(change) change.disabled=true; }
  else { timer.textContent='Puedes reenviar el NIP o cambiar el medio de envío.'; if(resend) resend.disabled=(state.nipResends||0)>=3; if(change) change.disabled=false; }
}
function startNipTimer(){ clearInterval(nipTimerInterval); updateNipTimer(); nipTimerInterval=setInterval(()=>{ updateNipTimer(); if(state.nipSent && Date.now()>=(state.nipCanResendAt||0)){ clearInterval(nipTimerInterval); } },1000); }
function confirmNip(){
  if(!patientHolderActionAllowed())return;
  if(PulzzoPatientDemo.patientSubmitted(state))return;

  const input=document.getElementById('nipInput'), guide=document.getElementById('authValidation');
  const nip=String(input?.value||'').replace(/\D/g,'').slice(0,6); if(input) input.value=nip;
  if(nip.length!==6){ if(guide){guide.textContent='Ingresa los 6 dígitos del NIP.'; guide.classList.remove('hidden');} return; }
  state.nipAttempts=(state.nipAttempts||0)+1;
  if(state.nipAttempts>3){ if(guide){guide.textContent='Por seguridad, solicita un nuevo NIP para continuar.'; guide.classList.remove('hidden');} saveState(); return; }
  if(!state.nipSent || authFirstMissing() || nip!=='123456'){if(guide){guide.textContent='Usa el código de demostración 123456 después de simular su envío.';guide.classList.remove('hidden');} return;}
  // Simulación local: no consulta historial ni crea consentimiento real.
  const confirmedAt=backendNow();
  state.creditAuthConfirmed=true; state.applicationSubmitted=true; state.applicationStatus='en_evaluacion';
  state.applicationSubmittedAt=confirmedAt; state.submittedAt=confirmedAt;
  state.creditAuthDate=confirmedAt;
  state.creditAuthValidUntil=getCreditAuthValidUntil(confirmedAt);
  state.creditAuthReusable=false;
  state.bureauAuthorizationStatus='valid';
  state.requiresBureauNip=false;
  state.creditAuth={
    legalEntity:'Pulzzo Capital SAPI de CV', tradeName:'PULZZO', authorizationVersion:AUTH_LEGAL_VERSION,
    authorizationText:'Autorización expresa para consulta de historial crediticio por medios electrónicos mediante NIP.',
    checks:{consult:true,electronic:true,validity:true}, channel:selectedAuthChannel(), nipValidated:true,
    attempts:state.nipAttempts, resends:state.nipResends||0, confirmedAt, userAgent:navigator.userAgent,
    geolocation:state.geolocation||null, provider:'demo_no_provider', queryType:'simulation', demo:true, backendStatus:'demo_only_no_credit_query'
  };
  saveState(); prepareBackendPayload(); renderPortal(); showView('portal');
}
function resendNip(){
  if(!patientHolderActionAllowed())return; if((state.nipResends||0)>=3) return; state.nipResends=(state.nipResends||0)+1; sendNip(); }
function changeNipChannel(){
  if(!patientHolderActionAllowed())return;
  const order=['sms','email']; const current=selectedAuthChannel(); const idx=order.indexOf(current); state.creditAuthChannel=order[(idx+1)%order.length]; state.nipSent=false; saveState(); initAuthUI();
}
function getCreditAuthDateValue(source=state){
  return source.creditAuthDate || source.creditAuthorizationDate || source.buroAuthDate || source.creditAuth?.confirmedAt || source.creditAuthDraft?.requestedAt || '';
}
function getCreditAuthValidUntil(authDateValue=getCreditAuthDateValue()){
  if(!authDateValue) return '';
  const authDate=new Date(authDateValue);
  if(Number.isNaN(authDate.getTime())) return '';
  const validUntil=new Date(authDate);
  validUntil.setFullYear(validUntil.getFullYear()+3);
  return validUntil.toISOString();
}
function isCreditAuthorizationValid(source=state){
  if(source.creditAuthConfirmed !== true) return false;
  const authDateValue=getCreditAuthDateValue(source);
  const validUntilValue=source.creditAuthValidUntil || getCreditAuthValidUntil(authDateValue);
  if(validUntilValue){
    const validUntil=new Date(validUntilValue);
    if(!Number.isNaN(validUntil.getTime()) && new Date() <= validUntil) return true;
  }
  return source.hasActiveLegalRelationship === true || source.activeCreditRelationship === true;
}
function requiresBureauNip(){
  if(isCreditAuthorizationValid()) return false;
  // Preparado para backend: si Pulzzo/Círculo indica que la autorización sigue vigente,
  // esta variable puede venir como false y se omite el NIP en la nueva solicitud.
  return state.requiresBureauNip !== false;
}
function reuseValidBureauAuthorization(){
  if(!patientHolderActionAllowed())return;
  if(PulzzoPatientDemo.patientSubmitted(state))return;

  const authDate=getCreditAuthDateValue() || backendNow();
  state.creditAuthConfirmed=true;
  state.applicationSubmitted=!!(state.procedureDone && state.estimateDone && state.identityDone && state.incomeDone && state.documentsDone);
  if(state.applicationSubmitted){state.applicationStatus='en_evaluacion';state.applicationSubmittedAt=state.applicationSubmittedAt||backendNow();state.submittedAt=state.applicationSubmittedAt;}
  state.bureauAuthorizationStatus='valid';
  state.requiresBureauNip=false;
  state.creditAuthDate=authDate;
  state.creditAuthValidUntil=state.creditAuthValidUntil || getCreditAuthValidUntil(authDate);
  state.creditAuthReusable=true;
  state.creditAuth=state.creditAuth||{};
  state.creditAuth.confirmedAt=state.creditAuth.confirmedAt || authDate;
  state.creditAuth.reusedForNewApplication=true;
  state.creditAuth.reusedAt=backendNow();
  state.creditAuth.backendStatus='authorization_reused_pending_backend_validation';
}
function initAuthEvents(){
  if(isSharedPatientCapture()){document.getElementById('authDetailToggle')?.addEventListener('click',()=>document.getElementById('authDetailBox')?.classList.toggle('hidden'));return;}
  ['authCheckConsult','authCheckElectronic','authCheckValidity'].forEach(id=>{document.getElementById(id)?.addEventListener('change',e=>{state.creditAuthChecks=state.creditAuthChecks||{}; state.creditAuthChecks[id]=e.target.checked; saveState(); syncAuthCheckboxClasses();});});
  document.querySelectorAll('[data-auth-channel]').forEach(btn=>btn.addEventListener('click',()=>{state.creditAuthChannel=btn.dataset.authChannel; saveState(); initAuthUI();}));
  document.getElementById('authDetailToggle')?.addEventListener('click',()=>document.getElementById('authDetailBox')?.classList.toggle('hidden'));
  document.getElementById('sendNipBtn')?.addEventListener('click',sendNip);
  document.getElementById('confirmNipBtn')?.addEventListener('click',confirmNip);
  document.getElementById('resendNipBtn')?.addEventListener('click',resendNip);
  document.getElementById('changeChannelBtn')?.addEventListener('click',changeNipChannel);
  document.getElementById('nipInput')?.addEventListener('input',e=>{e.target.value=String(e.target.value||'').replace(/\D/g,'').slice(0,6);});
}

function showStaleApplicationNotice(){
  if(isSharedPatientCapture()){invalidateSharedPatientPreview();invalidateSharedPatientIdentityPreviews();stopCamera();}
  const shell=document.getElementById('portalShell');if(shell)shell.innerHTML='<div class="post-note" role="status">Recarga para consultar la cuenta y solicitud actuales.</div>';
  const modalBody=document.getElementById('documentModalBody');if(modalBody)modalBody.innerHTML='';
  let notice=document.getElementById('application-stale-notice');
  if(!notice){notice=document.createElement('div');notice.id='application-stale-notice';notice.setAttribute('role','alert');notice.style.cssText='position:fixed;inset:0 0 auto;z-index:99999;padding:18px;background:#fff3cd;color:#07142f;text-align:center';notice.innerHTML='Esta solicitud o cuenta cambió en otra pestaña. Recarga antes de continuar. <button type="button">Recargar</button>';notice.querySelector('button').onclick=()=>window.location.reload();document.body.appendChild(notice);}
}
function assertApplicationFresh(){
  if(isSharedPatientCapture()){try{getPatientPortalContext().assertFresh();}catch(error){showStaleApplicationNotice();throw error;}}
  if((typeof isVerifiedAccount!=='undefined' && !isVerifiedAccount && !getPatientPortalContext()?.isAssistant) || (typeof patientAccountMigrationError!=='undefined' && patientAccountMigrationError) || (patientFromStorage.patientAccountId && state.patientAccountId!==patientFromStorage.patientAccountId)){
    showStaleApplicationNotice();
    throw new Error('La solicitud o cuenta cambió en otra pestaña. Recarga para continuar.');
  }
  if(getPatientPortalStorage().getItem('pulzzo_application')!==applicationStorageSnapshot || getPatientPortalStorage().getItem('pulzzo_patient')!==patientStorageSnapshot || getPatientPortalStorage().getItem('pulzzo_verified')!==verifiedStorageSnapshot){
    showStaleApplicationNotice();
    throw new Error('La solicitud cambió en otra pestaña. Recarga para continuar.');
  }
}
function persistApplicationState(options={}){
  try{
    assertApplicationFresh();
    captureSharedPatientDraft();
    PulzzoPatientDemo.assertPatientDataUnchanged(JSON.parse(applicationMemorySnapshot),state,options.applyPatientCorrection===true);
    PulzzoPatientDemo.scrubSecrets(state);
    const next=JSON.stringify(state);
    const stored=JSON.stringify(stripCiecSecrets(state));
    getPatientPortalStorage().setItem('pulzzo_application',stored);
    applicationStorageSnapshot=stored;applicationMemorySnapshot=next;
  }catch(error){
    const previous=JSON.parse(applicationMemorySnapshot);Object.keys(state).forEach(key=>delete state[key]);Object.assign(state,previous);
    try{showValidationGuide(state.lastView||'portal',error.message?.includes('otra pestaña')?error.message:'No se guardaron los cambios. Revisa el almacenamiento del navegador y vuelve a intentarlo.',null);}catch(_){}
    throw error;
  }
}
function saveState(options={}){
  persistApplicationState(options);
  // Canonical application is committed. Auxiliary rendering/payload failures must
  // never turn a successful acceptance into a failed or retryable transaction.
  try{prepareBackendPayload();renderChecklist();}catch(error){}
}
window.addEventListener('storage',event=>{if(isSharedPatientCapture() || event.key===null || ['pulzzo_application','pulzzo_patient','pulzzo_verified'].includes(event.key)){try{assertApplicationFresh();}catch(error){/* The notice blocks stale saves; reload is explicit. */}}});
window.addEventListener('pageshow',()=>{try{assertApplicationFresh();}catch(error){}});
function showView(name){if(isSharedPatientCapture()){name=window.PulzzoPatientOnboarding.resumeView(state,name);if(name!==state.lastView)invalidateSharedPatientUploads();}else name=PulzzoPatientDemo.patientSubmitted(state)?'portal':PulzzoPatientDemo.resumeView(state,name); state.lastView=name; persistApplicationState(); history.replaceState(null,'','#'+name); document.querySelectorAll('.module').forEach(v=>v.classList.remove('active'));const view=document.getElementById('view-'+name); if(view) view.classList.add('active'); const appWrap=document.querySelector('.app-wrap'); if(appWrap) appWrap.classList.toggle('portal-mode',name==='portal'); document.body.classList.toggle('portal-profile-mode',name==='portal'); updateTimeline(name); if(name==='geolocalizacion') updateGeoUI(); if(name==='estimacion') renderEstimate(); if(name==='identidad'){showIdentitySubstep(state.identitySubstep||'docs');restoreSharedPatientIdentityPreviews();} if(name==='documentos') updateDocumentsView(); if(name==='autorizacion') initAuthUI(); if(name==='portal') renderPortal(); window.scrollTo(0,0)}
function cardStatus(done,active){return done?'ready':active?'active':'locked'}
function cardLabel(done,active){return done?'Listo':active?'Pendiente':'Bloqueado'}
function renderChecklist(){const items=[
  {id:'geolocalizacion',icon:'📍',title:'Ubicación',desc: hasValidGeo()?'Ubicación autorizada':(isSharedPatientCapture()&&getPatientPortalContext().isAssistant?'Pendiente: lo hace el paciente':'Activa tu ubicación para iniciar'),done:hasValidGeo(),active:true,view:'geolocalizacion'},
  {id:'procedimiento',icon:'🩺',title:'Procedimiento médico',desc: state.procedureDone?'Estimación preliminar guardada':'Especialidad, monto, fecha y doctor',done:state.procedureDone,active:true,view:'procedimiento'},
  {id:'identidad',icon:'🪪',title:'Identidad y domicilio',desc:isSharedPatientCapture()&&getPatientPortalContext().isAssistant?'INE y selfie: pendiente, lo hace el paciente · comprobante de domicilio':'INE, selfie y comprobante de domicilio',done:!!state.identityDone,active:true,view:'identidad'},
  {id:'ingresos',icon:'💳',title:'Ingresos',desc:'Tipo de ingreso y capacidad de pago',done:!!state.incomeDone,active:true,view:'ingresos'},
  {id:'documentos',icon:'📄',title:'Documentos',desc:'Archivos según tu perfil',done:!!state.documentsDone,active:!!state.incomeDone,view:'documentos'},
  {id:'autorizacion',icon:'🔐',title:'Autorización crediticia',desc:requiresBureauNip()?'NIP y consentimiento electrónico':'Autorización vigente',done:!!state.creditAuthConfirmed || !requiresBureauNip(),active:!!state.documentsDone && requiresBureauNip(),view:'autorizacion'}
]; const el=document.getElementById('checklist'); el.innerHTML=items.filter(it=>!isSharedPatientCapture()||it.id!=='autorizacion').map(it=>`<div class="dash-card clickable" data-view="${it.view}"><div class="dash-icon">${it.icon}</div><div class="dash-body"><h3>${it.title}</h3><p>${it.desc}</p></div><span class="chip ${cardStatus(it.done,it.active)}">${cardLabel(it.done,it.active)}</span><div class="dash-arrow">›</div></div>`).join(''); el.querySelectorAll('[data-view]').forEach(card=>card.addEventListener('click',()=>showView(card.dataset.view)));}

function saveIncomeDraft(){
  if(PulzzoPatientDemo.patientSubmitted(state))return;
const missing=incomeFirstMissing() || firstRequiredFieldMissingIn('ingresos'); if(missing){showValidationGuide('ingresos',missing.msg,missing.target); return;} state.incomeDone=true; state.incomeType=(document.querySelector('#income-options .option.selected')||{}).dataset?.value||state.incomeType||''; state.incomeMonthly=document.getElementById('incomeMonthly')?.value||state.incomeMonthly||''; state.comfortablePayment=document.getElementById('comfortablePayment')?.value||state.comfortablePayment||''; clearMissingMarks(document.getElementById('view-ingresos')); saveState(); showView('documentos');}


function ensureMultiState(){
  if(!Array.isArray(state.specialties)) state.specialties=[];
  if(!Array.isArray(state.procedures)) state.procedures=[];
  if(!state.multiSearch || typeof state.multiSearch !== 'object') state.multiSearch={specialty:'',procedure:''};
  if(typeof state.multiSearch.specialty !== 'string') state.multiSearch.specialty='';
  if(typeof state.multiSearch.procedure !== 'string') state.multiSearch.procedure='';
}
function ensureApplicationBaseState(){
  if(!state.patientAccountId && patientFromStorage.patientAccountId)state.patientAccountId=patientFromStorage.patientAccountId;
  if(!state.applicationId) state.applicationId=generateApplicationId();
  if(!state.applicationCreatedAt) state.applicationCreatedAt=new Date().toISOString();
  ensureMultiState();
  if(!state.procedureProviderAssignments || typeof state.procedureProviderAssignments !== 'object') state.procedureProviderAssignments={};
  if(!state.procedureProviderContacts || typeof state.procedureProviderContacts !== 'object') state.procedureProviderContacts={};
  if(!state.procedureCosts || typeof state.procedureCosts !== 'object') state.procedureCosts={};
}
function generateApplicationId(){
  return 'APP-' + Date.now().toString(36).toUpperCase();
}
function populateSpecialties(){
  ensureMultiState();
  renderSpecialtyMulti();
  renderProcedureMulti();
}
function populateStates(){
  const doctorState=document.getElementById('doctorState');
  doctorState.innerHTML='<option value="">Selecciona estado</option>' + estadosMexico.map(e=>`<option value="${e}">${e}</option>`).join('');
}
function getGroupsForSpecialty(value){
  const group=espToProcGroup[value];
  if(!group) return [];
  return Array.isArray(group)?group:[group];
}
function getProcedureGroupsForSpecialties(values){
  const wanted=[...new Set((values||[]).flatMap(getGroupsForSpecialty))];
  const groups=[];
  if(wanted.length){
    procedimientosData.forEach(group=>{
      if(!wanted.includes(group.group)) return;
      /*
        Importante UX paciente:
        Si el usuario selecciona varias especialidades, se deben mostrar
        TODOS los procedimientos de CADA especialidad en secciones separadas.
        No deduplicamos entre especialidades, porque algunos procedimientos
        pueden pertenecer tanto a cirugía plástica como a medicina estética.
      */
      const items=[...group.items];
      if(items.length) groups.push({group:group.group,items});
    });
  }
  if((values||[]).length) groups.push({group:'Otro',items:['Otro procedimiento o postoperatorio']});
  return groups;
}
function getProceduresForSpecialties(values){
  return getProcedureGroupsForSpecialties(values).flatMap(g=>g.items);
}
function labelSpecialty(value){return especialidadesLabels[value]||value;}
function hasOtherSpecialtySelected(){
  return (state.specialties||[]).includes('otro');
}
function selectedSpecialtyLabels(){
  const labels=(state.specialties||[]).filter(v=>v!=='otro').map(labelSpecialty);
  const other=document.getElementById('otherSpecialty')?.value.trim();
  if(hasOtherSpecialtySelected()) labels.push(other ? `Otra especialidad, ${other}` : 'Otra especialidad');
  return labels;
}
function isOtherProcedure(value){
  return /^(otro|otra)\b/i.test(String(value||'').trim());
}
function hasOtherProcedureSelected(){
  return (state.procedures||[]).some(isOtherProcedure);
}
function selectedProcedureLabels(){
  const selected=(state.procedures||[]).filter(Boolean);
  if(hasOtherProcedureSelected()){
    const other=document.getElementById('otherProcedure')?.value.trim();
    return selected.filter(p=>!isOtherProcedure(p)).concat(other?[other]:[]);
  }
  return selected;
}
function summarize(items, emptyText){
  if(!items.length) return `<span class="placeholder">${emptyText}</span>`;
  if(items.length<=2) return items.join(', ');
  return `${items.slice(0,2).join(', ')} +${items.length-2} más`;
}
function renderMultiList({type, allItems, selected, search, listId, countId, emptyText}){
  selected = Array.isArray(selected) ? selected : [];
  const list=document.getElementById(listId);
  const query=(search||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const visible=allItems.filter(item=>item.label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(query));
  document.getElementById(countId).textContent=`${selected.length} seleccionado${selected.length===1?'':'s'}`;
  if(!visible.length){
    if(type==='procedure' && query){
      const otherSelected = selected.some(isOtherProcedure);
      list.innerHTML=`<button type="button" class="multi-item ${otherSelected?'selected':''} ui-choice" data-type="procedure" data-value="Otro procedimiento o postoperatorio"><span class="multi-box">✓</span><span>Otro procedimiento o postoperatorio</span></button><div class="multi-empty">${emptyText}</div>`;
    }else{
      list.innerHTML=`<div class="multi-empty">${emptyText}</div>`;
    }
    return;
  }
  list.innerHTML=visible.map(item=>`<button type="button" class="multi-item ${selected.includes(item.value)?'selected':''} ui-choice" data-type="${type}" data-value="${item.value}"><span class="multi-box">✓</span><span>${item.label}</span></button>`).join('');
}
function renderSpecialtyMulti(){
  ensureMultiState();
  const allItems=Object.entries(especialidadesLabels).map(([value,label])=>({value,label}));
  document.getElementById('specialtySummary').innerHTML=summarize(selectedSpecialtyLabels(),'Selecciona una o varias especialidades');
  document.getElementById('specialtySummary').classList.toggle('placeholder',!state.specialties.length);
  renderMultiList({type:'specialty',allItems,selected:state.specialties,search:state.multiSearch.specialty,listId:'specialtyList',countId:'specialtyCount',emptyText:'No encontramos esa especialidad. Selecciona Otra especialidad y escríbela abajo.'});
  document.getElementById('other-specialty-wrap')?.classList.toggle('hidden', !hasOtherSpecialtySelected());
}
function renderProcedureGroupedList({groups, selected, search, listId, countId, emptyText}){
  selected = Array.isArray(selected) ? selected : [];
  groups = Array.isArray(groups) ? groups : [];
  const list=document.getElementById(listId);
  const query=(search||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  document.getElementById(countId).textContent=`${selected.length} seleccionado${selected.length===1?'':'s'}`;
  if(!groups.length){
    list.innerHTML=`<div class="multi-empty">${emptyText}</div>`;
    return;
  }
  const chunks=[];
  groups.forEach(group=>{
    const visible=group.items.filter(item=>item.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(query));
    if(!visible.length) return;
    chunks.push(`<div class="proc-group"><div class="proc-group-head"><div class="proc-group-title">${group.group}</div><button type="button" class="proc-group-select ui-action-secondary" data-proc-group="${escapeHtml(group.group)}">Sel. todos</button></div><div class="proc-group-list">${visible.map(item=>`<button type="button" class="multi-item ${selected.includes(item)?'selected':''} ui-choice" data-type="procedure" data-value="${escapeHtml(item)}"><span class="multi-box">✓</span><span>${escapeHtml(item)}</span></button>`).join('')}</div></div>`);
  });
  if(!chunks.length){
    const otherSelected = selected.some(isOtherProcedure);
    list.innerHTML=query?`<button type="button" class="multi-item ${otherSelected?'selected':''} ui-choice" data-type="procedure" data-value="Otro procedimiento o postoperatorio"><span class="multi-box">✓</span><span>Otro procedimiento o postoperatorio</span></button><div class="multi-empty">${emptyText}</div>`:`<div class="multi-empty">${emptyText}</div>`;
    return;
  }
  list.innerHTML=chunks.join('');
}
function renderProcedureMulti(){
  ensureMultiState();
  const groups=getProcedureGroupsForSpecialties(state.specialties);
  const available=groups.flatMap(g=>g.items);
  state.procedures=state.procedures.filter(p=>available.includes(p));
  const emptyLabel=state.specialties.length?'No encontramos ese procedimiento o postoperatorio. Selecciona Otro procedimiento o postoperatorio y escríbelo abajo.':'Selecciona primero una especialidad.';
  document.getElementById('procedureSummary').innerHTML=summarize(selectedProcedureLabels(), state.specialties.length?'Selecciona uno o varios procedimientos o postoperatorios':'Selecciona primero una especialidad');
  document.getElementById('procedureSummary').classList.toggle('placeholder',!selectedProcedureLabels().length);
  renderProcedureGroupedList({groups,selected:state.procedures,search:state.multiSearch.procedure,listId:'procedureList',countId:'procedureCount',emptyText:emptyLabel});
  document.getElementById('other-procedure-wrap')?.classList.toggle('hidden', !hasOtherProcedureSelected());
}
function toggleMultiPanel(type){
  const multi=document.getElementById(type+'Multi');
  const panel=document.getElementById(type+'Panel');
  const isHidden=panel.classList.contains('hidden');
  document.querySelectorAll('.multi-panel').forEach(p=>p.classList.add('hidden'));
  document.querySelectorAll('.multi-select').forEach(m=>m.classList.remove('open'));
  if(isHidden){panel.classList.remove('hidden'); multi.classList.add('open'); document.getElementById(type+'Search')?.focus();}
}
function closeMultiPanels(){
  document.querySelectorAll('.multi-panel').forEach(p=>p.classList.add('hidden'));
  document.querySelectorAll('.multi-select').forEach(m=>m.classList.remove('open'));
}
function toggleMultiItem(type,value){
  ensureMultiState();
  const key=type==='specialty'?'specialties':'procedures';
  const arr=state[key];
  const idx=arr.indexOf(value);
  if(idx>=0) arr.splice(idx,1); else arr.push(value);
  if(type==='specialty'){
    renderSpecialtyMulti();
    renderProcedureMulti();
    renderDoctorDirectory();
    if(value==='otro'){
      closeMultiPanels();
      setTimeout(()=>document.getElementById('otherSpecialty')?.focus(),0);
    }
  }else{
    renderProcedureMulti();
    if(isOtherProcedure(value)){
      closeMultiPanels();
      setTimeout(()=>document.getElementById('otherProcedure')?.focus(),0);
    }
  }
  updateForm();
}
function selectAllVisible(type){
  ensureMultiState();
  const isSpecialty=type==='specialty';
  const allItems=isSpecialty?Object.entries(especialidadesLabels).map(([value,label])=>({value,label})):getProceduresForSpecialties(state.specialties).map(p=>({value:p,label:p}));
  const search=(state.multiSearch[type]||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const visible=allItems.filter(item=>item.label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(search)).map(i=>i.value);
  const key=isSpecialty?'specialties':'procedures';
  const current=new Set(state[key]);
  const allSelected=visible.length && visible.every(v=>current.has(v));
  visible.forEach(v=>allSelected?current.delete(v):current.add(v));
  state[key]=[...current];
  if(isSpecialty){renderSpecialtyMulti(); renderProcedureMulti(); renderDoctorDirectory();} else renderProcedureMulti();
  updateForm();
}

function clearAllSelected(type){
  ensureMultiState();
  if(type==='specialty'){
    state.specialties=[];
    state.procedures=[];
    state.multiSearch.specialty='';
    state.multiSearch.procedure='';
    const ss=document.getElementById('specialtySearch'); if(ss) ss.value='';
    const ps=document.getElementById('procedureSearch'); if(ps) ps.value='';
    const os=document.getElementById('otherSpecialty'); if(os) os.value='';
    const op=document.getElementById('otherProcedure'); if(op) op.value='';
    renderSpecialtyMulti();
    renderProcedureMulti();
    renderDoctorDirectory();
  }else{
    state.procedures=[];
    state.multiSearch.procedure='';
    const ps=document.getElementById('procedureSearch'); if(ps) ps.value='';
    const op=document.getElementById('otherProcedure'); if(op) op.value='';
    renderProcedureMulti();
  }
  updateForm();
}

function whatsappLinkFromPhone(phone){
  const digits=String(phone||'').replace(/\D/g,'');
  if(!digits) return '';
  const number=digits.startsWith('52') ? digits : '52'+digits;
  return `https://wa.me/${number}`;
}
function instagramLinkFromHandle(handle){
  const clean=String(handle||'').replace('@','').trim();
  return clean ? `https://www.instagram.com/${clean}` : '';
}
function getDirectoryDefaultState(){
  return state.doctorDirectoryState || state.addressState || state.identity?.addressState || document.getElementById('addressState')?.value || 'Ciudad de México';
}
function normalizeProviderWebsite(url){
  const clean=String(url||'').trim();
  if(!clean) return '';
  return /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
}
function renderDoctorDirectory(){
  const list=document.getElementById('doctor-directory-list');
  const stateSelect=document.getElementById('doctorDirectoryState');
  if(!list) return;
  const selectedState=getDirectoryDefaultState();
  if(stateSelect && !stateSelect.value) stateSelect.value=selectedState;
  const activeState=stateSelect?.value || selectedState;
  state.doctorDirectoryState=activeState;
  const specialties=state.specialties||[];
  const matches=doctorDirectory.filter(d=>d.state===activeState);
  if(state.doctorId && !matches.some(d=>d.id===state.doctorId)) state.doctorId='';
  if(!matches.length){
    list.innerHTML='<div class="directory-empty">Aún no tenemos opciones visibles en este estado.<br>Puedes elegir otro estado o continuar y Pulzzo te ayudará a encontrar una opción.</div>';
    return;
  }
  list.innerHTML=matches.map(d=>{
    const displayName=d.displayName||d.name||'Proveedor Pulzzo';
    const location=[d.municipality,d.state].filter(Boolean).join(', ');
    const contact=d.visibleContactValue||d.whatsapp||'';
    const contactUrl=d.visibleContactType && /whatsapp/i.test(d.visibleContactType) ? whatsappLinkFromPhone(contact) : '';
    const contactMarkup=contact ? `<span class="provider-contact-label">Contacto visible</span><span class="provider-contact-value">${escapeHtml(d.visibleContactType||'Contacto')} · ${escapeHtml(contact)}</span>` : '';
    const websiteUrl=normalizeProviderWebsite(d.website||d.web);
    const instagramUrl=d.instagramUrl||instagramLinkFromHandle(d.instagram);
    const sites=[d.instagram?`<a class="doctor-pill social" href="${instagramUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">Instagram ${escapeHtml(d.instagram)}</a>`:'',d.website?`<a class="doctor-pill social" href="${websiteUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">${escapeHtml(d.website)}</a>`:''].join('');
    const sitesMarkup=sites ? `<span class="provider-sites-label">Sitios</span><div class="doctor-meta">${sites}</div>` : '';
    const initials=String(displayName).split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase()||'PZ';
    return `<button type="button" class="option doctor-option ${state.doctorId===d.id?'selected':''} ui-choice" data-value="${d.id}"><div class="doctor-avatar" aria-hidden="true">${escapeHtml(initials)}</div><div class="doctor-card-body"><b>${escapeHtml(displayName)}</b><span class="provider-type">${escapeHtml(d.providerType||'Proveedor médico')} · ${escapeHtml(d.services||d.label||'Servicios médicos')}</span><span class="provider-location">${escapeHtml(location)}</span>${contactMarkup}${sitesMarkup}</div></button>`;
  }).join('');
}
function setSelected(group,value){
  if(PulzzoPatientDemo.patientSubmitted(state))return;

  document.querySelectorAll(`[data-name="${group}"] .option`).forEach(o=>o.classList.toggle('selected',o.dataset.value===value));
  state[group]=value;
  if(group==='incomeType') syncIncomeRadioOptions();
  if(group==='forWhom'){
    const pr=ensurePatientRecipient();
    pr.forWhom=value;
    pr.isForApplicant=value==='para-mi';
    pr.creditHolder='applicant';
    pr.borrowerName=getRegisteredFullName();
    if(value==='para-mi'){
      pr.patientName=getRegisteredFullName();
      pr.relationship='Mismo acreditado';
      pr.relationshipDetail='';
      pr.relationshipOther='';
    }
    if(value==='no-se'){
      pr.patientName='';
      pr.relationship='Por definir';
      pr.relationshipDetail='';
      pr.relationshipOther='';
    }
    syncPatientRecipientUI();
  }
  if(group==='doctorSource'){
    state.doctorId='';
    document.querySelectorAll('[data-name="doctorId"] .option').forEach(o=>o.classList.remove('selected'));
    document.getElementById('own-doctor').classList.toggle('hidden',value!=='propio');
    document.getElementById('directory-doctor').classList.toggle('hidden',value!=='directorio');
    renderDoctorDirectory();
  }
  if(group==='doctorId') renderDoctorDirectory();
  updateForm();
}
document.querySelectorAll('.options').forEach(g=>g.addEventListener('click',e=>{const opt=e.target.closest('.option'); if(!opt) return; setSelected(g.dataset.name,opt.dataset.value);}));
document.getElementById('doctorDirectoryState')?.addEventListener('change',e=>{state.doctorDirectoryState=e.target.value; state.doctorId=''; renderDoctorDirectory(); updateForm();});
document.getElementById('specialtyTrigger').addEventListener('click',()=>toggleMultiPanel('specialty'));
document.getElementById('procedureTrigger').addEventListener('click',()=>{if(state.specialties?.length) toggleMultiPanel('procedure')});
document.getElementById('specialtySearch').addEventListener('input',e=>{state.multiSearch.specialty=e.target.value; renderSpecialtyMulti();});
document.getElementById('procedureSearch').addEventListener('input',e=>{state.multiSearch.procedure=e.target.value; renderProcedureMulti();});
document.getElementById('specialtySelectAll').addEventListener('click',()=>selectAllVisible('specialty'));
document.getElementById('procedureSelectAll').addEventListener('click',()=>selectAllVisible('procedure'));
document.getElementById('specialtyClearAll')?.addEventListener('click',()=>clearAllSelected('specialty'));
document.getElementById('procedureClearAll')?.addEventListener('click',()=>clearAllSelected('procedure'));
document.addEventListener('click',e=>{if(!e.target.closest('.multi-select')) closeMultiPanels();});
document.addEventListener('click',e=>{
  const groupBtn=e.target.closest('.proc-group-select');
  if(!groupBtn) return;
  const groupName=groupBtn.dataset.procGroup;
  const group=getProcedureGroupsForSpecialties(state.specialties).find(g=>g.group===groupName);
  if(!group) return;
  group.items.forEach(item=>{if(!state.procedures.includes(item)) state.procedures.push(item);});
  renderProcedureMulti();
  updateForm();
});
document.addEventListener('click',e=>{const item=e.target.closest('.multi-item'); if(!item) return; toggleMultiItem(item.dataset.type,item.dataset.value);});
['otherSpecialty','otherProcedure','when','doctorPrefix','doctorName','doctorState'].forEach(id=>{const el=document.getElementById(id); if(el) el.addEventListener('input',updateForm); if(el) el.addEventListener('change',updateForm);});
const doctorWhatsAppInput=document.getElementById('doctorWhatsApp');
if(doctorWhatsAppInput){doctorWhatsAppInput.addEventListener('input',()=>{formatMxPhoneInput(doctorWhatsAppInput); updateForm();}); doctorWhatsAppInput.addEventListener('change',()=>{formatMxPhoneInput(doctorWhatsAppInput); updateForm();});}
const amountInput=document.getElementById('amount');
amountInput?.addEventListener('input',()=>{updateForm();});
amountInput?.addEventListener('blur',()=>formatMoneyInput(amountInput));
function selectedProcedureValue(){return selectedProcedureLabels().join(', ');}
function getSelectedOptionValue(group){
  return document.querySelector(`[data-name="${group}"] .option.selected`)?.dataset?.value || '';
}

const patientRelationshipDetails={
  'Familiar':['Madre','Padre','Hijo/a','Hermano/a','Abuelo/a','Tío/a','Primo/a','Otro familiar'],
  'Pareja':['Esposo/a','Novio/a','Concubino/a / unión libre']
};
function ensurePatientRecipient(){
  state.patientRecipient=state.patientRecipient||{};
  return state.patientRecipient;
}
function getPatientRecipientMode(){return getSelectedOptionValue('forWhom') || state.forWhom || state.patientRecipient?.forWhom || '';}
function updatePatientRelationDetailOptions(){
  const rel=state.patientRecipient?.relationship||'';
  const detail=document.getElementById('patientRelationDetail');
  const wrap=document.getElementById('patientRelationDetailWrap');
  const otherWrap=document.getElementById('patientRelationOtherWrap');
  const needsDetail=rel==='Familiar'||rel==='Pareja';
  const needsOther=rel==='Otro';
  if(wrap) wrap.classList.toggle('hidden',!needsDetail);
  if(otherWrap) otherWrap.classList.toggle('hidden',!needsOther);
  if(detail){
    const current=state.patientRecipient?.relationshipDetail||'';
    const opts=patientRelationshipDetails[rel]||[];
    detail.innerHTML='<option value="">Selecciona una opción</option>'+opts.map(o=>`<option ${o===current?'selected':''}>${o}</option>`).join('');
  }
}
function syncPatientRecipientUI(){
  const card=document.getElementById('patientRecipientCard');
  const mode=getPatientRecipientMode();
  const pr=ensurePatientRecipient();
  pr.forWhom=mode;
  pr.isForApplicant=mode==='para-mi';
  pr.creditHolder='applicant';
  pr.borrowerName=getRegisteredFullName();
  if(card) card.classList.toggle('hidden',mode!=='familiar');
  if(mode!=='familiar'){
    pr.patientName=mode==='para-mi'?getRegisteredFullName():'';
    pr.relationship=''; pr.relationshipDetail=''; pr.relationshipOther='';
  }
  document.querySelectorAll('[data-patient-relationship]').forEach(btn=>btn.classList.toggle('selected',btn.dataset.patientRelationship===pr.relationship));
  const name=document.getElementById('patientName'); if(name && document.activeElement!==name) name.value=pr.patientName||'';
  const other=document.getElementById('patientRelationOther'); if(other && document.activeElement!==other) other.value=pr.relationshipOther||'';
  updatePatientRelationDetailOptions();
}
function savePatientRecipientFromInputs(){
  const pr=ensurePatientRecipient();
  const mode=getPatientRecipientMode();
  state.forWhom=mode;
  pr.forWhom=mode;
  pr.isForApplicant=mode==='para-mi';
  pr.creditHolder='applicant';
  pr.borrowerName=getRegisteredFullName();
  if(mode==='familiar'){
    pr.patientName=document.getElementById('patientName')?.value.trim()||'';
    pr.relationship=pr.relationship||'';
    pr.relationshipDetail=(pr.relationship==='Familiar'||pr.relationship==='Pareja')?(document.getElementById('patientRelationDetail')?.value||'') : '';
    pr.relationshipOther=pr.relationship==='Otro'?(document.getElementById('patientRelationOther')?.value.trim()||'') : '';
  }else if(mode==='para-mi'){
    pr.patientName=getRegisteredFullName();
    pr.relationship='Mismo acreditado'; pr.relationshipDetail=''; pr.relationshipOther='';
  }else{
    pr.patientName=''; pr.relationship='Por definir'; pr.relationshipDetail=''; pr.relationshipOther='';
  }
  return pr;
}
function patientRecipientLabel(pr=state.patientRecipient||{}){
  if(pr.forWhom==='para-mi'||pr.isForApplicant) return 'Mismo acreditado';
  if(pr.forWhom==='no-se') return 'Por definir';
  if(pr.relationship==='Otro') return pr.relationshipOther||'Otro';
  return [pr.relationship, pr.relationshipDetail].filter(Boolean).join(' · ') || 'Por definir';
}
function patientRecipientFirstMissing(){
  const mode=getPatientRecipientMode();
  if(mode!=='familiar') return null;
  savePatientRecipientFromInputs();
  const pr=state.patientRecipient||{};
  if(!pr.relationship) return {target:document.getElementById('patientRelationshipGrid'),msg:'Selecciona la relación con la persona que recibirá el procedimiento.'};
  if((pr.relationship==='Familiar'||pr.relationship==='Pareja') && !pr.relationshipDetail) return {target:document.getElementById('patientRelationDetail'),msg:'Selecciona el detalle de la relación con el paciente.'};
  if(pr.relationship==='Otro' && !pr.relationshipOther) return {target:document.getElementById('patientRelationOther'),msg:'Especifica tu relación con el paciente.'};
  if(!pr.patientName) return {target:document.getElementById('patientName'),msg:'Escribe el nombre de la persona que recibirá el procedimiento.'};
  return null;
}
function renderBorrowerPatientProfile(fullName){
  const pr=state.patientRecipient||{};
  const borrower=fullName||getRegisteredFullName()||'No capturado';
  let patientName='Por definir', relation='Pendiente de confirmar';
  if(pr.forWhom==='para-mi'||pr.isForApplicant){patientName=borrower; relation='Mismo acreditado';}
  else if(pr.forWhom==='familiar'){patientName=pr.patientName||'No capturado'; relation=patientRecipientLabel(pr);}
  else {patientName='Por definir'; relation='Puedes definirlo después';}
  return `<div class="profile-summary-clean"><div class="profile-person"><div><small>Acreditado</small><strong>${escapeHtml(borrower)}</strong></div><span>Persona que solicita y paga el crédito.</span></div><div class="profile-person"><div><small>Paciente</small><strong>${escapeHtml(patientName)}</strong></div><span>Persona que recibirá el procedimiento.</span></div><div class="profile-person"><div><small>Relación</small><strong>${escapeHtml(relation)}</strong></div><span>Dato para coordinación médica.</span></div></div>`;
}

document.addEventListener('click',e=>{
  const relBtn=e.target.closest('[data-patient-relationship]');
  if(!relBtn) return;
  const pr=ensurePatientRecipient();
  pr.relationship=relBtn.dataset.patientRelationship;
  pr.relationshipDetail=''; pr.relationshipOther='';
  document.querySelectorAll('[data-patient-relationship]').forEach(btn=>btn.classList.toggle('selected',btn===relBtn));
  updatePatientRelationDetailOptions();
  saveState(); updateForm();
});
document.addEventListener('input',e=>{
  if(e.target?.id==='patientName'||e.target?.id==='patientRelationOther'){savePatientRecipientFromInputs(); saveState(); updateForm();}
});
document.addEventListener('change',e=>{
  if(e.target?.id==='patientRelationDetail'){savePatientRecipientFromInputs(); saveState(); updateForm();}
});



document.addEventListener('click',e=>{
  const useMain=e.target.closest('[data-use-main-provider]');
  if(useMain){
    const key=useMain.dataset.useMainProvider;
    const assignments=ensureProviderAssignments();
    assignments[key]=getMainProcedureProviderName();
    if(!state.procedureProviderContacts || typeof state.procedureProviderContacts!=='object') state.procedureProviderContacts={};
    const mainPhone=getMainProcedureProviderPhone();
    state.procedureProviderContacts[key]=mainPhone;
    saveState();
    renderProcedureProviderCard();
    updateForm();
    return;
  }
  const providerBtn=e.target.closest('[data-provider-mode]');
  if(!providerBtn) return;
  state.providerAssignmentMode=providerBtn.dataset.providerMode;
  const assignments=ensureProviderAssignments();
  const mainProvider=getMainProcedureProviderName();
  if(state.providerAssignmentMode==='same'){
    if(!state.procedureProviderContacts || typeof state.procedureProviderContacts!=='object') state.procedureProviderContacts={};
    const mainPhone=getMainProcedureProviderPhone();
    selectedProceduresForProviders().forEach(proc=>{ assignments[proc]=mainProvider; state.procedureProviderContacts[proc]=mainPhone; });
  }
  if(state.providerAssignmentMode==='different'){
    if(!state.procedureProviderContacts || typeof state.procedureProviderContacts!=='object') state.procedureProviderContacts={};
    selectedProceduresForProviders().forEach(proc=>{
      assignments[proc]='';
      state.procedureProviderContacts[proc]='';
    });
  }
  saveState();
  renderProcedureProviderCard();
  updateForm();
});
document.addEventListener('input',e=>{
  const input=e.target.closest('[data-procedure-provider-input]');
  if(!input) return;
  const key=input.dataset.procedureProviderInput;
  const assignments=ensureProviderAssignments();
  assignments[key]=input.value.trim();
  saveState();
});
function formatProviderPhone(value){
  // Teléfono y/o WhatsApp de proveedor: máximo 10 dígitos, formato 55 0000 0000
  return formatMxPhone(value);
}
function normalizeProviderPhone(value){
  return formatProviderPhone(value);
}
function providerPhoneDigitCount(value){ return String(value||'').replace(/\D/g,'').length; }
document.addEventListener('input',e=>{
  const input=e.target.closest('[data-procedure-provider-phone]');
  if(!input) return;
  input.value=normalizeProviderPhone(input.value);
  const key=input.dataset.procedureProviderPhone;
  if(!state.procedureProviderContacts || typeof state.procedureProviderContacts!=='object') state.procedureProviderContacts={};
  state.procedureProviderContacts[key]=input.value.trim();
  input.classList.remove('ux-missing');
  input.closest('.procedure-provider-field')?.classList.remove('ux-missing');
  input.closest('.procedure-provider-field')?.querySelector('.ux-error-msg')?.remove();
  saveState();
});
document.addEventListener('input',e=>{
  const input=e.target.closest('[data-procedure-cost]');
  if(!input) return;
  const key=input.dataset.procedureCost;
  ensureProcedureCosts()[key]=String(input.value||'');
  saveState();
});
document.addEventListener('blur',e=>{
  const input=e.target.closest('[data-procedure-cost]');
  if(!input) return;
  const amount=parseMoney(input.value);
  const formatted=amount ? money(amount) : '';
  input.value=formatted;
  const key=input.dataset.procedureCost;
  ensureProcedureCosts()[key]=formatted;
  saveState();
  updateForm();
}, true);


function hasMultipleProceduresSelected(){
  return selectedProceduresForProviders().length>1 || document.querySelectorAll('[data-procedure-cost]').length>1;
}
function ensureProcedureCosts(){ if(!state.procedureCosts || typeof state.procedureCosts!=='object') state.procedureCosts={}; return state.procedureCosts; }
function procedureCostValue(proc){ const v=ensureProcedureCosts()[proc] || ''; const n=parseMoney(v); return n ? money(n) : ''; }
function procedureCostNumber(proc){
  const dom=document.querySelector(`[data-procedure-cost="${CSS.escape(proc)}"]`);
  const raw=dom ? dom.value : (ensureProcedureCosts()[proc] || '');
  return parseMoney(raw);
}
function totalProcedureCost(){
  const procedures=selectedProceduresForProviders();
  if(procedures.length>1){
    syncProcedureProviderInputsFromDom(false);
    return procedures.reduce((cents,proc)=>cents+Math.round(procedureCostNumber(proc)*100),0)/100;
  }
  return parseMoney(document.getElementById('amount')?.value||'');
}
function procedureCostInputHtml(proc){ const value=procedureCostValue(proc); return `<div class="procedure-cost-row"><label>Costo de este procedimiento</label><input type="text" inputmode="decimal" data-procedure-cost="${escapeHtml(proc)}" value="${escapeHtml(value)}" placeholder="Ej. $40,000"></div>`; }
function syncProcedureProviderInputsFromDom(formatVisible=true){
  const assignments=ensureProviderAssignments();
  if(!state.procedureProviderContacts || typeof state.procedureProviderContacts!=='object') state.procedureProviderContacts={};
  const costs=ensureProcedureCosts();
  document.querySelectorAll('[data-procedure-provider-input]').forEach(input=>{
    assignments[input.dataset.procedureProviderInput]=String(input.value||'').trim();
  });
  document.querySelectorAll('[data-procedure-provider-phone]').forEach(input=>{
    input.value=normalizeProviderPhone(input.value);
    state.procedureProviderContacts[input.dataset.procedureProviderPhone]=input.value.trim();
  });
  document.querySelectorAll('[data-procedure-cost]').forEach(input=>{
    const amount=parseMoney(input.value);
    const formatted=amount ? money(amount) : '';
    costs[input.dataset.procedureCost]=formatted;
    if(formatVisible && document.activeElement!==input) input.value=formatted;
  });
}

function ensureProviderAssignments(){
  if(!state.procedureProviders || typeof state.procedureProviders!=='object') state.procedureProviders={};
  return state.procedureProviders;
}
function getProviderAssignmentMode(){ return state.providerAssignmentMode || ''; }
function selectedProceduresForProviders(){ return selectedProcedureLabels().filter(Boolean); }

function getSelectedDirectoryProvider(){
  const p = state.procedure || {};
  const selectedDirId = getSelectedOptionValue('doctorId') || state.doctorId || p.doctorId || '';
  return (typeof doctorDirectory!=='undefined'?doctorDirectory:[]).find(d=>d.id===selectedDirId) || null;
}
function getMainProcedureProviderName(){
  const p = state.procedure || {};
  const visibleDoctorSource = getSelectedOptionValue('doctorSource') || state.doctorSource || p.doctorSource || '';
  if(visibleDoctorSource==='directorio'){
    const item=getSelectedDirectoryProvider();
    return item?.displayName || item?.name || p.doctorName || 'Doctor, clínica u hospital principal';
  }
  if(visibleDoctorSource==='propio'){
    const prefix=document.getElementById('doctorPrefix')?.value || p.doctorPrefix || '';
    const name=document.getElementById('doctorName')?.value || p.doctorName || '';
    return [prefix,name].filter(Boolean).join(' ').trim() || 'Doctor, clínica u hospital principal';
  }
  return p.doctorName || 'Doctor, clínica u hospital principal';
}
function getMainProcedureProviderPhone(){
  const p = state.procedure || {};
  const visibleDoctorSource = getSelectedOptionValue('doctorSource') || state.doctorSource || p.doctorSource || '';
  if(visibleDoctorSource==='directorio'){
    const item=getSelectedDirectoryProvider();
    return normalizeProviderPhone(item?.visibleContactValue || item?.whatsapp || p.doctorWhatsApp || '');
  }
  if(visibleDoctorSource==='propio'){
    return normalizeProviderPhone(document.getElementById('doctorWhatsApp')?.value || p.doctorWhatsApp || '');
  }
  return normalizeProviderPhone(p.doctorWhatsApp || document.getElementById('doctorWhatsApp')?.value || '');
}

function renderProcedureProviderCard(){
  const card=document.getElementById('procedure-provider-card');
  if(!card) return;
  const procedures=selectedProceduresForProviders();
  const multi=procedures.length>1;
  if(procedures.length<2){
    card.classList.add('hidden');
    return;
  }
  card.classList.remove('hidden');
  const mode=getProviderAssignmentMode();
  const assignments=ensureProviderAssignments();
  const costs=ensureProcedureCosts();
  const mainProvider=getMainProcedureProviderName();
  procedures.forEach(proc=>{
    if(mode==='same') assignments[proc]=mainProvider;
    if(typeof costs[proc]==='undefined') costs[proc]='';
  });
  const options=[
    {value:'same',title:'Usar el mismo doctor, clínica u hospital para todo',copy:'Aplicaremos el doctor, clínica u hospital capturado arriba.'},
    {value:'different',title:'Algunos serán con otro doctor, clínica u hospital',copy:'Captura el doctor, clínica u hospital, teléfono y costo de cada procedimiento.'},
    {value:'unknown',title:'Aún no lo sé',copy:'Podrás confirmarlo después, antes de la oferta final.'}
  ].map(opt=>`<button type="button" class="procedure-provider-option ${mode===opt.value?'selected':''} ui-choice" data-provider-mode="${opt.value}"><b>${opt.title}</b><span>${opt.copy}</span></button>`).join('');
  let detail='';
  if(mode==='different'){
    detail=`<div class="procedure-provider-list">${procedures.map((proc)=>{
      const current=assignments[proc]||'';
      return `<div class="procedure-provider-row">
        <div class="procedure-provider-copy"><b>${escapeHtml(proc)}</b><small>Indica quién realizará este procedimiento y confirma su costo individual.</small></div>
        <div class="procedure-provider-input-wrap provider-different">
          <div class="procedure-provider-field"><label>Doctor, clínica u hospital</label><input type="text" data-procedure-provider-input="${escapeHtml(proc)}" value="${escapeHtml(current)}" placeholder="Ej. Clínica Santa Fe"></div>
          <div class="procedure-provider-field"><label>Teléfono y/o WhatsApp</label><input type="tel" inputmode="numeric" maxlength="12" data-procedure-provider-phone="${escapeHtml(proc)}" value="${escapeHtml(normalizeProviderPhone((state.procedureProviderContacts||{})[proc]||''))}" placeholder="Ej. 55 0000 0000"></div>
          <div class="procedure-provider-field"><label>Costo de este procedimiento</label><input type="text" inputmode="decimal" data-procedure-cost="${escapeHtml(proc)}" value="${escapeHtml(procedureCostValue(proc))}" placeholder="Ej. $40,000"></div>
          <button type="button" class="use-main-provider ui-action-secondary" data-use-main-provider="${escapeHtml(proc)}">Usar el doctor, clínica u hospital capturado arriba</button>
        </div>
      </div>`;
    }).join('')}</div>`;
  }else if(mode==='unknown'){
    detail=`<div class="procedure-provider-list">${procedures.map(proc=>`<div class="procedure-provider-row"><div class="procedure-provider-copy"><b>${escapeHtml(proc)}</b><small>Doctor, clínica u hospital pendiente. Captura al menos el costo para calcular tu estimación.</small></div><div class="procedure-provider-input-wrap provider-unknown">${procedureCostInputHtml(proc)}</div></div>`).join('')}</div>`;
  }else if(mode==='same'){
    detail=`<div class="procedure-provider-note">Todos los procedimientos se coordinarán con <b>${escapeHtml(mainProvider)}</b>.</div><div class="procedure-provider-list">${procedures.map(proc=>`<div class="procedure-provider-row"><div class="procedure-provider-copy"><b>${escapeHtml(proc)}</b><small>Confirma el costo individual de este procedimiento.</small></div><div class="procedure-provider-input-wrap provider-same"><div class="procedure-provider-field"><label>Doctor, clínica u hospital</label><input type="text" value="${escapeHtml(mainProvider)}" readonly></div><div class="procedure-provider-field"><label>Costo de este procedimiento</label><input type="text" inputmode="decimal" data-procedure-cost="${escapeHtml(proc)}" value="${escapeHtml(procedureCostValue(proc))}" placeholder="Ej. $40,000"></div></div></div>`).join('')}</div>`;
  }
  card.innerHTML=`<div class="procedure-provider-head"><b>Define quién realizará cada procedimiento</b><span>Indica quién realizará cada procedimiento y confirma su costo individual.</span></div><div class="procedure-provider-options">${options}</div>${detail}`;
}
function getProcedureProviderFirstMissing(){
  syncProcedureProviderInputsFromDom();
  const procedures=selectedProceduresForProviders();
  if(procedures.length<2) return null;
  const mode=getProviderAssignmentMode();
  if(!mode) return {target:document.getElementById('procedure-provider-card'),msg:'Indica si todos los procedimientos serán con el mismo doctor, clínica u hospital o si habrá doctores o clínicas distintas.'};
  const assignments=ensureProviderAssignments();
  const contacts=state.procedureProviderContacts||{};
  for(const proc of procedures){
    if(mode==='different'){
      const provider=(assignments[proc]||'').trim();
      if(!provider) return {target:document.querySelector(`[data-procedure-provider-input="${CSS.escape(proc)}"]`)||document.getElementById('procedure-provider-card'),msg:'Escribe el nombre del doctor, clínica u hospital para cada procedimiento.'};
      const contact=String(contacts[proc]||'').trim();
      if(!contact) return {target:document.querySelector(`[data-procedure-provider-phone="${CSS.escape(proc)}"]`)||document.getElementById('procedure-provider-card'),msg:'Escribe el teléfono y/o WhatsApp del doctor, clínica u hospital.'};
      if(providerPhoneDigitCount(contact)!==10) return {target:document.querySelector(`[data-procedure-provider-phone="${CSS.escape(proc)}"]`)||document.getElementById('procedure-provider-card'),msg:'El teléfono y/o WhatsApp debe tener 10 dígitos.'};
    }
    if(procedureCostNumber(proc)<=0) return {target:document.querySelector(`[data-procedure-cost="${CSS.escape(proc)}"]`)||document.getElementById('procedure-provider-card'),msg:'Captura el costo de cada procedimiento para continuar.'};
  }
  return null;
}
function collectProcedureProviderData(){
  const procedures=selectedProceduresForProviders();
  const mode=procedures.length>=2 ? getProviderAssignmentMode() : 'same';
  const assignments=ensureProviderAssignments();
  const mainProvider=getMainProcedureProviderName();
  return {
    mode,
    mainProvider,
    requiresConfirmation: procedures.length>=2 && (mode==='unknown' || mode==='different'),
    procedures: procedures.map(proc=>({
      procedure:proc,
      provider: mode==='unknown' ? 'Pendiente de confirmar' : (mode==='same' ? mainProvider : (assignments[proc]||mainProvider)),
      whatsapp: mode==='different' ? ((state.procedureProviderContacts||{})[proc]||'') : getMainProcedureProviderPhone(),
      amount: procedures.length>=2 ? procedureCostNumber(proc) : 0
    }))
  };
}
function renderProcedureProviderSummary(providerData){
  if(!providerData || !providerData.procedures || providerData.procedures.length<2) return '';
  const modeLabel=providerData.mode==='same'?'Mismo doctor, clínica u hospital para todo':providerData.mode==='different'?'Doctor, clínica u hospital asignado por procedimiento':'Pendiente de confirmar';
  const rows=providerData.procedures.map(item=>{
    const whatsapp=String(item.whatsapp||'').trim();
    const amount=Number(item.amount||0);
    return `<div class="provider-summary-item"><small>${escapeHtml(item.procedure)}</small><b>${escapeHtml(item.provider)}</b>${whatsapp?`<span>Teléfono y/o WhatsApp ${escapeHtml(whatsapp)}</span>`:''}${amount>0?`<span>${money(amount)}</span>`:''}</div>`;
  }).join('');
  return `<div class="provider-summary-note"><b>Detalle de tu atención médica</b><span style="display:block;margin-top:2px">${escapeHtml(modeLabel)}</span><div class="provider-summary-list">${rows}</div></div>`;
}

function updateForm(){
  ensureApplicationBaseState();
  const procedureValue=selectedProcedureValue();
  const multiProcedureMode=hasMultipleProceduresSelected();
  const amountInput=document.getElementById('amount');
  const amountField=amountInput?.closest('.field');
  if(amountField) amountField.classList.toggle('hidden', multiProcedureMode);
  if(amountInput){
    amountInput.required=!multiProcedureMode;
    amountInput.disabled=multiProcedureMode;
  }
  renderProcedureProviderCard();
  const otherOk=!hasOtherProcedureSelected() || !!document.getElementById('otherProcedure').value.trim();
  const otherSpecialtyOk=!hasOtherSpecialtySelected() || !!document.getElementById('otherSpecialty')?.value.trim();
  const visibleDoctorSource = getSelectedOptionValue('doctorSource');
  const visibleDoctorId = getSelectedOptionValue('doctorId');
  const patientRecipient = savePatientRecipientFromInputs();
  const ownDoctorOk = document.getElementById('doctorName').value.trim() && document.getElementById('doctorState').value && String(document.getElementById('doctorWhatsApp').value||'').replace(/\D/g,'').length === 10;
  const patientRecipientOk = !patientRecipientFirstMissing();
  const providerAssignmentOk = !getProcedureProviderFirstMissing();
  const required = state.forWhom && patientRecipientOk && state.specialties.length && otherSpecialtyOk && procedureValue && otherOk && providerAssignmentOk && (multiProcedureMode ? totalProcedureCost() >= 5000 : parseMoney(document.getElementById('amount').value) >= 5000) && document.getElementById('when').value && visibleDoctorSource && (visibleDoctorSource !== 'directorio' || visibleDoctorId) && (visibleDoctorSource !== 'propio' || ownDoctorOk);
  document.getElementById('continue-procedure').dataset.ready=required?'true':'false';
  const procProgress=document.getElementById('proc-progress'); if(procProgress) procProgress.style.width='20%';
}
document.getElementById('procedure-form').addEventListener('submit',e=>{
  e.preventDefault();
  syncProcedureProviderInputsFromDom();
  updateForm();
  if(!validateProcedureAndGuide()){
    return;
  }
  const visibleDoctorSource = getSelectedOptionValue('doctorSource');
  const visibleDoctorId = getSelectedOptionValue('doctorId');
  const patientRecipient = savePatientRecipientFromInputs();
  state.doctorSource = visibleDoctorSource;
  state.doctorId = visibleDoctorId;
  const amountEl=document.getElementById('amount');
  const whenEl=document.getElementById('when');
  const doctorNameEl=document.getElementById('doctorName');
  const doctorStateEl=document.getElementById('doctorState');
  const doctorWhatsAppEl=document.getElementById('doctorWhatsApp');
  const doctorPrefixEl=document.getElementById('doctorPrefix');
  const selectedDoctor=doctorDirectory.find(d=>d.id===state.doctorId);
  const procedureAmount = hasMultipleProceduresSelected() ? totalProcedureCost() : parseMoney(amountEl.value);
  const procedureData={
    forWhom:state.forWhom,
    patientRecipient:patientRecipient,
    isForApplicant:patientRecipient.isForApplicant,
    borrowerName:patientRecipient.borrowerName,
    patientName:patientRecipient.patientName,
    patientRelationship:patientRecipient.relationship,
    patientRelationshipDetail:patientRecipient.relationshipDetail || patientRecipient.relationshipOther || '',
    creditHolder:'applicant',
    specialties:selectedSpecialtyLabels(),
    procedures:selectedProcedureLabels(),
    procedureProviders:collectProcedureProviderData(),
    procedureCosts: hasMultipleProceduresSelected()? {...ensureProcedureCosts()} : {},
    specialty:selectedSpecialtyLabels().join(', '),
    procedure:selectedProcedureValue(),
    amount: procedureAmount,
    when:whenEl.value,
    doctorSource:state.doctorSource,
    doctorId:state.doctorId||'',
    doctorName:state.doctorSource==='directorio'?(selectedDoctor?.displayName||selectedDoctor?.name||'Directorio Pulzzo'):(doctorNameEl.value||''),
    doctorPrefix:doctorPrefixEl.value||'',
    doctorState:state.doctorSource==='directorio'?(selectedDoctor?.state||''):(doctorStateEl.value||''),
    doctorWhatsApp:state.doctorSource==='directorio'?(selectedDoctor?.visibleContactValue||selectedDoctor?.whatsapp||''):formatMxPhone(doctorWhatsAppEl.value||''),
    doctorInstagram:state.doctorSource==='directorio'?(selectedDoctor?.instagram||''):''
  };
  state.procedure=procedureData; state.procedureDone=true; renderEstimate(); showView('estimacion'); saveState();
});
function renderEstimate(){
  const p=state.procedure||{amount:0};
  if(!state.selectedTerm) state.selectedTerm=p.termMonths||'';
  const selectedDoctor=doctorDirectory.find(d=>d.id===p.doctorId);
  const whatsappUrl=selectedDoctor?.whatsappUrl || whatsappLinkFromPhone(selectedDoctor?.visibleContactValue || p.doctorWhatsApp);
  const instagramUrl=selectedDoctor?.instagramUrl || instagramLinkFromHandle(p.doctorInstagram);
  const providerProcedures=p.procedureProviders?.procedures||[];
  const isMultiProcedure=Array.isArray(providerProcedures) && providerProcedures.length>1;
  const titleEl=document.querySelector('#view-estimacion .module-body h2');
  const subtitleEl=document.querySelector('#view-estimacion .module-body h2 + p');
  if(titleEl) titleEl.textContent='Estas son tus opciones estimadas';
  if(subtitleEl) subtitleEl.textContent=isMultiProcedure?'Esta estimación se calcula con base en el monto total capturado. La oferta final dependerá de la validación de identidad, ingresos, historial crediticio y confirmación de cada procedimiento.':'Simulación ilustrativa con los mismos factores de costo total de la calculadora. No son tasas comerciales aprobadas. La oferta definitiva depende de las validaciones correspondientes.';
  const doctorCard=`<div class="summary-item"><small>Doctor, clínica u hospital</small><strong>${escapeHtml(p.doctorSource==='propio'?((p.doctorPrefix||'')+' '+(p.doctorName||'Propio')).trim():p.doctorSource==='directorio'?(p.doctorName||'Directorio Pulzzo'):'Pendiente')}</strong>${p.doctorWhatsApp?`<small><a href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer">Teléfono y/o WhatsApp ${escapeHtml(p.doctorWhatsApp)}</a></small>`:''}${p.doctorInstagram?`<small><a href="${escapeHtml(instagramUrl)}" target="_blank" rel="noopener noreferrer">Instagram ${escapeHtml(p.doctorInstagram)}</a></small>`:''}</div>`;
  const providerModeLabel=p.procedureProviders?.mode==='same'?'Mismo doctor, clínica u hospital para todo':p.procedureProviders?.mode==='different'?'Definidos por procedimiento':p.procedureProviders?.mode==='unknown'?'Pendientes de confirmar':'Pendiente';
  const summaryHtml=isMultiProcedure
    ? `<div class="summary-item"><small>Monto solicitado</small><strong>${money(p.amount)}</strong></div><div class="summary-item"><small>Procedimientos incluidos</small><strong>${escapeHtml((p.procedures||[]).join(', ')||p.procedure||'No capturados')}</strong></div><div class="summary-item"><small>Especialidad</small><strong>${escapeHtml(p.specialty||'No capturada')}</strong></div><div class="summary-item"><small>Atención médica</small><strong>${providerModeLabel}</strong></div>${renderProcedureProviderSummary(p.procedureProviders)}`
    : `<div class="summary-item"><small>Monto solicitado</small><strong>${money(p.amount)}</strong></div><div class="summary-item"><small>Procedimiento</small><strong>${escapeHtml(p.procedure||'No capturado')}</strong></div><div class="summary-item"><small>Especialidad</small><strong>${escapeHtml(p.specialty||'No capturada')}</strong></div>${doctorCard}`;
  document.getElementById('estimate-summary').innerHTML=summaryHtml;
  const plans=Object.entries(PulzzoPatientDemo.costFactorsFlat).map(([term,factor])=>({term:Number(term),factor}));
  document.getElementById('estimate-grid').innerHTML=plans.map(pl=>{
    const monthly=(p.amount*(1+pl.factor))/pl.term;
    const selected=String(state.selectedTerm)===String(pl.term);
    return `<button type="button" class="estimate-card estimate-card-term-first ${selected?'selected':''} ui-choice" onclick="selectTerm(${pl.term}, ${monthly.toFixed(2)}, ${pl.factor})" aria-pressed="${selected}"><h3>${pl.term} meses</h3><p>${PulzzoPatientDemo.money(monthly)} de pago mensual estimado</p></button>`;
  }).join('');
  updateEstimateButton();
}
function selectTerm(term, monthly, factor){
  const quote=PulzzoPatientDemo.quote(state.procedure?.amount,term);
  if(!quote) return;
  state.selectedTerm=quote.termMonths;
  state.selectedMonthly=quote.monthly;
  state.selectedFactor=quote.factor;
  if(state.procedure) state.procedure.termMonths=quote.termMonths;
  renderEstimate();
  saveState();
}
function updateEstimateButton(){
  const btn=document.getElementById('save-estimate-btn');
  if(btn) btn.dataset.ready=state.selectedTerm?'true':'false';
}
function saveEstimate(){
  if(PulzzoPatientDemo.patientSubmitted(state))return;

  if(!state.selectedTerm){
    showValidationGuide('estimacion','Selecciona un plazo para continuar.',document.getElementById('estimate-grid'));
    updateEstimateButton();
    return;
  }
  selectTerm(state.selectedTerm);
  state.estimateDone=true;
  saveState();
  showView('identidad')
}
document.getElementById('back-home')?.addEventListener('click',e=>{e.preventDefault();if(isSharedPatientCapture()){returnToPatientReview();return;}window.location.href='../../index.html';});

function goBackFromStart(){ if(isSharedPatientCapture()){returnToPatientReview();return;} if(window.history.length>1){ window.history.back(); } else { window.location.href='../../index.html'; } }
function updateTimeline(active){
  if(isSharedPatientCapture())document.querySelectorAll('[data-shared-patient-view]').forEach(button=>{
    const current=button.dataset.sharedPatientView===active;
    button.classList.toggle('active',current);
    if(current)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
  });
  const order=['geolocalizacion','procedimiento','estimacion','identidad','ingresos','documentos','autorizacion'];
  const idx=order.indexOf(active);
  document.querySelectorAll('#flowTimeline > span[data-step]').forEach(el=>{
    const step=el.dataset.step;
    const sidx=order.indexOf(step);
    el.classList.toggle('active',step===active);
    el.classList.toggle('done',idx>=0 && sidx<idx);
  });
}
function clearValidationAccessibility(el){
  if(!el?.dataset?.uxErrorId)return;
  const remaining=String(el.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==el.dataset.uxErrorId);
  if(remaining.length)el.setAttribute('aria-describedby',remaining.join(' '));else el.removeAttribute('aria-describedby');
  if(el.dataset.uxPreviousInvalid)el.setAttribute('aria-invalid',el.dataset.uxPreviousInvalid);else el.removeAttribute('aria-invalid');
  delete el.dataset.uxErrorId;delete el.dataset.uxPreviousInvalid;
}
function linkValidationError(el,errorId){
  if(!el)return;
  clearValidationAccessibility(el);
  el.dataset.uxPreviousInvalid=el.getAttribute('aria-invalid')||'';
  el.dataset.uxErrorId=errorId;
  el.setAttribute('aria-invalid','true');
  const described=String(el.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);
  el.setAttribute('aria-describedby',[...new Set([...described,errorId])].join(' '));
}
function clearMissingMarks(scope=document){
  scope.querySelectorAll('[data-ux-error-id]').forEach(clearValidationAccessibility);
  scope.querySelectorAll('.ux-missing').forEach(el=>el.classList.remove('ux-missing'));
  scope.querySelectorAll('.validation-guide').forEach(el=>el.classList.add('hidden'));
}
function showValidationGuide(viewName,message,target){
  const view=document.getElementById('view-'+viewName) || document;
  clearMissingMarks(view);
  view.querySelectorAll('.ux-error-msg').forEach(el=>el.remove());
  let guide=view.querySelector('.validation-guide');
  if(!guide){
    guide=document.createElement('div');
    guide.className='toast err validation-guide';
    const actions=view.querySelector('.actions');
    if(actions) actions.parentNode.insertBefore(guide,actions);
    else view.appendChild(guide);
  }
  guide.id=guide.id||'validation-guide-'+String(viewName||'general').replace(/[^a-z0-9_-]/gi,'-');
  guide.setAttribute('role','alert');guide.setAttribute('aria-live','assertive');guide.setAttribute('aria-atomic','true');
  guide.textContent=message;
  guide.classList.remove('hidden');
  if(target){
    target.classList.add('ux-missing');
    const wrap=target.closest?.('.field,.option,.capture-card,.upload-card,.estimate-card,.auth-check,.reference-card,.payment-config,.procedure-provider-row,.procedure-provider-field,.procedure-cost-row,.procedure-provider-card');
    if(wrap) wrap.classList.add('ux-missing');
    const inlineTarget=(target.matches && target.matches('input,select,textarea,[role="radiogroup"]'))?target:(target.querySelector&&target.querySelector('input,select,textarea,[role="radiogroup"]'));
    const errorHost=inlineTarget?.closest('.field,.procedure-provider-field,.procedure-cost-row,.reference-card,.payment-config') || wrap || target;
    if(errorHost && !errorHost.querySelector('.ux-error-msg')){
      const err=document.createElement('div');
      err.className='ux-error-msg';
      err.id=guide.id+'-field-error';
      err.textContent=message;
      errorHost.appendChild(err);
      linkValidationError(inlineTarget||target,err.id);
    }
    target.scrollIntoView({behavior:'smooth',block:'center'});
    const input=target.matches('input,select,textarea,button,[role="radio"]')?target:target.querySelector('input,select,textarea,button,[role="radio"][tabindex="0"]');
    setTimeout(()=>{try{input&&input.focus&&input.focus({preventScroll:true});}catch(e){}},350);
  } else {
    guide.scrollIntoView({behavior:'smooth',block:'center'});
  }
}

function clearFieldValidationState(el){
  if(!el) return;
  clearValidationAccessibility(el);
  el.classList.remove('ux-missing');
  const wrap=el.closest('.field,.procedure-provider-field,.procedure-cost-row,.reference-card,.payment-config,.option,.capture-card,.upload-card,.estimate-card');
  if(wrap){
    wrap.classList.remove('ux-missing');
    wrap.querySelectorAll('[data-ux-error-id]').forEach(clearValidationAccessibility);
    wrap.querySelector('.ux-error-msg')?.remove();
  }
}
document.addEventListener('input',e=>{ if(e.target?.matches?.('input,textarea')) clearFieldValidationState(e.target); });
document.addEventListener('change',e=>{ if(e.target?.matches?.('select,input,textarea')) clearFieldValidationState(e.target); });

function isUxVisible(el){
  if(!el || el.disabled || el.type==='hidden') return false;
  let node=el;
  while(node && node!==document.body){
    const cs=getComputedStyle(node);
    if(cs.display==='none' || cs.visibility==='hidden') return false;
    if(node.classList && node.classList.contains('hidden')) return false;
    node=node.parentElement;
  }
  return true;
}
function requiredFieldEmpty(el){
  if(!isUxVisible(el)) return false;
  const tag=(el.tagName||'').toLowerCase();
  const type=(el.type||'').toLowerCase();
  if(type==='checkbox') return !el.checked;
  if(type==='radio'){
    const group=el.name ? document.querySelectorAll(`input[type="radio"][name="${CSS.escape(el.name)}"]`) : [el];
    return !Array.from(group).some(r=>r.checked);
  }
  const val=String(el.value||'').trim();
  if(!val) return true;
  return false;
}
function firstRequiredFieldMissingIn(viewName){
  const view=document.getElementById('view-'+viewName) || document;
  const controls=[];
  view.querySelectorAll('input[required],select[required],textarea[required]').forEach(el=>controls.push(el));
  view.querySelectorAll('label').forEach(label=>{
    const hasReq=label.querySelector('.req') || /\*/.test(label.textContent||'');
    if(!hasReq) return;
    let el=null;
    const id=label.getAttribute('for');
    if(id) el=document.getElementById(id);
    if(!el) el=label.closest('.field,.procedure-provider-field,.procedure-cost-row')?.querySelector('input,select,textarea');
    if(el && !controls.includes(el)) controls.push(el);
  });
  for(const el of controls){
    if(requiredFieldEmpty(el)) return {target:el,msg:'Completa este campo obligatorio para continuar.'};
  }
  return null;
}

function procedureFirstMissing(){
  const amount=document.getElementById('amount');
  const when=document.getElementById('when');
  const source=getSelectedOptionValue('doctorSource');
  const forWhom=getPatientRecipientMode();
  if(forWhom) state.forWhom=forWhom;
  if(!forWhom) return {target:document.querySelector('[data-name="forWhom"]'),msg:'Selecciona si el procedimiento es para ti, para alguien más o si aún no lo sabes.'};
  const patientMissing=patientRecipientFirstMissing(); if(patientMissing) return patientMissing;
  if(!state.specialties.length) return {target:document.getElementById('specialtyMulti'),msg:'Selecciona al menos una especialidad médica.'};
  if(hasOtherSpecialtySelected() && !document.getElementById('otherSpecialty')?.value.trim()) return {target:document.getElementById('otherSpecialty'),msg:'Escribe cuál es la otra especialidad médica.'};
  if(!selectedProcedureValue()) return {target:document.getElementById('procedureMulti'),msg:'Selecciona al menos un procedimiento o postoperatorio.'};
  if(hasOtherProcedureSelected() && !document.getElementById('otherProcedure')?.value.trim()) return {target:document.getElementById('otherProcedure'),msg:'Escribe cuál es el otro procedimiento o postoperatorio.'};
  if(!hasMultipleProceduresSelected() && parseMoney(amount?.value) < 5000) return {target:amount,msg:'Ingresa el costo de tu procedimiento médico.'};
  if(!when?.value) return {target:when,msg:'Selecciona cuándo quieres realizarlo.'};
  if(!source) return {target:document.querySelector('[data-name="doctorSource"]'),msg:'Selecciona con quién te quieres atender.'};
  if(source==='directorio' && !getSelectedOptionValue('doctorId')) return {target:document.querySelector('[data-name="doctorId"]'),msg:'Elige un doctor, clínica u hospital Pulzzo o cambia la opción.'};
  if(source==='propio'){
    if(!document.getElementById('doctorName')?.value.trim()) return {target:document.getElementById('doctorName'),msg:'Escribe el nombre del doctor, clínica u hospital.'};
    if(!document.getElementById('doctorState')?.value) return {target:document.getElementById('doctorState'),msg:'Selecciona el estado de la República.'};
    if(String(document.getElementById('doctorWhatsApp')?.value||'').replace(/\D/g,'').length !== 10) return {target:document.getElementById('doctorWhatsApp'),msg:'El teléfono y/o WhatsApp debe tener 10 dígitos.'};
  }
  return null;
}
function validateProcedureAndGuide(){
  syncProcedureProviderInputsFromDom();
  updateForm();
  syncProcedureProviderInputsFromDom();
  const missing=procedureFirstMissing() || getProcedureProviderFirstMissing() || firstRequiredFieldMissingIn('procedimiento');
  if(missing){showValidationGuide('procedimiento',missing.msg,missing.target);return false;}
  if(hasMultipleProceduresSelected() && totalProcedureCost()<5000){
    const target=document.querySelector('[data-procedure-cost]')||document.getElementById('procedure-provider-card');
    showValidationGuide('procedimiento','Captura costos válidos por procedimiento para calcular el monto solicitado.',target);
    return false;
  }
  clearMissingMarks(document.getElementById('view-procedimiento'));
  return true;
}
function identityDocsFirstMissing(){
  const labels={ineFront:'INE frente',ineBack:'INE reverso',selfieVideo:'video selfie',proofAddress:'comprobante de domicilio'};
  const order=['ineFront','ineBack','selfieVideo','proofAddress'];
  for(const key of order){
    if(isSharedPatientCapture()&&getPatientPortalContext().isAssistant&&isPersonalIdentityDocument(key))continue;
    if(!patientIdentityFileComplete(key))return {target:document.querySelector(`[data-doc="${key}"]`),msg:`Completa ${labels[key]} para continuar.`};
  }
  return null;
}
function identityReviewFirstMissing(){
  const ids=['nameFirst','namePaternal','ocrCurp','ocrRfc','ocrHomoclave','addressStreet','addressExterior','addressZip','addressColony','addressCity','addressState','housingStatus'];
  for(const id of ids){
    const el=document.getElementById(id);
    if(!String(el?.value||'').trim()) return {target:el,msg:'Completa los campos obligatorios para continuar.'};
  }
  const housing=document.getElementById('housingStatus')?.value||'';
  if(['Pago renta','Pago hipoteca'].includes(housing) && !String(document.getElementById('housingPayment')?.value||'').trim()) return {target:document.getElementById('housingPayment'),msg:'Indica cuánto pagas al mes para continuar.'};
  return null;
}
function incomeFirstMissing(){
  if(!getSelectedOptionValue('incomeType')) return {target:document.getElementById('income-options'),msg:'Selecciona tu tipo de ingreso para continuar.'};
  if(!parseMoney(document.getElementById('incomeMonthly')?.value)) return {target:document.getElementById('incomeMonthly'),msg:'Ingresa tus ingresos mensuales estimados.'};
  if(!parseMoney(document.getElementById('comfortablePayment')?.value)) return {target:document.getElementById('comfortablePayment'),msg:'Indica qué pago mensual se ajusta mejor a tu presupuesto.'};
  return null;
}
function docsFirstMissing(){
  const reqs=getRequiredDocumentRequirements();
  for(const req of reqs){
    if(req.type==='choice' && !state[req.stateKey]) return {target:document.querySelector(`[data-doc-choice-block="${req.stateKey}"]`),msg:req.msg};
    if(req.type==='field'){ const val=String(document.getElementById(req.id)?.value||'').trim(); if(!val) return {target:document.getElementById(req.id),msg:req.msg}; if(req.id==='ciecPassword' && val.length!==8) return {target:document.getElementById(req.id),msg:'La contraseña del SAT debe tener 8 caracteres.'}; }
    if(req.type==='files' && (documentUploads[req.key]||[]).length<req.min) return {target:document.querySelector(`[data-doc-card="${req.key}"]`),msg:req.msg};
  }
  return null;
}

function identityDocsReady(){
  const required=['ineFront','ineBack','proofAddress','selfieVideo'];
  return required.every(patientIdentityFileComplete);
}
function showIdentitySubstep(step){
  const docs=document.getElementById('identityDocsStep');
  const review=document.getElementById('identityReviewStep');
  const useReview=step==='review';
  docs?.classList.toggle('hidden',useReview);
  review?.classList.toggle('hidden',!useReview);
  state.identitySubstep=useReview?'review':'docs';
  updateIdentityDocsButton();
  updateIdentityButton();
}
function updateIdentityDocsButton(){
  const ready=identityDocsReady();
  const btn=document.getElementById('identityDocsContinue');
  if(btn) btn.dataset.ready=ready?'true':'false';
  if(ready) document.getElementById('identityDocsError')?.classList.add('hidden');
}
function initIdentityFlow(){
  if(!state.identityFiles) state.identityFiles={};
  const docs={
    ineFront:{input:'ineFrontInput',preview:'ineFrontPreview',status:'ineFrontStatus',label:'INE frente'},
    ineBack:{input:'ineBackInput',preview:'ineBackPreview',status:'ineBackStatus',label:'INE reverso'},
    proofAddress:{input:'proofAddressInput',preview:'proofAddressPreview',status:'proofAddressStatus',label:'Comprobante de domicilio'},
    selfieVideo:{input:'selfieVideoInput',preview:'selfieVideoPreview',status:'selfieVideoStatus',label:'Video selfie'}
  };
  document.querySelectorAll('.attach-btn').forEach(btn=>{
    btn.addEventListener('click',()=>document.getElementById(btn.dataset.input)?.click());
  });
  document.querySelectorAll('.camera-open').forEach(btn=>{
    btn.addEventListener('click',()=>openCamera(btn.dataset.doc, btn.dataset.mode, btn.dataset.facing));
  });
  Object.entries(docs).forEach(([key,cfg])=>{
    const input=document.getElementById(cfg.input);
    input?.addEventListener('change',()=>{
      const file=input.files&&input.files[0];
      if(!file) return;
      markIdentityFile(key,file);
    });
  });
  const proofAddressCameraInput=document.getElementById('proofAddressCameraInput');
  proofAddressCameraInput?.addEventListener('change',()=>{
    const file=proofAddressCameraInput.files&&proofAddressCameraInput.files[0];
    if(!file) return;
    markIdentityFile('proofAddress',file);
  });
  ['nameFirst','nameSecond','namePaternal','nameMaternal','ocrCurp','ocrRfc','ocrHomoclave','housingStatus','housingPayment','addressStreet','addressExterior','addressInterior','addressZip','addressColony','addressCity','addressState'].forEach(id=>{
    const el=document.getElementById(id); if(el){ el.addEventListener('input',updateIdentityButton); el.addEventListener('change',updateIdentityButton); }
  });
  document.getElementById('editNameBtn')?.addEventListener('click',()=>{document.getElementById('nameEditPanel')?.classList.toggle('hidden');});
  updateNameReviewDisplays();
  document.getElementById('housingStatus')?.addEventListener('change',toggleHousingPaymentField);
  document.getElementById('housingPayment')?.addEventListener('blur',()=>{const el=document.getElementById('housingPayment'); if(el) formatMoneyInput(el);});
  document.getElementById('identityDocsContinue')?.addEventListener('click',()=>{
    const missing=identityDocsFirstMissing() || firstRequiredFieldMissingIn('identidad');
    if(missing){
      const msg=document.getElementById('identityDocsError'); if(msg){msg.textContent=missing.msg; msg.classList.remove('hidden');}
      showValidationGuide('identidad',missing.msg,missing.target);
      return;
    }
    showIdentitySubstep('review');
    window.scrollTo(0,0);
  });
  document.getElementById('identityBackDocs')?.addEventListener('click',()=>{
    showIdentitySubstep('docs');
    window.scrollTo(0,0);
  });
  toggleHousingPaymentField();
  document.getElementById('identityContinue')?.addEventListener('click',()=>{
    const missing=identityReviewFirstMissing() || firstRequiredFieldMissingIn('identidad');
    if(missing){
      const msg=document.getElementById('identityError'); if(msg){msg.textContent=missing.msg; msg.classList.remove('hidden');}
      showValidationGuide('identidad',missing.msg,missing.target);
      return;
    }
    state.identityDone=isSharedPatientCapture()?identityDocsReady():true;
    const rfcBase=(document.getElementById('ocrRfc')?.value||'').trim().toUpperCase();
    const homoclave=(document.getElementById('ocrHomoclave')?.value||'').trim().toUpperCase();
    state.identity={
      name:getFinalIdentityName(),
      nameParts:getEditedNameParts(),
      registeredName:getRegisteredFullName(),
      detectedName:state.identityDetectedName || getRegisteredFullName(),
      curp:(document.getElementById('ocrCurp')?.value||'').toUpperCase(),
      rfc:(rfcBase+homoclave).slice(0,13),
      rfcBase,
      homoclave,
      housingStatus:document.getElementById('housingStatus')?.value||'',
      housingPayment:document.getElementById('housingPayment')?.value||'',
      address:{
        street:document.getElementById('addressStreet')?.value||'',
        exterior:document.getElementById('addressExterior')?.value||'',
        interior:document.getElementById('addressInterior')?.value||'',
        zip:document.getElementById('addressZip')?.value||'',
        colony:document.getElementById('addressColony')?.value||'',
        city:document.getElementById('addressCity')?.value||'',
        state:document.getElementById('addressState')?.value||''
      }
    };
    state.identitySubstep='review';
    saveState();
    showView('ingresos');
  });
  updateIdentityButton();
}
function getIdentityConfig(key){
  return {
    ineFront:{preview:'ineFrontPreview',status:'ineFrontStatus',label:'INE frente'},
    ineBack:{preview:'ineBackPreview',status:'ineBackStatus',label:'INE reverso'},
    proofAddress:{preview:'proofAddressPreview',status:'proofAddressStatus',label:'Comprobante de domicilio'},
    selfieVideo:{preview:'selfieVideoPreview',status:'selfieVideoStatus',label:'Video selfie'}
  }[key];
}
function formatFileSize(bytes){
  if(!bytes) return '';
  const mb=bytes/1024/1024;
  return mb>=1 ? mb.toFixed(1)+' MB' : Math.max(1,Math.round(bytes/1024))+' KB';
}
function renderDocumentPreview(preview,file,url,cfg){
  const safeName=(file.name||cfg.label).replace(/[<>]/g,'');
  const meta=[file.type||'Archivo', formatFileSize(file.size)].filter(Boolean).join(' · ');
  const docId=registerUploadedDocument(file,url,file.name||cfg.label||'Documento');
  preview.innerHTML=`<div class="doc-preview-card"><div class="doc-preview-main"><div class="doc-preview-icon">📄</div><div style="min-width:0"><div class="doc-preview-name">${safeName}</div><div class="doc-preview-meta">${meta}</div></div></div><button class="doc-preview-btn ui-action-secondary" type="button" data-open-uploaded-doc="${docId}">Ver documento</button></div>`;
}
function markIdentityFile(key,file){
  if(!requirePatientIdentityCapture(key))return;
  if(isSharedPatientCapture() && !file?.evidenceId){
    return readSharedPatientFiles('identity:'+key,[file],()=>state.identityFiles?.[key]?[state.identityFiles[key]]:[],files=>markIdentityFile(key,files[0]));
  }
  const cfg=getIdentityConfig(key); if(!cfg) return;
  if(identityUploads[key]?.__pulzzoUrl) URL.revokeObjectURL(identityUploads[key].__pulzzoUrl);
  state.identityFiles[key]={...(isSharedPatientCapture()?window.PulzzoPatientOnboarding.metadata(file):{}),name:file.name,type:file.type,size:file.size,updatedAt:new Date().toISOString(),reviewStatus:'en_revision',canRepeat:true};
  identityUploads[key]=file;
  const preview=document.getElementById(cfg.preview);
  const url=getFileUrl(file);
  if(isSharedPatientCapture())clearSharedPatientIdentityPreview(key);
  else if(key==='proofAddress') renderDocumentPreview(preview,file,url,cfg);
  else if(file.type.startsWith('image/')) preview.innerHTML=`<img src="${url}" alt="${cfg.label}">`;
  else if(file.type.startsWith('video/')) preview.innerHTML=`<video src="${url}" controls playsinline></video>`;
  else renderDocumentPreview(preview,file,url,cfg);
  if(!isSharedPatientCapture())preview.insertAdjacentHTML('beforeend',`<button type="button" class="doc-action danger ui-action-danger" data-remove-identity="${key}">Quitar archivo</button>`);
  preview.classList.add('active');
  document.querySelector(`[data-doc="${key}"]`)?.classList.add('ready');
  const status=document.getElementById(cfg.status); status.textContent='Listo'; status.classList.add('ready');
  prefillIdentityDemo(key);
  saveState();
  if(isSharedPatientCapture())renderSharedPatientIdentityPreview(key,state.identityFiles[key]);
  syncSharedPersonalIdentityStatus();
  updateIdentityDocsButton();
  updateIdentityButton();
}
function removeIdentityUpload(key){
  if(!requirePatientIdentityCapture(key))return;
  if(isSharedPatientCapture())clearSharedPatientIdentityPreview(key);
  if(isSharedPatientCapture()){assertApplicationFresh();sharedPatientFileOperations.set('identity:'+key,Symbol());}
  if(PulzzoPatientDemo.patientSubmitted(state))return;

  const cfg=getIdentityConfig(key); if(!cfg) return;
  const file=identityUploads[key]; if(file?.__pulzzoUrl) URL.revokeObjectURL(file.__pulzzoUrl);
  delete identityUploads[key]; delete state.identityFiles[key];
  state.identityDone=false;state.identitySubstep='docs';state.applicationSubmitted=false;
  const preview=document.getElementById(cfg.preview); if(preview){preview.innerHTML='';preview.classList.remove('active');}
  const status=document.getElementById(cfg.status); if(status){status.textContent='Pendiente';status.classList.remove('ready');}
  document.querySelector(`[data-doc="${key}"]`)?.classList.remove('ready');
  saveState();
  if(isSharedPatientCapture()){syncSharedPersonalIdentityStatus();restoreSharedPatientIdentityPreviews();}
  updateIdentityDocsButton(); updateIdentityButton();
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-remove-identity]');if(button)removeIdentityUpload(button.dataset.removeIdentity);});
function prefillIdentityDemo(key){
  if(key==='ineFront'){
    const fullName=getRegisteredFullName();
    state.identityDetectedName=fullName;
    updateNameReviewDisplays();
    if(!document.getElementById('ocrCurp')?.value) document.getElementById('ocrCurp').value='CAPA000101MDFXXX00';
    if(!document.getElementById('ocrRfc')?.value) document.getElementById('ocrRfc').value='CAPA000101';
    // v47: homoclave no debe venir prellenada; el cliente la captura manualmente.
  }
  if(key==='proofAddress'){
    if(!document.getElementById('addressStreet')?.value) document.getElementById('addressStreet').value='Calle ejemplo';
    if(!document.getElementById('addressExterior')?.value) document.getElementById('addressExterior').value='123';
    if(!document.getElementById('addressInterior')?.value) document.getElementById('addressInterior').value='S/N';
    if(!document.getElementById('addressZip')?.value) document.getElementById('addressZip').value='01000';
    if(!document.getElementById('addressColony')?.value) document.getElementById('addressColony').value='Colonia ejemplo';
    if(!document.getElementById('addressCity')?.value) document.getElementById('addressCity').value='Ciudad de México';
    if(!document.getElementById('addressState')?.value) document.getElementById('addressState').value='Ciudad de México';
  }
}
let cameraStream=null, cameraTarget=null, cameraMode='photo', recorder=null, chunks=[], recordTimer=null, recordStartedAt=0;
let sharedPatientCameraCapture=null;
function sharedPatientCameraIsCurrent(capture){
  if(!isSharedPatientCapture())return true;
  if(!capture||capture!==sharedPatientCameraCapture||capture.context!==getPatientPortalContext()||capture.route!==window.location.href||capture.view!==state.lastView)return false;
  try{capture.context.assertFresh();return capture.context.canEdit()&&canCapturePatientIdentity(capture.target);}catch(error){return false;}
}
async function openCamera(target,mode='photo',facing='environment'){
  if(!requirePatientIdentityCapture(target))return;
  if(isSharedPatientCapture()){getPatientPortalContext().assertFresh();if(!getPatientPortalContext().canEdit())return;}
  cameraTarget=target; cameraMode=mode; chunks=[];
  const modal=document.getElementById('cameraModal'), video=document.getElementById('cameraVideo'), err=document.getElementById('cameraError');
  document.getElementById('cameraTitle').textContent=mode==='video'?'Grabar video selfie':'Tomar foto';
  document.getElementById('cameraCapture').textContent=mode==='video'?'Iniciar grabación':'Capturar foto';
  document.getElementById('cameraCapture').disabled=false;
  const instructionText=mode==='video'?'Prepárate. La grabación dura 10 segundos.':'Asegúrate de que el documento esté completo, enfocado y sin reflejos.';
  document.getElementById('cameraHelp').textContent=mode==='video'?'Sigue las instrucciones que aparecerán arriba del óvalo durante la grabación.':'Asegúrate de que el documento esté completo, enfocado y sin reflejos.';
  document.getElementById('cameraInstruction').textContent=instructionText;
  document.getElementById('recordingText').textContent=mode==='video'?'Listo para grabar 10 segundos':'';
  document.getElementById('recordingBar').style.width='0%';
  err.classList.remove('active'); modal.classList.add('active'); modal.classList.toggle('video-mode', mode==='video'); modal.setAttribute('aria-hidden','false');
  try{
    stopCamera();
    const capture=isSharedPatientCapture()?{context:getPatientPortalContext(),route:window.location.href,view:state.lastView,target}:null;
    sharedPatientCameraCapture=capture;
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:facing}, audio:mode==='video'});
    if(capture&&!sharedPatientCameraIsCurrent(capture)){stream.getTracks().forEach(track=>track.stop());return;}
    cameraStream=stream;video.srcObject=cameraStream;
  }catch(e){
    err.classList.add('active');
  }
}
function stopCamera(){
  if(isSharedPatientCapture()){sharedPatientCameraCapture=null;if(recorder)recorder.onstop=null;}
  if(recordTimer){ clearInterval(recordTimer); recordTimer=null; }
  if(recorder && recorder.state==='recording') recorder.stop();
  if(cameraStream){ cameraStream.getTracks().forEach(t=>t.stop()); cameraStream=null; }
  const video=document.getElementById('cameraVideo'); if(video) video.srcObject=null;
}
function closeCamera(){stopCamera(); const modal=document.getElementById('cameraModal'); modal.classList.remove('active'); modal.classList.remove('video-mode'); modal.setAttribute('aria-hidden','true'); const btn=document.getElementById('cameraCapture'); if(btn){btn.disabled=false; btn.textContent='Capturar';}}
function dataURLtoFile(dataurl, filename){
  const arr=dataurl.split(','), mime=arr[0].match(/:(.*?);/)[1], bstr=atob(arr[1]); let n=bstr.length; const u8arr=new Uint8Array(n);
  while(n--) u8arr[n]=bstr.charCodeAt(n);
  return new File([u8arr], filename, {type:mime});
}
function captureCamera(){
  if(isSharedPatientCapture()&&!sharedPatientCameraIsCurrent(sharedPatientCameraCapture)){stopCamera();return;}
  if(!requirePatientIdentityCapture(cameraTarget))return;
  const video=document.getElementById('cameraVideo');
  if(!cameraStream || !cameraTarget) return;
  if(cameraMode==='photo'){
    const canvas=document.createElement('canvas'); canvas.width=video.videoWidth||1280; canvas.height=video.videoHeight||720;
    canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
    const isDocumentPhoto=String(cameraTarget||'').startsWith('document:');
    const documentKey=isDocumentPhoto ? String(cameraTarget).split(':')[1] : '';
    const fileName=isDocumentPhoto ? `${documentKey || 'documento'}-${Date.now()}.jpg` : cameraTarget+'.jpg';
    const file=dataURLtoFile(canvas.toDataURL('image/jpeg',.92), fileName);
    if(isDocumentPhoto){
      handleDocumentUpload(documentKey,[file]);
      closeCamera();
      return;
    }
    markIdentityFile(cameraTarget,file); closeCamera(); return;
  }
  const btn=document.getElementById('cameraCapture');
  if(!recorder || recorder.state==='inactive'){
    chunks=[]; recorder=new MediaRecorder(cameraStream,{mimeType:MediaRecorder.isTypeSupported('video/webm')?'video/webm':''});
    recorder.ondataavailable=e=>{ if(e.data.size) chunks.push(e.data); };
    const capture=sharedPatientCameraCapture,target=cameraTarget;
    recorder.onstop=()=>{if(isSharedPatientCapture()&&!sharedPatientCameraIsCurrent(capture)){stopCamera();return;}const blob=new Blob(chunks,{type:'video/webm'});const file=new File([blob], 'video-selfie.webm', {type:'video/webm'});markIdentityFile(target,file);closeCamera();};
    recorder.start();
    recordStartedAt=Date.now();
    btn.disabled=true;
    btn.textContent='Grabando 10s';
    const text=document.getElementById('recordingText');
    const bar=document.getElementById('recordingBar');
    const duration=10000;
    const instruction=document.getElementById('cameraInstruction');
    const selfieSteps=[
      {until:3000, label:'Di tu nombre completo.'},
      {until:6500, label:'Mueve la cabeza lentamente a la izquierda.'},
      {until:9500, label:'Mueve la cabeza lentamente a la derecha.'},
      {until:10000, label:'Listo. Mantente de frente mientras guardamos.'}
    ];
    recordTimer=setInterval(()=>{
      const elapsed=Date.now()-recordStartedAt;
      const remaining=Math.max(0, Math.ceil((duration-elapsed)/1000));
      const step=selfieSteps.find(s=>elapsed<s.until) || selfieSteps[selfieSteps.length-1];
      if(instruction) instruction.textContent=step.label;
      text.textContent=remaining>0 ? `Grabando... ${remaining}s restantes` : 'Guardando video...';
      bar.style.width=Math.min(100,(elapsed/duration)*100)+'%';
      if(elapsed>=duration){
        clearInterval(recordTimer); recordTimer=null;
        if(recorder && recorder.state==='recording') recorder.stop();
      }
    },120);
  }
}
document.getElementById('cameraClose')?.addEventListener('click',closeCamera);
document.getElementById('cameraCancel')?.addEventListener('click',closeCamera);
document.getElementById('cameraCapture')?.addEventListener('click',captureCamera);
function toggleHousingPaymentField(){
  const status=document.getElementById('housingStatus')?.value||'';
  const field=document.getElementById('housingPaymentField');
  const input=document.getElementById('housingPayment');
  const show=['Pago renta','Pago hipoteca'].includes(status);
  if(field) field.classList.toggle('hidden',!show);
  if(input){
    input.required=show;
    if(!show) input.value='';
  }
  updateIdentityButton();
}

function identityReady(){
  const f=state.identityFiles||{};
  const requiredIds=['nameFirst','namePaternal','ocrCurp','ocrRfc','ocrHomoclave','addressStreet','addressExterior','addressInterior','addressZip','addressColony','addressCity','addressState','housingStatus'];
  const requiredOk=requiredIds.every(id=>String(document.getElementById(id)?.value||'').trim());
  const housing=document.getElementById('housingStatus')?.value||'';
  const needsPayment=['Pago renta','Pago hipoteca'].includes(housing);
  const paymentOk=!needsPayment || String(document.getElementById('housingPayment')?.value||'').trim();
  return !!(identityDocsReady()&&requiredOk&&paymentOk);
}
function updateIdentityButton(){
  const ready=identityReady();
  const btn=document.getElementById('identityContinue'); if(btn) btn.dataset.ready=ready?'true':'false';
  const chip=document.getElementById('identity-status-chip'); if(chip){ chip.textContent=ready?'Listo':'Pendiente'; chip.className='chip '+(ready?'ready':'active'); }
  if(ready) document.getElementById('identityError')?.classList.add('hidden');
}

updateNameReviewDisplays();
function syncIncomeRadioOptions(){
  const options=Array.from(document.querySelectorAll('#income-options .option'));
  options.forEach((option,index)=>{const selected=option.dataset.value===state.incomeType;option.classList.toggle('selected',selected);option.setAttribute('aria-checked',String(selected));option.tabIndex=selected||(!state.incomeType&&index===0)?0:-1;});
}
function handleIncomeRadioKey(event){
  const option=event.target.closest('#income-options .option');if(!option)return;
  const options=Array.from(document.querySelectorAll('#income-options .option'));let next=options.indexOf(option);
  if(['ArrowRight','ArrowDown'].includes(event.key))next=(next+1)%options.length;
  else if(['ArrowLeft','ArrowUp'].includes(event.key))next=(next+options.length-1)%options.length;
  else if(![' ','Enter'].includes(event.key))return;
  event.preventDefault();setSelected('incomeType',options[next].dataset.value);options[next].focus();
}
if(!PulzzoPatientDemo.patientSubmitted(state)){if(state.incomeType==='informal') state.incomeType=''; populateSpecialties(); populateStates(); syncPatientRecipientUI(); syncIncomeRadioOptions();}
document.addEventListener('keydown',handleIncomeRadioKey);
['incomeMonthly','comfortablePayment'].forEach(id=>{const el=document.getElementById(id); if(el){el.addEventListener('blur',()=>formatMoneyInput(el));}});
const documentUploads=Object.fromEntries(['bank','payroll','csf','annualReturns','monthlyReturn','complianceOpinion'].map(key=>[key,(state.documentFiles?.[key]||[]).map(file=>({...file,metadataOnly:!file.evidenceId}))]));
const docsMeta={
  bank:{title:'Estados de cuenta',empty:'Aún no has subido estados de cuenta.',button:'Subir estados de cuenta'},
  payroll:{title:'Recibos de nómina',empty:'Aún no has subido recibos de nómina.',button:'Subir recibos de nómina'},
  csf:{title:'Constancia de situación fiscal',empty:'Aún no has subido constancia de situación fiscal.',button:'Subir CSF'},
  annualReturns:{title:'Declaraciones anuales',empty:'Aún no has subido declaraciones anuales.',button:'Subir declaraciones anuales'},
  monthlyReturn:{title:'Declaración mensual',empty:'Aún no has subido declaración mensual.',button:'Subir declaración mensual'},
  complianceOpinion:{title:'Opinión de cumplimiento',empty:'Aún no has subido opinión de cumplimiento.',button:'Subir opinión de cumplimiento'}
};
function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
function toJsArg(value){return JSON.stringify(String(value||'')).replace(/</g,'\\u003C').replace(/>/g,'\\u003E');}

/* v117: registro temporal de archivos subidos en sesión para abrirlos en el modal existente. */
const pulzzoUploadedDocumentRegistry = window.pulzzoUploadedDocumentRegistry || (window.pulzzoUploadedDocumentRegistry = {});
const identityUploads = window.identityUploads || (window.identityUploads = {});
if(isSharedPatientCapture())Object.assign(identityUploads,state.identityFiles||{});
function registerUploadedDocument(file,url,title){
  const id='doc_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9);
  const finalUrl=url || getFileUrl(file);
  pulzzoUploadedDocumentRegistry[id]={url:finalUrl,title:title || file?.name || 'Documento',type:file?.type || '',file:file || null};
  return id;
}
function openRegisteredDocument(id){
  const doc=pulzzoUploadedDocumentRegistry[id];
  if(!doc) return;
  if(isSharedPatientCapture()){return openSharedPatientDocument(doc);}
  if(!doc.url){ openPortalFlowModal('Vista previa no disponible','<div class="post-note">Solo se conservó el nombre del archivo en esta demo. Vuelve a seleccionar un archivo ficticio para verlo en esta sesión.</div>'); return; }
  openDocumentModal(doc.url, doc.title, doc.type);
}
function getIdentityUploadByPortalKey(key){
  const map={ineFront:'ineFront',ineBack:'ineBack',addressProof:'proofAddress',proofAddress:'proofAddress',selfieVideo:'selfieVideo'};
  return identityUploads[map[key] || key] || null;
}
function getSessionUploadedPortalFile(key,index){
  const idx=Number(index)||0;
  if(documentUploads && Array.isArray(documentUploads[key]) && documentUploads[key][idx]) return documentUploads[key][idx];
  const identityFile=getIdentityUploadByPortalKey(key);
  return idx===0 ? identityFile : null;
}

function getDocsTitle(){
  if(state.incomeType==='nomina') return 'Sube tus documentos como empleado con nómina';
  if(state.incomeType==='independiente') return 'Sube tus documentos como independiente o negocio propio';
  return 'Sube tus documentos';
}
function makeDocRequirement(key,{small='',title='',desc='',min=1,max=null,optional=false,button='',examples=[]}={}){
  return {type:'doc',key,small,title:title||docsMeta[key]?.title||'Documento',desc,min,max,optional,button:button||docsMeta[key]?.button||'Subir archivo',examples};
}
function getDocumentItems(){
  const items=[];
  if(state.incomeType==='nomina'){
    items.push(makeDocRequirement('bank',{small:'Documentación bancaria',title:'Estados de cuenta',desc:'Sube tus 3 estados de cuenta más recientes en PDF.',min:3,button:'Subir estados de cuenta'}));
    items.push(makeDocRequirement('payroll',{small:'Empleado con nómina',title:'Recibos de nómina',desc:'Sube tus 3 recibos de nómina más recientes.',min:3,button:'Subir recibos de nómina'}));
  } else if(state.incomeType==='independiente'){
    const sharedCapture=isSharedPatientCapture();
    items.push(sharedCapture?{type:'choice',stateKey:'ciecChoice',title:'Consulta fiscal de demostración',question:'¿Qué recorrido de demostración quieres revisar?',text:'Demo: no se conecta al SAT ni se solicitan, capturan o guardan contraseñas. Utiliza únicamente datos y documentos ficticios.',options:[['yes','Simular consulta fiscal sin credenciales'],['no','Simular carga de documentos']]}:{type:'choice',stateKey:'ciecChoice',title:'Consulta fiscal con contraseña del SAT (antes CIEC)',question:'¿Puedes compartir tu contraseña del SAT para consultar tu información fiscal?',text:'Esto puede ayudarnos a revisar tu perfil más rápido y con menos documentos. Tu CIEC solo la usa Pulzzo para consultar tu información fiscal con el SAT.',options:[['yes','Sí, quiero compartir mi contraseña del SAT'],['no','No, prefiero subir documentos']]});
    if(state.ciecChoice==='yes'){
      if(sharedCapture)items.push({type:'note',text:'Consulta fiscal simulada. No ingreses una contraseña del SAT. La integración real está pendiente y esta demostración no consulta información fiscal.'});
      else items.push({type:'field',id:'ciecPassword',title:'Contraseña del SAT (antes CIEC)',label:'Ingresa tu contraseña del SAT',placeholder:'Contraseña del SAT',maxLength:8,desc:'No es tu e.firma (FIEL). Tu CIEC solo la usa Pulzzo para consultar tu información fiscal con el SAT.'});
      items.push(makeDocRequirement('bank',{small:'Documentación bancaria',title:'Estados de cuenta',desc:'Sube tus 3 estados de cuenta más recientes en PDF.',min:3,button:'Subir estados de cuenta'}));
    } else if(state.ciecChoice==='no'){
      items.push({type:'note',text:sharedCapture?'En este recorrido de demostración utiliza documentos ficticios para representar tu actividad e ingresos.':'Si prefieres no compartir tu contraseña del SAT, necesitaremos estos documentos para revisar tu actividad e ingresos.'});
      items.push(makeDocRequirement('bank',{small:'Documentación bancaria',title:'Estados de cuenta',desc:'Sube tus 3 estados de cuenta más recientes en PDF.',min:3,button:'Subir estados de cuenta'}));
      items.push(makeDocRequirement('csf',{small:'Documento fiscal',title:'Constancia de situación fiscal',desc:'Sube tu constancia de situación fiscal actualizada, no mayor a un mes.',min:1,button:'Subir CSF'}));
      items.push(makeDocRequirement('annualReturns',{small:'Documento fiscal',title:'Declaraciones anuales',desc:'Sube tus últimas 2 declaraciones anuales.',min:2,button:'Subir declaraciones anuales'}));
      items.push(makeDocRequirement('monthlyReturn',{small:'Documento fiscal',title:'Declaración mensual',desc:'Sube tu última declaración mensual.',min:1,button:'Subir declaración mensual'}));
      items.push(makeDocRequirement('complianceOpinion',{small:'Documento fiscal',title:'Opinión de cumplimiento',desc:'Sube tu opinión de cumplimiento vigente.',min:1,button:'Subir opinión de cumplimiento'}));
    }
  } else {
    items.push(makeDocRequirement('bank',{small:'Documentación bancaria',title:'Estados de cuenta',desc:'Sube tus 3 estados de cuenta más recientes en PDF.',min:3,button:'Subir estados de cuenta'}));
  }
  return items;
}
function getRequiredDocumentRequirements(){
  const reqs=[];
  for(const item of getDocumentItems()){
    if(item.type==='choice') reqs.push({type:'choice',stateKey:item.stateKey,msg:'Selecciona una opción para continuar.'});
    if(item.type==='field') reqs.push({type:'field',id:item.id,msg:'Completa este campo para continuar.'});
    if(item.type==='doc' && !item.optional && item.min>0) reqs.push({type:'files',key:item.key,min:item.min,msg:`Sube mínimo ${item.min} archivo(s) en ${item.title}.`});
  }
  return reqs;
}
function formatCountLabel(current,min,max,optional){
  if(optional) return max?`${current} de ${max} archivo(s) opcionales`:`${current} archivo(s) opcionales`;
  return current>=min?`${current} archivo(s) cargado(s) · mínimo ${min} cubierto`:`${current} de ${min} archivo(s) cargados`;
}
function getFileUrl(file){
  if(isSharedPatientCapture())return '';
  if(!(file instanceof Blob)) return '';
  if(!file.__pulzzoUrl) file.__pulzzoUrl=URL.createObjectURL(file);
  return file.__pulzzoUrl;
}
function renderFilesList(item){
  const files=documentUploads[item.key]||[];
  if(!files.length) return `<div class="docs-empty-note">${escapeHtml(docsMeta[item.key]?.empty||'Aún no has subido archivos.')}</div>`;
  return files.map((file,idx)=>{
    const meta=[file.type||'Archivo', formatFileSize(file.size)].filter(Boolean).join(' · ');
    const fileStatus=escapeHtml((file.status||'Listo').toString());
    const fileStatusClass=fileStatus.toLowerCase()==='listo'||fileStatus.toLowerCase()==='aprobado'?'ready':'';
    const fileUrl=getFileUrl(file);
    const fileTitle=file.name||('Documento '+(idx+1));
    const docId=registerUploadedDocument(file,fileUrl,fileTitle);
    return `<div class="docs-doc-preview-card"><div class="docs-doc-preview-main"><div class="docs-doc-preview-icon">📄</div><div class="docs-doc-preview-body"><div class="docs-doc-preview-name">${escapeHtml(fileTitle)}</div><div class="docs-doc-preview-meta">${escapeHtml(meta)}</div></div></div><span class="file-status docs-file-status ${fileStatusClass}">${fileStatus}</span><button class="docs-doc-preview-btn ui-action-secondary" type="button" data-open-uploaded-doc="${docId}">Ver documento</button><button class="doc-action ui-action-secondary" type="button" data-replace-document="${item.key}" data-file-index="${idx}">Reemplazar</button><button class="doc-action danger ui-action-danger" type="button" data-remove-document="${item.key}" data-file-index="${idx}">Quitar</button>${file.metadataOnly?'<small>Nombre guardado; vuelve a seleccionar el archivo para verlo.</small>':''}</div>`;
  }).join('');
}
function renderDocCard(item){
  const files=documentUploads[item.key]||[];
  const ready=item.optional || files.length>=item.min;
  const status=item.optional?'Opcional':(ready?'Listo':'Pendiente');
  const statusClass=ready?'ready':'';
  const examples=item.examples?.length?`<ul class="docs-examples">${item.examples.map(ex=>`<li>${escapeHtml(ex)}</li>`).join('')}</ul>`:'';
  const counter=formatCountLabel(files.length,item.min,item.max,item.optional);
  const photoButton='';
  return `<div class="upload-card docs-upload-card" data-doc-card="${item.key}"><div class="docs-upload-head"><div class="docs-upload-copy"><small>${escapeHtml(item.small||'Documento')}</small><strong>${escapeHtml(item.title)} ${item.optional?'<span class="muted">(opcional)</span>':''}</strong><span>${escapeHtml(item.desc)}</span>${examples}</div><span class="file-status ${statusClass}">${status}</span></div><div class="docs-upload-actions"><div class="docs-upload-btn-group"><button class="btn btn-primary docs-upload-btn ui-action-primary" type="button" onclick="document.getElementById('docInput_${item.key}').click()">${escapeHtml(item.button)}</button>${photoButton}</div><span class="docs-upload-counter">${escapeHtml(counter)}</span></div><input id="docInput_${item.key}" data-doc-input="${item.key}" class="hidden-input" type="file" multiple accept="${isSharedPatientCapture()?'application/pdf,image/png,image/jpeg,image/webp':'.pdf,image/*'}"><div class="docs-files-list">${renderFilesList(item)}</div></div>`;
}
function renderChoiceBlock(item){
  const options=item.options.map(([value,label])=>`<button class="docs-choice-btn ${state[item.stateKey]===value?'selected':''} ui-choice" type="button" data-doc-choice="${item.stateKey}" data-value="${value}">${escapeHtml(label)}</button>`).join('');
  return `<div class="docs-choice-block" data-doc-choice-block="${item.stateKey}"><div class="docs-choice-title">${escapeHtml(item.title)}</div>${item.question?`<div class="docs-choice-text"><strong>${escapeHtml(item.question)}</strong></div>`:''}<div class="docs-choice-text">${escapeHtml(item.text||'')}</div><div class="docs-choice-options">${options}</div>${item.tooltip?`<div class="docs-tooltip">${escapeHtml(item.tooltip)}</div>`:''}</div>`;
}
function renderFieldBlock(item){
  if(isSharedPatientCapture())return '<div class="note note-outline">Demo sin contraseñas ni credenciales fiscales.</div>';
  return `<div class="docs-choice-block" data-doc-field-block="${item.id}"><div class="docs-choice-title">${escapeHtml(item.title)}</div><div class="docs-choice-text">${escapeHtml(item.desc||'')}</div><div class="docs-secure-field"><label for="${item.id}">${escapeHtml(item.label)}</label><div class="docs-secure-input-wrap"><input id="${item.id}" type="password" autocomplete="off" placeholder="${escapeHtml(item.placeholder||'')}" value="${escapeHtml(state[item.id]||'')}" ${item.maxLength?`maxlength="${item.maxLength}"`:''}><button type="button" class="docs-eye-btn" data-toggle-password="${item.id}" aria-label="Mostrar u ocultar contraseña"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle></svg></button></div></div></div>`;
}
function updateDocumentsView(){
  const title=document.getElementById('docsTitle'); if(title) title.textContent=getDocsTitle();
  const area=document.getElementById('documentsDynamicArea'); if(!area) return;
  const items=getDocumentItems();
  area.innerHTML=items.map(item=>{
    if(item.type==='doc') return renderDocCard(item);
    if(item.type==='choice') return renderChoiceBlock(item);
    if(item.type==='field') return renderFieldBlock(item);
    if(item.type==='note') return `<div class="note note-outline">${escapeHtml(item.text)}</div>`;
    return '';
  }).join('');
  const ciec=document.getElementById('ciecPassword');
  if(ciec) ciec.addEventListener('input',()=>{ciec.value=(ciec.value||'').slice(0,8); state.ciecPassword=ciec.value; saveState();});
  updateDocumentButton();
}

function activateDocumentModal(modal){
  if(!modal.classList.contains('active'))modal._returnFocus=document.activeElement;
  modal.classList.add('active');modal.setAttribute('aria-hidden','false');
  modal.addEventListener('keydown',handleDocumentModalKey);
  const focusTarget=modal.querySelector('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"], .document-modal-box');
  focusTarget?.focus();
}
function handleDocumentModalKey(event){
  const modal=document.getElementById('documentModal');if(!modal?.classList.contains('active'))return;
  if(event.key==='Escape'){event.preventDefault();closeDocumentModal();return;}
  if(event.key!=='Tab')return;
  const items=Array.from(modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, video[controls], [tabindex]:not([tabindex="-1"])')).filter(el=>!el.hidden&&el.getAttribute('aria-hidden')!=='true'&&el.getClientRects().length);
  const first=items[0],last=items[items.length-1];
  if(!first){event.preventDefault();modal.querySelector('.document-modal-box')?.focus();return;}
  if(event.shiftKey && (document.activeElement===first||!items.includes(document.activeElement))){event.preventDefault();last.focus();}
  else if(!event.shiftKey && (document.activeElement===last||!items.includes(document.activeElement))){event.preventDefault();first.focus();}
}
function openDocumentModal(url,title,type){const modal=document.getElementById('documentModal'),body=document.getElementById('documentModalBody'),h=document.getElementById('documentModalTitle');if(!modal||!body)return;const docTitle=title||'Ver documento';h.textContent=docTitle;body.innerHTML='';const safeUrl=String(url||''),mime=String(type||'');let node;if(mime.startsWith('image/')){node=document.createElement('img');node.alt=docTitle;node.src=safeUrl;}else if(mime.startsWith('video/')){node=document.createElement('video');node.src=safeUrl;node.controls=true;node.playsInline=true;}else{node=document.createElement('iframe');if(isSharedPatientCapture())node.setAttribute('sandbox','');node.src=safeUrl;node.title=docTitle;}body.appendChild(node);body.scrollTop=0;activateDocumentModal(modal);}
function closeDocumentModal(){if(isSharedPatientCapture())invalidateSharedPatientPreview();const modal=document.getElementById('documentModal');const actions=document.getElementById('documentModalActions');if(modal){modal.classList.remove('active');modal.setAttribute('aria-hidden','true');modal.removeEventListener('keydown',handleDocumentModalKey);const restore=modal._returnFocus;modal._returnFocus=null;if(restore?.isConnected)restore.focus();}if(actions){actions.innerHTML='<button class="btn btn-primary ui-action-secondary" type="button" onclick="closeDocumentModal()">Cerrar</button>';}}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-open-uploaded-doc]');
  if(!btn) return;
  e.preventDefault();
  openRegisteredDocument(btn.dataset.openUploadedDoc);
});
function persistDocumentMetadata(save=true){
  state.documentFiles=Object.fromEntries(Object.entries(documentUploads).map(([key,files])=>[key,(files||[]).filter(Boolean).map(file=>isSharedPatientCapture()?window.PulzzoPatientOnboarding.metadata(file):({name:file.name,type:file.type,size:file.size,status:file.status||'En revisión',reason:file.reason||''}))]));
  if(save){state.documentsDone=false;state.applicationSubmitted=false;saveState();}
}
function removeDocumentUpload(key,index){
  if(isSharedPatientCapture()){assertApplicationFresh();sharedPatientFileOperations.set('document:'+key,Symbol());}
  const files=documentUploads[key]; if(!files || !files[index]) return;
  const file=files[index]; if(file.__pulzzoUrl) URL.revokeObjectURL(file.__pulzzoUrl);
  files.splice(index,1); persistDocumentMetadata(); updateDocumentsView(); renderPortal();
}
function replaceDocumentUpload(key,index){
  if(!documentUploads[key]?.[index]) return;
  const input=document.createElement('input'); input.type='file'; input.accept=isSharedPatientCapture()?'application/pdf,image/png,image/jpeg,image/webp':'.pdf,image/*';
  input.addEventListener('change',()=>{
    const file=input.files?.[0]; if(!file) return;
    if(isSharedPatientCapture()){readSharedPatientFiles('document:'+key,[file],()=>[documentUploads[key][index]],files=>{documentUploads[key][index]=files[0];persistDocumentMetadata();updateDocumentsView();});return;}
    const old=documentUploads[key][index]; if(old?.__pulzzoUrl) URL.revokeObjectURL(old.__pulzzoUrl);
    documentUploads[key][index]=file; persistDocumentMetadata(); updateDocumentsView(); renderPortal();
  },{once:true}); input.click();
}
document.addEventListener('click',e=>{
  const remove=e.target.closest('[data-remove-document]');
  if(remove){removeDocumentUpload(remove.dataset.removeDocument,Number(remove.dataset.fileIndex));return;}
  const replace=e.target.closest('[data-replace-document]');
  if(replace) replaceDocumentUpload(replace.dataset.replaceDocument,Number(replace.dataset.fileIndex));
});

function handleDocumentUpload(key,fileList){
  const files=Array.from(fileList||[]).filter(Boolean);
  if(isSharedPatientCapture() && files.some(file=>!file.evidenceId)){
    const item=getDocumentItems().find(i=>i.key===key)||{},max=item.max||item.min||null;
    const available=max?Math.max(0,max-(documentUploads[key]||[]).length):files.length;
    if(!available)return;
    return readSharedPatientFiles('document:'+key,files.slice(0,available),()=>[],saved=>handleDocumentUpload(key,saved));
  }
  if(!files.length) return;
  const item=getDocumentItems().find(i=>i.key===key) || {};
  const max=item.max || item.min || null;
  const current=documentUploads[key]||[];
  documentUploads[key]=max?current.concat(files).slice(0,max):current.concat(files);
  persistDocumentMetadata();
  updateDocumentsView();
}
function updateDocumentButton(){
  const btn=document.getElementById('docsBtn'); if(!btn) return;
  btn.dataset.ready=docsFirstMissing()?'false':'true';
}
function saveDocumentsDraft(){
  if(isSharedPatientCapture())return saveSharedPatientDocuments();
  const missing=docsFirstMissing() || firstRequiredFieldMissingIn('documentos');
  if(missing){showValidationGuide('documentos',missing.msg,missing.target); return;}
  if(isSharedPatientCapture() && !saveReferences())return;
  state.documentsDone=true;
  state.documentProfile=state.incomeType||'';
  persistDocumentMetadata(false);
  saveState();
  if(isSharedPatientCapture()){returnToPatientReview();return;}
  if(!requiresBureauNip()){
    reuseValidBureauAuthorization();
    saveState();
    prepareBackendPayload();
    renderPortal();
    showView('portal');
    return;
  }
  initAuthUI(); showView('autorizacion');
}

function firstNonEmpty(...values){return values.find(v=>v!==undefined && v!==null && String(v).trim()!=='')??''}
function estimatedMonthly(amount,term=state.selectedTerm||state.procedure?.termMonths){const quote=PulzzoPatientDemo.quote(amount,term); return quote?PulzzoPatientDemo.money(quote.monthly):'';}
function resetApplicationDraftForNewPatient(){
  assertApplicationFresh();
  state.procedureDone=false;
  state.estimateDone=false;
  state.identityFiles=state.identityFiles||{};
  saveState();
  showView('procedimiento');
  updateTimeline('procedimiento');
}

function getApplicationStatus(){
  if(state.denied) return {label:'Solicitud no aprobada',chip:'Rechazada',className:'portal-denied',next:'Puedes iniciar una nueva solicitud con otro monto, procedimiento o documentación.',cta:'Iniciar una nueva solicitud',action:startNewApplication};
  if(!state.documentsDone) return {label:'Solicitud incompleta',chip:'Pendiente',className:'',next:'Completa los documentos pendientes para que podamos revisar tu perfil.',cta:'Retomar solicitud',action:()=>showView('documentos')};
  if(!state.creditAuthConfirmed) return {label:'Autorización pendiente',chip:'Pendiente',className:'',next:'Autoriza la consulta crediticia con NIP para enviar tu solicitud a evaluación.',cta:'Autorizar consulta',action:()=>showView('autorizacion')};
  return {label:'Solicitud enviada a evaluación',chip:'En evaluación',className:'',next:'',cta:'Ver solicitud',action:()=>showView('portal')};
}

function getUploadedCountForKey(key){
  const saved=state.documentFiles?.[key];
  if(Array.isArray(saved)) return saved.length;
  const current=documentUploads?.[key];
  return Array.isArray(current)?current.length:0;
}
function uploadedEnough(key,min){ return getUploadedCountForKey(key) >= min; }

function statusClass(s){ return s==='Aprobado'?'ready':s==='En revisión'?'active':s==='Rechazado'?'rejected':s==='Corrección requerida'?'correction':s==='Opcional'?'':'locked'; }
function classifyPortalDocStatus(s){
  const raw=String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(raw.includes('aprobad')) return {label:'Aprobado', canResubmit:false};
  if(raw.includes('correcci') || raw.includes('correction') || raw.includes('para corregir')) return {label:'Rechazado', canResubmit:true};
  if(raw.includes('no valido') || raw==='rejected' || raw.includes('rechaz')) return {label:'Rechazado', canResubmit:false};
  if(raw.includes('revision') || raw.includes('listo')) return {label:'En revisión', canResubmit:false};
  return {label:'Pendiente', canResubmit:false};
}
function normalizeDocStatus(s){
  return classifyPortalDocStatus(s).label;
}
function fileLabelForDoc(title,index){
  if(/estado/i.test(title)) return `Estado de cuenta ${index+1}`;
  if(/recibo/i.test(title)) return `Recibo de nómina ${index+1}`;
  if(/declaraciones anuales/i.test(title)) return `Declaración anual ${index+1}`;
  if(/foto/i.test(title)) return `Foto ${index+1}`;
  if(/evidencia/i.test(title)) return `Evidencia ${index+1}`;
  return `${title} ${index+1}`;
}
function getFilesForPortal(key,title,min,forceRejected=false){
  const saved=state.documentFiles?.[key];
  let files=Array.isArray(saved)?saved.map((f,i)=>({
    name:f.name||fileLabelForDoc(title,i),
    type:f.type||'application/pdf',
    size:f.size||0,
    status:classifyPortalDocStatus(f.status).label,
    canResubmit:classifyPortalDocStatus(f.status).canResubmit,
    reason:f.reason||''
  })):[];
  if(!files.length && getUploadedCountForKey(key)>0){
    files=Array.from({length:getUploadedCountForKey(key)},(_,i)=>({name:fileLabelForDoc(title,i)+'.pdf',type:'application/pdf',size:0,status:'En revisión',reason:''}));
  }
  const demoKey=`${key}:0`;
  const hasBeenResubmitted=!!state.portalResubmitted?.[demoKey];
  if(forceRejected && files.length && !hasBeenResubmitted){
    files[0].status='Rechazado';
    files[0].canResubmit=true;
    files[0].reason=files[0].reason || 'El archivo no corresponde al periodo solicitado o no se ve completo. Vuelve a subir el documento correcto.';
  }
  return files;
}
function groupStatus(files,min,optional=false){
  if(optional && (!files || !files.length)) return 'Opcional';
  if((files||[]).length < min) return 'Pendiente';
  if(files.some(f=>f.canResubmit || f.status==='Corrección requerida')) return 'Corrección requerida';
  if(files.some(f=>f.status==='Rechazado')) return 'Rechazado';
  if(files.some(f=>f.status==='En revisión')) return 'En revisión';
  if(files.length && files.every(f=>f.status==='Aprobado')) return 'Aprobado';
  return 'Pendiente';
}
function docGroup(key,name,desc,min,opts={}){
  const files=getFilesForPortal(key,name,min,!!opts.forceRejected);
  return {kind:'group',key,name,desc,min,max:opts.max||min,files,status:groupStatus(files,min,!!opts.optional),area:opts.area||'documentos'};
}
function singleDoc(key,name,desc,status,area='identidad'){
  return {kind:'single',key,name,desc,status,area,file:{name:name,type:'application/pdf',size:0,status}};
}
function secureDoc(key,name,desc,status,value){
  return {kind:'secure',key,name,desc,status,value:String(value||'')};
}
function getPortalDocsByProfile(){
  const profile=state.incomeType || state.documentProfile || 'nomina';
  const docs=[
    singleDoc('ineFront','INE frente','Identificación oficial','Aprobado','identidad'),
    singleDoc('ineBack','INE reverso','Identificación oficial','Aprobado','identidad'),
    singleDoc('addressProof','Comprobante de domicilio','Recibo o estado de cuenta reciente','En revisión','identidad'),
    singleDoc('selfieVideo','Video selfie','Prueba de vida','En revisión','identidad')
  ];
  if(profile==='nomina'){
    docs.push(
      docGroup('bank','Estados de cuenta','3 estados de cuenta más recientes en PDF',3,{forceRejected:state.demoDocumentCorrection===true}),
      docGroup('payroll','Recibos de nómina','3 recibos de nómina más recientes',3),
    );
  } else if(profile==='independiente'){
    if(state.ciecChoice==='yes'){
      docs.push(
        isSharedPatientCapture()?{kind:'demo',key:'satDemo',name:'Consulta fiscal simulada',desc:'Sin contraseña ni conexión al SAT',status:'Lista'}:secureDoc('satPassword','Contraseña del SAT','Acceso visualizador','En revisión',state.ciecPassword),
        docGroup('bank','Estados de cuenta','3 estados de cuenta más recientes en PDF',3,{forceRejected:state.demoDocumentCorrection===true})
      );
    } else {
      docs.push(
        docGroup('bank','Estados de cuenta','3 estados de cuenta más recientes en PDF',3,{forceRejected:state.demoDocumentCorrection===true}),
        docGroup('csf','Constancia de situación fiscal','Actualizada, no mayor a un mes',1),
        docGroup('annualReturns','Declaraciones anuales','Últimas 2 declaraciones anuales',2),
        docGroup('monthlyReturn','Declaración mensual','Última declaración mensual',1),
        docGroup('complianceOpinion','Opinión de cumplimiento','Opinión de cumplimiento vigente',1)
      );
    }
  }
  return docs;
}
function renderPortalDocRow(d){
  if(d.kind==='demo') return `<div class="doc-row"><div><b>${escapeHtml(d.name)}</b><small>${escapeHtml(d.desc)}</small></div><span class="chip">${escapeHtml(d.status||'Lista')}</span></div>`;
  if(d.kind==='secure'){
    const hasValue=!!d.value;
    const mask=hasValue?'••••••••':'No capturada';
    return `<div class="doc-row secure-row" data-secure-doc="${escapeHtml(d.key)}"><div class="secure-doc-inline"><div class="secure-doc-text"><b>${escapeHtml(d.name)}</b><small>${escapeHtml(d.desc)}</small></div><div class="portal-secure-value"><div class="portal-secure-field-readonly"><span class="portal-secure-mask" data-secure-mask="${escapeHtml(d.key)}" data-hidden="true">${escapeHtml(mask)}</span>${hasValue?`<button class="portal-secure-eye" type="button" data-toggle-secure="${escapeHtml(d.key)}" aria-label="Mostrar u ocultar contraseña"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>`:''}</div></div></div><span class="chip ${statusClass(d.status)}">${escapeHtml(d.status)}</span></div>`;
  }
  const isGroup=d.kind==='group';
  const rejected=d.status==='Corrección requerida' || d.status==='Rechazado';
  const expanded=!!state.portalDocExpanded?.[d.key];
  const actionLabel=isGroup?'Ver documentos':'Ver';
  const rowClass=['doc-row', rejected?'correction':'', d.status==='Pendiente'?'pending':'', expanded?'expanded':''].join(' ');
  const filesHtml=isGroup?`<div class="portal-doc-file-list">${(d.files||[]).map((f,i)=>renderPortalFileRow(d,f,i)).join('')}${(d.files||[]).length<d.min?`<div class="portal-doc-file"><div><b>Archivo pendiente</b><small>Faltan ${d.min-(d.files||[]).length} archivo(s) para completar este requisito.</small></div><span class="chip locked">Pendiente</span><button class="doc-action ui-action-secondary" type="button" onclick="showView('${d.area||'documentos'}')">Subir</button></div>`:''}</div>`:'';
  return `<div class="${rowClass}" data-doc-row="${escapeHtml(d.key)}"><div><b>${escapeHtml(d.name)}</b><small>${escapeHtml(d.desc)}</small></div><span class="chip ${statusClass(d.status)}">${escapeHtml(d.status)}</span><button class="doc-action ${rejected?'danger':''} ui-action-secondary" type="button" ${isGroup?`data-toggle-docs="${escapeHtml(d.key)}"`:`data-view-portal-doc="${escapeHtml(d.key)}"`}>${actionLabel}</button>${filesHtml}</div>`;
}
function renderPortalFileRow(group,file,index){
  const st=file.status||'Pendiente';
  const rejected=st==='Rechazado' || st==='Corrección requerida';
  const canResubmit=file.canResubmit===true || st==='Corrección requerida';
  const name=file.name || fileLabelForDoc(group.name,index)+'.pdf';
  const meta=[file.type||'application/pdf', file.size?formatFileSize(file.size):''].filter(Boolean).join(' · ');
  const reason=file.reason || 'El archivo no corresponde al periodo solicitado o no se ve completo. Vuelve a subir el documento correcto.';
  return `<div class="portal-doc-file ${rejected?'rejected':''}" data-portal-file="${escapeHtml(group.key)}:${index}"><div><b>${escapeHtml(name)}</b><small>${escapeHtml(meta||fileLabelForDoc(group.name,index))}</small>${rejected?`<div class="portal-reject-reason"><strong>Motivo del rechazo:</strong> ${escapeHtml(reason)}</div>`:''}</div><span class="chip ${statusClass(st)}">${escapeHtml(st)}</span><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="doc-action ui-action-secondary" type="button" data-view-portal-file="${escapeHtml(group.key)}" data-file-index="${index}">Ver</button>${canResubmit?`<button class="doc-action danger ui-action-primary" type="button" data-resubmit-portal-file="${escapeHtml(group.key)}" data-file-index="${index}">Volver a subir</button><input class="hidden-input" type="file" data-portal-resubmit-key="${escapeHtml(group.key)}" data-file-index="${index}" accept=".pdf,image/*">`:''}</div></div>`;
}
function openPortalDocModalByKey(key,index){
  const docs=getPortalDocsByProfile();
  const doc=docs.find(d=>d.key===key);
  if(!doc) return;
  const idx=Number(index)||0;
  const file=doc.kind==='group' ? (doc.files||[])[idx] : doc.file;
  const sessionFile=getSessionUploadedPortalFile(key,idx);
  if(sessionFile && getFileUrl(sessionFile)){
    openDocumentModal(getFileUrl(sessionFile), sessionFile.name || file?.name || doc.name, sessionFile.type || file?.type || '');
    return;
  }
  openPortalDocModal(file?.name || doc.name, doc.desc, file?.status || doc.status, doc.area, file?.url || file?.href || '');
}
function openPortalDocModal(name,desc,status,area,url,type){
  if(url){ openDocumentModal(url,name||'Documento',type||'application/pdf'); return; }
  const modal=document.getElementById('documentModal'),body=document.getElementById('documentModalBody'),h=document.getElementById('documentModalTitle');
  if(!modal||!body) return;
  h.textContent=name||'Documento';
  const rejected=status==='Rechazado' || status==='Corrección requerida';
  body.innerHTML=`<div style="padding:24px;display:grid;gap:14px"><h3 style="margin:0;color:#07142F">${escapeHtml(name||'Documento')}</h3><p style="color:#64748B;margin:0">${escapeHtml(desc||'')}</p><span class="chip ${statusClass(status)}" style="width:max-content">${escapeHtml(status||'Pendiente')}</span>${rejected?`<div class="portal-reject-reason"><strong>Motivo del rechazo:</strong> El archivo no corresponde al periodo solicitado o no se ve completo. Vuelve a subir el documento correcto.</div>`:''}<div class="note note-outline">Solo se conserva el nombre y estado del archivo en esta demo. Para ver su contenido, vuelve a seleccionar un archivo ficticio en esta sesión.</div></div>`;
  body.scrollTop=0;
  activateDocumentModal(modal);
}
function replacePortalFile(groupKey,index,file){
  if(PulzzoPatientDemo.patientSubmitted(state))return;

  if(!file) return;
  const idx=Number(index)||0;
  documentUploads[groupKey]=documentUploads[groupKey]||[];
  documentUploads[groupKey][idx]=file;
  state.documentFiles=state.documentFiles||{};
  const current=Array.isArray(state.documentFiles[groupKey]) ? state.documentFiles[groupKey].slice() : [];
  while(current.length<=idx){ current.push({name:`Documento ${current.length+1}.pdf`,type:'application/pdf',size:0,status:'En revisión'}); }
  current[idx]={name:file.name,type:file.type||'application/pdf',size:file.size||0,status:'En revisión',reason:''};
  state.documentFiles[groupKey]=current;
  state.portalResubmitted=state.portalResubmitted||{};
  state.portalResubmitted[`${groupKey}:${idx}`]=true;
  state.portalDocExpanded=state.portalDocExpanded||{};
  state.portalDocExpanded[groupKey]=true;
  saveState();
  renderPortal();
}


function getPostApprovalOffer(){
  const p=state.procedure||{};
  const offerState=state.offer||{};
  const amount=PulzzoPatientDemo.parseAmount(offerState.approvedAmount??p.amount??0);
  const term=Number(offerState.termMonths||state.selectedTerm||p.termMonths||0);
  const rawMonthly = offerState.monthlyPayment ?? (estimatedMonthly(amount,term) || 'Pendiente');
  const cleanMonthly = (typeof rawMonthly==='number'?PulzzoPatientDemo.money(rawMonthly):String(rawMonthly)).replace(/\s+a\s*\d+\s*meses\s*\.?$/i,'').trim();
  const validUntil=offerState.validUntil || 'Pendiente de oferta';
  const doctor=p.doctorSource==='propio' ? [p.doctorPrefix,p.doctorName].filter(Boolean).join(' ') : (p.doctorName||'Clínica Pulzzo Reforma');
  const initialInstallments=Number(
    offerState.initialPaymentInstallments??
    offerState.initialPaymentsRequired??
    offerState.initialInstallments??
    offerState.initialPaymentMonths??
    offerState.downPaymentInstallments??
    offerState.downPaymentMonths??
    offerState.requiredInitialPaymentInstallments??
    state.initialPaymentInstallments??
    state.initialPaymentMonths??
    state.downPaymentInstallments??
    state.downPaymentMonths??
    state.requiredInitialPaymentInstallments??
    state.initialInstallments??
    3
  )||0;
  const numericMonthly=Number(String(cleanMonthly).replace(/[^0-9.]/g,''))||0;
  const explicitInitialTotal=firstNonEmpty(
    offerState.initialPaymentTotal,
    offerState.initialPaymentAmountTotal,
    offerState.downPaymentTotal,
    offerState.requiredInitialPaymentAmount,
    offerState.initialPaymentRequiredAmount,
    offerState.initialPaymentAmount,
    state.initialPaymentTotal,
    state.initialPaymentAmountTotal,
    state.downPaymentTotal,
    state.requiredInitialPaymentAmount,
    state.initialPaymentRequiredAmount,
    state.initialPaymentAmount,
    ''
  );
  const initialPaymentTotal=explicitInitialTotal!==''?PulzzoPatientDemo.parseAmount(explicitInitialTotal):(initialInstallments*numericMonthly);
  const explicitEach=firstNonEmpty(
    offerState.initialPaymentInstallmentAmount,
    offerState.initialPaymentMonthlyAmount,
    offerState.downPaymentInstallmentAmount,
    offerState.eachInitialPaymentAmount,
    offerState.perInitialPaymentAmount,
    offerState.initialPaymentPerMonth,
    offerState.initialPaymentEach,
    state.initialPaymentInstallmentAmount,
    state.initialPaymentMonthlyAmount,
    state.downPaymentInstallmentAmount,
    state.eachInitialPaymentAmount,
    state.perInitialPaymentAmount,
    state.initialPaymentPerMonth,
    state.initialPaymentEach,
    ''
  );
  const initialPaymentEach=explicitEach!==''?PulzzoPatientDemo.parseAmount(explicitEach):(initialInstallments?initialPaymentTotal/initialInstallments:0);
  const initialPaymentStatus=firstNonEmpty(
    offerState.initialPaymentStatus,
    offerState.downPaymentStatus,
    offerState.initialPaymentRequiredStatus,
    offerState.paymentInitialStatus,
    state.initialPaymentStatus,
    state.downPaymentStatus,
    state.initialPaymentRequiredStatus,
    state.paymentInitialStatus,
    state.initialPaymentPaid?'Cubierto':'Pendiente'
  );
  return {
    approvedAmount:amount,
    termMonths:term,
    monthlyPayment:cleanMonthly,
    validUntil,
    doctor,
    procedure:p.procedure || (Array.isArray(p.procedures)&&p.procedures.length?p.procedures.join(', '):'Procedimiento médico'),
    openingFee:offerState.openingFee??'Pendiente de oferta',
    openingFeeBaseAmount:offerState.openingFeeBaseAmount,
    openingFeeIvaAmount:offerState.openingFeeIvaAmount,
    openingFeeAmount:offerState.openingFeeAmount,
    openingFeeTaxVersion:offerState.openingFeeTaxVersion,
    openingFeeMode:offerState.openingFeeMode,
    totalFinancedAmount:offerState.totalFinancedAmount,
    upfrontOpeningFeeDue:offerState.upfrontOpeningFeeDue,
    openingFeeDisclosure:Number(offerState.openingFeeTaxVersion)===1
      ? `Comisión base ${PulzzoPatientDemo.money(offerState.openingFeeBaseAmount)} + ${PulzzoPatientDemo.ivaPercentLabel(offerState.openingFeeIvaAmount,offerState.openingFeeBaseAmount)} ${PulzzoPatientDemo.money(offerState.openingFeeIvaAmount)} = ${PulzzoPatientDemo.money(offerState.openingFeeAmount)}. ${offerState.openingFeeMode==='financed'?'Incluida en el crédito.':`Cobro separado previo a la dispersión ${PulzzoPatientDemo.money(offerState.upfrontOpeningFeeDue)}.`} Monto del crédito ${PulzzoPatientDemo.money(offerState.totalFinancedAmount)}.`
      : (state.offer?'Comisión histórica sin desglose de IVA. Condiciones registradas conservadas; revisión fiscal pendiente.':''),
    annualInterestRate:offerState.annualInterestRate??'Pendiente de oferta',
    commission:offerState.commission||'Según oferta final',
    totalCost:offerState.totalCost||'Se mostrará en la oferta final',
    insurance:offerState.insurance||'Según condiciones aplicables',
    initialPaymentRequired: offerState.initialPaymentRequired ?? state.initialPaymentRequired ?? false,
    initialInstallments,
    initialPaymentTotal,
    initialPaymentEach,
    initialPaymentStatus
  };
}
function postStageStatus(key){
  if(key==='offer'){ const expiry=PulzzoPatientDemo.offerExpiryStatus(state);if(expiry==='expired')return {label:'Vencida',cls:'locked'};if(expiry==='invalid')return {label:'Vigencia por corregir',cls:'locked'}; if(!PulzzoPatientDemo.offerAvailable(state)) return {label:'Pendiente',cls:'locked'}; if(state.offerRejected) return {label:'Rechazada',cls:'locked'}; if(state.offerAccepted) return {label:'Aceptada',cls:'ready'}; return {label:PulzzoPatientDemo.offerAvailable(state)?'Disponible':'Pendiente',cls:PulzzoPatientDemo.offerAvailable(state)?'active':'locked'}; }
  if(key==='contract'){
    const contractCtx=getPatientContractSignatureContext();
    if(state.contractRejected) return {label:'Rechazado',cls:'locked'};
    return {label:contractCtx.chipLabel,cls:contractCtx.chipCls};
  }
  if(key==='initialPayment'){ if(state.initialPaymentPaid) return {label:'Cubierto',cls:'ready'}; if(isPatientContractSigned() && getPostApprovalOffer().initialPaymentRequired) return {label:'Pendiente',cls:'active'}; if(!getPostApprovalOffer().initialPaymentRequired) return {label:'No requerido',cls:'ready'}; return {label:'Pendiente',cls:'locked'}; }
  if(key==='payment'){ if(state.doctorPaymentPaid) return {label:'Pagado',cls:'ready'}; if(isPatientContractSigned() && (!getPostApprovalOffer().initialPaymentRequired || state.initialPaymentPaid)) return {label:'En proceso',cls:'active'}; return {label:'Pendiente',cls:'locked'}; }
  if(key==='schedule'){ if(isPatientContractSigned()) return getPatientServicingProjection()?{label:'Recibida',cls:'active'}:{label:'Pendiente de recibir',cls:'locked'}; return {label:'Bloqueada',cls:'locked'}; }
  return {label:'Pendiente',cls:'locked'};
}

function normalizeContractToken(value){
  return String(value||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}
function firstContractValue(){
  for(const value of arguments){
    if(value!==undefined && value!==null && String(value).trim()!=='') return value;
  }
  return '';
}
function getPatientContractSignatureContext(){
  const signatureStatusRaw=firstContractValue(state.signatureStatus,state.contractSignatureStatus,state.signStatus,state.contractStatus);
  const signatureMethodRaw=firstContractValue(state.signatureMethod,state.signatureType,state.contractSignatureMethod,state.contractSignatureType);
  const signatureSourceRaw=firstContractValue(state.signatureSource,state.signatureProvider,state.contractSignatureSource,state.signatureChannel);
  const status=normalizeContractToken(signatureStatusRaw);
  const method=normalizeContractToken(signatureMethodRaw);
  const source=normalizeContractToken(signatureSourceRaw);
  const signedUrl=firstContractValue(state.signedContractUrl,state.signedDocumentUrl,state.contractSignedUrl,state.signedUrl);
  const baseUrl=firstContractValue(state.contractPdfUrl,state.contractDocumentUrl,state.contractUrl,state.signatureDocumentUrl);
  const contractEligible=PulzzoPatientDemo.offerAvailable(state) && !!state.offerAccepted && !state.contractRejected;
  const contractBaseAvailable=contractEligible && !!(state.contractReady||baseUrl||state.preferredPaymentDay||state.firstPaymentDay);
  const isRejected=status.includes('reject')||status.includes('rechaz')||status.includes('cancel');
  const isError=status.includes('error')||status.includes('fail')||status.includes('fall');
  const isSent=status.includes('sent')||status.includes('send')||status.includes('enviado')||status.includes('proceso');
  const isSigned=contractEligible && !!(state.contractSigned||signedUrl||state.signedAt||state.contractSignedAt||['signed','firmado','completed','completado'].includes(status));
  const isAutographic=/aut[oó]graf|autograph|fisic|físic|physical|handwritten|wet|ink|paper/.test(method);
  const isDigital=method.includes('digital')||(!isAutographic && (source.includes('api')||source.includes('manual')||source.includes('extern')||source.includes('provider')||source.includes('proveedor')));
  const isApi=source.includes('api')||source.includes('provider')||source.includes('proveedor')||source.includes('pulzzo');
  const isManual=source.includes('manual')||source.includes('extern')||source.includes('upload')||source.includes('carg');
  let mode='pending';
  let title='Documentos contractuales';
  let copy='Se habilitarán cuando tu oferta esté aceptada y tus datos de pago estén configurados.';
  let chipLabel='Pendiente';
  let chipCls='locked';
  let primaryAction='';
  let secondaryAction='';
  let instructionHtml='';
  if(isRejected||isError){
    mode='action_required';
    title='Acción requerida';
    copy=isRejected?'No fue posible completar la firma. Contacta a Pulzzo para continuar.':'Hubo un problema con el proceso de firma. Contacta a Pulzzo para continuar.';
    chipLabel=isRejected?'Revisión requerida':'Acción requerida';
    chipCls='locked';
    secondaryAction=`<button class="doc-action ui-action-secondary" type="button" data-stage-action="view-contract-document" ${!contractBaseAvailable?'disabled':''}>Ver documento</button>`;
  }else if(isSigned){
    mode='signed';
    title='Documentos firmados';
    copy='Tu contrato y pagaré firmados están disponibles para consulta.';
    chipLabel='Firmado';
    chipCls='ready';
    primaryAction=`<button class="doc-action primary ui-action-secondary" type="button" data-stage-action="view-contract-document">Ver documento firmado</button>`;
  }else if(!contractBaseAvailable){
    mode='pending';
    primaryAction=`<button class="doc-action ui-action-secondary" type="button" data-stage-action="view-contract" disabled>Ver documento</button>`;
  }else if(isAutographic){
    mode='autographic';
    title='Firma autógrafa requerida';
    copy='Descarga tu contrato y pagaré, imprímelos, fírmalo a mano y adjunta el documento firmado para revisión.';
    chipLabel='Acción requerida';
    chipCls='active';
    instructionHtml=`<div class="post-note"><b>Instrucciones para firma autógrafa</b><br>1. Revisa y descarga el documento.<br>2. Imprime todas las páginas.<br>3. Firma donde corresponda.<br>4. Escanea o toma una foto legible del documento firmado.<br>5. Adjunta el archivo para que Pulzzo lo valide.</div>`;
    secondaryAction=`<button class="doc-action ui-action-secondary" type="button" data-stage-action="view-contract-document">Ver documento</button>`;
    primaryAction=`<button class="doc-action primary ui-action-commitment" type="button" data-stage-action="upload-signed-contract">Adjuntar documento firmado</button>`;
  }else if(isDigital && isManual){
    mode='digital_manual';
    title='Firma digital pendiente';
    copy='Pulzzo te compartirá el enlace o las instrucciones para firmar digitalmente tu contrato y pagaré.';
    chipLabel=isSent?'Firma en proceso':'Pendiente de firma';
    chipCls='active';
    primaryAction=`<button class="doc-action ui-action-secondary" type="button" data-stage-action="view-contract-document">Ver documento</button>`;
  }else{
    mode='digital_api';
    title='Documentos para firma digital';
    copy='Revisa tu contrato y pagaré. Después continúa con la firma digital.';
    chipLabel=isSent?'Firma en proceso':'Disponible';
    chipCls='active';
    secondaryAction=`<button class="doc-action ui-action-secondary" type="button" data-stage-action="view-contract-document">Ver documento</button>`;
    primaryAction=`<button class="doc-action primary ui-action-commitment" type="button" data-stage-action="sign-contract">Firmar digitalmente</button>`;
  }
  return {mode,title,copy,chipLabel,chipCls,primaryAction,secondaryAction,instructionHtml,isSigned,contractBaseAvailable,signedUrl,baseUrl};
}
function isPatientContractSigned(){
  return !!getPatientContractSignatureContext().isSigned;
}
function renderPatientContractActions(contractCtx){
  const actions=[contractCtx.secondaryAction,contractCtx.primaryAction].filter(Boolean).join('');
  return `<div class="post-actions">${actions}</div>`;
}

function getDemoPostApprovalStage(){
  if(state.doctorPaymentPaid) return 'doctor_paid';
  if(isPatientContractSigned() || state.amortizationReady) return 'contract_signed';
  if(state.contractReady || (state.offerAccepted && state.preferredPaymentDay)) return 'payment_day_selected';
  if(state.offerAccepted) return 'offer_accepted';
  if(state.offerRejected) return 'offer_rejected';
  if(state.offerReady) return 'offer_available';
  return 'pending';
}
function renderDemoPostApprovalControls(){
  return `<div class="post-note" style="margin-top:12px;"><b>Modo demo de firma</b><br><div class="post-actions" style="margin-top:10px;"><button class="doc-action ui-action-secondary" type="button" data-stage-action="demo-signature-api">Digital API</button><button class="doc-action ui-action-secondary" type="button" data-stage-action="demo-signature-digital-manual">Digital manual</button><button class="doc-action ui-action-secondary" type="button" data-stage-action="demo-signature-autographic">Autógrafa</button><button class="doc-action ui-action-secondary" type="button" data-stage-action="demo-signature-signed">Firmado</button></div></div>`;
}
function applyDemoPostApprovalStage(stageName){
  if(!patientHolderActionAllowed())return;
  delete state.offerReady; delete state.offerAccepted; delete state.offerRejected; delete state.contractReady; delete state.contractSigned; delete state.contractRejected; delete state.doctorPaymentPaid; delete state.amortizationReady; delete state.preferredPaymentDay; delete state.paymentReference; delete state.paymentDate; delete state.initialPaymentPaid; delete state.signatureMethod; delete state.signatureSource; delete state.signatureStatus; delete state.signedContractUrl; delete state.signedDocumentUrl; delete state.signedAt; delete state.signedContractFileName; state.initialPaymentRequired=true; state.initialInstallments=3;
  if(stageName==='offer_available'){ state.offerReady=true; }
  if(stageName==='offer_accepted'){ state.offerReady=true; state.offerAccepted=true; }
  if(stageName==='payment_day_selected'){ state.offerReady=true; state.offerAccepted=true; state.preferredPaymentDay='15'; state.paymentFrequency='Mensual'; state.contractReady=true; state.signatureMethod='digital'; state.signatureSource='api'; state.signatureStatus='pending'; }
  if(stageName==='demo_signature_api'){ state.offerReady=true; state.offerAccepted=true; state.preferredPaymentDay='15'; state.paymentFrequency='Mensual'; state.contractReady=true; state.signatureMethod='digital'; state.signatureSource='api'; state.signatureStatus='pending'; }
  if(stageName==='demo_signature_digital_manual'){ state.offerReady=true; state.offerAccepted=true; state.preferredPaymentDay='15'; state.paymentFrequency='Mensual'; state.contractReady=true; state.signatureMethod='digital'; state.signatureSource='manual'; state.signatureStatus='pending'; }
  if(stageName==='demo_signature_autographic'){ state.offerReady=true; state.offerAccepted=true; state.preferredPaymentDay='15'; state.paymentFrequency='Mensual'; state.contractReady=true; state.signatureMethod='autografa'; state.signatureSource='manual'; state.signatureStatus='pending'; }
  if(stageName==='demo_signature_signed'){ state.offerReady=true; state.offerAccepted=true; state.preferredPaymentDay='15'; state.paymentFrequency='Mensual'; state.contractReady=true; state.contractSigned=true; state.signatureStatus='signed'; state.signatureMethod='digital'; state.signatureSource='api'; state.signedContractUrl='about:blank'; state.amortizationReady=true; }
  if(stageName==='contract_signed'){ state.offerReady=true; state.offerAccepted=true; state.preferredPaymentDay='15'; state.paymentFrequency='Mensual'; state.contractReady=true; state.contractSigned=true; state.signatureStatus='signed'; state.signatureMethod='digital'; state.signatureSource='api'; state.amortizationReady=true; }
  if(stageName==='doctor_paid'){ state.offerReady=true; state.offerAccepted=true; state.preferredPaymentDay='15'; state.paymentFrequency='Mensual'; state.contractReady=true; state.contractSigned=true; state.signatureStatus='signed'; state.signatureMethod='digital'; state.signatureSource='api'; state.initialPaymentPaid=true; state.amortizationReady=true; state.doctorPaymentPaid=true; state.paymentReference='PULZZO-REF-001'; state.paymentDate=new Date().toLocaleDateString('es-MX',{day:'2-digit',month:'long',year:'numeric'}); }
  if(stageName==='credit_active'){ state.offerReady=true; state.offerAccepted=true; state.preferredPaymentDay='15'; state.paymentFrequency='Mensual'; state.contractReady=true; state.contractSigned=true; state.signatureStatus='signed'; state.signatureMethod='digital'; state.signatureSource='api'; state.initialPaymentPaid=true; state.amortizationReady=true; state.doctorPaymentPaid=true; state.paymentReference='PULZZO-REF-001'; state.paymentDate=new Date().toLocaleDateString('es-MX',{day:'2-digit',month:'long',year:'numeric'}); }
  if(stageName==='offer_rejected'){ state.offerReady=true; state.offerRejected=true; }
  saveState(); prepareBackendPayload(); renderPortal();
}


function isBiweeklyPaymentSelected(){
  return String(state.paymentFrequency||'Mensual').toLowerCase()==='quincenal';
}
function getPaymentScheduleLabel(){
  if(isBiweeklyPaymentSelected()){
    return `Frecuencia: <b>Quincenal</b> · Fechas: <b>${escapeHtml(state.preferredPaymentDay||'Pendiente')}</b>`;
  }
  return `Frecuencia: <b>${escapeHtml(state.paymentFrequency||'Mensual')}</b> · Día de pago preferido: <b>${escapeHtml(state.preferredPaymentDay||'Pendiente')}</b>`;
}
function biweeklyPairOptions(selected){
  const pairs=['15 y fin de mes','5 y 20','1 y 16'];
  return pairs.map(d=>`<option value="${escapeHtml(d)}" ${String(selected||'')===d?'selected':''}>${escapeHtml(d)}</option>`).join('');
}
function biweeklyDayOptions(selected){ return biweeklyPairOptions(selected); }
function isValidBiweeklyPaymentDay(value){
  return ['15 y fin de mes','5 y 20','1 y 16'].includes(String(value||''));
}
function isValidMonthlyPaymentDay(value){
  const v=String(value||'');
  return v==='Último día del mes' || (/^([1-9]|1[0-9]|2[0-8])$/.test(v));
}
function normalizePaymentFrequencyValue(value){
  const v=String(value||'').trim().toLowerCase();
  if(v==='quincenal' || v==='biweekly') return 'Quincenal';
  return 'Mensual';
}
function normalizeOfferPaymentState(preferredFrequency){
  if(state.offerAccepted||state.contractSigned)return {frequency:normalizePaymentFrequencyValue(state.paymentFrequency||state.offer?.paymentFrequency),paymentDay:state.preferredPaymentDay||state.offer?.paymentDayOption||''};
  const frequency=normalizePaymentFrequencyValue(preferredFrequency || state.paymentFrequency || 'Mensual');
  state.paymentFrequency=frequency;
  if(frequency==='Quincenal'){
    if(!isValidBiweeklyPaymentDay(state.preferredPaymentDay)){
      state.preferredPaymentDay='5 y 20';
    }
    delete state.firstPaymentDay;
    delete state.secondPaymentDay;
    return {frequency, paymentDay:state.preferredPaymentDay};
  }
  if(!isValidMonthlyPaymentDay(state.preferredPaymentDay)){
    state.preferredPaymentDay='12';
  }
  delete state.firstPaymentDay;
  delete state.secondPaymentDay;
  return {frequency, paymentDay:state.preferredPaymentDay};
}
function getOfferPaymentErrorTarget(triggerElement){
  return getOfferActionRoot(triggerElement).querySelector('.payment-config') || getOfferActionRoot(triggerElement).querySelector('[data-offer-card]') || document.querySelector('.payment-config') || document.querySelector('[data-offer-card]');
}
function comparePaymentDayValue(value){
  if(!value) return 0;
  if(String(value).includes('fin de mes')) return 31;
  return Number(String(value).match(/\d+/)?.[0]||0);
}


function getDoctorPaymentItems(){
  const offer=getPostApprovalOffer();
  const recorded=state.offer||{};
  const pd=state.procedure?.procedureProviders;
  const rows=Array.isArray(recorded.providerDispersions)&&recorded.providerDispersions.length?recorded.providerDispersions
    : (pd&&Array.isArray(pd.procedures)?pd.procedures:[]);
  if(rows.length)return rows.map(item=>({
    procedure:item.concept||item.procedure||state.procedure?.procedure||offer.procedure,
    provider:item.provider||offer.doctor,
    amount:item.amount===undefined||item.amount===null?null:PulzzoPatientDemo.parseAmount(item.amount)
  }));
  // The financed principal includes fees and is never a provider payout.
  const amount=recorded.amountToDisperse;
  return [{procedure:offer.procedure,provider:offer.doctor,amount:amount===undefined||amount===null?null:PulzzoPatientDemo.parseAmount(amount)}];
}
function renderDoctorPaymentItems(){
  return `<div class="doctor-payment-list">${getDoctorPaymentItems().map(item=>`<div class="doctor-payment-item"><div><small>Procedimiento</small><b>${escapeHtml(item.procedure||'Procedimiento')}</b></div><div><small>Doctor, clínica u hospital</small><b>${escapeHtml(item.provider||'Doctor, clínica u hospital')}</b></div><div><small>Monto</small><b>${item.amount===null?'Pendiente de desglose':PulzzoPatientDemo.money(item.amount)}</b></div></div>`).join('')}</div>`;
}
function getProcedureOfferItems(){
  const offer=getPostApprovalOffer();
  const pd=state.procedure?.procedureProviders;
  const items=(pd && Array.isArray(pd.procedures) && pd.procedures.length)?pd.procedures.map(item=>({
    procedure:item.procedure||state.procedure?.procedure||offer.procedure,
    provider:item.provider||offer.doctor,
    whatsapp:item.whatsapp||'',
    amount:Number(item.amount||0)
  })):[{procedure:offer.procedure,provider:offer.doctor,whatsapp:state.procedure?.doctorWhatsApp||'',amount:Number(offer.approvedAmount||0)}];
  return items;
}
function renderOfferProcedureDetail(){
  const items=getProcedureOfferItems();
  if(items.length<=1){
    const item=items[0]||{};
    return `<div class="post-note">Doctor, clínica u hospital: <b>${escapeHtml(item.provider||'Pendiente')}</b> · Procedimiento: <b>${escapeHtml(item.procedure||'Procedimiento médico')}</b>${item.whatsapp?` · Teléfono y/o WhatsApp: <b>${escapeHtml(item.whatsapp)}</b>`:''}</div>`;
  }
  const rows=items.map(item=>`<div class="offer-procedure-item"><small>${escapeHtml(item.procedure||'Procedimiento')}</small><b>${escapeHtml(item.provider||'Doctor, clínica u hospital pendiente')}</b>${item.whatsapp?`<span>Teléfono y/o WhatsApp ${escapeHtml(item.whatsapp)}</span>`:''}${Number(item.amount||0)>0?`<span>${money(item.amount)}</span>`:''}</div>`).join('');
  return `<div class="offer-procedure-detail"><div class="offer-procedure-detail-head"><b>Procedimientos y atención médica incluidos</b><span>${items.length} procedimientos con doctor, clínica u hospital definido por procedimiento.</span></div><div class="offer-procedure-list">${rows}</div></div>`;
}

function renderPostApprovalFlowDesktop(){
  try{assertApplicationFresh();}catch(error){return '<div class="post-note">Recarga para consultar la cuenta actual.</div>';}
  normalizeOfferPaymentState(state.paymentFrequency || 'Mensual');
  const offer=getPostApprovalOffer();
  const offerAvailable=PulzzoPatientDemo.offerAvailable(state);
  const contractAvailable=!!(state.offerAccepted && state.preferredPaymentDay);
  const contractCtx=getPatientContractSignatureContext();
  const contractSigned=contractCtx.isSigned;
  const initialPaymentNeeded=!!(offer.initialPaymentRequired && contractSigned);
  const paymentAvailable=!!(contractSigned && (!offer.initialPaymentRequired || state.initialPaymentPaid));
  const scheduleAvailable=!!(contractSigned && getPatientServicingProjection());
  const offerStatus=postStageStatus('offer'), contractStatus=postStageStatus('contract'), initialStatus=postStageStatus('initialPayment'), paymentStatus=postStageStatus('payment'), scheduleStatus=postStageStatus('schedule');
  const offerClass=state.offerRejected?'rejected':(state.offerAccepted?'accepted':(offerAvailable?'ready':'locked'));
  const contractClass=state.contractRejected?'rejected':(state.contractSigned?'accepted':(contractAvailable?'ready':'locked'));
  const initialClass=state.initialPaymentPaid?'accepted':(initialPaymentNeeded?'ready':'locked');
  const paymentClass=state.doctorPaymentPaid?'accepted':(paymentAvailable?'ready':'locked');
  const scheduleClass=scheduleAvailable?'ready':'locked';
  const paymentDayOptions=[...Array.from({length:28},(_,i)=>String(i+1)),'Último día del mes'].map(d=>`<option value="${escapeHtml(d)}" ${String(state.preferredPaymentDay||'')===d?'selected':''}>${escapeHtml(d)}</option>`).join('');
  const incomeSource = state.incomeType || state.incomeProfile || state.income?.type || state.income?.profile || '';
  const incomeType=String(incomeSource).toLowerCase();
  const showBiweekly=incomeType.includes('nómina') || incomeType.includes('nomina') || incomeType.includes('empleado');
  const selectedFrequency=String(state.paymentFrequency||'Mensual');
  const frequencyOptions=(showBiweekly?['Mensual','Quincenal']:['Mensual']).map(f=>`<option value="${f}" ${selectedFrequency===f?'selected':''}>${f}</option>`).join('');
  const paymentFields = selectedFrequency==='Quincenal'
    ? `<div><label>Fechas de pago quincenal</label><select data-biweekly-payment-pair><option value="">Selecciona</option>${biweeklyPairOptions(state.preferredPaymentDay)}</select></div>`
    : `<div><label>Día de pago mensual</label><select data-payment-day><option value="">Selecciona</option>${paymentDayOptions}</select></div>`;
  const initialPaymentAmount=Number(offer.initialPaymentTotal||0);
  const initialPaymentEach=Number(offer.initialPaymentEach||0);
  const initialPaymentStatusLabel=offer.initialPaymentStatus||(state.initialPaymentPaid?'Cubierto':'Pendiente');
  return `<div class="post-approval-grid">
    <div class="post-card ${offerClass}" data-offer-card>
      <div class="post-card-head">
        <div><b>Oferta final</b><small>${offerAvailable?'Revisa las condiciones aprobadas antes de aceptar.':'Se habilita cuando terminemos la validación.'}</small></div>
        <span class="chip ${offerStatus.cls}">${offerStatus.label}</span>
      </div>
      <div class="post-summary-grid">
        <div class="post-mini"><small>${offerAvailable?'Monto aprobado':'Monto estimado (sin aprobación)'}</small><strong>${money(offer.approvedAmount)}</strong></div>
        <div class="post-mini"><small>Pago mensual</small><strong>${escapeHtml(offer.monthlyPayment)}</strong></div>
        <div class="post-mini"><small>Plazo</small><strong>${offer.termMonths} meses</strong></div>
        <div class="post-mini"><small>Vigencia</small><strong>${escapeHtml(visibleDateMX(offer.validUntil))} · Fin del día, Ciudad de México</strong></div>
        <div class="post-mini"><small>Comisión por apertura</small><strong>${escapeHtml(typeof offer.openingFee==='number'?`${offer.openingFee}%`:offer.openingFee??'Pendiente de oferta')}</strong>${offer.openingFeeDisclosure?`<small>${escapeHtml(offer.openingFeeDisclosure)}</small>`:''}</div>
        <div class="post-mini"><small>Tasa de interés anual</small><strong>${escapeHtml(offer.annualInterestRate??'Pendiente de oferta')}</strong></div>
      </div>
      ${renderOfferProcedureDetail()}
      ${offer.initialPaymentRequired?`<div class="initial-payment-card"><div class="initial-title">Pagos iniciales requeridos</div><div class="initial-copy">Esta oferta requiere cubrir un pago inicial equivalente a <b>${escapeHtml(String(offer.initialInstallments))} pagos</b>. Puedes cubrirlos conforme a tu calendario de pagos elegido o liquidarlos antes en una sola exhibición si quieres avanzar más rápido. El pago completo al doctor, clínica u hospital se liberará cuando esos pagos iniciales queden cubiertos. El número de pagos puede variar según las condiciones aprobadas.</div><div class="initial-grid"><div class="initial-mini"><small>Cuotas</small><strong>${escapeHtml(String(offer.initialInstallments))}</strong></div><div class="initial-mini"><small>Monto total</small><strong>${money(initialPaymentAmount)}</strong></div><div class="initial-mini"><small>Monto de cada pago</small><strong>${money(initialPaymentEach)}</strong></div><div class="initial-mini"><small>Estatus</small><strong>${escapeHtml(initialPaymentStatusLabel)}</strong></div></div></div>`:''}
      ${offerAvailable && !state.offerRejected?`<div class="payment-config" data-payment-config><div class="payment-config-copy"><b>Configura tus pagos</b><small>${showBiweekly?'Primero define cómo prefieres pagar y luego elige qué día o días.':'Primero define qué día quieres hacer tu pago.'}</small></div><div class="payment-config-fields">${showBiweekly?`<div><label>Frecuencia de pago</label><select data-payment-frequency>${frequencyOptions}</select></div>`:''}${paymentFields}</div><div class="payment-error" data-payment-error></div></div>`:''}
      <div class="post-actions post-actions-positive-right">
        <button class="doc-action ui-action-secondary" type="button" data-stage-action="view-offer" ${!offerAvailable?'disabled':''}>Ver oferta</button>
        <button class="doc-action danger ui-action-danger" type="button" data-stage-action="reject-offer" ${!offerAvailable||state.offerAccepted||state.offerRejected?'disabled':''}>Rechazar oferta</button>
        <button class="doc-action primary ui-action-commitment" type="button" data-stage-action="accept-offer" ${!offerAvailable||state.offerAccepted||state.offerRejected?'disabled':''}>Aceptar oferta</button>
      </div>
    </div>
    ${offerAvailable && state.offerAccepted?renderReferencesCard():''}
    <div class="post-card ${contractClass}">
      <div class="post-card-head">
        <div><b>${escapeHtml(contractCtx.title)}</b><small>${escapeHtml(contractCtx.copy)}</small></div>
        <span class="chip ${contractStatus.cls}">${contractStatus.label}</span>
      </div>
      ${(state.preferredPaymentDay||state.firstPaymentDay)?`<div class="post-note">${getPaymentScheduleLabel()}. La fecha final puede ajustarse según la formalización del crédito.</div>`:''}
      ${contractCtx.instructionHtml||''}
      ${state.signedContractFileName && !contractCtx.isSigned?`<div class="post-note"><b>Documento firmado enviado para revisión.</b><br>${escapeHtml(state.signedContractFileName)}</div>`:''}
      ${renderPatientContractActions(contractCtx)}
      ${renderDemoPostApprovalControls()}
    </div>
    ${offer.initialPaymentRequired?`<div class="post-card ${initialClass}"><div class="post-card-head"><div><b>Pagos iniciales requeridos</b><small>${state.initialPaymentPaid?'Tu pago inicial ya fue cubierto.':'Se habilita después de firmar tus documentos. Podrás cubrir estos pagos conforme a tu calendario o liquidarlos antes si quieres avanzar más rápido.'}</small></div><span class="chip ${initialStatus.cls}">${initialStatus.label}</span></div><div class="post-summary-grid"><div class="post-mini"><small>Cuotas</small><strong>${escapeHtml(String(offer.initialInstallments))}</strong></div><div class="post-mini"><small>Monto total</small><strong>${money(initialPaymentAmount)}</strong></div><div class="post-mini"><small>Monto de cada pago</small><strong>${money(initialPaymentEach)}</strong></div><div class="post-mini"><small>Estatus</small><strong>${escapeHtml(initialPaymentStatusLabel)}</strong></div></div><div class="post-actions"><button class="doc-action ui-action-secondary" type="button" data-stage-action="view-initial-payment" ${!isPatientContractSigned()?'disabled':''}>Ver instrucciones</button></div></div>`:''}
    <div class="post-card ${paymentClass}">
      <div class="post-card-head">
        <div><b>Pago al doctor, clínica u hospital</b><small>${state.doctorPaymentPaid?'El comprobante de pago está disponible.':(paymentAvailable?'Estamos preparando el pago al doctor, clínica u hospital.':'Se habilita cuando se cumplan las condiciones de activación del crédito.')}</small></div>
        <span class="chip ${paymentStatus.cls}">${paymentStatus.label}</span>
      </div>
      ${renderDoctorPaymentItems()}
      <div class="post-actions"><button class="doc-action ui-action-secondary" type="button" data-stage-action="view-payment" ${!state.doctorPaymentPaid?'disabled':''}>Ver comprobante</button></div>
    </div>
    <div class="post-card ${scheduleClass}">
      <div class="post-card-head">
        <div><b>Tabla de amortización</b><small>${scheduleAvailable?'Consulta fechas, monto de pago y estatus registrados.':contractSigned?'Pendiente de recibir de administración.':'Se habilitará cuando tu crédito quede formalizado.'}</small></div>
        <span class="chip ${scheduleStatus.cls}">${scheduleStatus.label}</span>
      </div>
      ${contractSigned?renderMiniAmortizationSummary():''}
      <div class="post-actions"><button class="doc-action ui-action-secondary" type="button" data-stage-action="view-schedule" ${!scheduleAvailable?'disabled':''}>Ver tabla</button></div>
    </div>
  </div>`;
}

function renderPostApprovalFlowMobile(){
  try{assertApplicationFresh();}catch(error){return '<div class="post-note">Recarga para consultar la cuenta actual.</div>';}
  normalizeOfferPaymentState(state.paymentFrequency || 'Mensual');
  const offer=getPostApprovalOffer();
  const offerAvailable=PulzzoPatientDemo.offerAvailable(state);
  const contractAvailable=!!(state.offerAccepted && state.preferredPaymentDay);
  const contractCtx=getPatientContractSignatureContext();
  const contractSigned=contractCtx.isSigned;
  const initialPaymentNeeded=!!(offer.initialPaymentRequired && contractSigned);
  const paymentAvailable=!!(contractSigned && (!offer.initialPaymentRequired || state.initialPaymentPaid));
  const scheduleAvailable=!!(contractSigned && getPatientServicingProjection());
  const offerStatus=postStageStatus('offer'), contractStatus=postStageStatus('contract'), initialStatus=postStageStatus('initialPayment'), paymentStatus=postStageStatus('payment'), scheduleStatus=postStageStatus('schedule');
  const offerClass=state.offerRejected?'rejected':(state.offerAccepted?'accepted':(offerAvailable?'ready':'locked'));
  const contractClass=state.contractRejected?'rejected':(state.contractSigned?'accepted':(contractAvailable?'ready':'locked'));
  const initialClass=state.initialPaymentPaid?'accepted':(initialPaymentNeeded?'ready':'locked');
  const paymentClass=state.doctorPaymentPaid?'accepted':(paymentAvailable?'ready':'locked');
  const scheduleClass=scheduleAvailable?'ready':'locked';
  const paymentDayOptions=[...Array.from({length:28},(_,i)=>String(i+1)),'Último día del mes'].map(d=>`<option value="${escapeHtml(d)}" ${String(state.preferredPaymentDay||'')===d?'selected':''}>${escapeHtml(d)}</option>`).join('');
  const incomeSource = state.incomeType || state.incomeProfile || state.income?.type || state.income?.profile || '';
  const incomeType=String(incomeSource).toLowerCase();
  const showBiweekly=incomeType.includes('nómina') || incomeType.includes('nomina') || incomeType.includes('empleado');
  const selectedFrequency=String(state.paymentFrequency||'Mensual');
  const frequencyOptions=(showBiweekly?['Mensual','Quincenal']:['Mensual']).map(f=>`<option value="${f}" ${selectedFrequency===f?'selected':''}>${f}</option>`).join('');
  const paymentFields = selectedFrequency==='Quincenal'
    ? `<div><label>Fechas de pago quincenal</label><select data-biweekly-payment-pair><option value="">Selecciona</option>${biweeklyPairOptions(state.preferredPaymentDay)}</select></div>`
    : `<div><label>Día de pago mensual</label><select data-payment-day><option value="">Selecciona</option>${paymentDayOptions}</select></div>`;
  const initialPaymentAmount=Number(offer.initialPaymentTotal||0);
  const initialPaymentEach=Number(offer.initialPaymentEach||0);
  const initialPaymentStatusLabel=offer.initialPaymentStatus||(state.initialPaymentPaid?'Cubierto':'Pendiente');
  const procedureCount = getProcedureOfferItems().length || 1;
  const mainDoctor = getProcedureOfferItems().map(item=>item.provider).filter(Boolean)[0] || offer.doctor || 'doctor, clínica u hospital';
  const initialMobileCopy=`Para activar la oferta, debes cubrir ${offer.initialInstallments} pagos iniciales. Puedes pagarlos conforme a tu calendario o liquidarlos antes para avanzar más rápido. El pago al proveedor se libera cuando estos pagos estén cubiertos.`;
  return `<div class="post-approval-grid">
    <div class="post-card ${offerClass} offer-final-card">
      <div class="post-card-head">
        <div><b>Oferta final</b><small>${offerAvailable?'Revisa las condiciones aprobadas antes de aceptar.':'Se habilita cuando terminemos la validación.'}</small></div>
        <span class="chip ${offerStatus.cls}">${offerStatus.label}</span>
      </div>
      <div class="post-summary-grid offer-summary-grid">
        <div class="post-mini"><small>${offerAvailable?'Monto aprobado':'Monto estimado (sin aprobación)'}</small><strong>${money(offer.approvedAmount)}</strong></div>
        <div class="post-mini"><small>Pago mensual</small><strong>${escapeHtml(offer.monthlyPayment)}</strong></div>
        <div class="post-mini"><small>Plazo</small><strong>${offer.termMonths} meses</strong></div>
        <div class="post-mini"><small>Vigencia</small><strong>${escapeHtml(visibleDateMX(offer.validUntil))} · Fin del día, Ciudad de México</strong></div>
        <div class="mobile-offer-accordion is-collapsed" data-mobile-offer-accordion>
          <button type="button" class="mobile-offer-accordion-head" aria-expanded="false"><span><b>Detalles de la oferta</b><small>Tasa, comisión y liberación del crédito.</small></span><span class="mobile-accordion-arrow">⌄</span></button>
          <div class="mobile-offer-accordion-body">
            <div class="post-mini"><small>Comisión por apertura</small><strong>${escapeHtml(typeof offer.openingFee==='number'?`${offer.openingFee}%`:offer.openingFee??'Pendiente de oferta')}</strong>${offer.openingFeeDisclosure?`<small>${escapeHtml(offer.openingFeeDisclosure)}</small>`:''}</div>
            <div class="post-mini"><small>Tasa de interés anual</small><strong>${escapeHtml(offer.annualInterestRate??'Pendiente de oferta')}</strong></div>
          </div>
        </div>
      </div>
      <div class="mobile-offer-accordion is-collapsed" data-mobile-offer-accordion>
        <button type="button" class="mobile-offer-accordion-head" aria-expanded="false"><span><b>Procedimientos incluidos · ${procedureCount}</b><small>${procedureCount} procedimientos con ${escapeHtml(mainDoctor)}.</small></span><span class="mobile-accordion-arrow">⌄</span></button>
        <div class="mobile-offer-accordion-body">${renderOfferProcedureDetail()}</div>
      </div>
      ${offer.initialPaymentRequired?`<div class="mobile-offer-accordion is-collapsed" data-mobile-offer-accordion><button type="button" class="mobile-offer-accordion-head" aria-expanded="false"><span><b>Pagos iniciales requeridos</b><small>${escapeHtml(String(offer.initialInstallments))} pagos iniciales · ${money(initialPaymentAmount)} total · ${money(initialPaymentEach)} cada pago · ${escapeHtml(initialPaymentStatusLabel)}</small></span><span class="mobile-accordion-arrow">⌄</span></button><div class="mobile-offer-accordion-body"><div class="initial-payment-card"><div class="initial-title">Pagos iniciales requeridos</div><div class="initial-copy"><span class="desktop-initial-copy">Esta oferta requiere cubrir un pago inicial equivalente a <b>${escapeHtml(String(offer.initialInstallments))} pagos</b>. Puedes cubrirlos conforme a tu calendario de pagos elegido o liquidarlos antes en una sola exhibición si quieres avanzar más rápido. El pago completo al doctor, clínica u hospital se liberará cuando esos pagos iniciales queden cubiertos. El número de pagos puede variar según las condiciones aprobadas.</span><span class="mobile-initial-copy">${initialMobileCopy}</span></div><div class="initial-grid"><div class="initial-mini"><small>Cuotas</small><strong>${escapeHtml(String(offer.initialInstallments))}</strong></div><div class="initial-mini"><small>Monto total</small><strong>${money(initialPaymentAmount)}</strong></div><div class="initial-mini"><small>Monto de cada pago</small><strong>${money(initialPaymentEach)}</strong></div><div class="initial-mini"><small>Estatus</small><strong>${escapeHtml(initialPaymentStatusLabel)}</strong></div></div></div></div></div>`:''}
      ${offerAvailable && !state.offerRejected?`<div class="mobile-offer-accordion is-collapsed" data-mobile-offer-accordion><button type="button" class="mobile-offer-accordion-head" aria-expanded="false"><span><b>Configura tus pagos</b><small>Elige frecuencia y día de pago.</small></span><span class="mobile-accordion-arrow">⌄</span></button><div class="mobile-offer-accordion-body"><div class="payment-config" data-payment-config><div class="payment-config-copy"><b>Configura tus pagos</b><small>${showBiweekly?'Primero define cómo prefieres pagar y luego elige qué día o días.':'Primero define qué día quieres hacer tu pago.'}</small></div><div class="payment-config-fields">${showBiweekly?`<div><label>Frecuencia de pago</label><select data-payment-frequency>${frequencyOptions}</select></div>`:''}${paymentFields}</div></div><div class="post-actions post-actions-positive-right offer-mobile-actions"><button class="doc-action primary ui-action-commitment" type="button" data-stage-action="accept-offer" ${!offerAvailable||state.offerAccepted||state.offerRejected?'disabled':''}>Aceptar oferta</button><button class="doc-action ui-action-secondary" type="button" data-stage-action="view-offer" ${!offerAvailable?'disabled':''}>Ver oferta</button><button class="doc-action danger ui-action-danger" type="button" data-stage-action="reject-offer" ${!offerAvailable||state.offerAccepted||state.offerRejected?'disabled':''}>Rechazar oferta</button></div></div></div>`:''}
      ${!offerAvailable || state.offerRejected?`<div class="post-actions post-actions-positive-right"><button class="doc-action ui-action-secondary" type="button" data-stage-action="view-offer" ${!offerAvailable?'disabled':''}>Ver oferta</button><button class="doc-action danger ui-action-danger" type="button" data-stage-action="reject-offer" ${!offerAvailable||state.offerAccepted||state.offerRejected?'disabled':''}>Rechazar oferta</button><button class="doc-action primary ui-action-commitment" type="button" data-stage-action="accept-offer" ${!offerAvailable||state.offerAccepted||state.offerRejected?'disabled':''}>Aceptar oferta</button></div>`:''}
    </div>
    ${offerAvailable && state.offerAccepted?renderReferencesCard():''}
    <div class="post-card ${contractClass} mobile-stage-accordion is-collapsed" data-mobile-stage-accordion>
      <div class="post-card-head mobile-stage-accordion-head">
        <div><b>${escapeHtml(contractCtx.title)}</b><small>${escapeHtml(contractCtx.copy)}</small></div>
        <span class="chip ${contractStatus.cls}">${contractStatus.label}</span>
      </div>
      <div class="mobile-stage-accordion-body">
        ${(state.preferredPaymentDay||state.firstPaymentDay)?`<div class="post-note">${getPaymentScheduleLabel()}. La fecha final puede ajustarse según la formalización del crédito.</div>`:''}
        ${contractCtx.instructionHtml||''}
        ${state.signedContractFileName && !contractCtx.isSigned?`<div class="post-note"><b>Documento firmado enviado para revisión.</b><br>${escapeHtml(state.signedContractFileName)}</div>`:''}
        ${renderPatientContractActions(contractCtx)}
        ${renderDemoPostApprovalControls()}
      </div>
    </div>
    ${offer.initialPaymentRequired?`<div class="post-card ${initialClass} mobile-stage-accordion is-collapsed" data-mobile-stage-accordion><div class="post-card-head mobile-stage-accordion-head"><div><b>Pagos iniciales requeridos</b><small>${state.initialPaymentPaid?'Tu pago inicial ya fue cubierto.':`${escapeHtml(String(offer.initialInstallments))} pagos iniciales · ${money(initialPaymentAmount)} total · ${money(initialPaymentEach)} cada pago · ${escapeHtml(initialPaymentStatusLabel)}`}</small></div><span class="chip ${initialStatus.cls}">${initialStatus.label}</span></div><div class="mobile-stage-accordion-body"><div class="post-summary-grid"><div class="post-mini"><small>Cuotas</small><strong>${escapeHtml(String(offer.initialInstallments))}</strong></div><div class="post-mini"><small>Monto total</small><strong>${money(initialPaymentAmount)}</strong></div><div class="post-mini"><small>Monto de cada pago</small><strong>${money(initialPaymentEach)}</strong></div><div class="post-mini"><small>Estatus</small><strong>${escapeHtml(initialPaymentStatusLabel)}</strong></div></div><div class="post-actions"><button class="doc-action ui-action-secondary" type="button" data-stage-action="view-initial-payment" ${!isPatientContractSigned()?'disabled':''}>Ver instrucciones</button></div></div></div>`:''}
    <div class="post-card ${paymentClass} mobile-stage-accordion is-collapsed" data-mobile-stage-accordion>
      <div class="post-card-head mobile-stage-accordion-head">
        <div><b>Pago al doctor, clínica u hospital</b><small>${state.doctorPaymentPaid?'El comprobante de pago está disponible.':(paymentAvailable?'Estamos preparando el pago al doctor, clínica u hospital.':'Pendiente · Se habilita cuando se cumplan las condiciones de activación.')}</small></div>
        <span class="chip ${paymentStatus.cls}">${paymentStatus.label}</span>
      </div>
      <div class="mobile-stage-accordion-body">
        ${renderDoctorPaymentItems()}
        <div class="post-actions"><button class="doc-action ui-action-secondary" type="button" data-stage-action="view-payment" ${!state.doctorPaymentPaid?'disabled':''}>Ver comprobante</button></div>
      </div>
    </div>
    <div class="post-card ${scheduleClass} mobile-stage-accordion is-collapsed" data-mobile-stage-accordion>
      <div class="post-card-head mobile-stage-accordion-head">
        <div><b>Tabla de amortización</b><small>${scheduleAvailable?'Consulta fechas, monto de pago y estatus registrados.':contractSigned?'Pendiente de recibir de administración.':'Bloqueada · Se habilita cuando tu crédito quede formalizado.'}</small></div>
        <span class="chip ${scheduleStatus.cls}">${scheduleStatus.label}</span>
      </div>
      <div class="mobile-stage-accordion-body">
        ${contractSigned?renderMiniAmortizationSummary():''}
        <div class="post-actions"><button class="doc-action ui-action-secondary" type="button" data-stage-action="view-schedule" ${!scheduleAvailable?'disabled':''}>Ver tabla</button></div>
      </div>
    </div>
  </div>`;
}

function isPortalOfferMobileView(){
  return typeof window!=='undefined' && window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
}
function renderPostApprovalFlow(){
  return isPortalOfferMobileView() ? renderPostApprovalFlowMobile() : renderPostApprovalFlowDesktop();
}

function ensureReferences(){
  if(!Array.isArray(state.references)) state.references=[];
  while(state.references.length<2) state.references.push({name:'',phone:'',relationship:'',relationshipType:'',relationshipOther:''});
  return state.references;
}
function renderReferencesCard(){
  const refs=PulzzoPatientDemo.patientSubmitted(state)?(state.references||[]):ensureReferences();
  const relationOptions=['Madre','Padre','Primo','Hermano','Tío','Otro'];
  const rows=[0,1].map(i=>{
    const current=refs[i]?.relationshipType || refs[i]?.relationship || '';
    const custom=refs[i]?.relationshipOther || (!relationOptions.includes(current)?current:'');
    const selected=relationOptions.includes(current)?current:(custom?'Otro':'');
    const options=`<option value="">Selecciona</option>`+relationOptions.map(opt=>`<option value="${escapeHtml(opt)}" ${selected===opt?'selected':''}>${escapeHtml(opt)}</option>`).join('');
    return `<div class="reference-card"><b>Referencia ${i+1}</b><div class="reference-grid reference-grid-with-phone"><div><label>Nombre completo</label><input id="referenceName${i}" type="text" value="${escapeHtml(refs[i]?.name||'')}" placeholder="Nombre completo"></div><div><label>Teléfono y/o WhatsApp</label><input id="referencePhone${i}" type="tel" inputmode="numeric" autocomplete="tel" maxlength="12" value="${escapeHtml(formatReferencePhone(refs[i]?.phone||''))}" placeholder="55 1234 5678" oninput="formatReferencePhoneInput(this)" onpaste="setTimeout(()=>formatReferencePhoneInput(this),0)"></div><div><label>Parentesco</label><select id="referenceRelation${i}" onchange="toggleReferenceOther(${i})">${options}</select></div><div id="referenceOtherWrap${i}" class="reference-other-field ${selected==='Otro'?'':'hidden'}"><label>Especifica el parentesco</label><input id="referenceOther${i}" type="text" value="${escapeHtml(custom)}" placeholder="Ej. pareja, amigo, familiar"></div></div></div>`;
  }).join('');
  return `<div class="post-card ready references-section-card"><div class="post-card-head"><div><b>Referencias personales</b><small>Agrega dos referencias personales para completar tu expediente.</small></div><span class="chip ${state.referencesSaved?'ready':'active'}">${state.referencesSaved?'Guardadas':'Pendiente'}</span></div><div class="references-wrap">${rows}</div><div id="referencesValidationMsg" class="reference-validation-msg"></div><div class="post-actions post-actions-positive-right"><button class="doc-action primary ui-action-primary" type="button" data-stage-action="save-references">Guardar referencias</button></div></div>`;
}
function toggleReferenceOther(i){
  const select=document.getElementById(`referenceRelation${i}`);
  const wrap=document.getElementById(`referenceOtherWrap${i}`);
  if(!select||!wrap) return;
  wrap.classList.toggle('hidden',select.value!=='Otro');
}

function clearReferencesValidation(){
  const card=document.querySelector('.references-section-card');
  const msg=document.getElementById('referencesValidationMsg');
  if(msg){msg.textContent='';msg.classList.remove('active');}
  card?.querySelectorAll('.ux-missing,.ux-error-msg').forEach(el=>{
    if(el.classList?.contains('ux-error-msg')) el.remove();
    else el.classList.remove('ux-missing');
  });
  document.querySelectorAll('#view-portal > .validation-guide, #view-portal .validation-guide').forEach(el=>el.remove());
}
function showReferencesValidation(message,target){
  const card=document.querySelector('.references-section-card') || document.querySelector('.reference-card');
  const msg=document.getElementById('referencesValidationMsg');
  clearReferencesValidation();
  if(msg){msg.textContent=message;msg.classList.add('active');}
  if(target){
    target.classList.add('ux-missing');
    const refCard=target.closest?.('.reference-card');
    refCard?.classList.add('ux-missing');
  }
  (target || msg || card)?.scrollIntoView({behavior:'smooth',block:'center'});
  setTimeout(()=>{try{target&&target.focus&&target.focus({preventScroll:true});}catch(e){}},250);
}
function validateReferencePhoneValue(value){
  return String(value||'').replace(/[^0-9]/g,'').slice(0,10);
}
function formatReferencePhone(phone){
  const digits=validateReferencePhoneValue(phone);
  return digits ? formatMxPhone(digits) : '';
}
function formatReferencePhoneInput(el){
  if(!el) return '';
  el.value=formatReferencePhone(el.value);
  return el.value;
}
function saveReferences(){
  if(PulzzoPatientDemo.patientSubmitted(state)){showValidationGuide('portal','Las referencias enviadas están bloqueadas. Solicita una corrección a backoffice.',null);return;}

  const refs=[0,1].map(i=>{
    const relation=document.getElementById(`referenceRelation${i}`)?.value||'';
    const other=document.getElementById(`referenceOther${i}`)?.value.trim()||'';
    const phone=(document.getElementById(`referencePhone${i}`)?.value||'').replace(/[^0-9]/g,'').slice(0,10);
    const phoneEl=document.getElementById(`referencePhone${i}`);
    if(phoneEl) phoneEl.value=formatReferencePhone(phone);
    return {
      name:document.getElementById(`referenceName${i}`)?.value.trim()||'',
      phone,
      relationship:relation==='Otro'?other:relation,
      relationshipType:relation,
      relationshipOther:relation==='Otro'?other:''
    };
  });
  for(let i=0;i<refs.length;i++){
    const nameEl=document.getElementById(`referenceName${i}`);
    const phoneEl=document.getElementById(`referencePhone${i}`);
    const relationEl=document.getElementById(`referenceRelation${i}`);
    const otherEl=document.getElementById(`referenceOther${i}`);
    if(!refs[i].name){ showReferencesValidation(`Completa el nombre de la referencia ${i+1}.`,nameEl); return; }
    if(!/^\d{10}$/.test(refs[i].phone)){ showReferencesValidation(`El teléfono y/o WhatsApp de la referencia ${i+1} debe tener 10 dígitos.`,phoneEl); return; }
    if(!refs[i].relationshipType){ showReferencesValidation(`Selecciona el parentesco de la referencia ${i+1}.`,relationEl); return; }
    if(refs[i].relationshipType==='Otro' && !refs[i].relationshipOther){ showReferencesValidation(`Especifica el parentesco de la referencia ${i+1}.`,otherEl); return; }
  }
  clearReferencesValidation(); state.references=refs; state.referencesSaved=true; saveState(); prepareBackendPayload(); renderPortal(); const preSubmitReferences=document.getElementById('preSubmitReferences'); if(preSubmitReferences)preSubmitReferences.innerHTML=renderReferencesCard(); return true;
}

document.addEventListener('pointerdown',e=>{
  const btn=e.target?.closest?.('[data-stage-action="save-references"],[data-stage-action="sign-contract"]');
  if(!btn || btn.disabled) return;
  btn.classList.add('is-click-feedback');
  setTimeout(()=>btn.classList.remove('is-click-feedback'),160);
});
function getPatientServicingProjection(){
  try{
    assertApplicationFresh();
    const accountId=patientFromStorage.patientAccountId;
    const envelope=state.servicingProjection;
    if(!accountId || state.patientAccountId!==accountId || !isPatientContractSigned())return null;
    if(!window.PulzzoDemoServicing?.validCached(envelope,{kind:'patient_servicing',accountId,applicationId:state.applicationId}))return null;
    const payload=envelope.payload;
    if(payload.patientAccountId!==accountId || payload.sourceApplicationId!==state.applicationId || !Array.isArray(payload.rows) || payload.rows.some(row=>!row || typeof row!=='object' || Array.isArray(row)))return null;
    if(!state.demoBridgeCaseId || payload.creditId!==state.demoBridgeCaseId || !state.demoBridgeOfferFingerprint || payload.offerFingerprintDigest!==window.PulzzoDemoServicing.digestText(window.PulzzoDemoBridge.fingerprint(state.offer||{})))return null;
    return payload;
  }catch(error){return null;}
}
function servicingMoney(value){return typeof value==='number' && Number.isFinite(value)?PulzzoPatientDemo.money(value):'Pendiente de confirmar';}
function servicingDate(value){
  const date=String(value||'');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return 'Fecha pendiente';
  return date.slice(8,10)+'/'+date.slice(5,7)+'/'+date.slice(0,4);
}
function renderServicingPending(){return '<div class="post-note" role="status"><b>Calendario pendiente de recibir de administración.</b><br>Cuando esté disponible, usa “Recibir calendario y saldo de administración”. Solo se mostrarán las fechas, saldos y pagos registrados de esta solicitud; no se calcula un calendario ilustrativo.</div>';}
function renderServicingSummary(projection){
  const summary=projection.summary||{}, initial=projection.initialPayments||{}, fee=summary.openingFee||{};
  const upfront=fee.mode==='upfront'?`<div class="post-note"><b>Comisión de apertura upfront (cobro separado):</b> ${escapeHtml(servicingMoney(fee.due))} · Pagado: ${escapeHtml(servicingMoney(fee.paid))} · Pendiente: ${escapeHtml(servicingMoney(fee.pending))}<br>No forma parte de los pagos iniciales del calendario.</div>`:fee.mode==='financed'?'<div class="post-note">La comisión de apertura está incluida en el capital del crédito; no hay cobro upfront separado.</div>':'';
  const calendar=summary.calendarStatus==='preliminary'?'<div class="post-note">Calendario preliminar recibido de administración; pendiente de dispersión.</div>':summary.calendarStatus==='blocked'?'<div class="post-note">Calendario bloqueado: la administración aún no tiene cuotas disponibles.</div>':'';
  const next=summary.settled?'Crédito liquidado':summary.nextDueDate?servicingMoney(summary.nextPaymentAmount)+' · '+servicingDate(summary.nextDueDate):'Sin próximo pago registrado';
  return `<div class="post-note" data-servicing-summary><b>${summary.settled?'Estatus:':'Próximo vencimiento pendiente:'}</b> ${escapeHtml(next)}<br><b>Saldo de capital:</b> ${escapeHtml(servicingMoney(summary.outstanding))} · <b>${escapeHtml((typeof PulzzoServicingCalendar!=='undefined'&&PulzzoServicingCalendar.montoLabel)?PulzzoServicingCalendar.montoLabel(projection):'Monto en atraso')}:</b> ${escapeHtml(servicingMoney(summary.overdue))}<br><small>Consulta de solo lectura · Crédito ${escapeHtml(projection.creditId)} · Corte recibido: ${escapeHtml(projection.calculatedAt||'Pendiente')}</small></div>${Number(initial.required)>0?`<div class="post-note"><b>Pagos iniciales requeridos:</b> ${escapeHtml(String(initial.covered))} de ${escapeHtml(String(initial.required))} cubiertos · Pendiente: ${escapeHtml(servicingMoney(initial.pendingAmount))}<br>Son pagos iniciales del crédito. La comisión de apertura upfront, cuando aplica, es un cobro separado.</div>`:''}${upfront}${calendar}`;
}
function renderMiniAmortizationSummary(){
  const projection=getPatientServicingProjection();
  return projection?renderServicingSummary(projection):renderServicingPending();
}
function getAmortizationSchedule(){
  const projection=getPatientServicingProjection();
  return projection?projection.rows.map(row=>({...row})):[];
}

function getPostApprovalPayload(){const contractCtx=getPatientContractSignatureContext(); return {demo:true,offer:PulzzoPatientDemo.offerAvailable(state)?(state.offer||getPostApprovalOffer()):null,offerAccepted:!!state.offerAccepted,offerRejected:!!state.offerRejected,preferredPaymentDay:state.preferredPaymentDay||null,contractSigned:!!contractCtx.isSigned,contractRejected:!!state.contractRejected,signatureStatus:state.signatureStatus||null,signatureMethod:state.signatureMethod||null,signatureSource:state.signatureSource||null,signedContractUrl:state.signedContractUrl||state.signedDocumentUrl||null,doctorPaymentPaid:!!state.doctorPaymentPaid,amortizationReady:!!(state.amortizationReady||contractCtx.isSigned)};}
function openPortalFlowModal(title,html,actionsHtml){const modal=document.getElementById('documentModal'),body=document.getElementById('documentModalBody'),h=document.getElementById('documentModalTitle'),actions=document.getElementById('documentModalActions'); if(!modal||!body) return; h.textContent=title||'Detalle'; body.innerHTML=`<div class="modal-content-card">${html}</div>`; if(actions){actions.innerHTML=actionsHtml||'<button class="btn btn-primary ui-action-secondary" type="button" onclick="closeDocumentModal()">Cerrar</button>';} activateDocumentModal(modal);}
function showOfferModal(){
  const o=getPostApprovalOffer();
  const initialAmount=Number(o.initialPaymentTotal||0);
  const initialPaymentEach=Number(o.initialPaymentEach||0);
  const initialPaymentStatusLabel=o.initialPaymentStatus||(state.initialPaymentPaid?'Cubierto':'Pendiente');
  openPortalFlowModal('Oferta final',`<div class="modal-summary-grid"><div class="post-mini"><small>Monto aprobado</small><strong>${money(o.approvedAmount)}</strong></div><div class="post-mini"><small>Pago mensual</small><strong>${escapeHtml(o.monthlyPayment)}</strong></div><div class="post-mini"><small>Plazo</small><strong>${o.termMonths} meses</strong></div><div class="post-mini"><small>Vigencia</small><strong>${escapeHtml(visibleDateMX(o.validUntil))} · Fin del día, Ciudad de México</strong></div><div class="post-mini"><small>Comisión por apertura</small><strong>${escapeHtml(typeof o.openingFee==='number'?`${o.openingFee}%`:o.openingFee??'Pendiente de oferta')}</strong>${o.openingFeeDisclosure?`<small>${escapeHtml(o.openingFeeDisclosure)}</small>`:''}</div><div class="post-mini"><small>Tasa de interés anual</small><strong>${escapeHtml(o.annualInterestRate??'Pendiente de oferta')}</strong></div>${o.initialPaymentRequired?`<div class="post-mini"><small>Pago inicial</small><strong>${money(initialAmount)}</strong></div><div class="post-mini"><small>Equivale a</small><strong>${escapeHtml(String(o.initialInstallments))} cuotas</strong></div>`:''}</div>${renderOfferProcedureDetail()}<div class="post-note">Revisa cuidadosamente monto, plazo, pago, vigencia y condiciones antes de aceptar la oferta.</div>`);}
function showContractModal(){
  const contractCtx=getPatientContractSignatureContext();
  const title=contractCtx.title;
  const cardChip=contractCtx.isSigned?'Firmado':(contractCtx.mode==='autographic'?'Firma autógrafa':(contractCtx.mode==='digital_manual'?'Firma digital':'Documento contractual'));
  const actions=contractCtx.isSigned
    ? `<button class="doc-action primary ui-action-secondary" type="button" data-stage-action="view-contract-document">Ver documento firmado</button>`
    : `${contractCtx.secondaryAction}${contractCtx.primaryAction}`;
  const modalInstruction=contractCtx.mode==='digital_api'
    ? 'Ver documento solo abre el PDF para consulta. Firmar abre el flujo de firma digital.'
    : contractCtx.mode==='autographic'
      ? 'Para continuar con la firma autógrafa, revisa y descarga tu contrato y pagaré. Después imprime todas las páginas, firma donde corresponda y adjunta el documento firmado en formato PDF o imagen legible.'
      : 'Consulta el documento y sigue las instrucciones de Pulzzo para continuar.';
  const modalSteps=contractCtx.mode==='autographic'
    ? `<div class="post-note"><b>Pasos para firma autógrafa</b><br>1. Verifica que tus datos y condiciones sean correctos.<br>2. Imprime el documento completo.<br>3. Firma en los espacios indicados.<br>4. Escanea o toma foto clara del documento firmado.<br>5. Adjunta el archivo para revisión de Pulzzo.</div>`
    : '';
  openPortalFlowModal(title,`<div class="post-note"><b>${escapeHtml(contractCtx.copy)}</b><br>${modalInstruction}</div>${modalSteps}<div class="contract-pdf-card"><div class="contract-pdf-icon">📄</div><div style="flex:1"><b>Contrato de crédito y pagaré.pdf</b><span>${contractCtx.isSigned?'Documento firmado disponible para consulta.':'Documento PDF con las condiciones de tu crédito.'}</span></div><span class="chip ${contractCtx.isSigned?'ready':'active'}">${cardChip}</span></div>${state.signedContractFileName && !contractCtx.isSigned?`<div class="post-note"><b>Documento firmado enviado para revisión.</b><br>${escapeHtml(state.signedContractFileName)}</div>`:''}`,actions);
}
function getContractPdfUrl(){
  const contractCtx=getPatientContractSignatureContext();
  if(contractCtx.isSigned){
    return contractCtx.signedUrl || contractCtx.baseUrl || 'about:blank';
  }
  return contractCtx.baseUrl || 'about:blank';
}
function showContractDocumentPreview(){
  const contractCtx=getPatientContractSignatureContext();
  const url=getContractPdfUrl();
  openDocumentModal(url,contractCtx.isSigned?'Contrato y pagaré firmados.pdf':'Contrato de crédito y pagaré.pdf','application/pdf');
  const actions=document.getElementById('documentModalActions');
  if(actions){
    if(contractCtx.isSigned){
      actions.innerHTML=`<button class="doc-action ui-action-secondary" type="button" data-stage-action="view-contract">Volver</button>`;
    }else{
      actions.innerHTML=`<button class="doc-action ui-action-secondary" type="button" data-stage-action="view-contract">Volver</button>${contractCtx.mode==='digital_api'?`<button class="doc-action primary ui-action-commitment" type="button" data-stage-action="sign-contract">Firmar digitalmente</button>`:''}${contractCtx.mode==='autographic'?`<button class="doc-action primary ui-action-commitment" type="button" data-stage-action="upload-signed-contract">Adjuntar documento firmado</button>`:''}`;
    }
  }
}
function uploadSignedContractDemo(){
  const input=document.createElement('input');
  input.type='file';
  input.accept='application/pdf,image/*';
  input.style.display='none';
  input.addEventListener('change',()=>{
    const file=input.files&&input.files[0];
    if(!file){ input.remove(); return; }
    state.signedContractFileName=file.name;
    state.signatureStatus='uploaded_review';
    state.signatureMethod=state.signatureMethod||'autografa';
    state.signatureSource='manual';
    saveState();
    prepareBackendPayload();
    renderPortal();
    showContractModal();
    input.remove();
  });
  document.body.appendChild(input);
  input.click();
}
function referencesAreComplete(){
  const refs=Array.isArray(state.references)?state.references:[];
  if(!state.referencesSaved || refs.length<2) return false;
  return refs.slice(0,2).every(ref=>{
    const name=String(ref?.name||'').trim();
    const phone=String(ref?.phone||'').replace(/[^0-9]/g,'');
    const rel=String(ref?.relationship||ref?.relationshipType||'').trim();
    return !!name && /^\d{10}$/.test(phone) && !!rel;
  });
}
function requireReferencesBeforeSignature(){
  if(referencesAreComplete()) return true;
  closeDocumentModal();
  const target=document.querySelector('.reference-card') || document.querySelector('[data-stage-action="save-references"]') || document.querySelector('.post-approval-grid');
  showValidationGuide('portal','Completa tus referencias antes de firmar.',target);
  return false;
}
function showSignatureApiPlaceholder(){
  openPortalFlowModal('Firma digital',`<div class="post-note"><b>Flujo de firma digital.</b><br>En producción este botón conectará con la API de firma para que el cliente firme el contrato y pagaré. Esta vista demo no debe marcar el documento como firmado automáticamente.</div><div class="contract-pdf-card"><div class="contract-pdf-icon">✍️</div><div style="flex:1"><b>Firma pendiente</b><span>Conectar aquí la API de firma digital.</span></div><span class="chip active">API de firma</span></div>`,`<button class="doc-action ui-action-secondary" type="button" data-stage-action="view-contract">Volver al documento</button><button class="doc-action primary ui-action-secondary" type="button" onclick="closeDocumentModal()">Cerrar</button>`);
}
function showInitialPaymentModal(){
  const o=getPostApprovalOffer();
  const initialAmount=Number(o.initialPaymentTotal||0);
  const initialPaymentEach=Number(o.initialPaymentEach||0);
  const initialPaymentStatusLabel=o.initialPaymentStatus||(state.initialPaymentPaid?'Cubierto':'Pendiente');
  openPortalFlowModal('Pagos iniciales requeridos',`<div class="post-note"><b>Condición de activación del crédito.</b><br>Para liberar el pago completo al doctor, clínica u hospital, primero deberás cubrir el pago inicial indicado. Puedes cubrirlo conforme a tu calendario de pagos elegido o liquidarlo antes en una sola exhibición si quieres avanzar más rápido. El pago al doctor, clínica u hospital se liberará cuando esos pagos iniciales queden cubiertos.</div><div class="modal-summary-grid"><div class="post-mini"><small>Cuotas</small><strong>${escapeHtml(String(o.initialInstallments))}</strong></div><div class="post-mini"><small>Monto total</small><strong>${money(initialAmount)}</strong></div><div class="post-mini"><small>Monto de cada pago</small><strong>${money(initialPaymentEach)}</strong></div><div class="post-mini"><small>Estatus</small><strong>${escapeHtml(initialPaymentStatusLabel)}</strong></div></div>`);}
function showPaymentModal(){
  openPortalFlowModal('Comprobante de pago al doctor, clínica u hospital',`<div class="post-note"><b>Pago al doctor, clínica u hospital.</b><br>Cuando el comprobante esté disponible, podrás consultarlo aquí.</div>${renderDoctorPaymentItems()}`);
}
function showScheduleModal(){
  try{assertApplicationFresh();}catch(error){return;}
  const projection=getPatientServicingProjection();
  openPortalFlowModal('Tabla de amortización',projection?PulzzoServicingCalendar.render(projection):renderServicingPending());
}

function getOfferActionRoot(triggerElement){
  return triggerElement?.closest?.('[data-offer-card], [data-mobile-offer-accordion], .post-card, .portal-tab-panel') || document.querySelector('.portal-tab-panel[data-portal-panel="oferta"]') || document;
}

function readOfferPaymentSelection(triggerElement){
  const root=getOfferActionRoot(triggerElement);
  const paymentConfig=root.querySelector('.payment-config') || root;
  const frequencyEl=paymentConfig.querySelector('[data-payment-frequency]');
  const dayEl=paymentConfig.querySelector('[data-payment-day]');
  const pairEl=paymentConfig.querySelector('[data-biweekly-payment-pair]');
  const selectedFrequency=normalizePaymentFrequencyValue(frequencyEl ? frequencyEl.value : state.paymentFrequency);
  let selectedPaymentDay='';
  if(selectedFrequency==='Quincenal'){
    selectedPaymentDay=pairEl?.value || state.preferredPaymentDay || '5 y 20';
    if(!isValidBiweeklyPaymentDay(selectedPaymentDay)) selectedPaymentDay='5 y 20';
  }else{
    selectedPaymentDay=dayEl?.value || state.preferredPaymentDay || '12';
    if(!isValidMonthlyPaymentDay(selectedPaymentDay)) selectedPaymentDay='12';
  }
  const quoted=state.offer||{};
  const quotedFrequency=quoted.paymentFrequency||quoted.frequency;
  const dayKey=value=>String(value??'').toLowerCase().replace(/último día del mes|ultimo dia del mes|fin de mes/g,'last_day').replace(/ y /g,'_').replace(/\s/g,'');
  const quotedDay=quoted.paymentDayOption||quoted.preferredPaymentDay||quoted.paymentDay||(Array.isArray(quoted.paymentDays)?quoted.paymentDays.join('_'):'');
  if((quotedFrequency && normalizePaymentFrequencyValue(quotedFrequency==='biweekly'?'Quincenal':quotedFrequency==='monthly'?'Mensual':quotedFrequency)!==selectedFrequency)||(quotedDay && dayKey(quotedDay)!==dayKey(selectedPaymentDay)))return {ok:false,message:'El calendario elegido no coincide con la oferta cotizada. Solicita una oferta actualizada antes de aceptar.',target:paymentConfig};
  return {ok:true, frequency:selectedFrequency, paymentDay:selectedPaymentDay, target:paymentConfig};
}

function handleOfferPaymentControlChange(target){
  if(state.offerAccepted||state.contractSigned)return false;
  try{assertApplicationFresh();}catch(error){return false;}
  if(!target?.matches?.('[data-payment-frequency],[data-payment-day],[data-biweekly-payment-pair]')) return false;
  if(target.matches('[data-payment-frequency]')){
    normalizeOfferPaymentState(target.value || 'Mensual');
  }
  if(target.matches('[data-payment-day]')){
    state.paymentFrequency='Mensual';
    state.preferredPaymentDay=target.value || '12';
    normalizeOfferPaymentState('Mensual');
  }
  if(target.matches('[data-biweekly-payment-pair]')){
    state.paymentFrequency='Quincenal';
    state.preferredPaymentDay=target.value || '5 y 20';
    normalizeOfferPaymentState('Quincenal');
  }
  saveState();
  prepareBackendPayload();
  renderPortal();
  return true;
}

document.addEventListener('change',e=>{ handleOfferPaymentControlChange(e.target); });
document.addEventListener('input',e=>{ handleOfferPaymentControlChange(e.target); });

function handlePostApprovalAction(action, triggerElement){
  if(action!=='save-references' && !patientHolderActionAllowed())return;
  try{assertApplicationFresh();}catch(error){return;}
  if(action==='demo-signature-api'){ applyDemoPostApprovalStage('demo_signature_api'); return; }
  if(action==='demo-signature-digital-manual'){ applyDemoPostApprovalStage('demo_signature_digital_manual'); return; }
  if(action==='demo-signature-autographic'){ applyDemoPostApprovalStage('demo_signature_autographic'); return; }
  if(action==='demo-signature-signed'){ applyDemoPostApprovalStage('demo_signature_signed'); return; }
  if(action==='apply-demo-stage'){ const v=document.getElementById('demoPostApprovalStage')?.value||'pending'; applyDemoPostApprovalStage(v); return; }
  if(['view-offer','accept-offer','reject-offer'].includes(action) && !PulzzoPatientDemo.offerAvailable(state)) return;
  if(['accept-offer','reject-offer'].includes(action) && (state.offerAccepted||state.offerRejected)) return;
  if(['save-payment-day','view-contract','view-contract-document','sign-contract','upload-signed-contract','reject-contract'].includes(action) && (!state.offerAccepted||!PulzzoPatientDemo.offerAvailable(state))) return;
  if(['view-initial-payment','view-schedule'].includes(action) && !isPatientContractSigned()) return;
  if(action==='view-payment' && !state.doctorPaymentPaid) return;
  if(action==='view-offer') return showOfferModal();
  if(action==='accept-offer'){
    const before=JSON.parse(JSON.stringify(state));
    try{
      assertApplicationFresh();
      const selection=readOfferPaymentSelection(triggerElement);
      if(!selection.ok){ showValidationGuide('portal', selection.message, selection.target); return; }
      state.paymentFrequency=selection.frequency;
      state.preferredPaymentDay=selection.paymentDay;
      state.offerAccepted=true;
      state.offerAcceptedAt=new Date().toISOString();
      state.offerRejected=false;
      state.contractReady=true;
      delete state.firstPaymentDay;
      delete state.secondPaymentDay;
      saveState();
    }catch(error){
      Object.keys(state).forEach(key=>delete state[key]);Object.assign(state,before);
      showValidationGuide('portal',error.message?.includes('otra pestaña')?error.message:'No pudimos aceptar la oferta. Inténtalo nuevamente.',getOfferPaymentErrorTarget(triggerElement));
      return;
    }
    renderPortal();
    return;
  }
  if(action==='reject-offer'){ state.offerRejected=true; state.offerAccepted=false; state.rejectionSource='client_rejected_offer'; state.reapplyAllowed=true; state.offerRejectedAt=new Date().toLocaleDateString('es-MX',{day:'2-digit',month:'long',year:'numeric'}); saveState(); prepareBackendPayload(); renderPortal(); return; }
  if(action==='save-payment-day'){
    if(state.offerAccepted||state.contractSigned)return;
    const selection=readOfferPaymentSelection(triggerElement);
    if(!selection.ok){ showValidationGuide('portal', selection.message, selection.target); return; }
    state.paymentFrequency=selection.frequency;
    state.preferredPaymentDay=selection.paymentDay;
    delete state.firstPaymentDay;
    delete state.secondPaymentDay;
    state.contractReady=true;
    saveState(); prepareBackendPayload(); renderPortal(); return;
  }
  if(action==='save-references') return saveReferences();
  if(action==='view-contract') return showContractModal();
  if(action==='view-contract-document') return showContractDocumentPreview();
  if(action==='sign-contract'){ if(!requireReferencesBeforeSignature()) return; return showSignatureApiPlaceholder(); }
  if(action==='upload-signed-contract'){ if(!requireReferencesBeforeSignature()) return; return uploadSignedContractDemo(); }
  if(action==='reject-contract'){ state.contractRejected=true; saveState(); prepareBackendPayload(); renderPortal(); return; }
  if(action==='view-initial-payment') return showInitialPaymentModal();
  if(action==='view-payment') return showPaymentModal();
  if(action==='view-schedule') return showScheduleModal();
}

function renderPortalSatPasswordMetric(){
  const hasValue=!!state.ciecPassword;
  const mask=hasValue?'••••••••':'No capturada';
  return `<div class="metric sat-inline-card"><small>Contraseña del SAT</small><strong>Acceso visualizador</strong><div class="portal-secure-value"><div class="portal-secure-field-readonly"><span class="portal-secure-mask" data-secure-mask="satPassword" data-hidden="true">${escapeHtml(mask)}</span>${hasValue?`<button class="portal-secure-eye" type="button" data-toggle-secure="satPassword" aria-label="Mostrar u ocultar contraseña"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>`:''}</div></div><span style="display:block;margin-top:7px;color:var(--muted);font-size:12px">En revisión</span></div>`;
}


function portalHousingPaymentDisplay(housingStatus, paymentValue){
  const housing=String(housingStatus||'').toLowerCase();
  const applies=housing.includes('renta')||housing.includes('rent')||housing.includes('hipoteca')||housing.includes('mortgage');
  if(!applies)return 'No aplica';
  const raw=firstNonEmpty(paymentValue,'');
  if(!raw)return 'No especificado';
  const numeric=Number(String(raw).replace(/[^0-9.]/g,''));
  return numeric?money(numeric):String(raw);
}

function buildPortalAddressParts(){
  const ident=state.identity||{};
  const a=ident.address||{};
  const street=firstNonEmpty(a.street, a.calle, ident.addressStreet, state.addressStreet, state.calle, '');
  const exterior=firstNonEmpty(a.exterior, a.exteriorNumber, a.numeroExterior, ident.addressExterior, state.addressExterior, state.exteriorNumber, state.numeroExterior, '');
  const interior=firstNonEmpty(a.interior, a.interiorNumber, a.numeroInterior, ident.addressInterior, state.addressInterior, state.interiorNumber, state.numeroInterior, '');
  const colony=firstNonEmpty(a.colony, a.neighborhood, a.colonia, ident.addressColony, state.addressColony, state.colony, state.colonia, '');
  const municipality=firstNonEmpty(a.municipality, a.alcaldia, a.municipio, ident.addressMunicipality, state.addressMunicipality, state.municipality, state.alcaldia, state.municipio, '');
  const city=firstNonEmpty(a.city, ident.addressCity, state.addressCity, state.city, '');
  const stateName=firstNonEmpty(a.state, a.estado, ident.addressState, state.addressState, state.state, state.estado, '');
  const zip=firstNonEmpty(a.zip, a.zipCode, a.postalCode, a.codigoPostal, ident.addressZip, state.addressZip, state.zip, state.zipCode, state.postalCode, state.codigoPostal, '');
  const housingStatus=firstNonEmpty(ident.housingStatus, state.housingStatus, state.housing, state.livingSituation, '');
  const housingPayment=firstNonEmpty(ident.housingPayment, state.housingPayment, state.rentPayment, state.mortgagePayment, state.monthlyHousingPayment, state.montoRenta, state.montoHipoteca, '');
  const line1=[street, exterior?`No. ${exterior}`:'', interior?`Int. ${interior}`:''].filter(Boolean).join(' ');
  const line2=[colony, municipality||city, stateName, zip?`CP ${zip}`:''].filter(Boolean).join(', ');
  return {
    street:street||'No especificado',
    exterior:exterior||'No especificado',
    interior:interior||'No especificado',
    colony:colony||'No especificado',
    municipality:(municipality||city)||'No especificado',
    stateName:stateName||'No especificado',
    zip:zip||'No especificado',
    housingStatus:housingStatus||'No especificado',
    housingPayment:portalHousingPaymentDisplay(housingStatus,housingPayment),
    line1:line1||'Dirección no capturada',
    line2:line2||'Completa tu dirección para verla aquí'
  };
}

function portalTabLabel(tab){
  return ({resumen:'Resumen',datos:'Datos personales',documentos:'Documentos',oferta:'Oferta y contrato',historial:'Historial'})[tab] || 'Resumen';
}

function togglePortalMobileTabs(){
  const wrap=document.getElementById('portalMobileTabs');
  const trigger=document.getElementById('portalMobileTabTrigger');
  if(!wrap) return;
  const open=!wrap.classList.contains('open');
  wrap.classList.toggle('open',open);
  if(trigger) trigger.setAttribute('aria-expanded',open?'true':'false');
}

function closePortalMobileTabs(){
  const wrap=document.getElementById('portalMobileTabs');
  const trigger=document.getElementById('portalMobileTabTrigger');
  if(wrap) wrap.classList.remove('open');
  if(trigger) trigger.setAttribute('aria-expanded','false');
}

function setPortalTab(tab){
  const selected=tab||'resumen';
  document.querySelectorAll('.portal-tab').forEach(btn=>{
    const active=btn.dataset.portalTab===selected;
    btn.classList.toggle('active',active);
    btn.setAttribute('aria-selected',active?'true':'false');
  });
  document.querySelectorAll('.portal-mobile-tab-option').forEach(btn=>{
    const active=btn.dataset.portalMobileTab===selected;
    btn.classList.toggle('active',active);
    btn.setAttribute('aria-selected',active?'true':'false');
  });
  const mobileLabel=document.getElementById('portalMobileTabLabel');
  if(mobileLabel) mobileLabel.textContent=portalTabLabel(selected);
  document.querySelectorAll('.portal-tab-panel').forEach(panel=>{
    panel.classList.toggle('active',panel.dataset.portalPanel===selected);
  });
  closePortalMobileTabs();
}

function enforceIncomeOnlyInDatosPanel(){
  const datosPanel=document.querySelector('.portal-tab-panel[data-portal-panel="datos"]');
  const resumenPanel=document.querySelector('.portal-tab-panel[data-portal-panel="resumen"]');
  const incomeEl=document.getElementById('portalIncomeSummary');
  if(datosPanel && incomeEl){
    const incomeCard=incomeEl.closest('.portal-section-card');
    if(incomeCard && !datosPanel.contains(incomeCard)){
      datosPanel.appendChild(incomeCard);
    }
  }
  if(resumenPanel){
    resumenPanel.querySelectorAll('.portal-section-card').forEach(card=>{
      const title=(card.querySelector('h3')?.textContent||'').trim().toLowerCase();
      if(title==='perfil de ingresos' || title==='información financiera'){
        card.remove();
      }
    });
  }
}

function renderPortalNotifications(){
  const el=document.getElementById('portalNotifications');
  if(!el) return;
  const docs=getPortalDocsByProfile();
  const rejected=[];
  docs.forEach(d=>{
    if(d.status==='Corrección requerida' || d.canResubmit) rejected.push(d.name);
    if(d.kind==='group' && Array.isArray(d.files)){
      d.files.forEach(f=>{
        const st=f.status||'';
        if(st==='Corrección requerida' || f.canResubmit) rejected.push(d.name);
      });
    }
  });
  const unique=[...new Set(rejected)];
  if(unique.length){
    const docName=unique[0];
    el.innerHTML=`<div class="portal-notification warning"><div class="portal-notification-head"><span class="portal-notification-dot"></span><b>Corrección requerida</b></div><p>${escapeHtml(docName)} requiere revisión. Corrige solo el archivo solicitado por Pulzzo.</p><button type="button" class="doc-action danger ui-action-secondary" onclick="setPortalTab('documentos')">Ver documento</button></div>`;
  } else {
    el.innerHTML=`<div class="portal-notification clean"><div class="portal-notification-head"><span class="portal-notification-dot"></span><b>No tienes pendientes por ahora</b></div><p>Te avisaremos si necesitamos alguna corrección o si tu oferta final queda lista.</p></div>`;
  }
}

function renderPortal(){
  if(isSharedPatientCapture())return;
  try{assertApplicationFresh();}catch(error){return;}
  const p=state.procedure||{};
  const ident=state.identity||{};
  const fullName=firstNonEmpty(getFinalIdentityName(), getRegisteredFullName(), ident.name, 'Paciente');
  const displayName=(fullName||'').split(' ').slice(0,2).join(' ')||'Paciente';
  const status=getApplicationStatus();
  const shell=document.getElementById('portalShell');
  if(shell){ shell.classList.toggle('portal-denied', !!state.denied); }
  const set=(id,val)=>{const el=document.getElementById(id); if(el) el.textContent=val;};
  const heroName=document.getElementById('portalHeroName');
  const helloTitle=document.getElementById('portalHello');
  if(heroName){ heroName.textContent=(displayName||'Paciente').toUpperCase(); }
  else if(helloTitle){ helloTitle.textContent='Hola, '+displayName; }
  set('portalMainStatus',status.label);
  set('portalStatusChip',status.chip);
  set('portalRequestTitle','Solicitud actual');
  set('portalRequestCopy', state.denied ? 'Puedes ajustar la información e iniciar una nueva solicitud cuando quieras.' : (state.creditAuthConfirmed ? 'Tu solicitud fue enviada a evaluación. Aquí puedes consultar el avance, revisar documentos y dar seguimiento a los siguientes pasos.' : 'Tu solicitud está pendiente de autorización crediticia. Confirma tu NIP para enviarla a evaluación.'));
  set('portalAmount', money(p.amount||0));
  const providerData=p.procedureProviders||null;
  const providerItems=(providerData&&Array.isArray(providerData.procedures))?providerData.procedures:[];
  const isMultiPortalProcedure=providerItems.length>1 || (Array.isArray(p.procedures)&&p.procedures.length>1);
  set('portalProcedure', isMultiPortalProcedure ? `${providerItems.length || p.procedures.length} procedimientos incluidos` : (p.procedure || (Array.isArray(p.procedures)&&p.procedures.length?p.procedures.join(', '):'Pendiente')));
  set('portalSpecialty', p.specialty || (Array.isArray(p.specialties)&&p.specialties.length?p.specialties.join(', '):'Especialidad pendiente'));
  const doctor = p.doctorSource==='propio' ? [p.doctorPrefix,p.doctorName].filter(Boolean).join(' ') : (p.doctorName||'Pendiente');
  const uniqueProviders=[...new Set(providerItems.map(x=>x.provider).filter(Boolean).filter(x=>x!=='Pendiente de confirmar'&&x!=='Doctor, clínica u hospital principal'))];
  const providersSummaryEl=document.getElementById('portalProvidersSummary');
  if(providerItems.length>1 && providerData.mode==='different'){
    set('portalDoctor', uniqueProviders.length>1 ? `${uniqueProviders.length} doctores o clínicas definidos` : (uniqueProviders[0]||doctor||'Pendiente'));
    set('portalDoctorMeta', 'Ver detalle por procedimiento abajo');
    if(providersSummaryEl) providersSummaryEl.innerHTML=renderProcedureProviderSummary(providerData);
  }else if(providerItems.length>1 && providerData.mode==='same'){
    set('portalDoctor', uniqueProviders[0] || doctor || 'Pendiente');
    set('portalDoctorMeta', 'Mismo doctor, clínica u hospital para todos los procedimientos');
    if(providersSummaryEl) providersSummaryEl.innerHTML=renderProcedureProviderSummary(providerData);
  }else if(providerItems.length>1 && providerData.mode==='unknown'){
    set('portalDoctor', 'Atención médica pendiente de confirmar');
    set('portalDoctorMeta', 'Se confirmará antes de la oferta final');
    if(providersSummaryEl) providersSummaryEl.innerHTML=renderProcedureProviderSummary(providerData);
  }else{
    set('portalDoctor', doctor || 'Pendiente');
    set('portalDoctorMeta', p.doctorWhatsApp ? 'Teléfono y/o WhatsApp '+p.doctorWhatsApp : (p.doctorInstagram ? 'Instagram '+p.doctorInstagram : 'Puedes elegir después'));
    if(providersSummaryEl) providersSummaryEl.innerHTML='';
  }
  set('portalWhen', p.when||'Pendiente');
  set('portalMonthly', p.amount ? `Pago estimado: ${estimatedMonthly(p.amount)||'Pendiente'} · Plazo: ${state.selectedTerm||p.termMonths||'Pendiente'} meses` : 'Mensualidad estimada pendiente');
  const pr=state.patientRecipient || p.patientRecipient || {};
  const patientPiece=(pr.forWhom==='familiar' && pr.patientName)?` · Paciente: ${pr.patientName}`:'';
  set('portalRequestSummary','');
  const prs=document.getElementById('portalRequestSummary'); if(prs){prs.style.display='none';}
  const chip=document.getElementById('portalStatusChip'); if(chip){chip.className='chip '+(state.denied?'locked':'active');}
  const gchip=document.getElementById('portal-global-chip'); if(gchip){gchip.textContent=state.denied?'Rechazada':(state.creditAuthConfirmed?'En evaluación':'Pendiente'); gchip.className='chip '+(state.denied?'locked':'active');}

  const incomeLabels={nomina:'Empleado con nómina',independiente:'Independiente o negocio propio'};
  const incomeDescriptions={nomina:'Recibo nómina de una empresa.',independiente:'Trabajo por mi cuenta o tengo negocio.'};
  const getPortalExpectedDocsText=()=>{
    if(state.incomeType==='nomina') return 'Recibos de nómina y estados de cuenta';
    if(state.incomeType==='independiente'){
      if(state.ciecChoice==='yes') return isSharedPatientCapture()?'Consulta fiscal simulada y estados de cuenta':'Contraseña SAT / CIEC y estados de cuenta';
      if(state.ciecChoice==='no') return 'Estados de cuenta, CSF, declaraciones anuales, declaración mensual y opinión de cumplimiento';
      return isSharedPatientCapture()?'Pendiente de elegir recorrido fiscal demo':'Pendiente de seleccionar CIEC / SAT';
    }
    return 'No capturado';
  };
  const incomeEl=document.getElementById('portalIncomeSummary');
  if(incomeEl){
    const incomeItems=[
      {label:'Tipo de ingreso',value:incomeLabels[state.incomeType]||'No capturado',desc:incomeDescriptions[state.incomeType]||''},
      {label:'Ingresos mensuales',value:state.incomeMonthly||'No capturado'},
      {label:'Pago mensual cómodo',value:state.comfortablePayment||'No capturado'}
    ];
    if(state.incomeType==='independiente'){
      incomeItems.push({label:'CIEC / SAT',value:state.ciecChoice==='yes'?(isSharedPatientCapture()?'Simulada sin credenciales':'Compartida'):(state.ciecChoice==='no'?'No compartida':'No definida')});
    }
    incomeItems.push({label:'Documentos esperados',value:getPortalExpectedDocsText()});
    incomeEl.innerHTML=incomeItems.map(item=>`<div class="metric"><small>${escapeHtml(item.label)}</small><strong>${escapeHtml(item.value)}</strong>${item.desc?`<span>${escapeHtml(item.desc)}</span>`:''}</div>`).join('');
  }

  enforceIncomeOnlyInDatosPanel();

  const progress=[
    {title:'Solicitud creada',desc:'Registro y cuenta Pulzzo',status:'Aprobado'},
    {title:'Procedimiento médico',desc:p.procedure?'Estimación preliminar guardada':'Pendiente de captura',status:state.procedureDone?'Aprobado':'Pendiente'},
    {title:'Identidad y domicilio',desc:state.identityDone?'Datos y biometría en validación':'INE, selfie y comprobante',status:state.identityDone?'En revisión':'Pendiente'},
    {title:'Ingresos',desc:state.incomeDone?'Perfil de ingresos capturado':'Tipo de ingreso y capacidad de pago',status:state.incomeDone?'Aprobado':'Pendiente'},
    {title:'Documentos',desc:state.documentsDone?'Documentos enviados a revisión':'Estados de cuenta y comprobantes',status:state.documentsDone?'En revisión':'Pendiente'},
    {title:'Oferta final',desc:'Disponible después de validación',status:'Bloqueado'}
  ];
  const prog=document.getElementById('portalProgress'); if(prog){prog.innerHTML=progress.map((s,i)=>{
    const cls=s.status==='Aprobado'?'done':(s.status==='Bloqueado'?'locked':'');
    const icon=s.status==='Aprobado'?'✓':(s.status==='En revisión'?'…':i+1);
    return `<div class="progress-step ${cls}"><div class="step-num">${icon}</div><div><b>${s.title}</b><span>${s.desc}</span></div><span class="chip ${statusClass(s.status)}">${s.status}</span></div>`;
  }).join('');}

  const docs=getPortalDocsByProfile();
  const docsEl=document.getElementById('portalDocs'); if(docsEl){docsEl.innerHTML=docs.map(renderPortalDocRow).join('');}
  renderPortalNotifications();

  const authEl=document.getElementById('portalCreditAuth'); if(authEl){
    const auth=state.creditAuth||{};
    const rows=[
      ['Estado', state.creditAuthConfirmed?(state.bureauAuthorizationStatus==='valid'?'Vigente':'Confirmada'):'Pendiente'],
      ['Medio de confirmación', state.creditAuthConfirmed?(auth.reusedForNewApplication?'Autorización previa vigente':channelLabel(auth.channel||selectedAuthChannel())):'Pendiente'],
      ['Fecha de autorización', auth.confirmedAt?new Date(auth.confirmedAt).toLocaleString('es-MX'):'Pendiente']
    ];
    authEl.innerHTML=rows.map(([k,v])=>`<div class="metric"><small>${k}</small><strong>${escapeHtml(v)}</strong></div>`).join('');
  }


  const stagesEl=document.getElementById('portalStages'); if(stagesEl){
    stagesEl.innerHTML=renderPostApprovalFlow();
  }

  const addressParts=buildPortalAddressParts();
  const personal=[
    ['Nombre',fullName||'No capturado'],
    ['Correo',patient.email||patient.correo||'No capturado'],
    ['Celular',patient.celular||patient.phone||'No capturado'],
    ['CURP',ident.curp||'No capturado'],
    ['RFC',ident.rfc||'No capturado'],
    ['Vivienda',ident.housingStatus||'No capturado']
  ];
  const personalEl=document.getElementById('portalPersonal');
  if(personalEl){
    personalEl.innerHTML=renderBorrowerPatientProfile(fullName)+`<div class="profile-details-clean">${personal.map(([k,v])=>`<div class="profile-detail-clean"><small>${escapeHtml(k)}</small><strong>${escapeHtml(v)}</strong></div>`).join('')}</div><div class="profile-address-card"><h3>Dirección</h3><p>Domicilio capturado para validación y contacto operativo.</p><div class="profile-address-grid"><div class="profile-detail-clean"><small>Calle</small><strong>${escapeHtml(addressParts.street)}</strong></div><div class="profile-detail-clean"><small>Número exterior</small><strong>${escapeHtml(addressParts.exterior)}</strong></div><div class="profile-detail-clean"><small>Número interior</small><strong>${escapeHtml(addressParts.interior)}</strong></div><div class="profile-detail-clean"><small>Colonia</small><strong>${escapeHtml(addressParts.colony)}</strong></div><div class="profile-detail-clean"><small>Alcaldía o municipio</small><strong>${escapeHtml(addressParts.municipality)}</strong></div><div class="profile-detail-clean"><small>Estado</small><strong>${escapeHtml(addressParts.stateName)}</strong></div><div class="profile-detail-clean"><small>Código postal</small><strong>${escapeHtml(addressParts.zip)}</strong></div><div class="profile-detail-clean"><small>Situación de vivienda</small><strong>${escapeHtml(addressParts.housingStatus)}</strong></div><div class="profile-detail-clean"><small>¿Cuánto pagas al mes?</small><strong>${escapeHtml(addressParts.housingPayment)}</strong></div></div></div>`;
  }
  const history=document.getElementById('portalHistory'); if(history){
    const canReapply=canStartNewApplication();
    const historyPatient=(state.patientRecipient?.forWhom==='familiar' && state.patientRecipient?.patientName)?`Paciente: ${state.patientRecipient.patientName}`:'Paciente: titular';
    const currentStatus = state.denied ? 'Rechazado por Pulzzo'
      : state.offerRejected ? 'Rechazado por cliente'
      : state.doctorPaymentPaid ? 'Pago al doctor, clínica u hospital realizado'
      : state.contractSigned ? 'Contrato firmado'
      : state.offerAccepted ? 'Oferta aceptada'
      : state.offerReady ? 'Oferta disponible'
      : state.creditAuthConfirmed ? 'En revisión'
      : 'Pendiente autorización';
    const previousRows=renderPreviousApplicationRows();
    const action=canReapply
      ? `<button class="doc-action primary ui-action-primary" type="button" onclick="openNewApplicationModal()">Iniciar</button>`
      : `<button class="doc-action ui-action-secondary" type="button" disabled>Bloqueado</button>`;
    history.innerHTML=`${previousRows}<div class="history-row"><div><b>Solicitud actual</b><small>${money(p.amount||0)} · ${escapeHtml(p.procedure||'Procedimiento pendiente')} · ${escapeHtml(historyPatient)} · ${escapeHtml(doctor||'Doctor, clínica u hospital pendiente')}</small></div><span class="chip active">${escapeHtml(currentStatus)}</span></div><div class="history-row"><div><b>Nueva solicitud</b><small>${canReapply?'Puedes iniciar otra solicitud con nueva información.':'Disponible solo si tu solicitud actual es rechazada o queda cerrada.'}</small></div>${action}</div>`;
  }
}


document.addEventListener('click',e=>{
  const offerToggle=e.target.closest('[data-mobile-offer-accordion] > .mobile-offer-accordion-head');
  if(offerToggle && window.matchMedia('(max-width: 768px)').matches){
    const item=offerToggle.closest('[data-mobile-offer-accordion]');
    item.classList.toggle('is-collapsed');
    offerToggle.setAttribute('aria-expanded', String(!item.classList.contains('is-collapsed')));
    return;
  }
  const stageToggle=e.target.closest('[data-mobile-stage-accordion] > .mobile-stage-accordion-head');
  if(stageToggle && window.matchMedia('(max-width: 768px)').matches && !e.target.closest('[data-stage-action]')){
    const item=stageToggle.closest('[data-mobile-stage-accordion]');
    item.classList.toggle('is-collapsed');
    return;
  }
});

document.addEventListener('click',e=>{
  const stage=e.target.closest('[data-stage-action]');
  if(stage){ handlePostApprovalAction(stage.dataset.stageAction, stage); return; }
  const secureToggle=e.target.closest('[data-toggle-secure]');
  if(secureToggle){
    const key=secureToggle.dataset.toggleSecure;
    const span=document.querySelector(`[data-secure-mask="${CSS.escape(key)}"]`);
    const doc=getPortalDocsByProfile().find(d=>d.key===key);
    if(span){ const hidden=span.dataset.hidden!=='false'; const secureValue=(doc&&doc.value) || (key==='satPassword'?state.ciecPassword:'') || 'No capturada'; span.textContent=hidden?secureValue:'••••••••'; span.dataset.hidden=hidden?'false':'true'; }
    return;
  }
  const toggle=e.target.closest('[data-toggle-docs]');
  if(toggle){ const key=toggle.dataset.toggleDocs; state.portalDocExpanded=state.portalDocExpanded||{}; state.portalDocExpanded[key]=!state.portalDocExpanded[key]; saveState(); renderPortal(); return; }
  const viewDoc=e.target.closest('[data-view-portal-doc]');
  if(viewDoc){ openPortalDocModalByKey(viewDoc.dataset.viewPortalDoc,0); return; }
  const viewFile=e.target.closest('[data-view-portal-file]');
  if(viewFile){ openPortalDocModalByKey(viewFile.dataset.viewPortalFile,viewFile.dataset.fileIndex); return; }
});

document.addEventListener('click',e=>{const btn=e.target.closest('[data-resubmit-portal-file]'); if(btn){ const key=btn.dataset.resubmitPortalFile; const index=btn.dataset.fileIndex; const input=document.querySelector(`input[data-portal-resubmit-key="${CSS.escape(key)}"][data-file-index="${CSS.escape(index)}"]`); if(input) input.click(); return; }});
document.addEventListener('change',e=>{if(!e.target) return; const portalKey=e.target.dataset?.portalResubmitKey; if(portalKey){ replacePortalFile(portalKey,e.target.dataset.fileIndex,(e.target.files||[])[0]); e.target.value=''; return; } const key=e.target.dataset?.docInput; if(key){handleDocumentUpload(key,e.target.files); e.target.value=''; return;}});
document.addEventListener('click',e=>{const eye=e.target.closest('[data-toggle-password]'); if(eye){ const input=document.getElementById(eye.dataset.togglePassword); if(input){ const isPassword=input.type==='password'; input.type=isPassword?'text':'password'; eye.setAttribute('aria-label',isPassword?'Ocultar contraseña':'Mostrar contraseña'); } return; }});
document.addEventListener('click',e=>{const btn=e.target.closest('[data-doc-choice]'); if(!btn) return; state[btn.dataset.docChoice]=btn.dataset.value; saveState(); updateDocumentsView();});
function configureMoneyInput(id){const el=document.getElementById(id);if(el)el.setAttribute('inputmode','decimal');}
['housingPayment','incomeMonthly','comfortablePayment'].forEach(configureMoneyInput);
if(!PulzzoPatientDemo.patientSubmitted(state)){restorePatientDraft(); updateForm(); initIdentityFlow();} renderChecklist(); updateTimeline('procedimiento');




/* Pulzzo application outcome states: client rejection, Pulzzo rejection, blocked reapply, new request */
function getPulzzoApplicationScenario(){
  const raw=String(state.applicationStatus||state.application_status||state.status||'').toLowerCase();
  if(raw==='client_rejected' || raw==='offer_rejected_by_client') return 'client_rejected';
  if(raw==='pulzzo_rejected_blocked' || raw==='rejected_blocked' || raw==='blocked' || raw==='no_reapply') return 'pulzzo_rejected_blocked';
  if(raw==='pulzzo_rejected_reapply' || raw==='rejected_reapply' || raw==='rejected_can_reapply') return 'pulzzo_rejected_reapply';
  if(state.rejectionSource==='client_rejected_offer' || state.offerRejected) return 'client_rejected';
  if(state.deniedNoReapply || state.reapplyBlocked) return 'pulzzo_rejected_blocked';
  // Reapplication permission alone is not a rejection of the current credit.
  if(state.pulzzoRejected || state.denied) return state.canReapply===false || state.reapplyAllowed===false ? 'pulzzo_rejected_blocked' : 'pulzzo_rejected_reapply';
  return 'active';
}
function canStartNewApplication(){
  const scenario=getPulzzoApplicationScenario();
  if(scenario==='client_rejected') return true;
  if(scenario==='pulzzo_rejected_reapply') return true;
  if(scenario==='pulzzo_rejected_blocked') return false;
  if(state.reapplyAllowed===true) return true;
  if(state.reapplyAllowed===false) return false;
  return false;
}
function buildApplicationSnapshot(){
  const p=state.procedure||{};
  return JSON.parse(JSON.stringify({
    id: state.applicationId || generateApplicationId(),
    patientAccountId: state.patientAccountId || '',
    status: getPulzzoApplicationScenario(),
    rejectionSource: state.rejectionSource || '',
    reapplyAllowed: state.reapplyAllowed,
    amount: p.amount || state.approvedAmount || state.requestedAmount || 0,
    procedure: p.procedure || (Array.isArray(p.procedures) ? p.procedures.join(', ') : ''),
    procedures: Array.isArray(p.procedures) ? [...p.procedures] : (Array.isArray(state.procedures) ? [...state.procedures] : []),
    paymentFrequency: state.paymentFrequency || '',
    preferredPaymentDay: state.preferredPaymentDay || '',
    patientRecipient: state.patientRecipient || null,
    providerData: p.procedureProviders || null,
    creditAuthConfirmed: state.creditAuthConfirmed === true,
    creditAuthDate: getCreditAuthDateValue(),
    creditAuthValidUntil: state.creditAuthValidUntil || getCreditAuthValidUntil(),
    creditAuthReusable: state.creditAuthReusable === true,
    closedAt: new Date().toISOString()
  }));
}
function getPulzzoScenarioCopy(scenario){
  const today=new Date().toLocaleDateString('es-MX',{day:'2-digit',month:'long',year:'numeric'});
  if(scenario==='client_rejected') return {
    label:'Oferta rechazada',chip:'Rechazada',cls:'locked',date:state.offerRejectedAt||today,
    notificationTitle:'Oferta rechazada',
    notificationText:'Rechazaste la oferta disponible. No se generará contrato ni pago al doctor, clínica u hospital.',
    resumenTitle:'Oferta rechazada por ti',
    resumenText:'Esta solicitud quedó cerrada porque decidiste no continuar con la oferta.',
    ofertaTitle:'Oferta rechazada',
    ofertaText:'Esta oferta ya no está disponible. Puedes iniciar una nueva solicitud si quieres continuar con otro monto, procedimiento o información actualizada.',
    historyTitle:'Oferta rechazada por el cliente',
    historyText:'El cliente decidió no aceptar la oferta final.'
  };
  if(scenario==='pulzzo_rejected_blocked') return {
    label:'Solicitud no aprobada',chip:'No aprobada',cls:'locked',date:state.rejectedAt||today,
    notificationTitle:'Solicitud no aprobada',
    notificationText:'Después de revisar tu información, por el momento no podemos continuar con tu solicitud de crédito.',
    resumenTitle:'Solicitud no aprobada',
    resumenText:'No es posible continuar con esta solicitud. Por el momento no es posible iniciar una nueva solicitud desde este perfil.',
    ofertaTitle:'No hay oferta disponible',
    ofertaText:'Esta solicitud no es elegible para continuar. No hay contrato, firma ni pago al doctor, clínica u hospital disponible.',
    historyTitle:'Solicitud cerrada por política interna',
    historyText:'La solicitud fue cerrada después de la revisión de Pulzzo.'
  };
  if(scenario==='pulzzo_rejected_reapply') return {
    label:'Solicitud no aprobada',chip:'No aprobada',cls:'locked',date:state.rejectedAt||today,
    notificationTitle:'Solicitud no aprobada',
    notificationText:'Por ahora no podemos aprobar esta solicitud con la información disponible. Puedes iniciar una nueva solicitud si cambian tus condiciones, monto o procedimiento.',
    resumenTitle:'Solicitud no aprobada',
    resumenText:'Esta solicitud fue revisada y no pudo ser aprobada en este momento. Puedes iniciar una nueva solicitud con otro monto, procedimiento o información actualizada.',
    ofertaTitle:'No hay oferta disponible',
    ofertaText:'Esta solicitud no fue aprobada. Puedes iniciar una nueva solicitud para una nueva evaluación.',
    historyTitle:'Solicitud no aprobada por evaluación',
    historyText:'La solicitud fue cerrada sin oferta disponible.'
  };
  return null;
}
function renderOutcomeAction(scenario){
  if(!canStartNewApplication()){
    return `<button class="doc-action ui-action-secondary" type="button" onclick="setPortalTab('historial')">Ver historial</button>`;
  }
  return `<button class="doc-action primary ui-action-primary" type="button" onclick="openNewApplicationModal()">Iniciar nueva solicitud</button>`;
}

const __pulzzoBaseGetApplicationStatus = typeof getApplicationStatus==='function' ? getApplicationStatus : null;
getApplicationStatus = function(){
  const scenario=getPulzzoApplicationScenario();
  const copy=getPulzzoScenarioCopy(scenario);
  if(copy) return {label:copy.label,chip:copy.chip,className:'portal-denied',next:copy.resumenText,cta:scenario==='pulzzo_rejected_blocked'?'Ver historial':'Iniciar nueva solicitud',action:scenario==='pulzzo_rejected_blocked'?()=>setPortalTab('historial'):openNewApplicationModal};
  return __pulzzoBaseGetApplicationStatus ? __pulzzoBaseGetApplicationStatus() : {label:'Solicitud enviada a evaluación',chip:'En evaluación'};
};

const __pulzzoBaseRenderPortalNotifications = typeof renderPortalNotifications==='function' ? renderPortalNotifications : null;
renderPortalNotifications = function(){
  const el=document.getElementById('portalNotifications');
  if(!el) return;
  const scenario=getPulzzoApplicationScenario();
  const copy=getPulzzoScenarioCopy(scenario);
  if(copy){
    const warning=scenario==='client_rejected'?'clean':'warning';
    el.innerHTML=`<div class="portal-notification ${warning}"><div class="portal-notification-head"><span class="portal-notification-dot"></span><b>${escapeHtml(copy.notificationTitle)}</b></div><p>${escapeHtml(copy.notificationText)}</p>${renderOutcomeAction(scenario)}</div>`;
    return;
  }
  if(!requiresBureauNip() && state.creditAuthConfirmed && state.bureauAuthorizationStatus==='valid'){
    el.innerHTML=`<div class="portal-notification clean"><div class="portal-notification-head"><span class="portal-notification-dot"></span><b>Autorización de Buró vigente</b></div><p>No necesitas ingresar un nuevo NIP para esta solicitud. Si Pulzzo requiere actualizar la autorización, te lo notificaremos.</p></div>`;
    return;
  }
  if(state.offerReady && !state.offerAccepted && !state.offerRejected){
    el.innerHTML=`<div class="portal-notification clean"><div class="portal-notification-head"><span class="portal-notification-dot"></span><b>Oferta disponible</b></div><p>Ya puedes revisar tu oferta final, configurar tus pagos y aceptar si estás de acuerdo.</p><button type="button" class="doc-action primary ui-action-secondary" onclick="setPortalTab('oferta')">Ver oferta</button></div>`;
    return;
  }
  if(state.offerAccepted && !state.contractSigned){
    el.innerHTML=`<div class="portal-notification clean"><div class="portal-notification-head"><span class="portal-notification-dot"></span><b>Firma pendiente</b></div><p>Revisa tus documentos contractuales y firma cuando tus referencias estén completas.</p><button type="button" class="doc-action primary ui-action-secondary" onclick="setPortalTab('oferta')">Ir a firma</button></div>`;
    return;
  }
  return __pulzzoBaseRenderPortalNotifications ? __pulzzoBaseRenderPortalNotifications() : undefined;
};

const __pulzzoBaseRenderPostApprovalFlow = typeof renderPostApprovalFlow==='function' ? renderPostApprovalFlow : null;
renderPostApprovalFlow = function(){
  const scenario=getPulzzoApplicationScenario();
  const copy=getPulzzoScenarioCopy(scenario);
  if(!copy) return __pulzzoBaseRenderPostApprovalFlow ? __pulzzoBaseRenderPostApprovalFlow() : '';
  const offer=getPostApprovalOffer();
  const canReapply=scenario!=='pulzzo_rejected_blocked';
  return `<div class="post-approval-grid">
    <div class="post-card rejected">
      <div class="post-card-head"><div><b>${escapeHtml(copy.ofertaTitle)}</b><small>${escapeHtml(copy.ofertaText)}</small></div><span class="chip locked">${escapeHtml(copy.chip)}</span></div>
      <div class="post-summary-grid">
        <div class="post-mini"><small>Monto de referencia</small><strong>${money(offer.approvedAmount||state.procedure?.amount||0)}</strong></div>
        <div class="post-mini"><small>Estatus</small><strong>${escapeHtml(copy.chip)}</strong></div>
        <div class="post-mini"><small>Fecha</small><strong>${escapeHtml(copy.date)}</strong></div>
        <div class="post-mini"><small>Nueva solicitud</small><strong>${canReapply?'Disponible':'No disponible'}</strong></div>
      </div>
      ${scenario==='client_rejected'?renderOfferProcedureDetail():''}
      <div class="post-note">${escapeHtml(scenario==='client_rejected'?'No se generará contrato ni pago al doctor, clínica u hospital para esta oferta.':'No hay oferta, contrato, firma ni pago al doctor, clínica u hospital disponible para esta solicitud.')}</div>
      <div class="post-actions post-actions-positive-right">${renderOutcomeAction(scenario)}</div>
    </div>
  </div>`;
};

function renderScenarioProgress(scenario){
  const copy=getPulzzoScenarioCopy(scenario);
  if(!copy) return '';
  const rows=[
    ['Solicitud creada','Registro y cuenta Pulzzo','Aprobado'],
    ['Evaluación realizada','Revisión de información y condiciones','Aprobado'],
    [copy.historyTitle,copy.historyText,'Rechazado'],
    ['Nueva solicitud',scenario==='pulzzo_rejected_blocked'?'No disponible desde este perfil':'Disponible si quieres volver a aplicar',scenario==='pulzzo_rejected_blocked'?'Bloqueado':'Pendiente']
  ];
  return rows.map((s,i)=>`<div class="progress-step ${s[2]==='Aprobado'?'done':s[2]==='Bloqueado'?'locked':''}"><div class="step-num">${s[2]==='Aprobado'?'✓':i+1}</div><div><b>${escapeHtml(s[0])}</b><span>${escapeHtml(s[1])}</span></div><span class="chip ${statusClass(s[2])}">${escapeHtml(s[2])}</span></div>`).join('');
}
function applicationStatusLabel(status){
  const labels={
    client_rejected:'Oferta rechazada por cliente',
    pulzzo_rejected_reapply:'No aprobada por Pulzzo',
    pulzzo_rejected_blocked:'No aprobada definitivamente',
    active:'En curso',
    closed:'Cerrada'
  };
  return labels[status] || 'Solicitud cerrada';
}
function renderPreviousApplicationRows(){
  const previous=Array.isArray(state.previousApplications) ? state.previousApplications : [];
  if(!previous.length) return '';
  return previous.map((app,index)=>{
    const amount=app.amount ? money(app.amount) : 'Monto pendiente';
    const procedure=app.procedure || (Array.isArray(app.procedures) && app.procedures.length ? app.procedures.join(', ') : 'Procedimiento pendiente');
    const date=app.closedAt ? new Date(app.closedAt).toLocaleDateString('es-MX',{day:'2-digit',month:'long',year:'numeric'}) : '';
    return `<div class="history-row"><div><b>Solicitud ${index+1}</b><small>${escapeHtml(applicationStatusLabel(app.status))} · ${escapeHtml(amount)} · ${escapeHtml(procedure)}${date ? ' · '+escapeHtml(date) : ''}</small></div><span class="chip locked">Cerrada</span></div>`;
  }).join('');
}
function renderScenarioHistory(scenario){
  const copy=getPulzzoScenarioCopy(scenario);
  if(!copy) return '';
  const p=state.procedure||{};
  const patient=(state.patientRecipient?.forWhom==='familiar' && state.patientRecipient?.patientName)?`Paciente: ${state.patientRecipient.patientName}`:'Paciente: titular';
  const current=`${money(p.amount||0)} · ${p.procedure||(Array.isArray(p.procedures)?p.procedures.join(', '):'Procedimiento pendiente')} · ${patient}`;
  const canReapply=canStartNewApplication();
  const action=canReapply
    ? `<button class="doc-action primary ui-action-primary" type="button" onclick="openNewApplicationModal()">Iniciar nueva solicitud</button>`
    : `<button class="doc-action ui-action-secondary" type="button" disabled>Bloqueado</button>`;
  return `${renderPreviousApplicationRows()}<div class="history-row"><div><b>Solicitud actual</b><small>${escapeHtml(current)}</small></div><span class="chip locked">${escapeHtml(copy.chip)}</span></div>
  <div class="history-row"><div><b>${escapeHtml(copy.historyTitle)}</b><small>${escapeHtml(copy.historyText)} · ${escapeHtml(copy.date)}</small></div><span class="chip locked">Cerrada</span></div>
  <div class="history-row"><div><b>Nueva solicitud</b><small>${canReapply?'Puedes iniciar una nueva evaluación actualizando procedimiento, doctor, clínica u hospital, monto e información financiera.':'No es posible iniciar una nueva solicitud desde este perfil.'}</small></div>${action}</div>`;
}

const __pulzzoBaseRenderPortal = typeof renderPortal==='function' ? renderPortal : null;
renderPortal = function(){
  if(__pulzzoBaseRenderPortal) __pulzzoBaseRenderPortal();
  const scenario=getPulzzoApplicationScenario();
  const copy=getPulzzoScenarioCopy(scenario);
  if(!copy){
    const shell=document.getElementById('portalShell');
    if(shell) shell.classList.remove('portal-denied');
    const denied=document.getElementById('deniedMessage');
    if(denied){denied.style.display='none'; denied.textContent='';}
    return;
  }
  const shell=document.getElementById('portalShell');
  if(shell) shell.classList.add('portal-denied');
  const set=(id,val)=>{const el=document.getElementById(id); if(el) el.textContent=val;};
  set('portalMainStatus',copy.label);
  set('portalStatusChip',copy.chip);
  set('portalRequestTitle',copy.resumenTitle);
  set('portalRequestCopy',copy.resumenText);
  const chip=document.getElementById('portalStatusChip'); if(chip) chip.className='chip locked';
  const gchip=document.getElementById('portal-global-chip'); if(gchip){gchip.textContent=copy.chip; gchip.className='chip locked';}
  const denied=document.getElementById('deniedMessage');
  if(denied){denied.style.display='block'; denied.textContent=copy.resumenText;}
  const prog=document.getElementById('portalProgress'); if(prog) prog.innerHTML=renderScenarioProgress(scenario);
  const history=document.getElementById('portalHistory'); if(history) history.innerHTML=renderScenarioHistory(scenario);
  const stages=document.getElementById('portalStages'); if(stages) stages.innerHTML=renderPostApprovalFlow();
  renderPortalNotifications();
};

function openNewApplicationModal(){
  const scenario=getPulzzoApplicationScenario();
  if(!canStartNewApplication()){
    openPortalFlowModal('Nueva solicitud no disponible',`<div class="post-note"><b>Solicitud no aprobada.</b><br>Por el momento no es posible iniciar una nueva solicitud desde este perfil.</div>`,`<button class="doc-action primary ui-action-secondary" type="button" onclick="closeDocumentModal()">Cerrar</button>`);
    return;
  }
  openPortalFlowModal('Actualizar solicitud',`<div class="post-note"><b>Iniciaremos una nueva evaluación.</b><br>Conservaremos tus datos personales, identidad, referencias, documentos capturados y autorización de Buró si sigue vigente. Para volver a evaluar tu caso, solo deberás actualizar el procedimiento, doctor, clínica u hospital, monto e información financiera. Si Pulzzo necesita actualizar algún documento, te lo notificaremos como corrección pendiente.</div>`,`<button class="doc-action ui-action-secondary" type="button" onclick="closeDocumentModal()">Cancelar</button><button class="doc-action primary ui-action-primary" type="button" onclick="startNewApplication('update')">Actualizar solicitud</button>`);
}
function clearNewApplicationEvaluationFields(){
  state.specialties=[];
  state.procedures=[];
  state.otherSpecialty='';
  state.otherProcedure='';
  state.multiSearch={specialty:'',procedure:''};
  if('selectedSpecialties' in state) state.selectedSpecialties=[];
  if('selectedProcedures' in state) state.selectedProcedures=[];
  if('procedureOtherText' in state) state.procedureOtherText='';
  state.procedureCost='';
  state.requestedAmount='';
  state.when='';
  state.procedureDone=false;
  state.estimateDone=false;
  state.selectedTerm='';
  state.selectedMonthly='';
  state.selectedFactor='';
  state.procedureProviderAssignments={};
  state.procedureProviderContacts={};
  state.procedureCosts={};
  state.providerAssignmentMode='';
  state.doctorSource='';
  state.doctorId='';
  state.doctorDirectoryState='';
  state.procedure={};
  const amountEl=document.getElementById('amount'); if(amountEl) amountEl.value='';
  const whenEl=document.getElementById('when'); if(whenEl) whenEl.value='';
  const otherProcedureEl=document.getElementById('otherProcedure'); if(otherProcedureEl) otherProcedureEl.value='';
  const otherSpecialtyEl=document.getElementById('otherSpecialty'); if(otherSpecialtyEl) otherSpecialtyEl.value='';
  const specialtySearchEl=document.getElementById('specialtySearch'); if(specialtySearchEl) specialtySearchEl.value='';
  const procedureSearchEl=document.getElementById('procedureSearch'); if(procedureSearchEl) procedureSearchEl.value='';
  const doctorPrefixEl=document.getElementById('doctorPrefix'); if(doctorPrefixEl) doctorPrefixEl.value='';
  const doctorNameEl=document.getElementById('doctorName'); if(doctorNameEl) doctorNameEl.value='';
  const doctorStateEl=document.getElementById('doctorState'); if(doctorStateEl) doctorStateEl.value='';
  const doctorWhatsAppEl=document.getElementById('doctorWhatsApp'); if(doctorWhatsAppEl) doctorWhatsAppEl.value='';
  const doctorDirectoryStateEl=document.getElementById('doctorDirectoryState'); if(doctorDirectoryStateEl) doctorDirectoryStateEl.value='';
  const ownDoctorEl=document.getElementById('own-doctor'); if(ownDoctorEl) ownDoctorEl.classList.add('hidden');
  const directoryDoctorEl=document.getElementById('directory-doctor'); if(directoryDoctorEl) directoryDoctorEl.classList.add('hidden');
  document.querySelectorAll('[data-name="doctorSource"] .option,[data-name="doctorId"] .option').forEach(o=>o.classList.remove('selected'));
  if(typeof closeMultiPanels==='function') closeMultiPanels();
  if(typeof renderSpecialtyMulti==='function') renderSpecialtyMulti();
  if(typeof renderProcedureMulti==='function') renderProcedureMulti();
  if(typeof renderProcedureProviderCard==='function') renderProcedureProviderCard();
  const view=document.getElementById('view-procedimiento'); if(view) clearMissingMarks(view);
}
function startNewApplication(mode='update'){
  if(!patientHolderActionAllowed())return;
  if(PulzzoPatientDemo.patientSubmitted(state)){showValidationGuide('portal','La solicitud enviada está bloqueada. Los cambios requieren revisión de backoffice.',null);return;}

  if(mode==='reuse') mode='update';
  if(!canStartNewApplication()) return openNewApplicationModal();
  assertApplicationFresh();
  const previousApplications=Array.isArray(state.previousApplications) ? [...state.previousApplications] : [];
  previousApplications.push(buildApplicationSnapshot());
  const creditAuthWasValid=isCreditAuthorizationValid();
  const creditAuthSnapshot={
    creditAuth:state.creditAuth||null,
    creditAuthConfirmed:state.creditAuthConfirmed===true,
    creditAuthChecks:state.creditAuthChecks||null,
    creditAuthChannel:selectedAuthChannel(),
    creditAuthDate:getCreditAuthDateValue(),
    creditAuthValidUntil:state.creditAuthValidUntil || getCreditAuthValidUntil(),
    creditAuthReusable:state.creditAuthReusable===true,
    creditAuthSourceApplicationId:state.creditAuthSourceApplicationId || state.applicationId || '',
    bureauAuthorizationStatus:state.bureauAuthorizationStatus||'',
    requiresBureauNip:state.requiresBureauNip,
    hasActiveLegalRelationship:state.hasActiveLegalRelationship,
    activeCreditRelationship:state.activeCreditRelationship
  };

  PulzzoPatientDemo.clearPostApproval(state);
  state.applicationCreatedAt=new Date().toISOString();
  state.createdAt=state.applicationCreatedAt;
  delete state.applicationSubmittedAt; delete state.submittedAt;
  getPatientPortalStorage().removeItem('pulzzo_backend_payload');
  getPatientTransientStorage().removeItem('pulzzo_pending_estimate');
  state.incomeDone=false; state.incomeMonthly=''; state.comfortablePayment='';
  ['incomeMonthly','comfortablePayment'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  state.previousApplications=previousApplications;
  state.applicationId=generateApplicationId();
  delete state.servicingProjection;
  state.applicationStatus='draft_update';
  state.applicationSubmitted=false;
  state.denied=false;
  state.pulzzoRejected=false;
  state.deniedNoReapply=false;
  state.reapplyBlocked=false;
  state.offerRejected=false;
  state.offerAccepted=false;
  state.offerReady=false;
  state.contractReady=false;
  state.contractSigned=false;
  state.initialPaymentPaid=false;
  state.doctorPaymentPaid=false;
  state.amortizationReady=false;
  state.paymentReady=false;
  state.paymentFrequency='';
  state.preferredPaymentDay='';
  state.rejectionSource='';
  state.offerRejectedAt='';
  state.rejectedAt='';
  state.reapplyAllowed=null;
  delete state.demoBridgeCaseId; delete state.demoBridgeOfferFingerprint;
  state.nipSent=false; delete state.nipDemoCode; delete state.nipCanResendAt;
  delete state.portalTab; delete state.portalSelectedTab;
  state.lastView='procedimiento';

  clearNewApplicationEvaluationFields();

  if(creditAuthWasValid){
    state.creditAuth=creditAuthSnapshot.creditAuth || state.creditAuth || {};
    state.creditAuthChecks=creditAuthSnapshot.creditAuthChecks;
    state.creditAuthChannel=creditAuthSnapshot.creditAuthChannel;
    state.creditAuthDate=creditAuthSnapshot.creditAuthDate;
    state.creditAuthValidUntil=creditAuthSnapshot.creditAuthValidUntil || getCreditAuthValidUntil(creditAuthSnapshot.creditAuthDate);
    state.creditAuthSourceApplicationId=creditAuthSnapshot.creditAuthSourceApplicationId;
    state.hasActiveLegalRelationship=creditAuthSnapshot.hasActiveLegalRelationship;
    state.activeCreditRelationship=creditAuthSnapshot.activeCreditRelationship;
    reuseValidBureauAuthorization();
  }else{
    state.creditAuthConfirmed=false;
    state.creditAuthReusable=false;
    state.creditAuthDate='';
    state.creditAuthValidUntil='';
    state.creditAuthSourceApplicationId='';
    state.bureauAuthorizationStatus='pending';
    state.requiresBureauNip=true;
    state.creditAuth=null;
    state.nipSent=false;
  }

  ensureApplicationBaseState();
  saveState();
  closeDocumentModal();
  showView('procedimiento');
  updateTimeline('procedimiento');
  syncPatientRecipientUI();
  updateForm();
}


function restorePatientDraft(){
  const p=state.procedure||{}, identity=state.identity||{}, address=identity.address||{}, names=identity.nameParts||{};
  const values={amount:p.amount||state.requestedAmount,when:p.when,doctorPrefix:p.doctorPrefix,doctorName:p.doctorName,doctorState:p.doctorState,doctorWhatsApp:p.doctorWhatsApp,otherSpecialty:state.otherSpecialty,otherProcedure:state.otherProcedure,incomeMonthly:state.incomeMonthly,comfortablePayment:state.comfortablePayment,nameFirst:names.first,nameSecond:names.second,namePaternal:names.paternal,nameMaternal:names.maternal,ocrCurp:identity.curp,ocrRfc:identity.rfcBase||String(identity.rfc||'').slice(0,10),ocrHomoclave:identity.homoclave,housingStatus:identity.housingStatus,housingPayment:identity.housingPayment,addressStreet:address.street,addressExterior:address.exterior,addressInterior:address.interior,addressZip:address.zip,addressColony:address.colony,addressCity:address.city,addressState:address.state};
  Object.entries(values).forEach(([id,value])=>{const el=document.getElementById(id);if(el && value!==undefined && value!==null)el.value=value;});
  ['forWhom','doctorSource','doctorId','incomeType'].forEach(group=>{
    const value=state[group]||p[group];
    document.querySelectorAll(`[data-name="${group}"] .option`).forEach(el=>el.classList.toggle('selected',el.dataset.value===value));
  });
  document.getElementById('own-doctor')?.classList.toggle('hidden',state.doctorSource!=='propio');
  document.getElementById('directory-doctor')?.classList.toggle('hidden',state.doctorSource!=='directorio');
  Object.entries(state.identityFiles||{}).forEach(([key,file])=>{
    const cfg=getIdentityConfig(key); if(!cfg) return;
    const preview=document.getElementById(cfg.preview),status=document.getElementById(cfg.status);
    if(preview && isSharedPatientCapture()){renderSharedPatientIdentityPreview(key,file);}
    else if(preview && !identityUploads[key]){preview.innerHTML=`<div class="docs-empty-note">${escapeHtml(file.name||cfg.label)}<br>Nombre guardado. Selecciona de nuevo un archivo ficticio para verlo.</div><button type="button" class="doc-action danger ui-action-danger" data-remove-identity="${key}">Quitar archivo</button>`;preview.classList.add('active');}
    if(status){status.textContent='Listo';status.classList.add('ready');}
    document.querySelector(`[data-doc="${key}"]`)?.classList.add('ready');
  });
  syncSharedPersonalIdentityStatus();
  toggleHousingPaymentField(); updateIdentityDocsButton(); syncPatientRecipientUI(); updateForm();
}

function captureSharedPatientDraft(){
  if(!isSharedPatientCapture() || !sharedPatientCaptureInitialized)return;
  const values={};
  document.querySelectorAll('#view-procedimiento input,#view-procedimiento select,#view-identidad input,#view-identidad select,#view-ingresos input,#view-ingresos select,#preSubmitReferences input,#preSubmitReferences select').forEach(el=>{
    if(el.id && !['file','password','checkbox','radio','button','submit'].includes(el.type))values[el.id]=String(el.value||'').slice(0,5000);
  });
  state.formDraftValues=values;
}
function returnToPatientReview(){
  if(!isSharedPatientCapture())return;
  if(sharedPatientPendingFiles){showValidationGuide(state.lastView||'documentos','Espera a que termine de guardarse el archivo antes de salir.',null);return;}
  const context=getPatientPortalContext();
  try{saveState();}
  catch(error){
    showValidationGuide(state.lastView||'documentos',error.message||'No se pudieron guardar los cambios pendientes.',null);
    if(!window.confirm('No se pudieron guardar los cambios pendientes. ¿'+(context.isAssistant?'Volver al CRM':'Volver al acceso del titular')+' sin guardarlos?'))return;
    window.location.href=context.isAssistant?context.returnUrl:'asistido-demo.html?login=1&kind=patient';return;
  }
  window.location.href=context.isAssistant?context.returnUrl:context.reviewUrl;
}
async function readSharedPatientFiles(scope,files,replaced,apply){
  const context=getPatientPortalContext(),operation=Symbol(),routeAtStart=window.location.href,viewAtStart=state.lastView;
  const loaded=[];sharedPatientFileOperations.set(scope,operation);sharedPatientPendingFiles++;
  const status=document.getElementById('sharedPatientSaveStatus');if(status)status.textContent='Guardando archivo ficticio…';
  try{
    assertApplicationFresh();
    files.forEach(file=>window.PulzzoPatientOnboarding.validateFile(file));
    const oldBytes=replaced().reduce((sum,file)=>sum+(file?.evidenceId?Number(file.size)||0:0),0);
    if(window.PulzzoPatientOnboarding.storedBytes(state)-oldBytes+files.reduce((sum,file)=>sum+file.size,0)>window.PulzzoPatientOnboarding.maxAggregateBytes)throw Error('La demo admite hasta 25 MiB de evidencias locales. Retira archivos innecesarios antes de continuar.');
    for(const file of files){
      const descriptor=await context.putFile(file,{documentType:scope.split(':').slice(1).join(':')});loaded.push(descriptor);
      if(sharedPatientFileOperations.get(scope)!==operation || routeAtStart!==window.location.href || viewAtStart!==state.lastView)return;
      assertApplicationFresh();
    }
    const oldDocuments=Object.fromEntries(Object.entries(documentUploads).map(([key,value])=>[key,value.slice()])),oldIdentity={...identityUploads},beforeSave=applicationMemorySnapshot;
    try{apply(loaded.map(window.PulzzoPatientOnboarding.metadata));}catch(error){
      if(applicationMemorySnapshot!==beforeSave){if(status)status.textContent='Archivo guardado. Recarga para actualizar su vista previa.';return;}
      Object.keys(documentUploads).forEach(key=>delete documentUploads[key]);Object.assign(documentUploads,oldDocuments);Object.keys(identityUploads).forEach(key=>delete identityUploads[key]);Object.assign(identityUploads,oldIdentity);throw error;
    }
    if(status)status.textContent='Archivo guardado en este expediente.';
  }catch(error){if(status)status.textContent='No se guardó el archivo.';showValidationGuide(state.lastView||'documentos',error.message,null);}
  finally{
    for(const descriptor of loaded){try{await context.removeUncommittedFile(descriptor);}catch(error){if(status)status.textContent='Revisa el almacenamiento de evidencias antes de repetir la carga.';}}
    sharedPatientPendingFiles--;
  }
}
function clearSharedPatientIdentityPreview(key){
  sharedPatientIdentityPreviewRequests.delete(key);
  const url=sharedPatientIdentityPreviewURLs.get(key);
  if(url){URL.revokeObjectURL(url);sharedPatientIdentityPreviewURLs.delete(key);}
  const cfg=getIdentityConfig(key),preview=cfg&&document.getElementById(cfg.preview);
  if(preview){preview.replaceChildren();preview.classList.remove('active');}
}
function invalidateSharedPatientIdentityPreviews(){
  sharedPatientIdentityPreviewEpoch++;
  ['ineFront','ineBack','selfieVideo','proofAddress'].forEach(clearSharedPatientIdentityPreview);
}
async function renderSharedPatientIdentityPreview(key,file){
  const context=getPatientPortalContext(),cfg=getIdentityConfig(key),preview=cfg&&document.getElementById(cfg.preview);
  if(!context||!preview)return;
  clearSharedPatientIdentityPreview(key);
  const epoch=sharedPatientIdentityPreviewEpoch,route=window.location.href,descriptor=JSON.stringify(file),request=Symbol();
  sharedPatientIdentityPreviewRequests.set(key,request);
  try{
    context.assertFresh();
    const item=await context.getFile(file);
    if(sharedPatientIdentityPreviewRequests.get(key)!==request||epoch!==sharedPatientIdentityPreviewEpoch||route!==window.location.href||context!==getPatientPortalContext()||JSON.stringify(state.identityFiles?.[key])!==descriptor)return;
    context.assertFresh();
    const url=URL.createObjectURL(item.blob);sharedPatientIdentityPreviewURLs.set(key,url);
    if(key==='proofAddress'||!String(item.mimeType||file.type).match(/^(image|video)\//))renderDocumentPreview(preview,file,url,cfg);
    else{
      const video=String(item.mimeType||file.type).startsWith('video/'),media=document.createElement(video?'video':'img');
      media.src=url;
      if(video){media.controls=true;media.playsInline=true;}else media.alt=cfg.label;
      preview.replaceChildren(media);
    }
    if(canCapturePatientIdentity(key)){
      const remove=document.createElement('button');remove.type='button';remove.className='doc-action danger ui-action-danger';remove.dataset.removeIdentity=key;remove.textContent='Quitar archivo';preview.appendChild(remove);
    }
    appendSharedPatientIdentityHistory(preview,key);
    preview.classList.add('active');
  }catch(error){
    if(sharedPatientIdentityPreviewRequests.get(key)!==request||epoch!==sharedPatientIdentityPreviewEpoch||route!==window.location.href||context!==getPatientPortalContext()||JSON.stringify(state.identityFiles?.[key])!==descriptor)return;
    clearSharedPatientIdentityPreview(key);
    try{context.assertFresh();}catch(stale){return;}
    const note=document.createElement('div');note.className='docs-empty-note';note.textContent='No se pudo recuperar este archivo. Vuelve a cargarlo desde la sesión autorizada.';preview.appendChild(note);appendSharedPatientIdentityHistory(preview,key);preview.classList.add('active');
  }
}
function appendSharedPatientIdentityHistory(preview,key){
  const history=getPatientPortalContext()?.identityFileHistory?.(key)||[];
  if(!history.length)return;
  const details=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Archivos anteriores ('+history.length+')';details.appendChild(summary);
  history.forEach((file,index)=>{
    const button=document.createElement('button');button.type='button';button.className='doc-preview-btn ui-action-secondary';button.textContent='Ver archivo anterior '+(index+1);
    button.addEventListener('click',()=>openSharedPatientDocument({file,title:file.name||getIdentityConfig(key)?.label||'Archivo anterior'}));details.appendChild(button);
  });
  preview.appendChild(details);
}
function restoreSharedPatientIdentityPreviews(){
  if(!isSharedPatientCapture())return;
  ['ineFront','ineBack','selfieVideo','proofAddress'].forEach(key=>{
    const file=state.identityFiles?.[key];if(file){renderSharedPatientIdentityPreview(key,file);return;}
    clearSharedPatientIdentityPreview(key);
    const cfg=getIdentityConfig(key),preview=cfg&&document.getElementById(cfg.preview);if(!preview)return;
    appendSharedPatientIdentityHistory(preview,key);if(preview.children.length)preview.classList.add('active');
  });
}
function invalidateSharedPatientPreview(){
  if(!isSharedPatientCapture())return;
  sharedPatientPreviewEpoch++;
  if(sharedPatientPreviewURL){URL.revokeObjectURL(sharedPatientPreviewURL);sharedPatientPreviewURL=null;}
}
async function openSharedPatientDocument(doc){
  invalidateSharedPatientPreview();
  const epoch=sharedPatientPreviewEpoch,route=window.location.href,view=state.lastView,snapshot=applicationMemorySnapshot;
  try{
    assertApplicationFresh();
    const item=await getPatientPortalContext().getFile(doc.file);
    if(epoch!==sharedPatientPreviewEpoch||route!==window.location.href||view!==state.lastView||snapshot!==applicationMemorySnapshot)return;
    assertApplicationFresh();
    sharedPatientPreviewURL=URL.createObjectURL(item.blob);
    openDocumentModal(sharedPatientPreviewURL,doc.title,item.mimeType);
    if(item.mimeType==='application/pdf')void window.PulzzoCRMEvidence?.renderPDFFrame?.(document.querySelector('#documentModalBody iframe'),item.blob,()=>{assertApplicationFresh();return epoch===sharedPatientPreviewEpoch&&route===window.location.href&&snapshot===applicationMemorySnapshot;});
  }catch(error){
    if(epoch!==sharedPatientPreviewEpoch||route!==window.location.href||snapshot!==applicationMemorySnapshot)return;
    invalidateSharedPatientPreview();
    showValidationGuide(state.lastView||'documentos',error.message+' Vuelve a cargar el archivo ficticio si ya no está disponible en este navegador.',null);
    markSharedPatientDocumentsUnavailable();
  }
}
function markSharedPatientDocumentsUnavailable(){
  try{assertApplicationFresh();state.documentsDone=false;state.identityDone=false;saveState();}catch(error){/* Never change another session or a newer revision after an asynchronous failure. */}
}
async function checkSharedPatientDocuments(){
  const route=window.location.href,snapshot=applicationMemorySnapshot,epoch=sharedPatientPreviewEpoch;
  try{await getPatientPortalContext().validateDocuments();assertApplicationFresh();return route===window.location.href&&snapshot===applicationMemorySnapshot&&epoch===sharedPatientPreviewEpoch;}
  catch(error){if(route===window.location.href&&snapshot===applicationMemorySnapshot&&epoch===sharedPatientPreviewEpoch){markSharedPatientDocumentsUnavailable();showValidationGuide(state.lastView||'documentos',error.message+' Revisa y vuelve a cargar los archivos faltantes antes de continuar.',null);}return false;}
}
async function saveSharedPatientDocuments(){
  if(sharedPatientPendingFiles){showValidationGuide('documentos','Espera a que termine de guardarse el archivo.',null);return;}
  const missing=docsFirstMissing()||firstRequiredFieldMissingIn('documentos');if(missing){showValidationGuide('documentos',missing.msg,missing.target);return;}
  const button=document.getElementById('docsBtn');if(button?.disabled)return;
  const route=window.location.href,view=state.lastView;if(button)button.disabled=true;
  try{
    if(!await checkSharedPatientDocuments())return;
    if(route!==window.location.href||view!==state.lastView)return;
    assertApplicationFresh();state.documentsDone=true;state.documentProfile=state.incomeType||'';persistDocumentMetadata(false);saveState();showView('autorizacion');
  }finally{if(button)button.disabled=false;}
}
function invalidateSharedPatientUploads(){
  if(!isSharedPatientCapture())return;
  sharedPatientFileOperations.clear();invalidateSharedPatientPreview();invalidateSharedPatientIdentityPreviews();stopCamera();
  const status=document.getElementById('sharedPatientSaveStatus');if(status&&sharedPatientPendingFiles)status.textContent='Carga cancelada al cambiar de vista. Selecciona de nuevo el archivo en su sección.';
}
function initializeSharedPatientCapture(){
  const context=getPatientPortalContext();
  document.body.classList.add('crm-patient-onboarding');
  const panel=document.createElement('section');panel.id='shared-patient-context';panel.className='shared-capture-context';panel.setAttribute('aria-label','Contexto de captura compartida');
  const top=document.createElement('div');top.className='shared-capture-top';
  const heading=document.createElement('div');heading.className='shared-capture-heading';
  const meta=document.createElement('div');meta.className='shared-capture-meta';meta.textContent='Paciente';
  const badge=document.createElement('span');badge.className='shared-capture-badge';badge.textContent=context.isAssistant?'Captura asistida':'Captura del titular';meta.appendChild(badge);heading.appendChild(meta);
  const copy=document.createElement('p');copy.className='shared-capture-copy';copy.textContent='Completa datos y documentos. El titular realiza las verificaciones y el envío final.';heading.appendChild(copy);top.appendChild(heading);
  const back=document.createElement('button');back.type='button';back.className='shared-capture-return ui-action-primary';back.textContent=context.isAssistant?'Guardar y volver al CRM':'Guardar y volver a revisión';back.addEventListener('click',returnToPatientReview);top.appendChild(back);panel.appendChild(top);
  if(!(patientFromStorage.email||patientFromStorage.correo)){
    const emailLabel=document.createElement('label');emailLabel.className='shared-capture-email';emailLabel.textContent='Correo ficticio del titular para su invitación';
    const emailInput=document.createElement('input');emailInput.id='sharedPatientContactEmail';emailInput.type='email';emailInput.placeholder='titular@example.test';emailInput.value=state.contactEmail||'';emailInput.readOnly=!!state.contactEmail;
    emailInput.addEventListener('change',()=>{if(emailInput.readOnly)return;const value=emailInput.value.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)){emailInput.setCustomValidity('Escribe un correo ficticio válido.');emailInput.reportValidity();return;}emailInput.setCustomValidity('');try{state.contactEmail=value;saveState();emailInput.readOnly=true;}catch(error){emailInput.value=state.contactEmail||'';showValidationGuide(state.lastView||'procedimiento',error.message,null);}});
    emailLabel.appendChild(emailInput);panel.appendChild(emailLabel);
  }
  // Reuse the native timeline and its labels instead of rendering a second CRM navigation.
  document.querySelectorAll('#flowTimeline > span[data-step]').forEach(step=>{
    const view=step.dataset.step;if(view==='portal')return;
    step.dataset.sharedPatientView=view;step.setAttribute('role','button');step.tabIndex=0;
    step.setAttribute('aria-controls','view-'+view);
    step.addEventListener('click',()=>showView(view));
    step.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();showView(view);}});
  });
  const details=document.createElement('details');details.className='shared-capture-details';
  const summary=document.createElement('summary');summary.textContent='Demo · solo datos ficticios';details.appendChild(summary);
  const limits=document.createElement('p');limits.textContent='Archivos ficticios: máximo 5 MiB por archivo y 25 MiB en total. La verificación, ubicación, autorizaciones y envío final son personales del titular. Esta prueba no realiza crédito, autenticación ni consultas fiscales o crediticias.';details.appendChild(limits);panel.appendChild(details);
  const status=document.createElement('p');status.id='sharedPatientSaveStatus';status.className='shared-capture-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');panel.appendChild(status);
  document.querySelector('.app-wrap')?.appendChild(panel);
  document.querySelectorAll('input[type="password"]').forEach(input=>{input.disabled=true;input.value='';});
  ['portal'].forEach(name=>{const view=document.getElementById('view-'+name);if(view){view.hidden=true;view.setAttribute('inert','');}});
  document.querySelectorAll('[data-step="portal"]').forEach(el=>{el.hidden=true;});
  document.querySelectorAll('.camera-open').forEach(button=>{
    const blocked=!canCapturePatientIdentity(button.dataset.doc);
    button.disabled=blocked;
    if(blocked){button.setAttribute('aria-describedby',button.dataset.doc+'Status');button.title='Pendiente: lo hace el paciente';}
  });
  document.querySelectorAll('#view-identidad input[type="file"],#view-documentos input[type="file"]').forEach(input=>{
    input.accept=input.id==='selfieVideoInput'?'video/webm,video/mp4':'application/pdf,image/png,image/jpeg,image/webp';
    if(['ineFrontInput','ineBackInput','selfieVideoInput'].includes(input.id))input.disabled=!context.isHolder;
  });
  initGeoEvents();
  if(context.isAssistant){const request=document.getElementById('requestGeoBtn');if(request){request.disabled=true;request.title='Solo el titular puede autorizar la ubicación desde su dispositivo.';}const copy=document.getElementById('geoStatusText');if(copy)copy.textContent=hasValidGeo()?'Ubicación autorizada por el paciente desde su dispositivo.':'Pendiente: lo hace el paciente desde su dispositivo. Puedes continuar con las demás tareas.';}
  syncSharedPersonalIdentityStatus();
  initAuthUI();initAuthEvents();
  const draft=state.formDraftValues||{};Object.entries(draft).forEach(([id,value])=>{const input=document.getElementById(id);if(input&&input.closest?.('#view-procedimiento,#view-identidad,#view-ingresos,#preSubmitReferences')&&!['file','password','checkbox','radio'].includes(input.type))input.value=value;});
  const docsButton=document.getElementById('docsBtn');if(docsButton)docsButton.textContent='Guardar documentos y continuar';
  const home=document.getElementById('back-home');if(home){home.href=context.isAssistant?context.returnUrl:context.reviewUrl;home.textContent=context.isAssistant?'Volver al CRM':'Volver a revisión';}
  ['pagehide','hashchange','popstate'].forEach(type=>window.addEventListener(type,invalidateSharedPatientUploads));
  document.addEventListener('change',event=>{if(event.target.closest?.('#view-procedimiento,#view-identidad,#view-ingresos,#preSubmitReferences')&&event.target.type!=='file'){try{saveState();status.textContent='Avance guardado en este expediente.';}catch(error){status.textContent=error.message;}}});
  document.addEventListener('click',event=>{if(event.target.closest?.('#view-portal')){event.preventDefault();event.stopImmediatePropagation();}},true);
  sharedPatientCaptureInitialized=true;
  updateForm();
}

function initializePulzzoFlow(){
  if(isSharedPatientCapture()){initializeSharedPatientCapture();const initialView=window.location.hash||state.lastView;showView(getPatientPortalContext().isAssistant?window.PulzzoPatientOnboarding.resumeView(state,initialView,{assistant:true}):initialView);checkSharedPatientDocuments();return;}
  initGeoEvents(); initAuthEvents();
  if(state.documentsDone && !state.creditAuthConfirmed && !requiresBureauNip()) reuseValidBureauAuthorization();
  prepareBackendPayload();
  showView(PulzzoPatientDemo.resumeView(state,window.location.hash||state.lastView));
}

initializePulzzoFlow();



// v104 mobile-only microcopy. Desktop text stays unchanged.
(function(){
  const mq = window.matchMedia('(max-width: 640px)');
  const items = [
    ['#view-geolocalizacion .module-body > p.muted','Usaremos tu ubicación para validar tu solicitud y proteger tu cuenta.'],
    ['#view-geolocalizacion .location-permission-box','Cuando autorices tu ubicación podrás continuar.'],
    ['#view-ingresos .module-body > p.muted','Usaremos esto para estimar tu capacidad de pago y pedirte los documentos correctos.'],
    ['#view-documentos .module-body > p.muted','Sube los archivos según tu tipo de ingreso.'],
    ['#view-documentos .note-outline','Después pasaremos a la autorización crediticia con NIP.'],
    ['#view-autorizacion .module-body > p.muted','Autoriza la consulta y confirma tu identidad con un NIP de 6 dígitos.'],
    ['#view-portal .portal-welcome p','Consulta tu solicitud y revisa solo lo que necesites.'],
    ['#view-portal [data-portal-panel="resumen"] .portal-copy','Tu solicitud está en evaluación. Te avisaremos si necesitamos algo.']
  ];
  function apply(){
    items.forEach(([selector, shortText])=>{
      document.querySelectorAll(selector).forEach(el=>{
        if(!el.dataset.desktopText) el.dataset.desktopText = el.textContent;
        el.textContent = mq.matches ? shortText : el.dataset.desktopText;
      });
    });
  }
  mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply);
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
  window.applyPulzzoMobileCopy = apply;
})();



// v109 mobile audit: copy polish + portal notification prioritization. Desktop stays untouched.
(function(){
  const mq=window.matchMedia('(max-width: 640px)');
  const copyRules=[
    ['#view-geolocalizacion .module-body > p.muted','Usaremos tu ubicación para validar tu solicitud y proteger tu cuenta.'],
    ['#view-procedimiento .module-body > p.muted','Con esto calculamos una estimación y coordinamos con la clínica.'],
    ['#view-identidad .identity-docs-step > p.muted','Toma fotos de tu INE, sube tu comprobante y graba una selfie corta.'],
    ['#view-ingresos .module-body > p.muted','Esto nos ayuda a estimar tu capacidad de pago.'],
    ['#view-documentos .module-body > p.muted','Sube los archivos solicitados según tu perfil.'],
    ['#view-autorizacion .module-body > p.muted','Autoriza la consulta y confirma tu identidad con un NIP.'],
    ['#portalRequestCopy','Tu solicitud está en evaluación. Te avisaremos si necesitamos algo.'],
    ['#view-portal .portal-welcome p','Consulta tu solicitud y revisa solo lo necesario.'],
    ['#view-portal .portal-notifications.closest .section-subcopy','']
  ];
  function applyCopy(){
    copyRules.forEach(([selector, mobileText])=>{
      document.querySelectorAll(selector).forEach(el=>{
        if(!el || !mobileText) return;
        if(!el.dataset.desktopTextV109) el.dataset.desktopTextV109=el.textContent;
        el.textContent=mq.matches ? mobileText : el.dataset.desktopTextV109;
      });
    });
  }
  function applyPortalMobileOrder(){
    if(!mq.matches) return;
    const summary=document.querySelector('.portal-summary-grid');
    const left=summary?.querySelector('.portal-summary-stack:first-child');
    const right=summary?.querySelector('.portal-summary-stack:nth-child(2)');
    if(!summary || !left || !right) return;
    const notif=[...right.children].find(el=>el.querySelector && el.querySelector('#portalNotifications'));
    if(notif && left.firstElementChild && notif.parentElement!==left){
      left.insertBefore(notif,left.firstElementChild);
    }
  }
  function run(){ applyCopy(); applyPortalMobileOrder(); }
  mq.addEventListener?mq.addEventListener('change',run):mq.addListener(run);
  document.addEventListener('DOMContentLoaded',run);
  window.addEventListener('load',run);
  setInterval(run,900);
  window.applyPulzzoMobileAuditV109=run;
})();
