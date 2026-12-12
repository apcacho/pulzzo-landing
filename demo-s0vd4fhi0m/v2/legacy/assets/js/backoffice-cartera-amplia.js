// v72.5.31 · «Cargar cartera de prueba amplia» en Configuración (solo Admin, con el modo pruebas prendido).
// Agrega 100 clientes con solicitud o crédito en todos los estados y 20 doctores o clínicas inventados.
// Usa el mismo motor de cartera que el resto de la demo (carteraBuildDemoCredit, dispersionBuildSchedule,
// applyFinancialBreakdownToPatient, v72525StampNewCredit y el módulo de castigos). No cambia reglas ni dinero.
// Lo cargado se ve como registros normales (sin etiqueta «Prueba»); queda marcado por dentro con
// esEjemplo:true y un lote, por lo que «Borrar datos de ejemplo» lo quita completo y no toca nada más.
// Nunca borra ni sobrescribe lo que ya existe, y si se pulsa de nuevo no duplica. No toca localStorage en bloque.
(function(){
 const FLAG='esEjemplo';
 const LOTE='lote-cartera-amplia-v72531';
 const NOTE_KEY='pulzzo.backoffice.collectionNotes.v1';
 const VERSION='v72.5.31';
 // Dominio de los correos inventados (TLD reservado .example: nunca entrega). Cambiarlo aquí basta.
 const EMAIL_DOMAIN='pulzzo.example';
 const OLD_EMAIL_DOMAIN='example.test';

 function isAdmin(){return typeof can==='function'&&can('settings');}
 function deny(){if(typeof toast==='function')toast('Solo el administrador puede cargar datos de ejemplo.');return {ok:false,error:'Solo el administrador puede cargar datos de ejemplo.'};}
 function actorEmail(){try{return (typeof session!=='undefined'&&session&&session.email)||'';}catch(e){return '';}}
 function today(){return dispersionBusinessDateMX();}
 function addDays(iso,n){return dispersionAddDaysToDateString(iso,n);}
 function keepOnly(arr,keep){const k=arr.filter(keep);arr.length=0;arr.push(...k);}
 function logErr(e){try{console.error('Pulzzo',e);}catch(_log){}}

 // ---------- datos inventados ----------
 function rng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
 const NOMBRES_F=['Adriana','Alejandra','Andrea','Beatriz','Brenda','Carolina','Claudia','Daniela','Diana','Elena','Fernanda','Gabriela','Irma','Jimena','Karla','Laura','Leticia','Lorena','Mariana','Mónica','Natalia','Paola','Rocío','Sandra','Silvia','Tania','Verónica','Ximena','Yolanda','Itzel','Regina','Valentina'];
 const NOMBRES_M=['Alberto','Alejandro','Andrés','Arturo','Carlos','César','Daniel','Eduardo','Emilio','Enrique','Fernando','Gerardo','Gustavo','Héctor','Ignacio','Javier','Jorge','Luis','Manuel','Óscar','Pablo','Rafael','Ricardo','Roberto','Rodrigo','Sergio','Víctor','Iván','Mauricio','Leonardo','Fabián','Ulises'];
 const APELLIDOS=['Aguilar','Beltrán','Cabrera','Domínguez','Escamilla','Fonseca','Galindo','Heredia','Ibarra','Jaramillo','Lozano','Maldonado','Navarro','Orozco','Pineda','Quintero','Robles','Salazar','Treviño','Uribe','Valdés','Zamora','Arellano','Bustamante','Camacho','Delgado','Espinoza','Figueroa','Garza','Hinojosa','Juárez','Lara','Mendoza','Nájera','Ochoa','Peralta','Rangel','Soto','Tapia','Velasco','Zavala','Cisneros','Duarte','Olvera','Paredes','Quiroz','Sandoval','Tovar','Vargas','Yáñez'];
 const CIUDADES=[
  {city:'Ciudad de México',state:'CDMX',lada:'55',calle:'Av. Insurgentes Sur'},{city:'Guadalajara',state:'Jalisco',lada:'33',calle:'Av. Vallarta'},
  {city:'Monterrey',state:'Nuevo León',lada:'81',calle:'Av. Constitución'},{city:'Puebla',state:'Puebla',lada:'22',calle:'Blvd. Atlixco'},
  {city:'Querétaro',state:'Querétaro',lada:'44',calle:'Av. Universidad'},{city:'León',state:'Guanajuato',lada:'47',calle:'Blvd. López Mateos'},
  {city:'Mérida',state:'Yucatán',lada:'99',calle:'Calle 60 Norte'},{city:'Tijuana',state:'Baja California',lada:'66',calle:'Blvd. Agua Caliente'},
  {city:'Toluca',state:'Estado de México',lada:'72',calle:'Paseo Tollocan'},{city:'Cancún',state:'Quintana Roo',lada:'99',calle:'Av. Tulum'}
 ];
 const COLONIAS=['Del Valle','Roma Norte','Providencia','Cumbres','San Ángel','Lomas Verdes','Jardines del Sur','Centro','Country Club','Las Américas'];

 // Procedimientos y montos solicitados (siempre entre $10,000.00 y $100,000.00, sin enganche).
 const PROCS={
  'Implante dental':{esp:'Odontología',n:8,m:[18400,21850,24300,27650,31200]},
  'Implantes dentales (3 piezas)':{esp:'Odontología',n:5,m:[54800,61300,68750,76400,89500]},
  'Ortodoncia con brackets':{esp:'Odontología',n:8,m:[24600,28900,33750,39400,46800]},
  'Ortodoncia invisible':{esp:'Odontología',n:7,m:[38500,44900,51600,58300,62900]},
  'Carillas de porcelana':{esp:'Odontología',n:7,m:[29400,41800,53200,66700,78600]},
  'Rehabilitación oral':{esp:'Odontología',n:5,m:[68500,76900,83400,91800,98700]},
  'Blefaroplastia':{esp:'Cirugía plástica',n:8,m:[35800,41200,46700,52300,58400]},
  'Liposucción':{esp:'Cirugía plástica',n:9,m:[42500,51900,60400,69800,79900]},
  'Rinoplastia':{esp:'Cirugía plástica',n:9,m:[49500,56800,64200,73900,88700]},
  'Aumento de busto':{esp:'Cirugía plástica',n:8,m:[64800,71500,79200,86900,98500]},
  'Abdominoplastia':{esp:'Cirugía plástica',n:8,m:[61500,69400,77800,85200,97400]},
  'Balón gástrico':{esp:'Cirugía bariátrica',n:18,m:[52300,56900,61400,65800,70200,74800]}
 };
 const ESPECIALIDAD_DOCTOR={'Odontología':['Implante dental','Implantes dentales (3 piezas)','Ortodoncia con brackets','Ortodoncia invisible','Carillas de porcelana','Rehabilitación oral'],'Cirugía plástica':['Blefaroplastia','Liposucción','Rinoplastia','Aumento de busto','Abdominoplastia'],'Cirugía bariátrica':['Balón gástrico']};

 // 12 doctores y 8 clínicas con nombres inventados.
 const DOCTORES=[
  {n:1,prefix:'Dra.',name:'Itzel Montalvo Serrano',esp:'Odontología',ci:0,type:'Doctor independiente',est:'Consultorio'},
  {n:2,prefix:'Dr.',name:'Rogelio Anchondo Beltrán',esp:'Odontología',ci:1,type:'Doctor independiente',est:'Consultorio'},
  {n:3,prefix:'',name:'Clínica Dental Alborada',esp:'Odontología',ci:2,type:'Clínica',est:'Clínica'},
  {n:4,prefix:'',name:'Centro Odontológico Terranova',esp:'Odontología',ci:3,type:'Clínica',est:'Clínica'},
  {n:5,prefix:'Dra.',name:'Marisol Echeverría Lozano',esp:'Odontología',ci:4,type:'Doctor independiente',est:'Consultorio'},
  {n:6,prefix:'',name:'Odontología Integral Lumbre',esp:'Odontología',ci:5,type:'Clínica',est:'Clínica'},
  {n:7,prefix:'Dr.',name:'Fabián Corral Ledesma',esp:'Odontología',ci:6,type:'Doctor independiente',est:'Consultorio'},
  {n:8,prefix:'Dra.',name:'Renata Villaseca Orduña',esp:'Cirugía plástica',ci:0,type:'Doctor independiente',est:'Consultorio'},
  {n:9,prefix:'Dr.',name:'Aarón Zúñiga Palacios',esp:'Cirugía plástica',ci:1,type:'Doctor independiente',est:'Consultorio'},
  {n:10,prefix:'',name:'Clínica Estética Cantera Sur',esp:'Cirugía plástica',ci:2,type:'Clínica',est:'Clínica'},
  {n:11,prefix:'',name:'Instituto de Cirugía Plástica Vértice',esp:'Cirugía plástica',ci:3,type:'Clínica',est:'Clínica'},
  {n:12,prefix:'Dra.',name:'Cecilia Ontiveros Rea',esp:'Cirugía plástica',ci:4,type:'Doctor independiente',est:'Consultorio'},
  {n:13,prefix:'Dr.',name:'Leonardo Sepúlveda Cantú',esp:'Cirugía plástica',ci:5,type:'Doctor independiente',est:'Consultorio'},
  {n:14,prefix:'',name:'Clínica Elara Estética',esp:'Cirugía plástica',ci:6,type:'Clínica',est:'Clínica'},
  {n:15,prefix:'Dr.',name:'Mauricio Garduño Trejo',esp:'Cirugía plástica',ci:7,type:'Doctor independiente',est:'Consultorio'},
  {n:16,prefix:'Dr.',name:'Ernesto Calderoni Páez',esp:'Cirugía bariátrica',ci:0,type:'Doctor independiente',est:'Consultorio'},
  {n:17,prefix:'',name:'Centro de Obesidad y Metabolismo Nautilo',esp:'Cirugía bariátrica',ci:2,type:'Clínica',est:'Clínica'},
  {n:18,prefix:'Dra.',name:'Pamela Rosales Quijano',esp:'Cirugía bariátrica',ci:4,type:'Doctor independiente',est:'Consultorio'},
  {n:19,prefix:'',name:'Clínica Bariátrica Mirador',esp:'Cirugía bariátrica',ci:1,type:'Clínica',est:'Clínica'},
  {n:20,prefix:'Dr.',name:'Homero Zepeda Arvizu',esp:'Cirugía bariátrica',ci:8,type:'Doctor independiente',est:'Consultorio'}
 ];
 function slug(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'');}
 // Sufijos poco comunes para que ninguna red social apunte a un perfil real.
 function odd(n){const a='bcdfghjkmnpqrtvwxz',b='2345679';return a[(n*7+3)%a.length]+b[(n*5+1)%b.length]+a[(n*11+5)%a.length]+b[(n*3+2)%b.length];}
 function dispName(d){return ((d.profile.prefix?d.profile.prefix+' ':'')+d.profile.name);}
 function providerId(n){return 'MED-2026-'+String(n).padStart(2,'0');}
 function patientId(n){return 'APP-2026-'+String(1000+n);}
 // Edad de 22 a 70 años, con más peso entre 30 y 50 (como una cartera real de pacientes adultos).
 const EDADES=[[0.12,22,29],[0.46,30,39],[0.78,40,49],[0.93,50,59],[1,60,70]];
 function edad(u){const k=EDADES.findIndex(x=>u<x[0]),t=EDADES[k<0?EDADES.length-1:k],lo=k>0?EDADES[k-1][0]:0;return t[1]+Math.min(t[2]-t[1],Math.floor((u-lo)/(t[0]-lo)*(t[2]-t[1]+1)));}
 function curp(i,female,r){
  const dic='0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  const year=2026-edad(r()),yy=String(year%100).padStart(2,'0'),mm=String(1+Math.floor(r()*12)).padStart(2,'0'),dd=String(1+Math.floor(r()*28)).padStart(2,'0');
  const hom='ABCDEFGHJKLMNPQRSTUVWXYZ'[(i*5)%24];
  // Posición 17: dígito si nació antes de 2000 y letra desde 2000 (regla de la CURP).
  const base='XEXX'+yy+mm+dd+(female?'M':'H')+'NE'+'XXX'+(year<2000?String(i%10):hom);
  let s=0;for(let k=0;k<17;k++)s+=dic.indexOf(base[k])*(18-k);
  const ok=(10-s%10)%10;
  return {curp:base+String((ok+1+(i%8))%10===ok?(ok+2)%10:(ok+1+(i%8))%10),rfc:'XEXX'+yy+mm+dd+'X'+hom+String(i%10)};
 }

 function kams(){
  let roster=[];
  try{const s=typeof staffAccess!=='undefined'?staffAccess:null;if(s&&typeof s.listKamRoster==='function')roster=s.listKamRoster().map(u=>({id:u.id,name:u.name}));}catch(e){logErr(e);}
  if(!roster.length)roster=[{id:'kam_ana',name:'Ana · KAM'},{id:'kam_luis',name:'Luis · KAM'}];
  return roster;
 }

 // Reparto de los 100 clientes por estado: [tipo, cantidad, días de atraso objetivo].
 const ESTADOS=[
  ['revision',8],['aprobado',7],['corriente',64],
  // [días de atraso, cuotas pagadas antes de atrasarse]. Con 0 pagadas y 30 días o más, cuenta en «Primer pago no pagado».
  // Los tramos se intercalan para que el vencido y los castigos caigan en créditos de monto chico o con varias cuotas pagadas.
  // Castigados a los 180 días de atraso (la fecha del castigo queda en el pasado, por eso salen del vencido de meses anteriores).
  ['atraso',1,[[3,2]]],['corriente',1],
  ['atraso',1,[[9,3]]],['corriente',1],
  ['atraso',3,[[21,2],[27,1],[36,0]]],['corriente',1],
  ['castigado',1,[[236,0]]],
  ['vencido',1,[[118,8]]],
  ['atraso',2,[[58,1],[71,0]]],['corriente',1],
  ['castigado',1,[[200,1]]],
  ['vencido',2,[[150,2],[96,12]]],
  ['liquidado',5]
 ];
 const ETIQUETA={revision:'En revisión',aprobado:'Aprobado',corriente:'Al corriente',atraso:'Con atraso',vencido:'Vencido 90+',castigado:'Castigado',liquidado:'Liquidado'};

 function plan(){
  const kinds=[];ESTADOS.forEach(([k,n,t])=>{for(let i=0;i<n;i++){const x=t?t[i]:0;kinds.push({kind:k,dpd:Array.isArray(x)?x[0]:x,paid:Array.isArray(x)?x[1]:null});}});
  const procs=[];Object.keys(PROCS).forEach(name=>{for(let i=0;i<PROCS[name].n;i++)procs.push(name);});
  const r=rng(72531);
  const out=[];
  for(let i=0;i<100;i++){
   const k=kinds[i],procedure=procs[(i*37)%100],def=PROCS[procedure];
   const female=r()<0.55;
   const first=(female?NOMBRES_F:NOMBRES_M)[Math.floor(r()*32)];
   const a1=APELLIDOS[(i*7+3)%APELLIDOS.length];let a2=APELLIDOS[(i*11+5)%APELLIDOS.length];if(a2===a1)a2=APELLIDOS[(i*11+6)%APELLIDOS.length];
   const amount=def.m[(i*3+Math.floor(r()*def.m.length))%def.m.length]+((i*37)%9)*10;
   const term=amount<30000?[6,9,12][i%3]:amount<60000?[9,12,18][i%3]:[12,18,24][i%3];
   const biweekly=(k.kind==='corriente'||k.kind==='liquidado')&&i%7===0;
   const ci=(i*3)%CIUDADES.length,c=CIUDADES[ci],ids=curp(i,female,r);
   out.push({n:i+1,id:patientId(i+1),kind:k.kind,dpd:k.dpd,paid:k.paid,name:first+' '+a1+' '+a2,female,procedure,amount,term,
    base:i%5<3?'global':'outstanding_balance',frequency:biweekly?'biweekly':'monthly',city:c,curp:ids.curp,rfc:ids.rfc,
    phone:c.lada+' 0000 '+String(2001+i),email:slug(first+' '+a1)+'.'+(i+1)+'@'+EMAIL_DOMAIN,
    income:Math.max(18000,Math.round((amount*0.6+14000+r()*30000)/500)*500),
    incomeType:['Nómina','Negocio propio','Honorarios'][i%3],housing:['Propia','Rentada','Familiar'][(i+1)%3],
    colonia:COLONIAS[(i*7)%COLONIAS.length],street:100+((i*53)%890),seed:i});
  }
  return out;
 }

 function buildProvider(spec,kam,seedIndex){
  const city=CIUDADES[spec.ci],sl=slug(spec.name)+'.'+odd(spec.n);
  const phone=city.lada+' 0000 '+String(3001+spec.n);
  const lic='00'+String(40000+spec.n*137).slice(-5);
  return {
   id:providerId(spec.n),status:'aprobado',[FLAG]:true,demoSeed:true,loteEjemplo:LOTE,assignedKam:kam.id,
   profile:{name:spec.name,prefix:spec.prefix,accountType:spec.type,establishmentType:spec.est,state:city.state,city:city.city,email:'contacto.'+slug(spec.name).slice(0,28)+'@'+EMAIL_DOMAIN},
   files:[],fiscal:{rfc:'XEXX0101010'+String(20+spec.n),banco:['BBVA','Banorte','Santander','HSBC'][spec.n%4],clabe:'0000000000000000'+String(10+spec.n),titular:spec.name},
   contact:{registered:phone,officePhone:phone,officeWhats:phone,visible:true},
   links:{website:'https://'+slug(spec.name).slice(0,30)+'.example.test',instagram:'@'+sl.replace(/\./g,'_'),facebook:sl,doctoralia:'doctoralia/'+sl,linkedin:'linkedin/'+sl,other:'linktr.ee/'+sl},
   profileData:{consultationCost:800+(spec.n%6)*150,virtualConsults:'Sí',virtualCost:600+(spec.n%4)*100,consultDays:'Lunes a viernes',consultHours:'10:00 a 19:00',extraConsultPlaces:'',procedureHospital:'',clinicDays:'',clinicHours:'',clinicVirtualConsults:''},
   procedures:ESPECIALIDAD_DOCTOR[spec.esp].slice(),specialty:spec.esp,
   medval:{procedureType:spec.esp==='Odontología'?'Ambulatorio':'Quirúrgico',curp:'XEXX'+String(700101+spec.n*37).slice(-6)+'HNEXXX'+'A'+String(spec.n%10),medicalLicenseNumber:lic,specialtyLicenseNumber:'00'+String(50000+spec.n*91).slice(-5)},clinicDocs:{},
   timeline:[{at:new Date().toISOString(),user:actorEmail()||'admin',role:'Admin',action:'Perfil aprobado',entity:providerId(spec.n),comment:'Perfil revisado y aprobado.'}],
   notes:[],onboarding:{approved:true,approvedAt:new Date().toISOString(),source:'alta_manual'}
  };
 }

 // ---------- créditos con el motor de cartera ----------
 function rowDue(row){return String(row.currentDueDate||row.dueDate||'');}
 function dayOption(frequency,dateIso){
  if(frequency==='biweekly')return '15_last_day';
  const d=Number(dateIso.slice(8,10)),last=new Date(Date.UTC(Number(dateIso.slice(0,4)),Number(dateIso.slice(5,7)),0)).getUTCDate();
  if(d===last&&d>28)return 'last_day';
  return String(Math.min(d,28));
 }
 function baseCredit(spec,doctor,offset,opt){
  const p=carteraBuildDemoCredit({id:spec.id,name:spec.name,state:ETIQUETA[spec.kind],base:spec.base,frequency:spec.frequency,offset,payPast:false,mora:false,
   amount:spec.amount,procedure:spec.procedure,doctor:dispName(doctor),phone:spec.phone,curp:spec.curp,rfc:spec.rfc,email:spec.email});
  const a=p.application,o=p.offer;
  [a,o].forEach(x=>{x.termMonths=spec.term;delete x.ordinaryAnnualRate;delete x.annualInterestRate;});
  a.paymentDayOption=opt;a.paymentDays=paymentDaysFromOption(opt,spec.frequency);a.preferredPaymentDay=spec.frequency==='monthly'?(Number(opt)||15):15;
  applyFinancialBreakdownToPatient(p);
  p.paymentSchedule=[];
  p.paymentSchedule=dispersionBuildSchedule(p);
  return p;
 }
 // Cada cuota pagada lleva su propio recibo con la fecha en que se pagó: el día de su vencimiento o hasta 3 días antes.
 // Así el historial (cosechas, primer pago, IMOR por mes) ve los pagos a tiempo y no todos juntos al final.
 function settleAndAge(p,paidCount,mora){
  const t=today(),rows=p.paymentSchedule,n=Number(String(p.id).slice(-3))||0;
  rows.forEach((row,i)=>{
   const due=rowDue(row);
   if(!(due&&due<t))return;
   if(i<paidCount){
    const before=roundToCents(dispersionNumber(row.pendingAmount,0)),prev={};dispersionConceptDefs().forEach(d=>{prev[d.key]=dispersionNumber(row[d.paid],0);});
    carteraDemoSettleRow(row);const amount=roundToCents(before||row.paidAmount);
    if(!(amount>0))return;
    // Desglose por concepto de la cuota, igual que un pago registrado en Cartera (así el corte a una fecha pasada lo puede deshacer).
    const allocations=[];dispersionConceptDefs().forEach(d=>{const v=roundToCents(dispersionNumber(row[d.paid],0)-prev[d.key]);if(v>0)allocations.push({rowId:row.id,concept:d.key,amount:v});});
    let paidOn=addDays(due,-((n+i*2)%4));const disp=p.application&&p.application.dispersionDate;if(disp&&paidOn<disp)paidOn=disp;
    p.payments.push({receiptId:'REC-'+p.id+'-'+(i+1),date:paidOn,effectiveDate:paidOn,amount,amountReceived:amount,totalApplied:amount,unappliedAmount:0,paymentType:'ordinary',method:'SPEI',reference:'SPEI-'+p.id.slice(-4)+'-'+paidOn.replace(/-/g,''),actor:'operaciones@pulzzo.mx',carteraFase1:true,createdAt:paidOn+'T12:00:00.000Z',allocations});
   }
   else if(mora)recognizeMora(row,p);
  });
 }
 // Mismo cálculo que carteraDemoRecognizeMora (moratorio 3% sobre capital con su IVA); si el motor la publica, se usa esa.
 function recognizeMora(row,p){
  if(typeof carteraDemoRecognizeMora==='function')return carteraDemoRecognizeMora(row,p);
  row.moratory=roundToCents(Math.max(dispersionNumber(row.capital,0),0)*0.03);
  row.moratoryIva=roundToCents(row.moratory*carteraIvaMoratoryFactor(carteraRules(p||null,dispersionBusinessDateMX())));
  dispersionHydrateConcepts(row,{});
  row.status='Vencido';
  row.dpd=dispersionDaysPastDue(row.currentDueDate||row.dueDate);
 }
 function pastRows(p){const t=today();return p.paymentSchedule.map((r,i)=>({i,due:rowDue(r)})).filter(x=>x.due&&x.due<t);}
 // Arma el crédito según su estado. Busca la fecha de dispersión que da los días de atraso pedidos.
 function buildCredit(spec,doctor){
  const t=today(),k=spec.kind;
  if(k==='atraso'||k==='vencido'||k==='castigado'){
   const targetDate=addDays(t,-spec.dpd),paid=spec.paid!=null?spec.paid:spec.seed%3;
   const opt=dayOption('monthly',targetDate);
   const p=baseCredit(Object.assign({},spec,{frequency:'monthly',term:Math.max(spec.term,12)}),doctor,-(spec.dpd+30*paid+22),opt);
   let idx=-1,best=1e9;
   p.paymentSchedule.forEach((r,i)=>{const diff=Math.abs(dispersionDaysPastDue(rowDue(r))-spec.dpd);if(rowDue(r)<t&&diff<best){best=diff;idx=i;}});
   settleAndAge(p,idx<0?0:idx,true);
   return p;
  }
  const rowsFor=off=>baseCredit(spec,doctor,off,dayOption(spec.frequency,addDays(t,off+40)));
  if(k==='liquidado'){
   let off=-(spec.term*31+60+spec.seed%30),p=rowsFor(off);
   for(let n=0;n<4&&pastRows(p).length<p.paymentSchedule.length;n++){off-=30;p=rowsFor(off);}
   settleAndAge(p,p.paymentSchedule.length,false);return p;
  }
  // corriente
  // Unos tres de cada diez al corriente se dispersaron hace 7 a 11 meses (hasta 16 si su plazo es de 18 meses o más), para que las cosechas viejas no tengan solo créditos con atraso.
  const per=spec.frequency==='biweekly'?15:30,old=(spec.seed%4===1||spec.seed%8===3)&&spec.term>=12,span=Math.max(1,Math.min(spec.term-1,6))*(spec.frequency==='biweekly'?2:1);
  let off=old?-(200+(spec.seed*7)%(spec.term>=18?300:140)):-((spec.seed*5)%span*per+8+spec.seed%12),p=rowsFor(off);
  for(let n=0;n<6&&pastRows(p).length>=p.paymentSchedule.length;n++){off+=per;p=rowsFor(off);}
  settleAndAge(p,p.paymentSchedule.length,false);return p;
 }
 function regress(p,spec,doctor){
  // Lleva el crédito armado por el motor a la etapa previa a la firma (sin dispersión ni pagos).
  const a=p.application,t=today(),ago=spec.kind==='aprobado'?4+spec.seed%12:1+spec.seed%9,sentAt=addDays(t,-ago)+'T12:00:00.000Z';
  ['dispersionDate','disbursedAt','signedAt','contractSignedAt','amortizationStatus','carteraDemoState','signatureStatus'].forEach(k=>{delete a[k];});
  a.contractSigned=false;a.contractReady=false;a.offerAccepted=false;a.offerRejected=false;a.amortizationReady=false;
  a.providerDispersions=[];p.paymentSchedule=[];p.payments=[];p.contract={};
  p.applicationDate=addDays(t,-ago);
  a.applicationCreatedAt=sentAt;a.applicationSubmittedAt=sentAt;a.createdAt=sentAt;a.submittedAt=sentAt;
  a.when='En 30 días';a.forWhom='Titular';a.identityDone=true;a.incomeDone=true;a.documentsDone=spec.kind==='aprobado';a.referencesSaved=spec.kind==='aprobado';
  if(spec.kind==='aprobado'){
   a.applicationStatus='oferta_enviada';a.stage='Oferta enviada';a.offerReady=true;
   p.offer=Object.assign({},p.offer,{status:'enviada',sent:true,accepted:false,sentAt,approvedAmount:a.approvedAmount||spec.amount,termMonths:spec.term,providerName:dispName(doctor),procedureName:spec.procedure});
  }else{
   a.applicationStatus='en_evaluacion';a.stage='Evaluación';a.offerReady=false;
   p.offer={status:'borrador',sent:false,accepted:false,rejected:false,procedureName:spec.procedure,providerName:dispName(doctor)};
  }
  p.timeline=[{action:spec.kind==='aprobado'?'Oferta enviada':'Solicitud creada',at:sentAt,comment:spec.kind==='aprobado'?'Oferta enviada al cliente.':'Solicitud recibida.',user:actorEmail()||'admin'}];
 }
 function build(spec,doctor,kam){
  const noCredit=spec.kind==='revision'||spec.kind==='aprobado';
  const p=noCredit?baseCredit(spec,doctor,-5,'15'):buildCredit(spec,doctor);
  p[FLAG]=true;p.demoSeed=true;p.loteEjemplo=LOTE;
  const c=spec.city,a=p.application;
  p.patient.address=c.calle+' '+spec.street+', Col. '+spec.colonia+', '+c.city;
  p.patient.incomeMonthly=spec.income;p.patient.incomeType=spec.incomeType;p.patient.housingStatus=spec.housing;
  a.kamId=kam.id;a.kamName=kam.name;a.assignedKam=kam.id;
  a.doctorId=doctor.id;a.providerId=doctor.id;a.procedureProviderIds={[spec.procedure]:doctor.id};
  a.procedures=[spec.procedure];a.specialties=[PROCS[spec.procedure].esp];a.specialty=PROCS[spec.procedure].esp;
  a.doctorSource='directorio';a.doctorPrefix=doctor.profile.prefix;a.doctorState=doctor.profile.state;a.doctorCity=doctor.profile.city;
  a.doctorWhatsApp=doctor.contact.registered;a.doctorInstagram=doctor.links.instagram;
  (a.providerDispersions||[]).forEach(r=>{if(r){r.provider=dispName(doctor);r.providerId=doctor.id;}});
  if(noCredit){regress(p,spec,doctor);return p;}
  const disp=a.dispersionDate||p.applicationDate,ab=addDays(disp,-9);
  p.applicationDate=ab;a.applicationCreatedAt=ab+'T12:00:00.000Z';a.applicationSubmittedAt=ab+'T12:00:00.000Z';
  const u=actorEmail()||'admin';
  p.timeline=[
   {action:'Crédito dispersado',at:disp+'T12:00:00.000Z',comment:'Dispersión liberada al proveedor.',user:u},
   {action:'Contrato firmado',at:addDays(disp,-1)+'T12:00:00.000Z',comment:'Contrato firmado por el cliente.',user:u},
   {action:'Oferta aceptada',at:addDays(disp,-3)+'T12:00:00.000Z',comment:'El cliente aceptó la oferta.',user:u},
   {action:'Solicitud creada',at:ab+'T12:00:00.000Z',comment:'Solicitud recibida.',user:u}
  ];
  registerOpeningFeeCollected(p,disp);
  return p;
 }
 // Aprobado por AP (7 dic 2026): solo en la cartera ampliada de prueba, la comisión de apertura por adelantado se registra
 // como cobrada en la fecha de dispersión, con el mismo movimiento que «Comisión por apertura upfront» (base e IVA separados).
 // No toca otros créditos ni cuotas.
 function registerOpeningFeeCollected(p,disp){
  const a=p.application||(p.application={});
  const terms=typeof dispersionTerms==='function'?dispersionTerms(p):a;
  if((terms.openingFeeMode||a.openingFeeMode||'upfront')!=='upfront')return false;
  const fee=roundToCents(dispersionNumber(terms.openingFeeAmount,dispersionNumber(a.openingFeeAmount,0)));
  if(!(fee>0)||!disp)return false;
  if(!Array.isArray(p.payments))p.payments=[];
  if(p.payments.some(m=>m&&['opening_fee_upfront','commission_upfront'].includes(String(m.paymentType||m.type||m.target||''))))return false;
  const iva=roundToCents(dispersionNumber(terms.openingFeeIvaAmount,dispersionNumber(a.openingFeeIvaAmount,0)));
  const base=roundToCents(fee-iva);
  const u=actorEmail()||'admin';
  p.payments.push({receiptId:'REC-APERTURA-'+p.id,paymentType:'commission_upfront',type:'commission_upfront',target:'commission_upfront',date:disp,effectiveDate:disp,
   amount:fee,amountReceived:fee,totalApplied:fee,unappliedAmount:0,method:'SPEI',reference:'COM-'+p.id.slice(-4)+'-'+String(disp).replace(/-/g,''),
   movementLabel:'Comisión por apertura upfront',movementCopy:'Comisión pagada '+(typeof fmtMoney==='function'?fmtMoney(fee):('$'+Number(fee).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2}))),actor:u,carteraFase1:true,createdAt:disp+'T12:00:00.000Z',
   allocations:[{concept:'commission_upfront',amount:base},...(iva>0?[{concept:'commission_upfront_iva',amount:iva}]:[])]});
  a.openingFeeUpfrontPaid=true;a.openingFeeUpfrontPaidAmount=fee;
  if(p.offer){p.offer.openingFeeUpfrontPaid=true;p.offer.openingFeeUpfrontPaidAmount=fee;}
  return true;
 }
 function gestion(p,spec,kam){
  const t=today(),rows=dispersionBuildSchedule(p),open=rows.find(r=>dispersionNumber(r.pendingAmount,0)>0)||{},createdAt=new Date().toISOString(),a=p.application;
  const calls=spec.dpd<15?1:spec.dpd<46?2:3,mail=kam.id+'@pulzzo.mx';
  a.carteraContacts=[];const tl=[];
  for(let i=0;i<calls;i++){const at=addDays(t,-(calls-i)*3)+'T1'+(5+i)+':00:00.000Z';a.carteraContacts.push({at,channel:'llamada',note:i===0?'Primera llamada de cobranza. Pidió unos días para pagar.':'Llamada de seguimiento. Quedó de enviar su comprobante.',actor:mail});tl.push({action:'Llamada registrada',at,comment:i===0?'Primera llamada de cobranza.':'Llamada de seguimiento.',entity:p.id,user:mail,channel:'call',kind:'activity'});}
  let note=null;
  a.carteraAgreements=[];
  // Promesa anterior que no se cumplió: se pactó después de la primera cuota vencida y ya pasó su fecha sin pago.
  if(spec.seed%2===1&&spec.dpd>=21&&open.id){
   const od=String(open.originalDueDate||open.currentDueDate||open.dueDate||''),ad=addDays(od,5),cd=addDays(od,12);
   if(od&&cd<t){
    a.carteraAgreements.push({id:'ACU-'+p.id+'-1',type:'created',agreementDate:ad,compromiseDate:cd,amount:roundToCents(dispersionNumber(open.pendingAmount,0))||1000,forgiveness:'none',forgivenessAmount:0,installmentId:open.id||'',installmentNumber:open.number||'',originalDue:od,frozenAt:ad+'T17:00:00.000Z',createdAt:ad+'T17:00:00.000Z',actor:mail});
    a.carteraContacts.unshift({at:ad+'T16:00:00.000Z',channel:'llamada',note:'Llamada de cobranza. Prometió pagar la cuota vencida.',actor:mail});
    tl.push({action:'Acuerdo registrado',at:ad+'T17:00:00.000Z',comment:'Promesa de pago registrada.',entity:p.id,user:mail});
   }
  }
  if(spec.seed%2===0&&spec.dpd<90){
   a.carteraAgreements.push({id:'ACU-'+p.id,type:'created',agreementDate:t,compromiseDate:addDays(t,5),amount:roundToCents(dispersionNumber(open.pendingAmount,0))||1000,forgiveness:'none',forgivenessAmount:0,installmentId:open.id||'',installmentNumber:open.number||'',originalDue:open.originalDueDate||open.currentDueDate||open.dueDate||t,frozenAt:createdAt,createdAt,actor:actorEmail()||'admin'});
   tl.unshift({action:'Acuerdo registrado',at:createdAt,comment:'Promesa de pago registrada.',entity:p.id,user:actorEmail()||'admin'});
   note={creditId:p.id,note:'El cliente prometió pagar la cuota vencida. Se le dará seguimiento.',nextAction:'Llamar para confirmar el pago',nextDate:addDays(t,5),actor:mail,actorId:kam.id,createdAt};
  }else note={creditId:p.id,note:spec.dpd>=90?'Sin respuesta en las últimas llamadas. Se envía a cobranza avanzada.':'Se mantiene contacto con el cliente. Pendiente de pago.',nextAction:'Llamar de nuevo',nextDate:addDays(t,3),actor:mail,actorId:kam.id,createdAt};
  p.timeline=tl.concat(p.timeline||[]);
  return note;
 }

 // Al corriente con una promesa cumplida: llamada de recordatorio unos días antes de una cuota y la pagó a tiempo
 // (el recibo de esa cuota cae entre la fecha del acuerdo y la de compromiso).
 function promesaCumplida(p,kam){
  const t=today(),rows=p.paymentSchedule||[],a=p.application,mail=kam.id+'@pulzzo.mx';
  const paid=rows.map((r,i)=>({r,i})).filter(x=>x.r.status==='Pagado'&&rowDue(x.r)<t);
  if(!paid.length)return false;
  const x=paid[Math.min(1,paid.length-1)],due=rowDue(x.r),rec=(p.payments||[]).find(m=>m&&m.receiptId==='REC-'+p.id+'-'+(x.i+1));
  if(!rec)return false;
  const ad=addDays(rec.date,-2),at=ad+'T17:00:00.000Z';
  a.carteraAgreements=(a.carteraAgreements||[]).concat([{id:'ACU-'+p.id,type:'created',agreementDate:ad,compromiseDate:due,amount:roundToCents(dispersionNumber(rec.amount,0)),forgiveness:'none',forgivenessAmount:0,installmentId:x.r.id||'',installmentNumber:x.r.number||'',originalDue:due,frozenAt:at,createdAt:at,actor:mail}]);
  a.carteraContacts=(a.carteraContacts||[]).concat([{at:ad+'T16:00:00.000Z',channel:'llamada',note:'Llamada de recordatorio. Confirmó que paga en la fecha de su cuota.',actor:mail}]);
  p.timeline=[{action:'Acuerdo registrado',at,comment:'Promesa de pago registrada.',entity:p.id,user:mail},{action:'Llamada registrada',at:ad+'T16:00:00.000Z',comment:'Llamada de recordatorio.',entity:p.id,user:mail,channel:'call',kind:'activity'}].concat(p.timeline||[]);
  return true;
 }
 // Cartera de prueba: el castigo se fecha el día en que el crédito llegó a 180 días de atraso (ya pasado), no el día de la carga.
 // Mismo registro que deja el módulo de castigos; solo cambia la fecha y los días de atraso a esa fecha (el saldo de capital no cambia:
 // después de esa fecha no hay pagos). La bitácora conserva cuándo se registró.
 function fechaCastigo(p,spec){
  const k=p.application&&p.application.castigo,dias=spec.dpd-180;
  if(!k||!(dias>0))return;
  const date=addDays(today(),-dias),old=k.date,oldDpd=k.dpd,fmt=d=>typeof portfolioFormatDate==='function'?portfolioFormatDate(d):d;
  k.date=date;k.dpd=180;
  const swap=txt=>String(txt||'').replace('Castigado el '+fmt(old)+' con '+oldDpd+' días','Castigado el '+fmt(date)+' con 180 días');
  (p.timeline||[]).forEach(e=>{if(e&&e.action==='Crédito castigado'&&e.entity===p.id)e.comment=swap(e.comment);});
  (Array.isArray(db.audit)?db.audit:[]).forEach(e=>{if(e&&e.action==='Crédito castigado'&&e.entity===p.id){e.comment=swap(e.comment);if(e.after&&typeof e.after==='object'){if('fecha' in e.after)e.after.fecha=fmt(date);if('días de atraso' in e.after)e.after['días de atraso']=180;}}});
 }
 function readNotes(){try{const raw=localStorage.getItem(NOTE_KEY);if(!raw)return {ok:true,notes:[]};const v=JSON.parse(raw);return Array.isArray(v)?{ok:true,notes:v}:{ok:false,notes:[]};}catch(e){return {ok:false,notes:[]};}}
 function ready(){return typeof db!=='undefined'&&db&&Array.isArray(db.patients)&&typeof carteraBuildDemoCredit==='function'&&typeof dispersionBusinessDateMX==='function'&&typeof dispersionAddDaysToDateString==='function'&&typeof roundToCents==='function'&&typeof carteraDemoSettleRow==='function'&&typeof carteraIvaMoratoryFactor==='function'&&typeof carteraRules==='function'&&typeof dispersionBuildSchedule==='function'&&typeof paymentDaysFromOption==='function';}
 function existing(){const ids=new Set();(db.patients||[]).forEach(p=>{if(p&&p.id)ids.add(String(p.id));});(db.providers||[]).forEach(p=>{if(p&&p.id)ids.add(String(p.id));});return ids;}
 function inLote(rec){return !!rec&&typeof rec==='object'&&rec.loteEjemplo===LOTE;}
 function counts(){
  const rows=(db.patients||[]).filter(inLote),by={},proc={};
  rows.forEach(p=>{const k=p.application&&p.application.carteraLoteEstado||'';by[k]=(by[k]||0)+1;const pr=p.application&&p.application.procedure;proc[pr]=(proc[pr]||0)+1;});
  const crm=crmLoteContacts(),crmEtapa={};crm.forEach(c=>{const k=c.type+':'+c.stage;crmEtapa[k]=(crmEtapa[k]||0)+1;});
  return {clientes:rows.length,doctores:(db.providers||[]).filter(inLote).length,prospectos:crm.length,prospectosPorEtapa:crmEtapa,porEstado:by,porProcedimiento:proc};
 }

 // ---------- prospectos del CRM (30) ----------
 const CRM_KEY='pulzzo_crm_assisted_demo_v1';
 const CRM_MAPS=['expedients','invitations','referrals','tasks','activities','audit','events'];
 // [tipo, etapa, cantidad]
 const CRM_ETAPAS=[
  ['patient','new',5],['patient','contacted',5],['patient','interested',5],['patient','application_started',3],['patient','no_response',2],['patient','not_interested',2],
  ['doctor','new',2],['doctor','contacted_demo',2],['doctor','meeting_scheduled',2],['doctor','interested',1],['doctor','registration_started',1]
 ];
 const CRM_FUENTES=['organic','campaign','direct','manual','organic','campaign'];
 function crmPlan(){
  const out=[];let j=0;
  const procNames=Object.keys(PROCS);
  CRM_ETAPAS.forEach(([type,stage,n])=>{for(let i=0;i<n;i++,j++){
   const female=(j*7+3)%5<3,first=(female?NOMBRES_F:NOMBRES_M)[(j*5+7)%32];
   const a1=APELLIDOS[(j*13+9)%APELLIDOS.length];let a2=APELLIDOS[(j*17+4)%APELLIDOS.length];if(a2===a1)a2=APELLIDOS[(j*17+5)%APELLIDOS.length];
   const c=CIUDADES[(j*7+2)%CIUDADES.length],proc=procNames[(j*5+1)%procNames.length],esp=PROCS[proc].esp;
   const name=type==='doctor'?(female?'Dra. ':'Dr. ')+first+' '+a1+' '+a2:first+' '+a1+' '+a2;
   out.push({j,type,stage,name,email:slug(first+' '+a1)+'.'+(200+j)+'@'+EMAIL_DOMAIN,phone:c.lada+' 0000 '+String(4001+j),
    source:CRM_FUENTES[j%CRM_FUENTES.length],
    notes:type==='doctor'?'Consultorio de '+esp.toLowerCase()+' en '+c.city+'. Quiere ofrecer pagos en cuotas a sus pacientes.':'Pregunta por '+proc.toLowerCase()+' en '+c.city+'. Quiere conocer cómo funcionan los pagos en cuotas.'});
  }});
  return out;
 }
 function crmStoreApi(){return (typeof window!=='undefined'&&window.PulzzoCRMStore)||globalThis.PulzzoCRMStore||null;}
 function crmStore(){const S=crmStoreApi();return S&&typeof S.createStore==='function'?S.createStore({storage:localStorage,actor:{id:'bo_admin',role:'admin'},staffAccess:null}):null;}
 function readCrm(){try{const raw=localStorage.getItem(CRM_KEY);return raw?JSON.parse(raw):null;}catch(e){return null;}}
 function crmLoteContacts(){const st=readCrm();return st&&st.contacts?Object.values(st.contacts).filter(c=>c&&c.loteEjemplo===LOTE):[];}
 // Quita del CRM solo los prospectos de esta carga (y lo ligado a ellos). Sin ellos no toca nada.
 function purgeCrm(match){
  const raw=localStorage.getItem(CRM_KEY);if(!raw)return 0;
  const st=JSON.parse(raw);if(!st||!st.contacts)return 0;
  const ids=new Set(Object.values(st.contacts).filter(c=>c&&match(c)).map(c=>c.id));
  if(!ids.size)return 0;
  ids.forEach(id=>{delete st.contacts[id];});
  CRM_MAPS.forEach(k=>{const m=st[k];if(!m||typeof m!=='object')return;Object.keys(m).forEach(id=>{const row=m[id];if(row&&ids.has(row.contactId))delete m[id];});});
  localStorage.setItem(CRM_KEY,JSON.stringify(st));
  return ids.size;
 }
 function loadCrm(created){
  const store=crmStore();
  if(!store)return {added:0,skipped:true};
  const roster=kams(),have=new Set(crmLoteContacts().map(c=>c.email));
  const rev=()=>store.snapshot().revision;
  const must=(r)=>{if(!r||r.ok!==true)throw new Error('CRM: '+(r&&r.error||'sin respuesta'));return r.value;};
  const DAY=86400000,now=Date.now();
  const nextAction={contacted:'Enviar información y cotización',interested:'Agendar llamada de seguimiento',application_started:'Revisar documentos de la solicitud',contacted_demo:'Enviar presentación para doctores',meeting_scheduled:'Reunión de presentación',registration_started:'Apoyar con el registro del consultorio'};
  const reason={no_response:'No contestó después de tres intentos.',not_interested:'Decidió posponer el tratamiento.'};
  let added=0;
  crmPlan().forEach(sp=>{
   if(have.has(sp.email)||have.has(sp.email.replace('@'+EMAIL_DOMAIN,'@'+OLD_EMAIL_DOMAIN)))return;
   const kam=roster[sp.j%roster.length];
   const c=must(store.createContact({type:sp.type,name:sp.name,email:sp.email,phone:sp.phone,originalSource:sp.source,assignedKam:kam.id,notes:sp.notes},rev()));
   created.push(c.id);added++;
   if(sp.stage!=='new'){
    const days=1+(sp.j%6);
    must(store.addActivity({contactId:c.id,type:['call','whatsapp','email'][sp.j%3],summary:sp.type==='doctor'?'Primer contacto con el doctor.':'Primer contacto con el cliente.',contactAt:new Date(now-days*DAY).toISOString(),outcome:sp.stage==='no_response'?'no_response':'reached',note:sp.stage==='no_response'?'No contestó.':'Quedó pendiente de revisar la información.'},rev()));
    const open=!reason[sp.stage];
    const det={};if(reason[sp.stage])det.reason=reason[sp.stage];else{det.nextAction=nextAction[sp.stage];det.nextActionAt=new Date(now+(1+sp.j%5)*DAY).toISOString();}
    must(store.moveCommercialStage(c.id,sp.stage,det,rev()));
   }
  });
  // Marca interna del lote, para poder quitarlos con «Borrar datos de ejemplo».
  if(created.length){
   const st=readCrm();created.forEach(id=>{if(st.contacts[id])st.contacts[id].loteEjemplo=LOTE;});
   localStorage.setItem(CRM_KEY,JSON.stringify(st));
  }
  return {added};
 }

 // Quita solo el lote de la cartera ampliada (doble marca: esEjemplo:true y loteEjemplo de esta carga). Devuelve cuántos quitó y
 // cómo restaurarlos si la carga nueva falla. Los clientes del usuario no llevan estas marcas y nunca se tocan.
 function quitarLoteAnterior(){
  const deLote=x=>inLote(x)&&x[FLAG]===true;
  const pacientes=(db.patients||[]).filter(deLote),doctores=(db.providers||[]).filter(deLote);
  const crmRaw=localStorage.getItem(CRM_KEY),notasRaw=localStorage.getItem(NOTE_KEY);
  const prospectos=crmLoteContacts().length;
  const res={clientes:pacientes.length,doctores:doctores.length,prospectos,restaurar(){}};
  if(!pacientes.length&&!doctores.length&&!prospectos)return res;
  const ids=new Set(pacientes.map(p=>String(p.id)).concat(doctores.map(p=>String(p.id))));
  const auditPrev=Array.isArray(db.audit)?db.audit.slice():null;
  const pacPrev=db.patients.slice(),docPrev=db.providers.slice();
  keepOnly(db.patients,p=>!deLote(p));
  keepOnly(db.providers,p=>!deLote(p));
  if(Array.isArray(db.audit))keepOnly(db.audit,e=>!(e&&ids.has(String(e.entity||e.creditId||''))&&e.entityKind!=='configuracion'));
  const saved=readNotes();
  if(saved.ok){const kept=saved.notes.filter(n=>!(n&&ids.has(String(n.creditId||''))));if(kept.length!==saved.notes.length)localStorage.setItem(NOTE_KEY,JSON.stringify(kept));}
  if(prospectos)purgeCrm(c=>c&&c.loteEjemplo===LOTE);
  if(typeof selectedPatientId!=='undefined'&&ids.has(String(selectedPatientId))){try{selectedPatientId=null;}catch(e){logErr(e);}}
  res.restaurar=function(){
   keepOnly(db.patients,()=>false);db.patients.push(...pacPrev);
   keepOnly(db.providers,()=>false);db.providers.push(...docPrev);
   if(auditPrev){keepOnly(db.audit,()=>false);db.audit.push(...auditPrev);}
   if(crmRaw===null)localStorage.removeItem(CRM_KEY);else localStorage.setItem(CRM_KEY,crmRaw);
   if(notasRaw===null)localStorage.removeItem(NOTE_KEY);else localStorage.setItem(NOTE_KEY,notasRaw);
  };
  return res;
 }

 function datosCarteraAmpliaCargar(){
  if(!isAdmin())return deny();
  if(typeof modoPruebasActivo==='function'&&!modoPruebasActivo()){
   if(typeof toast==='function')toast('Prende el modo pruebas en Configuración para cargar la cartera de ejemplo.');
   return {ok:false,error:'Modo pruebas apagado'};
  }
  if(!ready()){if(typeof toast==='function')toast('La cartera de ejemplo no está disponible en esta pantalla.');return {ok:false,error:'Motor no disponible.'};}
  if(!Array.isArray(db.providers))db.providers=[];
  // v72.5.41 · Si ya hay una cartera ampliada de una carga anterior (sus fechas y atrasos se calcularon con el día de esa carga),
  // se reemplaza sola: se quitan únicamente los registros de este lote (esEjemplo:true y loteEjemplo de esta carga) y lo ligado
  // a ellos (bitácora, notas de cobranza y prospectos del CRM del lote). Nada que haya capturado el usuario se toca.
  const previo=quitarLoteAnterior();
  const used=existing(),roster=kams();
  const addedProviders=[],addedPatients=[],notes=[],castigar=[];
  let castigados=0,omitidos=0,prospectos=0;const crmCreated=[];
  const auditBefore=Array.isArray(db.audit)?db.audit.length:0;
  try{
   DOCTORES.forEach((spec,i)=>{if(used.has(providerId(spec.n)))return;const rec=buildProvider(spec,roster[i%roster.length],i);db.providers.push(rec);addedProviders.push(rec);used.add(rec.id);});
   plan().forEach(spec=>{
    if(used.has(spec.id))return;
    const cand=db.providers.filter(x=>x&&inLote(x)&&x.specialty===PROCS[spec.procedure].esp);
    const doctor=cand[spec.seed%cand.length];
    const kam=roster.find(k=>k.id===doctor.assignedKam)||roster[0];
    const p=build(spec,doctor,kam);
    p.application.carteraLoteEstado=ETIQUETA[spec.kind];
    db.patients.push(p);addedPatients.push(p);used.add(spec.id);
    if(typeof v72525StampNewCredit==='function')v72525StampNewCredit(p);
    if(spec.kind==='atraso'||spec.kind==='vencido'||spec.kind==='castigado'){notes.push(gestion(p,spec,kam));}
    if(spec.kind==='corriente'&&spec.seed%5===0)promesaCumplida(p,kam);
    if(spec.kind==='castigado')castigar.push({p,spec});
   });
   if(castigar.length){
    if(typeof PulzzoCastigos==='undefined'||typeof PulzzoCastigos.apply!=='function')omitidos=castigar.length;
    else castigar.forEach(({p,spec})=>{
     const r=PulzzoCastigos.apply(p.id,{motivo:'Sin localización del cliente y sin pagos después de varias llamadas de cobranza.',confirmed:true});
     if(!r||r.ok!==true)throw new Error('No se pudo castigar '+p.id+': '+(r&&r.error||''));
     fechaCastigo(p,spec);
     castigados++;
    });
   }
   prospectos=loadCrm(crmCreated).added;
   if(notes.length){const saved=readNotes();if(saved.ok)localStorage.setItem(NOTE_KEY,JSON.stringify(saved.notes.concat(notes.filter(Boolean))));}
  }catch(error){
   try{const idsC=new Set(crmCreated);if(idsC.size)purgeCrm(c=>idsC.has(c.id));}catch(e){logErr(e);}
   // Si algo falla, se deshace solo lo agregado en esta pulsación.
   const gone=new Set(addedPatients.map(x=>x.id).concat(addedProviders.map(x=>x.id)));
   keepOnly(db.patients,x=>!gone.has(x&&x.id));keepOnly(db.providers,x=>!gone.has(x&&x.id));
   if(Array.isArray(db.audit))keepOnly(db.audit,e=>!(e&&gone.has(String(e.entity||e.creditId||''))&&e.entityKind!=='configuracion'));
   try{const saved=readNotes();if(saved.ok&&notes.length){const kept=saved.notes.filter(n=>!(n&&gone.has(String(n.creditId||''))));if(kept.length!==saved.notes.length)localStorage.setItem(NOTE_KEY,JSON.stringify(kept));}}catch(e){logErr(e);}
   try{previo.restaurar();}catch(e){logErr(e);}
   if(typeof toast==='function')toast('No se pudo cargar la cartera de ejemplo. No se cambió nada.');
   return {ok:false,error:String(error&&error.message||error)};
  }
  // Cartera ampliada cargada antes de este cambio: se le registra la comisión de apertura cobrada (solo a sus créditos dispersados, una sola vez).
  let aperturas=0;
  (db.patients||[]).forEach(p=>{if(inLote(p)&&!addedPatients.includes(p)){const a=p.application||{};const disp=a.dispersionDate||(a.disbursedAt&&String(a.disbursedAt).slice(0,10));if(disp&&registerOpeningFeeCollected(p,disp))aperturas++;}});
  if(aperturas>0){if(typeof persist==='function')persist();}
  if(!addedPatients.length&&!addedProviders.length&&!prospectos){
   if(typeof toast==='function')toast(aperturas>0?`La cartera de ejemplo ya estaba cargada. Se registró la comisión de apertura cobrada en ${aperturas} créditos.`:'La cartera de ejemplo ya está cargada.');
   return {ok:true,added:0,unchanged:true};
  }
  if(typeof addAudit==='function')addAudit(previo.clientes?'Cartera de ejemplo reemplazada':'Cartera de ejemplo cargada','Configuración',(previo.clientes?`Se quitó la cartera de ejemplo anterior (${previo.clientes} clientes, ${previo.doctores} doctores o clínicas y ${previo.prospectos} prospectos de CRM). `:'')+`Se agregaron ${addedPatients.length} clientes, ${addedProviders.length} doctores o clínicas y ${prospectos} prospectos de CRM de ejemplo.`,'configuracion');
  try{if(typeof carteraResave==='function')carteraResave();}catch(e){logErr(e);}
  if(typeof persist==='function')persist();
  if(typeof renderSettings==='function')try{renderSettings();}catch(e){logErr(e);}
  if(typeof render==='function')try{render();}catch(e){logErr(e);}
  if(typeof toast==='function')toast(`${previo.clientes?'Cartera de ejemplo reemplazada':'Cartera de ejemplo cargada'}: ${addedPatients.length} clientes, ${addedProviders.length} doctores o clínicas y ${prospectos} prospectos de CRM.`);
  return {ok:true,added:addedPatients.length,providers:addedProviders.length,prospectos,castigados,castigosOmitidos:omitidos,reemplazados:{clientes:previo.clientes,doctores:previo.doctores,prospectos:previo.prospectos}};
 }

 function cardHtml(){
  if(!isAdmin())return '';
  const c=counts();
  const estado=c.clientes?`Hay ${c.clientes} clientes, ${c.doctores} doctores o clínicas y ${c.prospectos} prospectos de CRM de la cartera ampliada cargados.`:'Todavía no hay cartera ampliada cargada.';
  return `<section class="cfg-area-card datos-ejemplo-card" aria-label="Cartera ampliada"><h3>Cartera ampliada</h3>
<p class="cfg-helper">Con el modo pruebas prendido, agrega 100 clientes con solicitud o crédito en todos los estados (en revisión, aprobado, al corriente, con atraso, vencido 90+, castigado y liquidado) y 20 doctores o clínicas inventados de odontología, cirugía plástica y cirugía bariátrica, más 30 prospectos del CRM en distintas etapas. Los montos van de $10,000.00 a $100,000.00. Si ya habías cargado esta cartera antes, la reemplaza por una nueva con las fechas de hoy; no borra ni cambia nada de lo que tú capturaste y nunca se duplica. Para quitarla usa «Borrar datos de ejemplo».</p>
<div class="casos-modo-actions" style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" class="btn btn-primary" style="min-height:44px" id="datosCarteraAmpliaCargar" onclick="datosCarteraAmpliaCargar()"${(typeof modoPruebasActivo==='function'&&!modoPruebasActivo())?' disabled aria-disabled="true"':''}>Cargar cartera de prueba amplia</button></div>
<p class="cfg-helper" id="datosCarteraAmpliaEstado">${estado}</p></section>`;
 }
 function wrapCard(){
  const prev=typeof carteraModoPruebasCard==='function'?carteraModoPruebasCard:null;
  if(!prev||prev._pzCarteraAmplia)return;
  function wrapped(){
   const html=prev();
   if(!isAdmin()||!html)return html;
   const extra=cardHtml();
   const at=html.indexOf('</section>');
   return at<0?html+extra:html.slice(0,at+10)+extra+html.slice(at+10);
  }
  wrapped._pzCarteraAmplia=true;
  globalThis.carteraModoPruebasCard=wrapped;
 }
 // «Borrar datos de ejemplo» ya quita clientes y doctores marcados esEjemplo:true. Aquí solo se le suma quitar
 // los prospectos del CRM de esta carga; sin ellos, el resultado y el comportamiento son idénticos a los de antes.
 function wrapBorrar(){
  const orig=globalThis.datosEjemploBorrar;
  if(typeof orig!=='function'||orig._pzCarteraAmplia)return;
  function wrapped(){
   const res=orig.apply(this,arguments);
   if(res&&res.ok===true){
    try{const n=purgeCrm(c=>c&&c.loteEjemplo===LOTE);if(n>0){res.crm=n;if(typeof render==='function')try{render();}catch(e){logErr(e);}}}catch(e){logErr(e);}
   }
   return res;
  }
  wrapped._pzCarteraAmplia=true;
  globalThis.datosEjemploBorrar=wrapped;
 }
 Object.assign(globalThis,{datosCarteraAmpliaCargar,datosCarteraAmpliaCardHtml:cardHtml,datosCarteraAmpliaCounts:counts});
 wrapCard();
 wrapBorrar();
})();
