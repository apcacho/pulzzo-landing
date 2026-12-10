
const $=(s,r=document)=>r.querySelector(s); const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const fmtMoney=n=>Number(n||0).toLocaleString('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>toLocalISODate(new Date()); const now=()=>new Date().toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'});
// The central local-demo directory owns identities, role templates and sessions.
const staffAccess=window.PulzzoStaffAccess;
function staffDemoUsers(){try{return staffAccess?.listDemoUsers()||[];}catch(error){return [];}}
function staffAssignees(capabilities=[]){try{return staffAccess?.listAssignableUsers(session,capabilities)||[];}catch(error){return [];}}
const navItems=[
 {id:'dashboard',label:'Resumen',icon:'dashboard',capability:'viewDashboard'},
 {id:'patients',label:'Solicitudes de pacientes',icon:'patientRequest',capability:'viewPatients'},
 {id:'patientProfiles',label:'Pacientes',icon:'people',capability:'viewPatients'},
 {id:'providerRequests',label:'Solicitudes de doctores y clínicas',icon:'providerRequest',capability:'viewProviders'},
 {id:'providers',label:'Doctores y clínicas',icon:'stethoscope',capability:'viewProviders'},
 {id:'documents',label:'Revisión documental',icon:'documentSearch',capability:'viewDocuments'},
 {id:'portfolio',label:'Cartera',icon:'portfolio',capability:'viewPortfolio'},
 {id:'settings',label:'Configuración',icon:'settings',capability:'settings'}
];
// Navigation-only line icons: one fixed geometry and inherited brand/state color.
function backofficeNavIcon(name){
 const paths={
  "dashboard": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/>",
  "patientRequest": "<path d=\"M10 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l4 4v3M13 3v5h5M7 9h2M7 13h3\"/><circle cx=\"17\" cy=\"15\" r=\"2.5\"/><path d=\"M12.5 21a4.5 4.5 0 0 1 9 0\"/>",
  "people": "<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 21v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M21 21v-2a6 6 0 0 0-3-5.2\"/>",
  "providerRequest": "<path d=\"M10 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l4 4v3M13 3v5h5M7 9h2M7 13h3M16 12h3v3h3v3h-3v3h-3v-3h-3v-3h3z\"/>",
  "stethoscope": "<path d=\"M5 3v2M11 3v2M4 4H3v5a5 5 0 0 0 10 0V4h-1M8 14v1a6 6 0 0 0 12 0v-2\"/><circle cx=\"20\" cy=\"10\" r=\"3\"/>",
  "documentSearch": "<path d=\"M10 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l4 4v3M13 3v5h5M7 9h2M7 13h3\"/><circle cx=\"16\" cy=\"16\" r=\"4\"/><path d=\"m19 19 3 3\"/>",
  "history": "<path d=\"M3 11a9 9 0 1 1 2.6 7.4M3 4v7h7M12 7v5l3 2\"/>",
  "portfolio": "<rect x=\"3\" y=\"6\" width=\"18\" height=\"15\" rx=\"2\"/><path d=\"M8 6V3h8v3M3 11h18M9 15h6\"/>",
  "settings": "<path d=\"m9.5 3-.6 2.1-1.5.9-2.1-.5-2.5 4.3 1.5 1.6v1.7l-1.5 1.6 2.5 4.3 2.1-.5 1.5.9.6 2.1h5l.6-2.1 1.5-.9 2.1.5 2.5-4.3-1.5-1.6v-1.7l1.5-1.6-2.5-4.3-2.1.5-1.5-.9-.6-2.1z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>"
};
 return paths[name]?`<svg class="backoffice-nav-svg" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`:'';
}
let session=null, currentView='dashboard', selectedPatientId='APP-PUL-1001', patientRequestMode='list', patientRequestPage=1, selectedProviderId='MED-001', providerMode='list', providerFilters={query:'',type:'',status:''}, patientTab='resumen', providerTab='resumen', patientPersonalEditMode=false, patientReferencesEditMode=false, patientProfileMode='list', selectedPatientProfileKey='', patientProfileTab='perfil', bureauDashboardTab='credit';
const providerViewFilters={providers:providerFilters,providerRequests:{query:'',type:'',status:'',history:'pending'}};
let providerOriginView=null;
let dispersionTableView='todos';
let dispersionExpandedRows={};
let dispersionInnerTab='resumen';
let lastDispersionInnerPatientId=null;
let dashboardFilters={period:'month',...dashboardPeriodBounds('month'),view:'general'};
let patientProfileFilters={query:'',status:''};
const patientRequestFilters={pfName:'',pfStatus:'',pfStage:'',pfReapply:'',pfDateFrom:'',pfDateTo:''};
let providerChartFilters={search:'',type:'all',metric:'interested'};

const baseState=()=>({
 patients:[
  {id:'APP-PUL-1001', applicationDate:'2026-06-01',patient:{fullName:'Ana Sofía Martínez',email:'ana.sofia.demo@pulzzo.mx',phone:'55 0000 1001',curp:'MASA930101MDFRNN01',rfc:'MASA930101AB1',address:'Amsterdam 120, Hipódromo, CDMX',housingStatus:'Pago renta',housingPayment:12000,incomeMonthly:56000,incomeType:'Nómina'},application:{applicationId:'APP-PUL-1001',patientRecipient:{isForApplicant:false,borrowerName:'PACIENTE DEMO UNO',patientName:'PACIENTE DEMO UNO',relationship:'Familiar',relationshipDetail:'Abuelo/a'},isForApplicant:false,borrowerName:'PACIENTE DEMO UNO',patientName:'PACIENTE DEMO UNO',patientRelationship:'Familiar',patientRelationshipDetail:'Abuelo/a',specialty:'Cirugía plástica y reconstructiva',specialties:['Cirugía plástica y reconstructiva'],procedures:['Abdominoplastia','Abdominoplastia post-pérdida de peso masiva'],procedure:'Abdominoplastia',when:'Dentro de 2 meses',doctorSource:'own',doctorPrefix:'Dr.',doctorName:'Mateo Ríos Demo',doctorState:'Aguascalientes',doctorWhatsApp:'5500000003',procedureProviders:[{procedure:'Abdominoplastia',provider:'Dr. Mateo Ríos Demo',phone:'5500000003',cost:90000,useMainProvider:true},{procedure:'Abdominoplastia post-pérdida de peso masiva',provider:'Clínic 2',phone:'5500000004',cost:350000,useMainProvider:false}],procedureCosts:{'Abdominoplastia':90000,'Abdominoplastia post-pérdida de peso masiva':350000},requestedAmount:440000,amount:440000,applicationCreatedAt:'2026-06-01T09:30:00.000Z',applicationSubmittedAt:'2026-06-01T10:00:00.000Z',createdAt:'2026-06-01T09:30:00.000Z',submittedAt:'2026-06-01T10:00:00.000Z',applicationStatus:'en_evaluacion',stage:'Evaluación',requestedAmount:85000,procedureCost:85000,procedure:'Rinoplastia',specialties:['Cirugía plástica'],procedures:['Rinoplastia'],when:'En 30 días',doctorSource:'Ya tengo doctor',doctorName:'Dr. Mateo Ríos Demo',doctorWhatsApp:'55 0000 0003',doctorState:'CDMX',procedureProviderAssignments:{'Rinoplastia':'Dr. Mateo Ríos Demo'},procedureProviderContacts:{'Rinoplastia':'55 0000 0003'},procedureCosts:{'Rinoplastia':85000},forWhom:'Titular',geoDone:true,geolocation:{lat:19.412,lng:-99.174,status:'permission_granted',capturedAt:'2026-05-29 11:20'},identityDone:true,incomeDone:true,documentsDone:false,creditAuthConfirmed:true,creditAuthDate:'2026-05-29',creditAuthValidUntil:'2029-05-29',creditAuthReusable:false,bureauAuthorizationStatus:'authorized',requiresBureauNip:false,referencesSaved:false,offerReady:true,offerAccepted:true,offerRejected:false,contractReady:false,contractSigned:false,preferredPaymentDay:null,paymentFrequency:null,initialPaymentRequired:true,initialInstallments:3,initialPaymentPaid:false,doctorPaymentPaid:false,amortizationReady:false,denied:false,pulzzoRejected:false,deniedNoReapply:false,reapplyAllowed:false,reapplyBlocked:false,previousApplications:[]},references:[{fullName:'Paciente Demo Uno',phone:'55 0000 0001',relationship:'Otro',relationshipOther:'Amigo'},{fullName:'Referencia Demo Dos',phone:'55 0000 0002',relationship:'Padre',relationshipOther:''}],documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Recibos nómina'],['approved','approved','approved','pending','pending']),offer:{status:'aceptada',sent:true,accepted:true,approvedAmount:800000,monthlyPayment:50667,termMonths:24,validUntil:'2026-06-09',openingFee:3,annualInterestRate:30.72,initialPaymentAmount:152001,initialPaymentMonths:3,initialPaymentStatus:'Pendiente',providerName:'Dr. Mateo Ríos Demo',procedureName:'Abdominoplastia',providerPhone:'55 0000 0003'},timeline:events(['Solicitud creada','Geolocalización validada','Buró autorizado','INE frente aprobada','INE reverso aprobada','Oferta aceptada']),notes:[]},
  {id:'APP-PUL-1002', applicationDate:'2026-06-02',patient:{fullName:'Mariana López',email:'mariana.demo@pulzzo.mx',phone:'55 0000 1002',curp:'LOMM910202MDFPPR02',rfc:'LOMM910202CD2',address:'Querétaro 44, Roma Norte, CDMX',housingStatus:'Propia',incomeMonthly:78000,incomeType:'Independiente o negocio propio'},application:{applicationId:'APP-PUL-1002',applicationCreatedAt:'2026-06-02T09:30:00.000Z',applicationSubmittedAt:'2026-06-02T10:00:00.000Z',createdAt:'2026-06-02T09:30:00.000Z',submittedAt:'2026-06-02T10:00:00.000Z',applicationStatus:'correccion_pendiente',stage:'Corrección pendiente',requestedAmount:120000,procedureCost:120000,procedure:'Lipoescultura + masajes postoperatorios',specialties:['Cirugía plástica','Medicina estética'],procedures:['Lipoescultura','Masajes postoperatorios'],when:'En 45 días',doctorSource:'Elegir doctor Pulzzo',doctorName:'Clínica Pulzzo Reforma',doctorWhatsApp:'55 2000 3000',doctorState:'CDMX',procedureProviderAssignments:{'Lipoescultura':'Clínica Pulzzo Reforma','Masajes postoperatorios':'Clínica Pulzzo Reforma'},procedureProviderContacts:{'Lipoescultura':'55 2000 3000','Masajes postoperatorios':'55 2000 3000'},procedureCosts:{'Lipoescultura':95000,'Masajes postoperatorios':25000},forWhom:'Titular',geoDone:true,geolocation:{lat:19.421,lng:-99.164,status:'permission_granted',capturedAt:'2026-05-28 09:18'},identityDone:false,incomeDone:true,incomeType:'Independiente o negocio propio',monthlyIncome:78000,comfortableMonthlyPayment:9000,occupation:'Negocio propio',ciecChoice:'no',ciecPassword:'',documentsDone:false,creditAuthConfirmed:true,creditAuthDate:'2023-04-12',creditAuthValidUntil:'2026-04-12',creditAuthReusable:false,bureauAuthorizationStatus:'expired',requiresBureauNip:true,referencesSaved:false,offerReady:false,offerAccepted:false,offerRejected:false,contractReady:false,contractSigned:false,initialPaymentRequired:true,initialInstallments:3,initialPaymentPaid:false,doctorPaymentPaid:false,amortizationReady:false,denied:false,pulzzoRejected:false,deniedNoReapply:false,reapplyAllowed:false,reapplyBlocked:false,previousApplications:[]},documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Estados de cuenta'],['approved','rejected','pending','correction_required','pending']),offer:null,timeline:events(['Solicitud creada','Buró vencido requiere NIP','Documento rechazado','Corrección solicitada']),notes:[]},
  {id:'APP-PUL-1003', applicationDate:'2026-06-03',patient:{fullName:'Claudia Rivera',email:'claudia.demo@pulzzo.mx',phone:'55 0000 1003',curp:'RICC880303MDFVLL03',rfc:'RICC880303EF3',address:'Av. Universidad 800, Del Valle, CDMX',housingStatus:'Pago hipoteca',housingPayment:18000,incomeMonthly:42000,incomeType:'Nómina'},application:{applicationId:'APP-PUL-1003',applicationCreatedAt:'2026-06-03T09:30:00.000Z',applicationSubmittedAt:'2026-06-03T10:00:00.000Z',createdAt:'2026-06-03T09:30:00.000Z',submittedAt:'2026-06-03T10:00:00.000Z',applicationStatus:'oferta_enviada',stage:'Oferta enviada',requestedAmount:45000,procedureCost:45000,procedure:'Ortodoncia invisible',specialties:['Odontología'],procedures:['Ortodoncia invisible'],when:'Este mes',doctorSource:'Ya tengo doctor',doctorName:'Dental Align MX',doctorWhatsApp:'55 3000 4000',doctorState:'CDMX',procedureProviderAssignments:{'Ortodoncia invisible':'Dental Align MX'},procedureProviderContacts:{'Ortodoncia invisible':'55 3000 4000'},procedureCosts:{'Ortodoncia invisible':45000},forWhom:'Titular',geoDone:true,geolocation:{lat:19.375,lng:-99.162,status:'permission_granted',capturedAt:'2026-05-26 13:15'},identityDone:true,incomeDone:true,documentsDone:true,creditAuthConfirmed:true,creditAuthDate:'2026-05-26',creditAuthValidUntil:'2029-05-26',creditAuthReusable:true,bureauAuthorizationStatus:'authorized_reused',requiresBureauNip:false,referencesSaved:true,offerReady:true,offerAccepted:false,offerRejected:false,contractReady:false,contractSigned:false,preferredPaymentDay:15,paymentFrequency:'Mensual',initialPaymentRequired:false,initialInstallments:0,initialPaymentPaid:false,doctorPaymentPaid:false,amortizationReady:false,denied:false,pulzzoRejected:false,deniedNoReapply:false,reapplyAllowed:false,reapplyBlocked:false,previousApplications:[]},documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Recibos nómina'],['approved','approved','approved','approved','approved']),offer:{status:'enviada',approvedAmount:45000,termMonths:18,monthlyPayment:3450,commission:1800,totalCost:62100,insurance:0},timeline:events(['Solicitud creada','Buró reutilizado','Documentos aprobados','Referencias completadas','Oferta creada','Oferta enviada']),notes:[]},
  {id:'APP-PUL-1004', applicationDate:'2026-06-04',patient:{fullName:'Fernanda Torres',email:'fernanda.demo@pulzzo.mx',phone:'55 0000 1004',curp:'TOFF890404MDFRRS04',rfc:'TOFF890404GH4',address:'Masaryk 99, Polanco, CDMX',housingStatus:'Propia',incomeMonthly:95000,incomeType:'Independiente'},application:{applicationId:'APP-PUL-1004',applicationCreatedAt:'2026-06-04T09:30:00.000Z',applicationSubmittedAt:'2026-06-04T10:00:00.000Z',createdAt:'2026-06-04T09:30:00.000Z',submittedAt:'2026-06-04T10:00:00.000Z',applicationStatus:'contrato_firmado',stage:'Contrato firmado',dispersionDemoScenario:'Con pagos iniciales',requestedAmount:62000,procedureCost:62000,procedure:'Blefaroplastia',specialties:['Cirugía plástica'],procedures:['Blefaroplastia'],when:'En 20 días',doctorSource:'Doctor Pulzzo',doctorName:'Dr. Roberto Salinas',doctorWhatsApp:'55 4000 5000',doctorState:'Nuevo León',procedureProviderAssignments:{'Blefaroplastia':'Dr. Roberto Salinas'},procedureProviderContacts:{'Blefaroplastia':'55 4000 5000'},procedureCosts:{'Blefaroplastia':62000},forWhom:'Titular',geoDone:true,geolocation:{lat:19.433,lng:-99.194,status:'permission_granted',capturedAt:'2026-05-25 10:00'},identityDone:true,incomeDone:true,ciecChoice:'no',ciecPassword:'',documentsDone:true,creditAuthConfirmed:true,creditAuthDate:'2026-05-25',creditAuthValidUntil:'2029-05-25',creditAuthReusable:false,bureauAuthorizationStatus:'authorized',requiresBureauNip:false,referencesSaved:true,offerReady:true,offerAccepted:true,offerRejected:false,contractReady:true,contractSigned:true,signedAt:'2026-06-05T12:00:00.000Z',contractSignedAt:'2026-06-05T12:00:00.000Z',signatureStatus:'signed',preferredPaymentDay:15,paymentFrequency:'Mensual',initialPaymentRequired:true,initialInstallments:2,initialPaymentPaid:false,doctorPaymentPaid:false,amortizationReady:true,denied:false,pulzzoRejected:false,deniedNoReapply:false,reapplyAllowed:false,reapplyBlocked:false,previousApplications:[]},documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Estados de cuenta'],['approved','approved','approved','approved','approved']),offer:{status:'aceptada',approvedAmount:60000,termMonths:24,monthlyPayment:3750,initialPaymentsRequired:2,initialInstallments:2,initialPaymentEach:3750,initialPaymentTotal:7500,amountToDisperse:60000,providerName:'Dr. Roberto Salinas',procedureName:'Blefaroplastia',annualInterestRate:30.72,commission:2400,totalCost:90000,insurance:1200},timeline:events(['Solicitud creada','Buró autorizado','Oferta enviada','Oferta aceptada','Contrato generado','Pago inicial registrado']),notes:[]},

  {id:'APP-PUL-1008', applicationDate:'2026-06-08',patient:{fullName:'Sofía Herrera',email:'sofia.demo@pulzzo.mx',phone:'55 0000 1008',curp:'HESF900808MDFRRR09',rfc:'HESF900808AB8',address:'Durango 200, Roma Norte, CDMX',housingStatus:'Propia',incomeMonthly:88000,incomeType:'Nómina'},application:{applicationId:'APP-PUL-1008',applicationCreatedAt:'2026-06-08T09:30:00.000Z',applicationSubmittedAt:'2026-06-08T10:00:00.000Z',createdAt:'2026-06-08T09:30:00.000Z',submittedAt:'2026-06-08T10:00:00.000Z',applicationStatus:'contrato_firmado',stage:'Contrato firmado',dispersionDemoScenario:'Sin pagos iniciales',requestedAmount:80000,procedureCost:80000,procedure:'Rinoplastia',specialties:['Cirugía plástica'],procedures:['Rinoplastia'],when:'En 30 días',doctorSource:'Doctor Pulzzo',doctorName:'Dra. Laura Méndez',doctorWhatsApp:'55 1000 2000',doctorState:'CDMX',procedureProviderAssignments:{'Rinoplastia':'Dra. Laura Méndez'},procedureProviderContacts:{'Rinoplastia':'55 1000 2000'},procedureCosts:{'Rinoplastia':80000},forWhom:'Titular',geoDone:true,identityDone:true,incomeDone:true,documentsDone:true,creditAuthConfirmed:true,creditAuthDate:'2026-06-08',creditAuthValidUntil:'2029-06-08',bureauAuthorizationStatus:'authorized',requiresBureauNip:false,referencesSaved:true,offerReady:true,offerAccepted:true,offerRejected:false,contractReady:true,contractSigned:true,signedAt:'2026-06-08T12:00:00.000Z',contractSignedAt:'2026-06-08T12:00:00.000Z',signatureStatus:'signed',preferredPaymentDay:15,paymentFrequency:'Mensual',initialPaymentRequired:false,initialInstallments:0,initialPaymentsRequired:0,initialPaymentPaid:false,doctorPaymentPaid:false,amortizationReady:false,denied:false,pulzzoRejected:false,deniedNoReapply:false,reapplyAllowed:false,reapplyBlocked:false,previousApplications:[]},references:[{fullName:'Laura Gómez',phone:'5566778899',relationship:'Hermana',relationshipOther:''},{fullName:'Carlos Herrera',phone:'5511223344',relationship:'Padre',relationshipOther:''}],documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Recibos nómina'],['approved','approved','approved','approved','approved']),offer:{status:'aceptada',approvedAmount:80000,termMonths:24,monthlyPayment:5067,initialPaymentsRequired:0,initialInstallments:0,initialPaymentEach:0,initialPaymentTotal:0,amountToDisperse:80000,providerName:'Dra. Laura Méndez',procedureName:'Rinoplastia',annualInterestRate:30.72,commission:3200,totalCost:121608,insurance:0},timeline:events(['Solicitud creada','Oferta aceptada','Contrato firmado','Lista para dispersión']),notes:[]},
  {id:'APP-PUL-1005', applicationDate:'2026-06-05',patient:{fullName:'Valeria Gómez',email:'valeria.demo@pulzzo.mx',phone:'55 0000 1005',curp:'GOVV900505MDFMML05',rfc:'GOVV900505IJ5',address:'Insurgentes Sur 1440, Actipan, CDMX',housingStatus:'Pago renta',incomeMonthly:45000,incomeType:'Independiente o negocio propio',comfortablePayment:7000,occupation:'Servicios profesionales independientes'},application:{applicationId:'APP-PUL-1005',applicationCreatedAt:'2026-06-05T09:30:00.000Z',applicationSubmittedAt:'2026-06-05T10:00:00.000Z',createdAt:'2026-06-05T09:30:00.000Z',submittedAt:'2026-06-05T10:00:00.000Z',applicationStatus:'rejected_blocked',stage:'Rechazo Pulzzo bloqueado',requestedAmount:95000,procedureCost:95000,procedure:'Mamoplastia',specialties:['Cirugía plástica'],procedures:['Mamoplastia'],when:'Sin fecha',doctorSource:'Aún no lo sé',doctorName:'Pendiente',doctorWhatsApp:'',doctorState:'CDMX',procedureProviderAssignments:{},procedureProviderContacts:{},procedureCosts:{'Mamoplastia':95000},forWhom:'Titular',geoDone:false,geolocation:{status:'not_requested'},identityDone:false,incomeDone:true,incomeType:'Independiente o negocio propio',monthlyIncome:45000,comfortableMonthlyPayment:7000,occupation:'Servicios profesionales independientes',ciecChoice:'si',ciecPassword:'CIECdemo2026',documentsDone:false,creditAuthConfirmed:true,creditAuthDate:'2026-05-20',creditAuthValidUntil:'2029-05-20',creditAuthReusable:false,bureauAuthorizationStatus:'authorized',requiresBureauNip:false,referencesSaved:false,offerReady:false,offerAccepted:false,offerRejected:false,contractReady:false,contractSigned:false,initialPaymentRequired:true,initialInstallments:3,initialPaymentPaid:false,doctorPaymentPaid:false,amortizationReady:false,denied:true,pulzzoRejected:true,deniedNoReapply:true,reapplyAllowed:false,reapplyBlocked:true,previousApplications:[]},documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Estados de cuenta'],['pending','pending','pending','pending','pending']),offer:null,timeline:events(['Solicitud creada','Evaluación de riesgo','CIEC/SAT compartida','Nueva solicitud bloqueada']),notes:[]},
  {id:'APP-PUL-1006', applicationDate:'2026-06-06',patient:{fullName:'Paola Hernández',email:'paola.demo@pulzzo.mx',phone:'55 0000 1006',curp:'HEPP870606MDFRRL06',rfc:'HEPP870606KL6',address:'Puebla 188, Roma Norte, CDMX',housingStatus:'Pago renta',incomeMonthly:61000,incomeType:'Nómina'},application:{applicationId:'APP-PUL-1006',applicationCreatedAt:'2026-06-06T09:30:00.000Z',applicationSubmittedAt:'2026-06-06T10:00:00.000Z',createdAt:'2026-06-06T09:30:00.000Z',submittedAt:'2026-06-06T10:00:00.000Z',applicationStatus:'offer_rejected_by_client',stage:'Cliente rechazó oferta',requestedAmount:70000,procedureCost:70000,procedure:'Abdominoplastia',specialties:['Cirugía plástica'],procedures:['Abdominoplastia'],when:'En 60 días',doctorSource:'Ya tengo doctor',doctorName:'Dra. Laura Méndez',doctorWhatsApp:'55 1000 2000',doctorState:'CDMX',procedureProviderAssignments:{'Abdominoplastia':'Dra. Laura Méndez'},procedureProviderContacts:{'Abdominoplastia':'55 1000 2000'},procedureCosts:{'Abdominoplastia':70000},forWhom:'Titular',geoDone:true,geolocation:{lat:19.421,lng:-99.158,status:'permission_granted',capturedAt:'2026-05-22 17:10'},identityDone:true,incomeDone:true,documentsDone:true,creditAuthConfirmed:true,creditAuthDate:'2026-05-22',creditAuthValidUntil:'2029-05-22',creditAuthReusable:true,bureauAuthorizationStatus:'authorized',requiresBureauNip:false,referencesSaved:true,offerReady:true,offerAccepted:false,offerRejected:true,offerRejectedAt:'2026-05-24',contractReady:false,contractSigned:false,initialPaymentRequired:true,initialInstallments:3,initialPaymentPaid:false,doctorPaymentPaid:false,amortizationReady:false,denied:false,pulzzoRejected:false,deniedNoReapply:false,reapplyAllowed:true,reapplyBlocked:false,previousApplications:[{applicationId:'APP-PUL-0801',applicationStatus:'offer_rejected_by_client',requestedAmount:68000,createdAt:'2026-04-15'}]},documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Recibos nómina'],['approved','approved','approved','approved','approved']),offer:{status:'rechazada',approvedAmount:65000,termMonths:18,monthlyPayment:5100,commission:2600,totalCost:91800,insurance:0},timeline:events(['Solicitud creada','Oferta enviada','Oferta rechazada por cliente','Nueva solicitud habilitada']),notes:[]},
  {id:'APP-PUL-1007', applicationDate:'2026-06-07',patient:{fullName:'Daniela Rojas',email:'daniela.demo@pulzzo.mx',phone:'55 0000 1007',curp:'RODD920707MDFJJS07',rfc:'RODD920707MN7',address:'Nuevo León 70, Condesa, CDMX',housingStatus:'Pago renta',incomeMonthly:35000,incomeType:'Nómina'},application:{applicationId:'APP-PUL-1007',applicationCreatedAt:'2026-06-07T09:30:00.000Z',applicationSubmittedAt:'2026-06-07T10:00:00.000Z',createdAt:'2026-06-07T09:30:00.000Z',submittedAt:'2026-06-07T10:00:00.000Z',applicationStatus:'rejected_can_reapply',stage:'Rechazo Pulzzo con reaplicar',requestedAmount:50000,procedureCost:50000,procedure:'Dermatología estética',specialties:['Dermatología'],procedures:['Láser CO2'],when:'Este mes',doctorSource:'Doctor Pulzzo',doctorName:'Dra. Laura Méndez',doctorWhatsApp:'55 1000 2000',doctorState:'CDMX',procedureProviderAssignments:{'Láser CO2':'Dra. Laura Méndez'},procedureProviderContacts:{'Láser CO2':'55 1000 2000'},procedureCosts:{'Láser CO2':50000},forWhom:'Titular',geoDone:true,geolocation:{lat:19.414,lng:-99.171,status:'permission_granted',capturedAt:'2026-05-21 12:44'},identityDone:true,incomeDone:true,documentsDone:true,creditAuthConfirmed:true,creditAuthDate:'2026-05-21',creditAuthValidUntil:'2029-05-21',creditAuthReusable:false,bureauAuthorizationStatus:'authorized',requiresBureauNip:false,referencesSaved:true,offerReady:false,offerAccepted:false,offerRejected:false,contractReady:false,contractSigned:false,initialPaymentRequired:true,initialInstallments:3,initialPaymentPaid:false,doctorPaymentPaid:false,amortizationReady:false,denied:true,pulzzoRejected:true,deniedNoReapply:false,reapplyAllowed:true,reapplyBlocked:false,previousApplications:[]},documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Recibos nómina'],['approved','approved','approved','approved','approved']),offer:null,timeline:events(['Solicitud creada','Evaluación de riesgo','Solicitud rechazada con reaplicar','Nueva solicitud habilitada']),notes:[]}

  ,{id:'APP-PUL-1012', applicationDate:'2026-06-12',patient:{fullName:'Sofía Herrera Multi',email:'sofia.multi.demo@pulzzo.mx',phone:'55 0000 1012',curp:'HEMS900812MDFRRR13',rfc:'HEMS900812AB2',address:'Durango 220, Roma Norte, CDMX',housingStatus:'Propia',incomeMonthly:105000,incomeType:'Nómina'},application:{applicationId:'APP-PUL-1012',applicationCreatedAt:'2026-06-12T09:30:00.000Z',applicationSubmittedAt:'2026-06-12T10:00:00.000Z',createdAt:'2026-06-12T09:30:00.000Z',submittedAt:'2026-06-12T10:00:00.000Z',applicationStatus:'contrato_firmado',stage:'Contrato firmado',dispersionDemoScenario:'Dos operaciones',requestedAmount:115000,procedureCost:115000,procedure:'Rinoplastia + Blefaroplastia',specialties:['Cirugía plástica'],procedures:['Rinoplastia','Blefaroplastia'],when:'En 30 días',doctorSource:'Doctor Pulzzo',doctorName:'Dra. Laura Méndez',doctorWhatsApp:'55 1000 2000',doctorState:'CDMX',procedureCosts:{'Rinoplastia':80000,'Blefaroplastia':35000},procedureProviderAssignments:{'Rinoplastia':'Dra. Laura Méndez','Blefaroplastia':'Dra. Laura Méndez'},forWhom:'Titular',geoDone:true,identityDone:true,incomeDone:true,documentsDone:true,creditAuthConfirmed:true,creditAuthDate:'2026-06-12',creditAuthValidUntil:'2029-06-12',bureauAuthorizationStatus:'authorized',requiresBureauNip:false,referencesSaved:true,offerReady:true,offerAccepted:true,contractReady:true,contractSigned:true,signedAt:'2026-06-12T12:00:00.000Z',contractSignedAt:'2026-06-12T12:00:00.000Z',signatureStatus:'signed',preferredPaymentDay:15,paymentFrequency:'Mensual',initialPaymentRequired:false,initialInstallments:0,initialPaymentsRequired:0,providerDispersions:[{id:'prov-1',provider:'Dra. Laura Méndez',concept:'Rinoplastia',amount:80000,status:'Lista para liberar'},{id:'prov-2',provider:'Dra. Laura Méndez',concept:'Blefaroplastia',amount:35000,status:'Lista para liberar'}]},references:[{fullName:'Laura Gómez',phone:'5566778899',relationship:'Hermana'},{fullName:'Carlos Herrera',phone:'5511223344',relationship:'Padre'}],documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Recibos nómina'],['approved','approved','approved','approved','approved']),offer:{status:'aceptada',approvedAmount:115000,termMonths:24,monthlyPayment:7284,initialPaymentsRequired:0,initialInstallments:0,initialPaymentEach:0,initialPaymentTotal:0,amountToDisperse:115000,providerName:'Dra. Laura Méndez',procedureName:'Rinoplastia + Blefaroplastia',annualInterestRate:30.72,providerDispersions:[{provider:'Dra. Laura Méndez',concept:'Rinoplastia',amount:80000},{provider:'Dra. Laura Méndez',concept:'Blefaroplastia',amount:35000}]},timeline:events(['Solicitud creada','Oferta aceptada','Contrato firmado','Lista para dispersión']),notes:[]}
  ,{id:'APP-PUL-1013', applicationDate:'2026-06-13',patient:{fullName:'Camila Navarro',email:'camila.demo@pulzzo.mx',phone:'55 0000 1013',curp:'NACC910913MDFVRM13',rfc:'NACC910913AB3',address:'Reforma 500, CDMX',housingStatus:'Propia',incomeMonthly:135000,incomeType:'Independiente'},application:{applicationId:'APP-PUL-1013',applicationCreatedAt:'2026-06-13T09:30:00.000Z',applicationSubmittedAt:'2026-06-13T10:00:00.000Z',createdAt:'2026-06-13T09:30:00.000Z',submittedAt:'2026-06-13T10:00:00.000Z',applicationStatus:'contrato_firmado',stage:'Contrato firmado',dispersionDemoScenario:'Tres conceptos',requestedAmount:123000,procedureCost:123000,procedure:'Abdominoplastia + quirófano + anestesia',specialties:['Cirugía plástica'],procedures:['Abdominoplastia','Quirófano / clínica','Anestesia y hospitalización'],doctorName:'Dr. Mateo Ríos Demo',doctorWhatsApp:'55 0000 0003',forWhom:'Titular',geoDone:true,identityDone:true,incomeDone:true,documentsDone:true,creditAuthConfirmed:true,bureauAuthorizationStatus:'authorized',referencesSaved:true,offerReady:true,offerAccepted:true,contractReady:true,contractSigned:true,signedAt:'2026-06-13T12:00:00.000Z',contractSignedAt:'2026-06-13T12:00:00.000Z',signatureStatus:'signed',preferredPaymentDay:15,paymentFrequency:'Mensual',initialPaymentsRequired:0,initialInstallments:0,providerDispersions:[{id:'prov-1',provider:'Dr. Mateo Ríos Demo',concept:'Abdominoplastia',amount:80000,status:'Lista para liberar'},{id:'prov-2',provider:'Clínica Pulzzo Reforma',concept:'Quirófano / clínica',amount:25000,status:'Lista para liberar'},{id:'prov-3',provider:'Hospital Pulzzo Satélite',concept:'Anestesia y hospitalización',amount:18000,status:'Lista para liberar'}]},references:[{fullName:'María Navarro',phone:'5522334455',relationship:'Madre'},{fullName:'Juan Pérez',phone:'5566443322',relationship:'Pareja'}],documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Estados de cuenta'],['approved','approved','approved','approved','approved']),offer:{status:'aceptada',approvedAmount:123000,termMonths:24,monthlyPayment:7791,initialPaymentsRequired:0,initialPaymentEach:0,initialPaymentTotal:0,amountToDisperse:123000,providerName:'Dr. Mateo Ríos Demo',procedureName:'Abdominoplastia + conceptos médicos',annualInterestRate:30.72,providerDispersions:[{provider:'Dr. Mateo Ríos Demo',concept:'Abdominoplastia',amount:80000},{provider:'Clínica Pulzzo Reforma',concept:'Quirófano / clínica',amount:25000},{provider:'Hospital Pulzzo Satélite',concept:'Anestesia y hospitalización',amount:18000}]},timeline:events(['Solicitud creada','Oferta aceptada','Contrato firmado','Lista para dispersión']),notes:[]}
  ,{id:'APP-PUL-1014', applicationDate:'2026-06-14',patient:{fullName:'Valeria Postoperatorio',email:'valeria.post.demo@pulzzo.mx',phone:'55 0000 1014',curp:'POVV920914MDFSTR14',rfc:'POVV920914AB4',address:'Ámsterdam 40, CDMX',housingStatus:'Pago renta',incomeMonthly:98000,incomeType:'Nómina'},application:{applicationId:'APP-PUL-1014',applicationCreatedAt:'2026-06-14T09:30:00.000Z',applicationSubmittedAt:'2026-06-14T10:00:00.000Z',createdAt:'2026-06-14T09:30:00.000Z',submittedAt:'2026-06-14T10:00:00.000Z',applicationStatus:'contrato_firmado',stage:'Contrato firmado',dispersionDemoScenario:'Postoperatorio',requestedAmount:82000,procedureCost:82000,procedure:'Lipoescultura + postoperatorio',specialties:['Cirugía plástica'],procedures:['Lipoescultura','Postoperatorio'],doctorName:'Dr. Roberto Salinas',doctorWhatsApp:'55 4000 5000',forWhom:'Titular',geoDone:true,identityDone:true,incomeDone:true,documentsDone:true,creditAuthConfirmed:true,bureauAuthorizationStatus:'authorized',referencesSaved:true,offerReady:true,offerAccepted:true,contractReady:true,contractSigned:true,signedAt:'2026-06-14T12:00:00.000Z',contractSignedAt:'2026-06-14T12:00:00.000Z',signatureStatus:'signed',preferredPaymentDay:15,paymentFrequency:'Mensual',initialPaymentsRequired:0,initialInstallments:0,providerDispersions:[{id:'prov-1',provider:'Dr. Roberto Salinas',concept:'Lipoescultura',amount:70000,status:'Lista para liberar'},{id:'prov-2',provider:'Clínica Pulzzo Reforma',concept:'Postoperatorio',amount:12000,status:'Lista para liberar'}]},references:[{fullName:'Andrea Gómez',phone:'5588990011',relationship:'Hermana'},{fullName:'Roberto Gómez',phone:'5577001122',relationship:'Padre'}],documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Recibos nómina'],['approved','approved','approved','approved','approved']),offer:{status:'aceptada',approvedAmount:82000,termMonths:24,monthlyPayment:5194,initialPaymentsRequired:0,initialPaymentEach:0,initialPaymentTotal:0,amountToDisperse:82000,providerName:'Dr. Roberto Salinas',procedureName:'Lipoescultura + postoperatorio',annualInterestRate:30.72,providerDispersions:[{provider:'Dr. Roberto Salinas',concept:'Lipoescultura',amount:70000},{provider:'Clínica Pulzzo Reforma',concept:'Postoperatorio',amount:12000}]},timeline:events(['Solicitud creada','Oferta aceptada','Contrato firmado','Lista para dispersión']),notes:[]}

 ],
 providers:[
  {id:'MED-001',status:'perfil_en_revision',profile:{name:'Laura Méndez',prefix:'Dra.',accountType:'Doctor independiente',establishmentType:'Consultorio',state:'CDMX',city:'Ciudad de México'},files:docs('doctor',['INE profesional','Cédula profesional','CSF','Comprobante consultorio','Carátula bancaria','Foto de perfil'],['approved','approved','pending','approved','pending','approved']),fiscal:{rfc:'MELL850101AA1',banco:'BBVA',clabe:'012180001234567890',titular:'Laura Méndez'},contact:{registered:'55 1000 2000',officePhone:'55 1000 2200',officeWhats:'55 1000 2000',visible:true},links:{website:'https://demo.pulzzo.mx/laura',instagram:'@dra.laura.demo',facebook:'',doctoralia:'',linkedin:'',other:''},profileData:{consultationCost:1200,virtualConsults:'Sí',virtualCost:900,consultDays:'Lunes a viernes',consultHours:'10:00 a 18:00',extraConsultPlaces:'Hospital Ángeles',procedureHospital:'Hospital Ángeles',clinicDays:'',clinicHours:'',clinicVirtualConsults:''},procedures:['Rinoplastia','Abdominoplastia','Láser CO2'],medval:{procedureType:'Quirúrgico',method:'CURP + cédulas',curp:'MELL850101MDFRRR01',medicalLicenseNumber:'1234567',specialtyLicenseNumber:'7654321',councilNumber:'CMCPER-001'},clinicDocs:{},timeline:events(['Perfil creado','Documentos cargados','Cédula aprobada','CSF pendiente']),notes:[]},
  {id:'MED-002',status:'fiscal_banco_pendiente',profile:{name:'Clínica Pulzzo Reforma',prefix:'',accountType:'Clínica u hospital',establishmentType:'Clínica',state:'CDMX',city:'Ciudad de México'},files:docs('doctor',['INE representante legal','CSF clínica','Comprobante domicilio clínica','Carátula bancaria','COFEPRIS','Poderes RL'],['approved','correction_required','approved','pending','pending','approved']),fiscal:{rfc:'CPR260101D01',banco:'Santander',clabe:'014180001234567891',titular:'Clínica Pulzzo Reforma SA de CV'},contact:{registered:'55 2000 3000',officePhone:'55 2000 3001',officeWhats:'55 2000 3000',visible:true},links:{website:'https://clinicademo.mx',instagram:'@clinica.demo',facebook:'clinica.demo',doctoralia:'',linkedin:'',other:''},profileData:{consultationCost:900,virtualConsults:'No',virtualCost:0,consultDays:'Lunes a sábado',consultHours:'09:00 a 20:00',extraConsultPlaces:'',procedureHospital:'Instalaciones propias',clinicDays:'Lunes a sábado',clinicHours:'09:00 a 20:00',clinicVirtualConsults:'No'},procedures:['Lipoescultura','Masajes postoperatorios','Blefaroplastia'],medval:{},clinicDocs:{legalType:'Persona moral',street:'Reforma 300',colony:'Juárez',municipality:'Cuauhtémoc',stateName:'CDMX',zip:'06600',certRequired:'Sí',certProcedure:'Cirugía estética',sanitaryDocType:'COFEPRIS',responsibleRegister:'Sí',responsibleName:'Dr. Hugo Salas',responsibleCurp:'SAAH800101HDFLLG09'},timeline:events(['Perfil clínica creado','Poderes RL aprobados','Corrección solicitada en CSF','Fiscal/banco pendiente']),notes:[]},
  {id:'MED-003',status:'aprobado',profile:{name:'Roberto Salinas',prefix:'Dr.',accountType:'Doctor independiente',establishmentType:'Consultorio',state:'Nuevo León',city:'Monterrey'},files:docs('doctor',['INE profesional','Cédula profesional','CSF','Comprobante consultorio','Carátula bancaria','Foto de perfil'],['approved','approved','approved','approved','approved','approved']),fiscal:{rfc:'SARH820202BB2',banco:'Banorte',clabe:'072580001234567892',titular:'Roberto Salinas'},contact:{registered:'55 4000 5000',officePhone:'81 4000 5001',officeWhats:'55 4000 5000',visible:true},links:{website:'',instagram:'@dr.salinas.demo',facebook:'',doctoralia:'doctoralia/demo',linkedin:'',other:''},profileData:{consultationCost:1500,virtualConsults:'Sí',virtualCost:1100,consultDays:'Martes a viernes',consultHours:'11:00 a 19:00',extraConsultPlaces:'Hospital Zambrano',procedureHospital:'Hospital Zambrano',clinicDays:'',clinicHours:'',clinicVirtualConsults:''},procedures:['Blefaroplastia','Rinoplastia'],medval:{procedureType:'Quirúrgico',curp:'SARH820202HNLNBL03',medicalLicenseNumber:'2233445',specialtyLicenseNumber:'5544332'},clinicDocs:{},timeline:events(['Perfil creado','Documentos aprobados','Fiscal/banco aprobado','Perfil aprobado']),notes:[]}
 ],
 audit:events(['Demo inicializada','Dashboard cargado']),
 corrections:[]
});
function docs(source,names,statuses){return names.map((name,i)=>({id:(source==='patient'?'PDOC':'DDOC')+'-'+Math.random().toString(16).slice(2,8),type:name,status:statuses[i]||'pending',rejectionReason:statuses[i]==='rejected'?'Documento ilegible o incompleto':statuses[i]==='correction_required'?'Se requiere versión actualizada':'',reviewedBy:statuses[i]==='approved'?' Pulzzo':'',reviewedAt:statuses[i]==='approved'?'2026-05-28 12:00':'',correctionRequestedAt:statuses[i]==='correction_required'?'2026-05-29 10:40':'',source,fileName:name.toLowerCase().replaceAll(' ','_')+'.pdf',simulatedPreview:'Vista simulada. No contiene documentos reales.'}))}
function events(labels){return labels.map((action,i)=>({at:new Date(Date.now()-(labels.length-i)*3600*1000).toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'}),user:i%2?'operaciones@pulzzo.mx':'sistema-demo',role:i%2?'':'Sistema',action,entity:'Pulzzo demo',comment:''}))}
const DEMO_VERSION='pulzzo_backoffice_v171_state_reset';
const DEMO_STORAGE_KEY='pulzzo_backoffice_demo';
const DEMO_VERSION_STORAGE_KEY='pulzzo_backoffice_demo_version';
function clearPulzzoDemoStorage(){
  localStorage.removeItem(DEMO_STORAGE_KEY);
  localStorage.removeItem(DEMO_VERSION_STORAGE_KEY);
}

function readStoredDemoState(){
  try{
    return JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY)||'null');
  }catch(error){
    return null;
  }
}
function emptyOfficeState(){
  if(typeof globalThis!=='undefined'&&typeof globalThis.emptyOfficeState==='function'){
    try{const s=globalThis.emptyOfficeState();if(s&&Array.isArray(s.patients))return s;}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  }
  return {patients:[],providers:[],audit:[],corrections:[]};
}
function pulzzoUseBuiltinSeed(){
  try{if(typeof pulzzoIsLiveClient==='function'&&pulzzoIsLiveClient())return false;}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return true;
}
function loadPulzzoDemoState(){
  const storedState=readStoredDemoState();
  if(storedState&&Array.isArray(storedState.patients)&&Array.isArray(storedState.providers))return storedState;
  return pulzzoUseBuiltinSeed()?baseState():emptyOfficeState();
}

function ensureBiweeklyExtensionDemoPatient(){
  const demoId='APP-PUL-1015';
  if(!db||!Array.isArray(db.patients))return;
  let demo=db.patients.find((p)=>p.id===demoId||p?.patient?.fullName==='Mariana Torres Quincenal');
  if(demo)return; // Never reseed a persisted patient's financial or payment state.
  if(!demo){
    demo={id:demoId, applicationDate:'2026-06-15',patient:{fullName:'Mariana Torres Quincenal',email:'mariana.quincenal.demo@pulzzo.mx',phone:'55 0000 1015',curp:'TOQM920615MDFRNR16',rfc:'TOQM920615AB5',address:'Insurgentes Sur 1500, CDMX',housingStatus:'Pago renta',housingPayment:14500,incomeMonthly:72000,incomeType:'Nómina'},application:{applicationId:demoId,applicationCreatedAt:'2026-06-15T09:30:00.000Z',applicationSubmittedAt:'2026-06-15T10:00:00.000Z',createdAt:'2026-06-15T09:30:00.000Z',submittedAt:'2026-06-15T10:00:00.000Z',applicationStatus:'contrato_firmado',stage:'Contrato firmado',dispersionDemoScenario:'Demo quincenal prórroga',requestedAmount:84000,procedureCost:84000,procedure:'Rinoplastia',specialties:['Cirugía plástica'],procedures:['Rinoplastia'],when:'En 30 días',doctorSource:'Doctor Pulzzo',doctorName:'Dra. Laura Méndez',doctorWhatsApp:'55 1000 2000',doctorState:'CDMX',procedureProviderAssignments:{'Rinoplastia':'Dra. Laura Méndez'},procedureProviderContacts:{'Rinoplastia':'55 1000 2000'},procedureCosts:{'Rinoplastia':84000},forWhom:'Titular',geoDone:true,identityDone:true,incomeDone:true,documentsDone:true,creditAuthConfirmed:true,creditAuthDate:'2026-06-15',creditAuthValidUntil:'2029-06-15',bureauAuthorizationStatus:'authorized',requiresBureauNip:false,referencesSaved:true,offerReady:true,offerAccepted:true,offerRejected:false,contractReady:true,contractSigned:true,signedAt:'2026-06-15T12:00:00.000Z',contractSignedAt:'2026-06-15T12:00:00.000Z',signatureStatus:'signed',preferredPaymentDay:15,paymentFrequency:'Quincenal',paymentDayOption:'15_last_day',paymentDays:[15,'last_day'],initialPaymentRequired:false,initialPaymentsRequired:0,initialInstallments:0,initialPaymentPaid:false,doctorPaymentPaid:false,amortizationReady:true,denied:false,pulzzoRejected:false,deniedNoReapply:false,reapplyAllowed:false,reapplyBlocked:false,previousApplications:[],providerDispersions:[{id:'prov-1',provider:'Dra. Laura Méndez',concept:'Rinoplastia',amount:84000,status:'Lista para liberar'}]},references:[{fullName:'Andrea Torres',phone:'5510101515',relationship:'Hermana'},{fullName:'Ricardo Torres',phone:'5520201515',relationship:'Padre'}],documents:docs('patient',['INE frente','INE reverso','Video-selfie','Comprobante domicilio','Recibos nómina'],['approved','approved','approved','approved','approved']),offer:{status:'aceptada',approvedAmount:88200,termMonths:12,monthlyPayment:5949,initialPaymentsRequired:0,initialInstallments:0,initialPaymentEach:0,initialPaymentTotal:0,amountToDisperse:84000,providerName:'Dra. Laura Méndez',procedureName:'Rinoplastia',annualInterestRate:60,openingFee:5,openingFeeRate:0.05,openingFeeAmount:4200,totalFinancedAmount:88200,procedureAmount:84000,procedureCost:84000,paymentFrequency:'Quincenal',paymentDayOption:'15_last_day',paymentDays:[15,'last_day'],providerDispersions:[{provider:'Dra. Laura Méndez',concept:'Rinoplastia',amount:84000}]},timeline:events(['Solicitud creada','Oferta aceptada','Contrato firmado','Demo quincenal listo para prórroga']),notes:[]};
    db.patients.push(demo);
  }
  const a=demo.application||(demo.application={});
  const o=demo.offer||(demo.offer={});
  demo.id=demoId;
  demo.applicationDate='2026-06-15';
  demo.patient={...(demo.patient||{}),fullName:'Mariana Torres Quincenal',email:'mariana.quincenal.demo@pulzzo.mx',phone:'55 0000 1015',incomeType:'Nómina'};
  a.applicationId=demoId;
  a.applicationStatus='contrato_firmado';
  a.stage='Contrato firmado';
  a.contractSigned=true;
  a.contractReady=true;
  a.signatureStatus='signed';
  a.signedAt=a.signedAt||'2026-06-15T12:00:00.000Z';
  a.contractSignedAt=a.contractSignedAt||'2026-06-15T12:00:00.000Z';
  a.procedure='Rinoplastia';
  a.requestedAmount=84000;
  a.procedureCost=84000;
  a.paymentFrequency='Quincenal';
  a.paymentDayOption='15_last_day';
  a.paymentDays=[15,'last_day'];
  a.initialPaymentRequired=false;
  a.initialPaymentsRequired=0;
  a.initialInstallments=0;
  a.amortizationReady=true;
  a.providerDispersions=[{id:'prov-1',provider:'Dra. Laura Méndez',concept:'Rinoplastia',amount:84000,status:'Lista para liberar'}];
  o.status='aceptada';
  o.approvedAmount=88200;
  o.termMonths=12;
  o.monthlyPayment=5949;
  o.initialPaymentsRequired=0;
  o.initialInstallments=0;
  o.initialPaymentEach=0;
  o.initialPaymentTotal=0;
  o.amountToDisperse=84000;
  o.providerName='Dra. Laura Méndez';
  o.procedureName='Rinoplastia';
  o.annualInterestRate=60;
  o.openingFee=5;
  o.openingFeeRate=0.05;
  o.openingFeeAmount=4200;
  o.totalFinancedAmount=88200;
  o.procedureAmount=84000;
  o.procedureCost=84000;
  o.paymentFrequency='Quincenal';
  o.paymentDayOption='15_last_day';
  o.paymentDays=[15,'last_day'];
  o.providerDispersions=[{provider:'Dra. Laura Méndez',concept:'Rinoplastia',amount:84000}];
}

const hasSavedDemoState=(()=>{const stored=readStoredDemoState();return Array.isArray(stored?.patients)&&Array.isArray(stored?.providers);})();
// Approval membership is independent of the mutable profile/document review status.
// Migrate only an explicit approval or an exact recorded approval event, never fiscal approval.
function migrateProviderMembership(state){
  let changed=false;
  (state.providers||[]).forEach(p=>{
    if(p.onboarding?.approved===true||p.onboarding?.approved===false)return;
    const approval=(p.timeline||[]).slice().reverse().find(e=>e.action==='Perfil aprobado');
    const approved=p.status==='aprobado'||!!approval;
    p.onboarding={approved,approvedAt:approved?(approval?.createdAt||approval?.at||null):null,source:approved?(approval?'approval_history':'legacy_approved_status'):'legacy_unapproved'};
    changed=true;
  });
  return changed;
}
function providerIsApproved(p){return p?.onboarding?.approved===true;}
function providerViewFor(p){return providerIsApproved(p)?'providers':'providerRequests';}
let db=loadPulzzoDemoState();
const providerMembershipMigrated=migrateProviderMembership(db);
syncCorrectionRecords();
if(!hasSavedDemoState&&pulzzoUseBuiltinSeed())ensureBiweeklyExtensionDemoPatient();
function persist(){
  syncCorrectionRecords();
  captureOperationalChanges();
  db.__version=DEMO_VERSION;
  localStorage.setItem(DEMO_VERSION_STORAGE_KEY,DEMO_VERSION);
  localStorage.setItem(DEMO_STORAGE_KEY,JSON.stringify(db));
  dispersionLedgerStorageVersion=localStorage.getItem(DEMO_STORAGE_KEY);
}
if(!hasSavedDemoState&&pulzzoUseBuiltinSeed()){seedFinancedCommissionDemos();persist();}else if(!hasSavedDemoState){persist();}else if(providerMembershipMigrated)persist();
function staffCurrentSession(){
  let current=null;try{current=session&&staffAccess?.resolveSession(session);const active=current&&staffAccess.getSession();if(!active||active.sessionId!==current.sessionId)current=null;}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  if(!current&&session){session=null;staffShowLoggedOut();}
  else if(current){Object.keys(session).forEach(key=>delete session[key]);Object.assign(session,current);current=session;}
  return current;
}
function staffShowLoggedOut(){
  $('#appView')?.classList.add('hidden');$('#loginView')?.classList.remove('hidden');
  $('#modalBackdrop')?.classList.remove('show');
  if(typeof portfolioClosePayment==='function')portfolioClosePayment(false);
  if(typeof modalReleaseBackground==='function')modalReleaseBackground();
  if($('#loginPass'))$('#loginPass').value='';
}
function can(cap){const current=staffCurrentSession();return !!(current&&staffAccess?.can(current,cap));}
function staffIsAdmin(){const current=staffCurrentSession();return !!current?.roles?.includes('admin');}
function readonly(){return !['patientActions','riskActions','approveCredit','providerActions','docs','notes','registerPayments','authorizeDisbursement','authorizeExtensions','reversePayments','settings'].some(cap=>can(cap));}
function requireCapability(cap){if(can(cap))return true;toast('Tu sesión o tus permisos no permiten realizar esta acción.');return false;}
function staffCanView(id){const cap=({dashboard:'viewDashboard',patients:'viewPatients',patientProfiles:'viewPatients',providerRequests:'viewProviders',providers:'viewProviders',documents:'viewDocuments',corrections:'viewDocuments',offers:'viewPatients',portfolio:'viewPortfolio',history:'viewHistory',settings:'settings',crm:'crmView'})[id];return !!cap&&can(cap);}
function staffCanSimulateSettlement(){return can('patientActions')||can('registerPayments');}
function staffActor(){const current=staffCurrentSession();return {actorId:current?.id||'system_demo',actorRoles:[...(current?.roles||[])]};}
var staffLoginEpoch=0;
function staffLogout(){staffLoginEpoch++;try{staffAccess?.logout(session);}finally{session=null;setSidebarOpen(false);staffShowLoggedOut();}}
var staffPermissionSurfaceSignature='';
function staffSynchronizeSession(){
 if(session&&!staffCurrentSession()){staffPermissionSurfaceSignature='';const why=(typeof staffAccess.explainSession==='function'&&staffAccess.explainSession(session))||{message:'Tu acceso cambió. Vuelve a iniciar sesión. Tus datos se conservan.'};staffShowLoginMessage(why.message);return false;}
 if(!session)return false;
 const signature=JSON.stringify(staffAccess.describePermissions(session));
 if(signature!==staffPermissionSurfaceSignature){
  staffPermissionSurfaceSignature=signature;renderNav();
  if(!staffCanView(currentView)){
   if(typeof closeModal==='function')closeModal();
   const target=navItems.find(item=>staffCanView(item.id))?.id;
   if(target)setView(target);else{$$('.view').forEach(view=>view.classList.remove('active'));$('#pageTitle').textContent='Sin acceso';$('#pageSub').textContent='Tu cuenta no tiene secciones habilitadas.';}
  }
 }
 return true;
}
if(typeof setInterval==='function')setInterval(()=>{if(session)staffSynchronizeSession();},1000);
if(typeof window.addEventListener==='function'){window.addEventListener('storage',()=>staffSynchronizeSession());window.addEventListener('focus',()=>staffSynchronizeSession());window.addEventListener('pagehide',()=>{staffLoginEpoch++;});}
function contractSignatureIsSigned(value){return ['signed','signed_manual','signed_digital','signed_autographic','firmado','firmada','contrato_firmado'].includes(normalizeStatusKey(value));}
function contractOfferIsAccepted(p){const a=p?.application||{},o=p?.offer||{};return !!(a.offerAccepted||o.accepted||['aceptada','aceptado','accepted','oferta_aceptada','offer_accepted'].includes(normalizeStatusKey(o.status||a.offerStatus||a.applicationStatus||'')));}
function financialOfferLocked(p){
  const a=p?.application||{},o=p?.offer||{},c=p?.contract||{};
  return !!(a.offerAccepted||o.accepted||['aceptada','aceptado','accepted','oferta_aceptada','offer_accepted'].includes(String(o.status||'').toLowerCase())||['oferta_aceptada','offer_accepted'].includes(String(a.applicationStatus||'').toLowerCase())||a.contractSigned||c.signedAt||c.signedContractUrl||a.signedAt||a.signedContractUrl||a.contractSignedAt||contractSignatureIsSigned(a.signatureStatus)||contractSignatureIsSigned(c.signatureStatus));
}
function offerExpirationDate(p){const o=p?.offer||{};return String(o.validUntil||o.expiresAt||o.validityDate||'').slice(0,10);}
function offerIsExpired(p,now=new Date()){if(financialOfferLocked(p))return false;const expiry=offerExpirationDate(p);return !!(expiry&&dashboardDate(expiry)&&expiry<pulzzoBusinessDateMX(now));}
function requireCurrentOffer(p){const expiry=offerExpirationDate(p);if(!dashboardDate(expiry)){toast('La oferta no tiene una fecha de vigencia válida. Guarda una nueva versión.');return false;}if(offerIsExpired(p)){toast('La oferta venció al terminar su vigencia en Ciudad de México. Guarda una nueva versión.');return false;}return true;}
function requireOfferEdit(p){
  if(!requireCapability('approveCredit')||!p)return false;
  try{if(localStorage.getItem(DEMO_STORAGE_KEY)!==dispersionLedgerStorageVersion){toast('Los datos cambiaron en otra pestaña. Recarga antes de modificar la oferta.');return false;}}catch(error){toast('No se pudo verificar el almacenamiento. No se modificó la oferta.');return false;}
  if(financialOfferLocked(p)){toast('La oferta aceptada o firmada está bloqueada. Se requiere una nueva oferta para cambiar sus condiciones.');return false;}
  const a=p.application||{};if(a.denied||a.pulzzoRejected||a.reapplyBlocked||a.deniedNoReapply||['rejected','rejected_blocked','rejected_can_reapply'].includes(a.applicationStatus)){toast('La solicitud está rechazada. Un administrador debe reabrirla antes de preparar una oferta.');return false;}
  return true;
}
// Service commits accept only fields owned by that workflow. They cannot be used
// to smuggle a receipt, disbursement or contract mutation inside an offer/review.
function staffChangesOnly(before,after,allowed){
  return !!before&&!!after&&Object.keys({...before,...after}).every(key=>allowed.includes(key)||JSON.stringify(before[key])===JSON.stringify(after[key]));
}
const staffOfferDecisionCandidates=new WeakSet();
function staffPatientRequiresHolder(p){
  const a=p?.application||{},patient=p?.patient||{},bridge=p?.demoBridge;
  return !!(p&&(p.crmIntake||bridge||p.patientAccountId||p.accountId||p.holderIdentity||p.crmExpedientId||p.crmContactId||patient.accountId||patient.patientAccountId||a.patientAccountId||a.sourceApplicationId));
}
function requireUnlinkedHolderSimulation(p){
  if(!p||staffPatientRequiresHolder(p)){toast('La aceptación, el rechazo y la firma corresponden al titular en su portal. El personal no puede simularlos en un expediente vinculado.');return false;}
  return true;
}
function staffOfferCandidateAllowed(original,candidate){
  if(!original||!candidate||financialOfferLocked(original))return false;
  const decision=staffOfferDecisionCandidates.has(candidate);
  if(decision&&staffPatientRequiresHolder(original))return false;
  if(!decision&&(candidate.application?.offerAccepted&&!original.application?.offerAccepted||candidate.application?.offerRejected&&!original.application?.offerRejected||financialOfferLocked(candidate)||['aceptada','aceptado','accepted','rechazada','rejected'].includes(String(candidate.offer?.status||'').toLowerCase())))return false;
  if(candidate.application?.applicationStatus!==original.application?.applicationStatus&&!['oferta_borrador','oferta_enviada',...(decision?['oferta_aceptada','offer_rejected_by_client']:[])].includes(candidate.application?.applicationStatus))return false;
  if(!staffChangesOnly(original,candidate,['offer','application','offerHistory']))return false;
  const allowed=['amount','doctorId','doctorName','doctorWhatsApp','originalProcedureRequest','procedure','procedureCost','procedureCosts','procedureProviderAssignments','procedureProviderContacts','procedureProviderIds','procedureProviders','procedures','providerDispersions','providerId','requestedAmount','amountToDisperse','annualInterestRate','applicationStatus','approvedAmount','initialInstallments','initialPaymentRequired','initialPaymentsRequired','initialRequiredPeriods','interestCalculationBase','offerAccepted','offerReady','offerRejected','offerRejectedAt','openingFeeAmount','openingFeeMode','openingFeeRate','ordinaryAnnualRate','patientProcedureAmount','paymentAmountPerPeriod','monthlyPayment','paymentCalendarSignature','paymentCalendarType','paymentDayOption','paymentDays','paymentFrequency','procedureAmount','providerBaseAmount','providerExtraAmount','stage','termMonths','totalFinancedAmount','upfrontOpeningFeeDue','openingFeeBaseAmount','openingFeeIvaAmount','openingFeeTaxVersion','openingFeeTaxReviewPending','openingFeeUpfrontPaid','commercialSpread','pulzzoCommercialFee','contractReady','amortizationReady','productRulesStamp'];
  if(!staffChangesOnly(original.application||{},candidate.application||{},allowed))return false;
  if(candidate.application?.openingFeeUpfrontPaid===true&&original.application?.openingFeeUpfrontPaid!==true)return false;
  // Quoted payouts are only plans; an offer commit may never mark them released.
  for(const container of ['application','offer']){
    const before=original[container]||{},after=candidate[container]||{};
    for(const row of after.providerDispersions||[]){const old=(before.providerDispersions||[]).find(item=>item.id===row.id)||{};if(['dispersionDate','dispersedAt','receiptName','receiptUrl'].some(key=>JSON.stringify(row[key])!==JSON.stringify(old[key]))||dispersionProviderIsDispersed(row)!==dispersionProviderIsDispersed(old))return false;}
  }
  for(const key of Object.keys(candidate.offer||{}))if(/(?:paid|settled|disbursed|^signature|signedAt|dispersionDate)/i.test(key)&&JSON.stringify(candidate.offer[key])!==JSON.stringify(original.offer?.[key])&&candidate.offer[key]!==false)return false;
  return true;
}
function commitOfferChange(candidate,action,comment=''){
  if(!requireCapability('approveCredit'))return false;
  const before=JSON.stringify(db),baseline=operationalAuditBaseline;
  try{if(!commitOfferCandidate(candidate))return false;addEntityEvent(candidate,action,comment);return true;}
  catch(error){db=JSON.parse(before);operationalAuditBaseline=baseline;toast('No se pudo guardar la oferta. Libera espacio o recarga y vuelve a intentarlo.');return false;}
}
function archiveOfferRevision(candidate,previous){
  if(previous?.offer){if(!Array.isArray(candidate.offerHistory))candidate.offerHistory=[];candidate.offerHistory.push({offer:JSON.parse(JSON.stringify(previous.offer)),previousDecision:previous.application?.offerRejected?'rejected':previous.offer.status||'draft',rejectedAt:previous.application?.offerRejectedAt||null,reason:'nueva_version',archivedAt:new Date().toISOString(),archivedBy:session?.email||'',archivedById:staffActor().actorId});}
  candidate.offer.revision=(Number(previous?.offer?.revision)||0)+1;candidate.offer.sentAt=null;candidate.offer.revisionId=candidate.id+'-offer-'+candidate.offer.revision+'-'+Date.now();candidate.offer.issuedAt=new Date().toISOString();
  delete candidate.application.offerRejectedAt;delete candidate.offer.rejectedAt;delete candidate.offer.rejectionReason;candidate.application.offerRejected=false;candidate.offer.rejected=false;
}

function readonlyFinancialHtml(html){
  // Keep navigation and downloads available; disable every editable financial control.
  return html.replace(/<(input|select|textarea)\b/g,'<$1 disabled')
    .replace(/<button\b[^>]*>/g,tag=>/onclick="(?:contract(?:Generate|Send|Save)|dispersion(?:Apply|AuthorizeExtension|Mark|ManageActionApply|Simulate))/.test(tag)?tag.replace('<button','<button disabled'):tag)
    .replace(/<span onclick="[^"]*data-contract-file-input[^"]*"/g,'<span aria-disabled="true"');
}

function staffFinancialHtml(html){
  if(!can('patientActions')&&!can('registerPayments')&&!can('authorizeDisbursement')&&!can('authorizeExtensions')&&!can('reversePayments'))return readonlyFinancialHtml(html);
  return html.replace(/<button\b[^>]*>/g,tag=>{
    const action=(tag.match(/onclick="([^"]*)"/)||[])[1]||'';
    let allowed=true;
    if(/contract(?:Generate|Send|Save)/.test(action))allowed=can('patientActions');
    else if(/dispersionAuthorizeExtension/.test(action))allowed=can('authorizeExtensions');
    else if(/dispersion(?:Apply(?:Extension|Payment|EarlySettlement|CapitalPrepayment|UpfrontOpeningFeePayment)|ManageActionApply|SelectPaymentRow)/.test(action))allowed=can('registerPayments');
    else if(/dispersionMark(?:ProviderDispersed|Dispersed)/.test(action))allowed=can('authorizeDisbursement');
    else if(/dispersion(?:OpenReceiptReversal|ReverseReceipt)/.test(action))allowed=can('reversePayments');
    else if(/dispersionSimulate/.test(action))allowed=staffCanSimulateSettlement();
    return allowed?tag:tag.replace('<button','<button disabled');
  });
}

function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function auditPair(before,after){try{if(typeof PulzzoAuditDiff!=='undefined'&&PulzzoAuditDiff.pair)return PulzzoAuditDiff.pair(before,after);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}if(before==null&&after==null)return null;return {before,after};}
function addAudit(action,entity,comment='',entityKind,before,after){if(!staffCurrentSession())return false;const ev={...staffActor(),at:now(),createdAt:new Date().toISOString(),user:session?.email||'sistema-demo',role:session?.label||'Sistema',action,entity,entityKind,comment};const pair=auditPair(before,after);if(pair){if(pair.before!==undefined)ev.before=pair.before;if(pair.after!==undefined)ev.after=pair.after;}db.audit.unshift(ev);persist();}
function addEntityEvent(entity,action,comment='',before,after){if(!staffCurrentSession())return false;const ev={...staffActor(),at:now(),createdAt:new Date().toISOString(),user:session?.email||'sistema-demo',role:session?.label||'Sistema',action,entity:entity.id||entity.profile?.name||'Entidad',comment};const pair=auditPair(before,after);if(pair){if(pair.before!==undefined)ev.before=pair.before;if(pair.after!==undefined)ev.after=pair.after;}if(!Array.isArray(entity.timeline))entity.timeline=[];entity.timeline.unshift(ev);addAudit(action,ev.entity,comment,db.patients.includes(entity)?'patient':db.providers.includes(entity)?'provider':undefined,before,after);}
function normalizeStatusKey(value){
  return String(value||'')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/([a-z])([A-Z])/g,'$1_$2')
    .replace(/[\s\-]+/g,'_')
    .replace(/[^a-z0-9_]+/g,'')
    .replace(/_+/g,'_')
    .replace(/^_|_$/g,'');
}
const OPERATIONAL_STATUS_LABELS={
  draft:'Solicitud creada',created:'Solicitud creada',submitted:'Solicitud enviada',solicitud_creada:'Solicitud creada',
  en_evaluacion:'En revisión',evaluacion:'En revisión',in_review:'En revisión',manual_review:'En revisión',review:'En revisión',en_revision:'En revisión',
  correccion_pendiente:'Corrección pendiente',correction_pending:'Corrección pendiente',correccion:'Corrección pendiente',
  bureau_pending:'Buró pendiente',bureau_required:'Buró pendiente',buro_pendiente:'Buró pendiente',nip_required:'NIP requerido',nip_pending:'NIP pendiente',
  bureau_valid:'Buró vigente',bureau_active:'Buró vigente',bureau_confirmed:'Buró confirmado',authorized:'Autorizado',authorized_reused:'Autorizado reutilizado',
  documents_pending:'Documentos pendientes',docs_pending:'Documentos pendientes',documents_review:'Documentos en revisión',docs_review:'Documentos en revisión',documents_approved:'Documentos aprobados',
  approved:'Aprobado',aprobado:'Aprobado',approved_for_offer:'Aprobada para oferta',approvedforoffer:'Aprobada para oferta',aprobada_para_oferta:'Aprobada para oferta',approved_for_offer_sent:'Aprobada para oferta',
  oferta_borrador:'Oferta borrador',offer_draft:'Oferta borrador',
  offer_sent:'Oferta enviada',offersent:'Oferta enviada',sent_offer:'Oferta enviada',oferta_enviada:'Oferta enviada',enviada:'Oferta enviada',
  offer_accepted:'Oferta aceptada',offeraccepted:'Oferta aceptada',accepted_offer:'Oferta aceptada',oferta_aceptada:'Oferta aceptada',aceptada:'Oferta aceptada',
  rechazada:'Rechazada',offer_rejected_by_client:'Oferta rechazada por cliente',client_rejected_offer:'Oferta rechazada por cliente',client_rejected:'Oferta rechazada por cliente',offerrejectedbyclient:'Oferta rechazada por cliente',cliente_rechazo_oferta:'Oferta rechazada por cliente',rechazada_por_cliente:'Oferta rechazada por cliente',
  rejected_can_reapply:'No aprobada por Pulzzo',rejectedcanreapply:'No aprobada por Pulzzo',can_reapply:'No aprobada por Pulzzo',pulzzo_rejected_reapply:'No aprobada por Pulzzo',rechazo_pulzzo_con_reaplicar:'No aprobada por Pulzzo',rechazado_con_reaplicacion:'No aprobada por Pulzzo',rechazada_por_pulzzo:'No aprobada por Pulzzo',
  rejected_blocked:'No aprobada definitivamente',rejectedblocked:'No aprobada definitivamente',blocked:'No aprobada definitivamente',definitive_rejection:'No aprobada definitivamente',pulzzo_rejected_blocked:'No aprobada definitivamente',rechazo_bloqueado:'No aprobada definitivamente',rechazo_pulzzo_bloqueado:'No aprobada definitivamente',
  contract_pending:'Firma pendiente',signature_pending:'Firma pendiente',contract_pending_signature:'Firma pendiente',contract_signed:'Contrato firmado',contrato_firmado:'Contrato firmado',signed:'Contrato firmado',firmado:'Contrato firmado',firmada:'Contrato firmado',
  disbursement_pending:'Dispersión pendiente',disbursement_review:'Dispersión en revisión',disbursed:'Dispersada',
  active:'En curso',closed:'Cerrada',cancelled:'Cancelada',locked:'Bloqueado',pending:'Pendiente',pendiente:'Pendiente',rejected:'Rechazado',rechazado:'Rechazado',
  perfil_en_revision:'Perfil en revisión',fiscal_banco_pendiente:'Fiscal y banco pendiente',correccion_requerida:'Corrección requerida',correction_required:'Corrección requerida',perfil_incompleto:'Perfil incompleto'
};
const OFFER_STATUS_LABELS={
  no_offer:'Sin oferta',none:'Sin oferta',sin_oferta:'Sin oferta',pending:'Pendiente',pendiente:'Pendiente',
  approved_for_offer:'Aprobada para oferta',aprobada_para_oferta:'Aprobada para oferta',
  sent:'Enviada',offer_sent:'Enviada',oferta_enviada:'Enviada',enviada:'Enviada',
  accepted:'Aceptada',offer_accepted:'Aceptada',oferta_aceptada:'Aceptada',aceptada:'Aceptada',
  rejected:'Rechazada',rechazada:'Rechazada',offer_rejected_by_client:'Rechazada por cliente',client_rejected:'Rechazada por cliente',rechazada_por_cliente:'Rechazada por cliente',
  pulzzo_rejected_reapply:'Rechazada por Pulzzo',rejected_can_reapply:'Rechazada por Pulzzo',
  pulzzo_rejected_blocked:'Rechazada definitivamente',rejected_blocked:'Rechazada definitivamente',borrador:'Borrador',oferta_borrador:'Borrador'
};
const DOCUMENT_STATUS_LABELS={
  pending:'Pendiente',pendiente:'Pendiente',uploaded:'Enviado',submitted:'Enviado',enviado:'Enviado',
  in_review:'En revisión',review:'En revisión',revision:'En revisión',en_revision:'En revisión',
  approved:'Aprobado',aprobado:'Aprobado',rejected:'Rechazado · No válido',rechazado:'Rechazado · No válido',
  correction_required:'Rechazado · Para corregir',correction:'Rechazado · Para corregir',correccion_required:'Rechazado · Para corregir',correccion_requerida:'Rechazado · Para corregir',
  missing:'Faltante',faltante:'Faltante',not_required:'No requerido',no_requerido:'No requerido',locked:'Bloqueado'
};
const BUREAU_STATUS_LABELS={
  valid:'Vigente',active:'Vigente',vigente:'Vigente',authorized:'Vigente',authorized_reused:'Vigente',
  confirmed:'Confirmado',approved:'Confirmado',pending:'Pendiente',required:'Pendiente',
  nip_required:'NIP requerido',expired:'Vencido',rejected:'Rechazado',not_requested:'No solicitado'
};
function formatOperationalStatus(status,context='application'){
  const raw=String(status??'').trim();
  if(!raw)return context==='offer'?'Sin oferta':'Pendiente';
  const key=normalizeStatusKey(raw);
  const map=context==='offer'?OFFER_STATUS_LABELS:context==='documents'?DOCUMENT_STATUS_LABELS:context==='bureau'?BUREAU_STATUS_LABELS:OPERATIONAL_STATUS_LABELS;
  if(map[key])return map[key];
  if(OPERATIONAL_STATUS_LABELS[key])return OPERATIONAL_STATUS_LABELS[key];
  if(raw.includes('_')||/[A-Z][a-z]+[A-Z]/.test(raw)||/^[a-z0-9_\- ]+$/.test(raw))return 'Estado no definido';
  return raw;
}
function operationalStatusPillClass(status,context='application'){
  const label=formatOperationalStatus(status,context).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const key=normalizeStatusKey(status);
  if(label.includes('acept')||label.includes('aprob')||label.includes('vigente')||label.includes('confirmado')||label.includes('permitida')||key==='approved_for_offer')return 'pill-green';
  if(label.includes('rechaz')||label.includes('bloque')||label.includes('definitiva')||label.includes('correccion requerida'))return 'pill-red';
  if(label.includes('pendiente')||label.includes('revision')||label.includes('vencido')||label.includes('faltante')||label.includes('correccion'))return 'pill-amber';
  if(label.includes('oferta enviada')||label==='enviada'||label.includes('buro')||label.includes('nip')||label.includes('curso')||label.includes('autoriz'))return 'pill-aqua';
  return 'pill-gray';
}
function statusPill(s){const cls=operationalStatusPillClass(s);return `<span class="pill ${cls}">${labelStatus(s)}</span>`}
function docStatusPill(s){const cls=operationalStatusPillClass(s,'documents');return `<span class="pill ${cls}">${formatOperationalStatus(s,'documents')}</span>`}
function labelStatus(s){return formatOperationalStatus(s,'application')}
function setView(id,options={}){if(!staffCanView(id)){staffSynchronizeSession();toast('Sin acceso. Tu cuenta no tiene permiso para esta sección.');return false;}if(typeof operationalReturnContext!=='undefined'&&!options.fromCorrection)operationalReturnContext=null;if(!options.fromCorrection)correctionReturnContext=null;if(id==='providers'||id==='providerRequests'){providerFilters=providerViewFilters[id];if(options.providerDetail)providerMode='detail';else if(currentView!==id)providerMode='list';}if(id==='patients'&&currentView!==id)patientRequestMode='list';if(id==='patientProfiles'&&currentView!==id)patientProfileMode='list';currentView=id;$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));$$('.nav-btn').forEach(b=>{const active=b.dataset.id===(id==='corrections'?'documents':id==='offers'?'patients':id);b.classList.toggle('active',active);b.setAttribute('aria-current',active?'page':'false');});const titles={dashboard:['Resumen Pulzzo','Resumen ejecutivo operativo de Pulzzo.'],patients:['Solicitudes de pacientes','Revisa, prioriza y resuelve solicitudes de pacientes.'],patientProfiles:['Pacientes','Consulta el historial y las solicitudes asociadas a cada paciente.'],providerRequests:['Solicitudes de doctores y clínicas','Revisa altas, correcciones y solicitudes rechazadas.'],providers:['Doctores y clínicas','Expedientes permanentes de doctores y clínicas aprobados.'],documents:['Revisión documental','Revisa archivos y da seguimiento a las correcciones de cada expediente.'],corrections:['Revisión documental','Revisa archivos y da seguimiento a las correcciones de cada expediente.'],offers:['Solicitudes de pacientes','Consulta las ofertas y prepara las solicitudes aprobadas.'],history:['Historial operativo','Registro local demo de acciones internas.'],portfolio:['Cartera','Créditos, pagos y seguimiento de cobranza.'],settings:['Configuración','Usuarios y grupos, CRM, correo, productos y cartera.']};$('#pageTitle').textContent=titles[id][0];$('#pageSub').textContent=titles[id][1];render(); if(innerWidth<821)setSidebarOpen(false,true)}
function bootLogin(){
  const box=$('#demoUsers');box.innerHTML=staffDemoUsers().map(u=>`<button type="button" class="demo-user" data-email="${escapeAttr(u.email)}"><div><strong>${escapeHtml(u.email)}</strong><small>${escapeHtml(u.label||u.name)}</small></div><span class="pill pill-aqua">usar esta cuenta</span></button>`).join('');
  box.onclick=e=>{const d=e.target.closest('.demo-user');if(d){$('#loginEmail').value=d.dataset.email;$('#loginPass').value='pulzzo-demo';}};
  $('#loginBtn').onclick=login;$('#loginPass').addEventListener('keydown',e=>{if(e.key==='Enter')login()});if($('#recoverAccessBtn'))$('#recoverAccessBtn').onclick=staffRecoverAccess;
}
function staffShowLoginMessage(text){
  const node=$('#loginMessage');
  if(node)node.textContent=text||'';
  if(text&&typeof toast==='function')toast(text);
}
function staffRecoverAccess(){
  const help=$('#recoverAccessHelp');
  if(help)help.hidden=false;
  staffShowLoginMessage('Esta pantalla no envía correos ni restablece una contraseña real. Pide al Admin una nueva invitación. Tus datos se conservan.');
  return false;
}
async function login(){
  const button=$('#loginBtn');if(button.disabled)return false;
  const email=$('#loginEmail').value.trim().toLowerCase(),password=$('#loginPass').value,epoch=++staffLoginEpoch;button.disabled=true;
  staffShowLoginMessage('');
  try{const issued=await staffAccess.login(email,password,{isCurrent:()=>epoch===staffLoginEpoch});if(epoch!==staffLoginEpoch){staffAccess.logout(issued);return false;}session=issued;$('#loginPass').value='';$('#loginView').classList.add('hidden');$('#appView').classList.remove('hidden');initApp();return true;}
  catch(error){staffShowLoginMessage(error.message||'No se pudo iniciar sesión. Tus datos se conservan.');return false;}finally{button.disabled=false;}
}
function setSidebarOpen(open, returnFocus=false){
  $('#sidebar').classList.toggle('open',open);
  $('#sidebar').inert=innerWidth<821 && !open;
  $('#sidebarShade').classList.toggle('open',open);
  $('#mobileMenu').setAttribute('aria-expanded',String(open));
  $('.main').inert=open && innerWidth<821;
  if(open && innerWidth<821)$('#sidebarClose').focus();
  if(returnFocus)$('#mobileMenu').focus();
}
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && $('#sidebar').classList.contains('open'))setSidebarOpen(false,true);
  if(event.key==='Tab' && innerWidth<821 && $('#sidebar').classList.contains('open')){
    const controls=$$('#sidebar button:not([disabled]), #sidebar a[href]').filter(control=>control.id!=='sidebarToggle');
    const first=controls[0],last=controls[controls.length-1];
    if(first && event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
    else if(last && !event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}
  }
});
if(typeof window.addEventListener==='function')window.addEventListener('resize',()=>{if(innerWidth>820)setSidebarOpen(false);});
function initApp(){
  if(!staffCurrentSession())return false;
  renderNav();$('#sideUser').textContent=session.name;$('#sideRole').textContent=session.label.replace(/\bAdmin\b/g,'Administrador');$('#sideEmail').textContent=session.email;$('#roleBadge').textContent=session.label.replace(/\bAdmin\b/g,'Administrador');
  $('#logoutBtn').onclick=staffLogout;$('#mobileMenu').onclick=()=>setSidebarOpen(!$('#sidebar').classList.contains('open'));
  
  if(!staffCanView(currentView))currentView=navItems.find(n=>staffCanView(n.id))?.id||(can('crmView')?'crm':'');
  if(currentView)setView(currentView);window.dispatchEvent?.(new Event('pulzzo:office-ready'));return true;
}
function renderNav(){const nav=$('#nav');nav.innerHTML=navItems.filter(n=>staffCanView(n.id)).map(n=>`<button class="nav-btn ${n.id===currentView?'active':''}" data-id="${n.id}" aria-label="${n.label}" aria-current="${n.id===currentView?'page':'false'}"><span class="nav-icon" aria-hidden="true">${backofficeNavIcon(n.icon)}</span><span class="sidebar-label">${n.label}</span></button>`).join('');nav.onclick=e=>{const b=e.target.closest('.nav-btn');if(b)setView(b.dataset.id)}}
function render(){if(!staffCurrentSession()||!staffCanView(currentView))return; if(currentView==='dashboard')renderDashboard(); if(currentView==='patients')renderPatients(); if(currentView==='patientProfiles')renderPatientProfiles(); if(currentView==='providers'||currentView==='providerRequests')renderProviders(); if(currentView==='documents')renderDocuments(); if(currentView==='corrections')renderCorrections(); if(currentView==='offers')renderOffers(); if(currentView==='history')renderHistory(); if(currentView==='settings')renderSettings(); if(currentView==='portfolio')renderPortfolio();}
function kpis(){const p=db.patients, providers=db.providers, allDocs=[...p.flatMap(x=>x.documents),...providers.flatMap(x=>x.files)];return {new:p.filter(x=>['en_evaluacion','correccion_pendiente'].includes(x.application.applicationStatus)).length,evaluation:p.filter(x=>x.application.applicationStatus.includes('evaluacion')).length,corrections:allDocs.filter(d=>d.status==='correction_required').length,rejectedDocs:allDocs.filter(d=>d.status==='rejected').length,offersSent:p.filter(x=>x.application.offerReady&&!x.application.offerAccepted).length,offersAccepted:p.filter(x=>x.application.offerAccepted).length,providersPending:providers.filter(x=>!providerIsApproved(x)).length,total:p.reduce((a,x)=>a+Number(x.application.requestedAmount||0),0)}}

function pulzzoBusinessDateMX(value=new Date()){
  const d=value instanceof Date?value:new Date(value);if(isNaN(d))return '';
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);
  const part=type=>parts.find(p=>p.type===type)?.value;return `${part('year')}-${part('month')}-${part('day')}`;
}
function dashboardDate(value){
  if(!value)return null;if(value instanceof Date&&!isNaN(value))return value;
  const s=String(value).trim();let day='';
  if(/^\d{4}-\d{2}-\d{2}$/.test(s))day=s;
  else if(/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:?\d{2})$/.test(s))day=pulzzoBusinessDateMX(s);
  else if(/^\d{4}-\d{2}-\d{2}\s/.test(s))day=s.slice(0,10);
  else {const m=s.match(/(\d{1,2})\s+([a-záéíóúñ]+)\.?\s+(\d{4})/i),months={ene:1,feb:2,mar:3,abr:4,may:5,jun:6,jul:7,ago:8,sep:9,oct:10,nov:11,dic:12};if(m&&months[m[2].toLowerCase().slice(0,3)])day=m[3]+'-'+String(months[m[2].toLowerCase().slice(0,3)]).padStart(2,'0')+'-'+m[1].padStart(2,'0');}
  if(!day)return null;const d=new Date(day+'T12:00:00');return !isNaN(d)&&toLocalISODate(d)===day?d:null;
}
function dashboardEntityDate(entity){
  const candidates=[entity?.application?.createdAt,entity?.application?.applicationCreatedAt,entity?.application?.submittedAt,entity?.applicationDate,entity?.createdAt,entity?.submittedAt];
  for(const c of candidates){const d=dashboardDate(c);if(d)return d;}return null;
}
function dashboardAddDays(date,days){const d=new Date(date);d.setDate(d.getDate()+days);return d;}
function dashboardIso(date){return toLocalISODate(date);}
function dashboardLastVisibleDay(exclusiveTo){const date=dashboardDate(exclusiveTo);return date?dashboardIso(dashboardAddDays(date,-1)):'';}
function dashboardPeriodBounds(period){
  const current=dashboardDate(pulzzoBusinessDateMX()),year=current.getFullYear(),month=current.getMonth();let from=current,to=dashboardAddDays(current,1);
  if(period==='week'){from=dashboardAddDays(current,-((current.getDay()+6)%7));to=dashboardAddDays(from,7);}
  else if(period==='month'){from=new Date(year,month,1,12);to=new Date(year,month+1,1,12);}
  else if(period==='year'){from=new Date(year,0,1,12);to=new Date(year+1,0,1,12);}
  return {from:dashboardIso(from),to:dashboardIso(to),visibleTo:dashboardIso(dashboardAddDays(to,-1))};
}
function dashboardRange(){return {from:dashboardDate(dashboardFilters.from),to:dashboardDate(dashboardFilters.to)};}
function isWithinDashboardRange(value){const d=dashboardDate(value),r=dashboardRange();return !!(d&&r.from&&r.to&&r.from<r.to&&d>=r.from&&d<r.to);}
function setDashboardPeriod(period){if(period==='custom'){dashboardFilters.period='custom';}else Object.assign(dashboardFilters,{period,...dashboardPeriodBounds(period)});renderDashboard();}
function updateDashboardDate(which,value){
  const date=dashboardDate(value);if(!date){toast('Selecciona una fecha válida.');return false;}
  const next={...dashboardFilters,period:'custom'};if(which==='to'){next.to=dashboardIso(dashboardAddDays(date,1));next.visibleTo=value;}else next.from=value;
  if(next.from>=next.to){toast('La fecha inicial debe ser anterior o igual a la final.');return false;}Object.assign(dashboardFilters,next);renderDashboard();return true;
}
function updateDashboardView(value){dashboardFilters.view=value||'general';renderDashboard();}
function dashboardFilteredPatients(){return (db.patients||[]).filter(p=>isWithinDashboardRange(dashboardEntityDate(p)));}
function dashboardFilteredProviders(){return (db.providers||[]).filter(p=>isWithinDashboardRange(dashboardEntityDate(p)));}
function dashboardFilteredAudit(){return (db.audit||[]).filter(a=>isWithinDashboardRange(a.createdAt||a.at));}


function patientHasPulzzoRejection(patient){
  if(patientHasContract(patient))return false;
  const a=patient?.application||{},status=normalizeStatusKey(a.applicationStatus||'');
  return ['rejected','rechazado','rechazada','rejected_can_reapply','rejected_blocked'].includes(status)||!!(a.denied||a.pulzzoRejected||a.deniedNoReapply);
}
function patientHasContract(patient){
  const a=patient?.application||{},c=patient?.contract||{};
  return !!(a.contractSigned||a.contractSignedAt||a.signedAt||a.signedContractUrl||contractSignatureIsSigned(a.signatureStatus)||contractSignatureIsSigned(c.signatureStatus)||c.signedAt||c.signedContractUrl||['contract_signed','contrato_firmado'].includes(normalizeStatusKey(a.applicationStatus||'')));
}
function currentPatientStage(patient){
  const app=patient?.application||{},offer=patient?.offer||{};
  const status=normalizeStatusKey(app.applicationStatus||''),offerStatus=normalizeStatusKey(offer.status||'');
  if(patientHasContract(patient))return 'contract_signed';
  if(patientHasPulzzoRejection(patient)){
    if(status==='rejected_blocked'||app.deniedNoReapply||app.reapplyBlocked)return 'rejected_blocked';
    if(status==='rejected_can_reapply'||app.reapplyAllowed)return 'rejected_can_reapply';
    return 'rejected';
  }
  const stages={contract_pending_signature:'contract_pending_signature',contrato_pendiente_firma:'contract_pending_signature',oferta_aceptada:'offer_accepted',offer_accepted:'offer_accepted',offer_rejected_by_client:'offer_rejected_by_client',approved_for_offer:'approved_for_offer',aprobada_para_oferta:'approved_for_offer',oferta_enviada:'offer_sent',offer_sent:'offer_sent',correccion_pendiente:'correction_pending',correction_pending:'correction_pending',en_evaluacion:'in_review',manual_review:'in_review',in_review:'in_review'};
  if(stages[status])return app.contractReady&&stages[status]==='offer_accepted'?'contract_pending_signature':stages[status];
  if(app.contractReady)return 'contract_pending_signature';
  if(app.offerAccepted||['aceptada','aceptado','accepted'].includes(offerStatus))return 'offer_accepted';
  if(app.offerRejected||['rechazada','rechazado','rejected'].includes(offerStatus))return 'offer_rejected_by_client';
  if(['enviada','sent'].includes(offerStatus))return 'offer_sent';
  return 'created';
}
function patientIsAdvancedStage(patient){
  return ['offer_accepted','contract_pending_signature','contract_signed'].includes(currentPatientStage(patient));
}

function dashboardProviderPendingSummary(p){
  if(!patientIsAdvancedStage(p)||p.application?.doctorPaymentPaid)return {amount:0,unresolved:0};
  const copy=JSON.parse(JSON.stringify(p)),terms=dispersionTerms(copy),rows=dispersionGeneratedProviderPayments(copy,terms);
  return rows.filter(row=>!dispersionProviderIsDispersed(row)).reduce((sum,row)=>{if(row.amount===null||!Number.isFinite(Number(row.amount))||Number(row.amount)<0){sum.unresolved++;}else sum.amount=roundToCents(sum.amount+Number(row.amount));return sum;},{amount:0,unresolved:0});
}
function dashboardProviderPendingAmount(p){return dashboardProviderPendingSummary(p).amount;}
function dashboardFinancials(rows){
  rows=rows||[];
  const amount=p=>Number(p.offer?.approvedAmount||p.application?.requestedAmount||0);
  const requested=rows.reduce((a,p)=>a+Number(p.application?.requestedAmount||0),0);
  const approved=rows.filter(p=>['approved_for_offer','offer_sent','offer_accepted','contract_pending_signature','contract_signed'].includes(currentPatientStage(p))&&Number(p.offer?.approvedAmount||p.application?.approvedAmount)>0).reduce((a,p)=>a+Number(p.offer?.approvedAmount||p.application?.approvedAmount),0);
  const inProcess=rows.filter(p=>['created','in_review','correction_pending','approved_for_offer','offer_sent'].includes(currentPatientStage(p))).reduce((a,p)=>a+Number(p.application?.requestedAmount||0),0);
  const rejected=rows.filter(p=>['rejected','rejected_can_reapply','rejected_blocked','offer_rejected_by_client'].includes(currentPatientStage(p))).reduce((a,p)=>a+Number(p.application?.requestedAmount||0),0);
  const accepted=rows.filter(p=>['offer_accepted','contract_pending_signature','contract_signed'].includes(currentPatientStage(p))).reduce((a,p)=>a+amount(p),0);
  const pendingProviders=rows.map(dashboardProviderPendingSummary),doctorPaymentPendingAmount=roundToCents(pendingProviders.reduce((sum,p)=>sum+p.amount,0)),doctorPaymentUnresolvedCount=pendingProviders.reduce((sum,p)=>sum+p.unresolved,0);
  return {requested,approved,inProcess,rejected,accepted,doctorPaymentPendingAmount,doctorPaymentUnresolvedCount};
}
const dashboardFinancialLabels={requested:'Monto solicitado',approved:'Monto aprobado',inProcess:'Monto en proceso',rejected:'Monto rechazado',accepted:'Monto aceptado',doctorPaymentPendingAmount:'Monto pendiente pago doctor'};
function dashboardFinancialBreakdown(key,records=dashboardFilteredPatients()){
 if(!Object.prototype.hasOwnProperty.call(dashboardFinancialLabels,key))throw Error('Métrica financiera no disponible.');
 const rows=records.map(p=>{const contribution=dashboardFinancials([p]);return {id:p.id,name:p.patient?.fullName||p.id,amount:contribution[key],unresolved:key==='doctorPaymentPendingAmount'?contribution.doctorPaymentUnresolvedCount:0};}).filter(row=>row.amount!==0||row.unresolved);
 return {key,label:dashboardFinancialLabels[key],rows,total:roundToCents(dashboardFinancials(records)[key]),detailTotal:roundToCents(rows.reduce((sum,row)=>sum+row.amount,0))};
}
function openDashboardFinancialDetail(key){
 if(!requireCapability('viewDashboard')||!requireCapability('viewPatients'))return false;
 const detail=dashboardFinancialBreakdown(key),period=formatLocalDateMX(dashboardFilters.from)+' a '+formatLocalDateMX(dashboardFilters.visibleTo||dashboardLastVisibleDay(dashboardFilters.to));
 const rows=detail.rows.map(row=>`<div class="dashboard-detail-item" data-financial-credit="${escapeAttr(row.id)}"><div><strong>${escapeHtml(row.name)}</strong><span>${escapeHtml(dispersionApplicationCode((db.patients||[]).find(p=>p.id===row.id)||row))} · ${fmtMoney(row.amount)}${row.unresolved?' · '+row.unresolved+' por conciliar':''}</span></div><button class="btn btn-sm btn-secondary" onclick="openDashboardRecord('patient','${escapeAttr(row.id)}')">Abrir detalle</button></div>`).join('');
 modal(`<div class="modal-head"><div><h3>${escapeHtml(detail.label)}</h3><p>Periodo: ${period}</p></div><button class="x" type="button" onclick="closeModal()">×</button></div><div class="modal-body"><p>Total: <strong>${fmtMoney(detail.total)}</strong> · ${detail.rows.length} créditos con importe o pendiente por conciliar.</p><div class="dashboard-detail-list">${rows||'<div class="dashboard-empty">Sin importes para este periodo.</div>'}</div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cerrar</button></div>`);
 return detail;
}
function dashboardPatientMetrics(patients){
  const p=patients||[];
  const stage=x=>currentPatientStage(x);
  return [
    ['En evaluación',p.filter(x=>stage(x)==='in_review').length,'stage_in_review'],
    ['Corrección pendiente',p.filter(x=>stage(x)==='correction_pending').length,'stage_correction_pending'],
    ['Oferta enviada',p.filter(x=>stage(x)==='offer_sent').length,'stage_offer_sent'],
    ['Oferta aceptada',p.filter(x=>stage(x)==='offer_accepted').length,'stage_offer_accepted'],
    ['Oferta rechazada por cliente',p.filter(x=>stage(x)==='offer_rejected_by_client').length,'stage_offer_rejected_by_client'],
    ['Contrato pendiente de firma',p.filter(x=>stage(x)==='contract_pending_signature').length,'stage_contract_pending_signature'],
    ['Contrato firmado',p.filter(x=>stage(x)==='contract_signed').length,'stage_contract_signed'],
    ['Rechazada por Pulzzo',p.filter(patientHasPulzzoRejection).length,'stage_rejected'],
    ['Buró vigente reutilizado',p.filter(x=>x.application?.creditAuthReusable).length,'flag_bureau_reused'],
    ['Buró vencido / requiere NIP',p.filter(x=>x.application?.requiresBureauNip).length,'flag_bureau_requires_nip'],
    ['Sin pago inicial',p.filter(x=>patientIsAdvancedStage(x)&&x.application?.initialPaymentRequired!==true).length,'flag_no_initial_payment'],
    ['Pago inicial pendiente',p.filter(x=>x.application?.initialPaymentRequired&&!x.application?.initialPaymentPaid&&patientIsAdvancedStage(x)).length,'flag_initial_payment_pending'],
    ['Pago inicial completado',p.filter(x=>x.application?.initialPaymentRequired&&x.application?.initialPaymentPaid&&patientIsAdvancedStage(x)).length,'flag_initial_payment_completed'],
    ['Pago a doctor pendiente',p.filter(x=>patientIsAdvancedStage(x)&&!x.application?.doctorPaymentPaid).length,'flag_doctor_payment_pending']
  ];
}
function dashboardPatientMetricGroups(patients){
  const rows=dashboardPatientMetrics(patients);
  const pick=(names)=>rows.filter(r=>names.includes(r[0]));
  return [
    {title:'Estado actual',rows:pick(['En evaluación','Corrección pendiente','Oferta enviada','Oferta aceptada','Oferta rechazada por cliente','Contrato pendiente de firma','Contrato firmado','Rechazada por Pulzzo'])},
    {title:'Banderas operativas',rows:pick(['Buró vigente reutilizado','Buró vencido / requiere NIP','Sin pago inicial','Pago inicial pendiente','Pago inicial completado','Pago a doctor pendiente'])}
  ].filter(g=>g.rows.length);
}
function dashboardProviderMetricGroups(providers,patients){
  const rows=dashboardProviderMetrics(providers,patients);
  const pick=(names)=>rows.filter(r=>names.includes(r[0]));
  return [
    {title:'Perfiles',rows:pick(['Perfiles en revisión','Perfiles aprobados','Doctores/clínicas en directorio','Perfiles rechazados','Corrección requerida'])},
    {title:'Operación médica',rows:pick(['Pacientes interesados','Pacientes por operar','Procedimientos con doctor asignado','Procedimientos pagados','Pago a doctor pendiente'])}
  ].filter(g=>g.rows.length);
}
function dashboardPatientMetricGroupsFallback(){return []}
function dashboardProviderMetricGroupsFallback(){return []}

function dashboardProviderMetrics(providers,patients){
  providers=providers||[];patients=patients||[];
  const files=providers.flatMap(x=>x.files||[]);
  const linked=patients.filter(p=>providers.some(provider=>providerMatchesPatient(provider,p)));
  const linkedInterested=linked.filter(providerPatientInterested).length;
  const linkedToOperate=linked.filter(patientIsAdvancedStage).length;
  const linkedProcedures=p=>providerProcedureLinks(p).filter(link=>link.status==='linked'&&providers.some(provider=>String(provider.id)===link.providerId));
  return [
    ['Perfiles en revisión',providers.filter(x=>x.status==='perfil_en_revision').length,'provider_review'],
    ['Perfiles aprobados',providers.filter(x=>x.status==='aprobado').length,'provider_approved'],
    ['Doctores/clínicas en directorio',providers.filter(providerIsApproved).length,'provider_active'],
    ['Perfiles rechazados',providers.filter(x=>x.status==='rechazado').length,'provider_rejected'],
    ['Corrección requerida',providers.filter(x=>x.status==='correccion_requerida'||(x.files||[]).some(d=>d.status==='correction_required')).length,'provider_correction'],
    ['Fiscal/banco pendiente',providers.filter(x=>String(x.status||'').includes('fiscal')).length,'provider_fiscal_pending'],
    ['Docs profesionales pendientes',files.filter(d=>d.status==='pending'||d.status==='correction_required').length,'provider_docs_pending'],
    ['Docs profesionales aprobados',files.filter(d=>d.status==='approved').length,'provider_docs_approved'],
    ['Docs profesionales rechazados',files.filter(d=>d.status==='rejected').length,'provider_docs_rejected'],
    ['CSF pendiente / corrección',files.filter(d=>providerDocumentType(d)==='csf'&&['pending','correction_required','rejected'].includes(d.status)).length,'provider_csf_pending'],
    ['CLABE pendiente / corrección',providers.filter(x=>!x.fiscal?.clabe||String(x.status||'').includes('fiscal')).length,'provider_clabe_pending'],
    ['COFEPRIS pendiente',files.filter(d=>String(d.type||'').toLowerCase().includes('cofepris')&&d.status!=='approved').length,'provider_cofepris_pending'],
    ['Poderes RL pendientes',files.filter(d=>String(d.type||'').toLowerCase().includes('poder')&&d.status!=='approved').length,'provider_powers_pending'],
    ['Responsable sanitario pendiente',providers.filter(x=>x.profile?.accountType==='Clínica u hospital'&&!x.clinicDocs?.responsibleName).length,'provider_sanitary_pending'],
    ['Pacientes interesados',linkedInterested,'provider_interested_patients'],
    ['Pacientes por operar',linkedToOperate,'provider_to_operate'],
    ['Procedimientos con doctor asignado',linked.reduce((sum,p)=>sum+linkedProcedures(p).length,0),'provider_assigned_procedures'],
    ['Procedimientos pagados',linked.filter(p=>p.application?.doctorPaymentPaid).reduce((sum,p)=>sum+linkedProcedures(p).length,0),'provider_paid_procedures'],
    ['Pago a doctor pendiente',linked.filter(p=>patientIsAdvancedStage(p)&&!p.application?.doctorPaymentPaid).length,'provider_doctor_payment_pending']
  ];
}
function dashboardUrgentItems(patients,providers){
  const items=[];
  (patients||[]).forEach(p=>{
    const name=p.patient?.fullName||p.id;
    if((p.documents||[]).some(d=>d.status==='rejected'))items.push({kind:'patient',id:p.id,title:name,meta:'Documento rechazado o ilegible'});
    if(currentPatientStage(p)==='correction_pending')items.push({kind:'patient',id:p.id,title:name,meta:'Corrección pendiente'});
    if(p.application?.requiresBureauNip)items.push({kind:'patient',id:p.id,title:name,meta:'Buró vencido / requiere NIP'});
    if(patientIsAdvancedStage(p)&&!p.application?.doctorPaymentPaid)items.push({kind:'patient',id:p.id,title:name,meta:'Pago a doctor pendiente'});
    if(currentPatientStage(p)==='contract_pending_signature')items.push({kind:'patient',id:p.id,title:name,meta:'Contrato pendiente de firma'});
    if(p.application?.reapplyBlocked)items.push({kind:'patient',id:p.id,title:name,meta:'Nueva solicitud bloqueada'});
  });
  (providers||[]).forEach(pr=>{
    const name=providerDisplayName(pr);
    if(String(pr.status||'').includes('fiscal'))items.push({kind:'provider',id:pr.id,title:name,meta:'Fiscal/banco pendiente'});
    if(pr.status==='correccion_requerida')items.push({kind:'provider',id:pr.id,title:name,meta:'Corrección requerida'});
    if((pr.files||[]).some(d=>d.status==='correction_required'))items.push({kind:'provider',id:pr.id,title:name,meta:'CSF clínica · Corrección requerida'});
  });
  return items.slice(0,8);
}
function dashboardActivityLogs(audit){
  const view=dashboardFilters.view;
  return (audit||[]).filter(e=>{
    const entity=String(e.entity||'').toLowerCase();
    if(view==='patients')return entity.includes('app')||entity.includes('pulzzo demo')||entity.includes('paciente');
    if(view==='providers')return entity.includes('med')||entity.includes('clínica')||entity.includes('doctor')||entity.includes('pulzzo demo');
    if(view==='operation')return true;
    return true;
  }).slice(0,7);
}

function dashboardPatientSummary(p){
  return {
    id:p.id,
    kind:'patient',
    title:p.patient?.fullName||p.id,
    meta:`${p.id} · ${p.application?.procedure||'Sin procedimiento'} · ${fmtMoney(p.application?.requestedAmount||0)} · ${labelStatus(p.application?.applicationStatus||'')}`
  };
}
function dashboardProviderSummary(p){
  return {
    id:p.id,
    kind:'provider',
    title:[p.profile?.prefix,p.profile?.name].filter(Boolean).join(' ')||p.id,
    meta:`${p.profile?.accountType||'Provider'} · ${p.profile?.city||''} · ${labelStatus(p.status||'')}`
  };
}
function dashboardMetricRecords(metricKey){
  const patients=dashboardFilteredPatients?dashboardFilteredPatients():db.patients||[];
  const providers=dashboardFilteredProviders?dashboardFilteredProviders():db.providers||[];
  const patientFilter={
    stage_in_review:p=>currentPatientStage(p)==='in_review',
    stage_correction_pending:p=>currentPatientStage(p)==='correction_pending',
    stage_offer_sent:p=>currentPatientStage(p)==='offer_sent',
    stage_offer_accepted:p=>currentPatientStage(p)==='offer_accepted',
    stage_offer_rejected_by_client:p=>currentPatientStage(p)==='offer_rejected_by_client',
    stage_contract_pending_signature:p=>currentPatientStage(p)==='contract_pending_signature',
    stage_contract_signed:p=>currentPatientStage(p)==='contract_signed',
    stage_rejected:p=>patientHasPulzzoRejection(p),
    flag_bureau_reused:p=>p.application?.creditAuthReusable,
    flag_bureau_requires_nip:p=>p.application?.requiresBureauNip,
    flag_no_initial_payment:p=>patientIsAdvancedStage(p)&&p.application?.initialPaymentRequired!==true,
    flag_initial_payment_pending:p=>p.application?.initialPaymentRequired&&!p.application?.initialPaymentPaid&&patientIsAdvancedStage(p),
    flag_initial_payment_completed:p=>p.application?.initialPaymentRequired&&p.application?.initialPaymentPaid&&patientIsAdvancedStage(p),
    flag_doctor_payment_pending:p=>patientIsAdvancedStage(p)&&!p.application?.doctorPaymentPaid,
};
  const providerFilter={
    provider_review:p=>p.status==='perfil_en_revision',
    provider_approved:p=>p.status==='aprobado',
    provider_active:p=>providerIsApproved(p),
    provider_rejected:p=>p.status==='rechazado',
    provider_correction:p=>p.status==='correccion_requerida'||(p.files||[]).some(d=>d.status==='correction_required'),
    provider_fiscal_pending:p=>String(p.status||'').includes('fiscal'),
    provider_docs_pending:p=>(p.files||[]).some(d=>d.status==='pending'||d.status==='correction_required'),
    provider_docs_approved:p=>(p.files||[]).some(d=>d.status==='approved'),
    provider_docs_rejected:p=>(p.files||[]).some(d=>d.status==='rejected'),
    provider_csf_pending:p=>(p.files||[]).some(d=>providerDocumentType(d)==='csf'&&['pending','correction_required','rejected'].includes(d.status)),
    provider_clabe_pending:p=>!p.fiscal?.clabe||String(p.status||'').includes('fiscal'),
    provider_cofepris_pending:p=>(p.files||[]).some(d=>String(d.type||'').toLowerCase().includes('cofepris')&&d.status!=='approved'),
    provider_powers_pending:p=>(p.files||[]).some(d=>String(d.type||'').toLowerCase().includes('poder')&&d.status!=='approved'),
    provider_sanitary_pending:p=>p.profile?.accountType==='Clínica u hospital'&&!p.clinicDocs?.responsibleName
  };
  const linkedProcedures=p=>providerProcedureLinks(p).filter(link=>link.status==='linked'&&providers.some(provider=>String(provider.id)===link.providerId));
  const linkedPatients=patients.filter(p=>linkedProcedures(p).length);
  const linkedFilters={provider_interested_patients:providerPatientInterested,provider_to_operate:patientIsAdvancedStage,provider_doctor_payment_pending:p=>patientIsAdvancedStage(p)&&!p.application?.doctorPaymentPaid};
  if(linkedFilters[metricKey])return linkedPatients.filter(linkedFilters[metricKey]).map(dashboardPatientSummary);
  if(['provider_assigned_procedures','provider_paid_procedures'].includes(metricKey))return linkedPatients.filter(p=>metricKey!=='provider_paid_procedures'||p.application?.doctorPaymentPaid).flatMap(p=>linkedProcedures(p).map(link=>({...dashboardPatientSummary(p),meta:`${p.id} · ${link.procedure} · ${providerDisplayName(link.provider)}`})));
  const docFilters={provider_docs_pending:d=>['pending','correction_required'].includes(d.status),provider_docs_approved:d=>d.status==='approved',provider_docs_rejected:d=>d.status==='rejected',provider_csf_pending:d=>providerDocumentType(d)==='csf'&&['pending','correction_required','rejected'].includes(d.status),provider_cofepris_pending:d=>String(d.type||'').toLowerCase().includes('cofepris')&&d.status!=='approved',provider_powers_pending:d=>String(d.type||'').toLowerCase().includes('poder')&&d.status!=='approved'};
  if(docFilters[metricKey])return providers.flatMap(p=>(p.files||[]).filter(docFilters[metricKey]).map(doc=>({...dashboardProviderSummary(p),meta:`${p.id} · ${providerFieldLabels[doc.type]||doc.type||'Documento'} · ${labelStatus(doc.status)}`})));
  if(patientFilter[metricKey])return patients.filter(patientFilter[metricKey]).map(dashboardPatientSummary);
  if(providerFilter[metricKey])return providers.filter(providerFilter[metricKey]).map(dashboardProviderSummary);
  return [];
}
function openDashboardMetricDetail(metricKey,metricLabel,source){
  const records=dashboardMetricRecords(metricKey);
  const period=`${dashboardFilters?.from||''} a ${dashboardFilters?.visibleTo||dashboardFilters?.to||''}`;
  const body=records.length?records.map(r=>`
    <div class="dashboard-detail-item">
      <div>
        <strong>${pzEsc(r.title)}</strong>
        <span>${pzEsc(r.meta)}</span>
      </div>
      <button class="btn btn-sm btn-secondary" onclick="openDashboardRecord('${r.kind}','${r.id}')">Abrir detalle</button>
    </div>`).join(''):`<div class="dashboard-empty">No hay registros para esta métrica en el periodo seleccionado.</div>`;
  modal(`<div class="modal-head"><div><h3>${metricLabel}</h3><p>Periodo: ${period} · ${records.length} registro${records.length===1?'':'s'}</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body"><div class="dashboard-detail-list">${body}</div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cerrar</button></div>`);
}
function openDashboardRecord(kind,id){
  closeModal();
  if(kind==='patient'){
    if(!(db.patients||[]).some(p=>p.id===id))return false;
    setView('patients');
    openPatientRequestDetail(id);
    return true;
  }
  if(kind==='provider')return openProviderProfile(id);
  return false;
}
function dashboardChartMax(rows){
  return Math.max(1,...rows.map(x=>Number(x.value||0)));
}
function dashboardTrendData(patients){
  patients=patients||[];
  return [
    {label:'Creadas',value:patients.length},
    {label:'Aprobadas',value:patients.filter(p=>['offer_accepted','contract_pending_signature','contract_signed'].includes(currentPatientStage(p))).length},
    {label:'Rechazadas',value:patients.filter(p=>['rejected','rejected_can_reapply','rejected_blocked','offer_rejected_by_client'].includes(currentPatientStage(p))).length}
  ];
}
function dashboardFunnelData(patients){
  patients=patients||[];
  const total=patients.length||0;
  return [
    {label:'Solicitud creada',value:total},
    {label:'En evaluación',value:patients.filter(p=>currentPatientStage(p)==='in_review').length},
    {label:'Con corrección pendiente',value:patients.filter(p=>currentPatientStage(p)==='correction_pending').length},
    {label:'Oferta enviada',value:patients.filter(p=>currentPatientStage(p)==='offer_sent').length},
    {label:'Oferta aceptada',value:patients.filter(p=>currentPatientStage(p)==='offer_accepted').length},
    {label:'Contrato firmado',value:patients.filter(p=>currentPatientStage(p)==='contract_signed').length},
    {label:'Lista para operar',value:patients.filter(p=>currentPatientStage(p)==='contract_signed'&&(p.application?.initialPaymentRequired!==true||p.application?.initialPaymentPaid)).length}
  ].map(x=>({...x,percent:total?Math.round((x.value/total)*100):0}));
}
function providerDisplayName(provider){
  const profile=provider.profile||{},clinic=/cl[ií]nica|hospital/i.test(profile.accountType||'')||!!profile.establishmentType;return [clinic?'':profile.prefix,profile.name].filter(Boolean).join(' ')||provider.id;
}
function providerProcedureLinks(patient){
  const a=getProcedureSource(patient),rawRows=Array.isArray(a.procedureProviders)?a.procedureProviders:Array.isArray(a.procedureProviders?.procedures)?a.procedureProviders.procedures:[];
  const procedures=Array.isArray(a.procedures)&&a.procedures.length?a.procedures:rawRows.length?rawRows.map(r=>r.procedure||r.procedureName||r.name):a.procedure?[a.procedure]:[];
  const ids=a.procedureProviderIds||a.procedureDoctorIds||{},assignments=a.procedureProviderAssignments||{};
  const mainId=String(a.doctorId||a.providerId||'').trim();
  return procedures.map((value,index)=>{
    const procedure=typeof value==='object'?(value.procedure||value.name||'Sin procedimiento'):String(value||'Sin procedimiento');
    const matches=rawRows.filter(r=>String(r.procedure||r.procedureName||r.name||'')===procedure);
    const row=matches.length===1?matches[0]:!matches.length&&rawRows[index]&&!rawRows[index].procedure&&!rawRows[index].procedureName?rawRows[index]:{};
    const assignment=assignments[procedure],assignedObject=assignment&&typeof assignment==='object'?assignment:{};
    const directId=row.providerId||row.doctorId||assignedObject.providerId||assignedObject.doctorId||ids[procedure]||(typeof assignment==='string'&&(db.providers||[]).some(p=>String(p.id)===assignment)?assignment:'');
    const hasSpecific=matches.length>0||!!assignment||!!ids[procedure];
    const sameMain=row.useMainProvider===true||['same','same_provider','main','use_main'].includes(a.procedureProviderMode||a.providerAssignmentMode||'');
    const providerId=String(directId||((sameMain||!hasSpecific)?mainId:'')).trim();
    const candidates=providerId?(db.providers||[]).filter(p=>String(p.id)===providerId):[];
    const status=matches.length>1?'ambiguous_procedure':!providerId?'missing_id':candidates.length===1?'linked':candidates.length>1?'ambiguous_id':'unknown_id';
    return {procedure,index,providerId,status,provider:status==='linked'?candidates[0]:null};
  });
}
function providerLinkedProcedures(provider,patient){
  return providerProcedureLinks(patient).filter(link=>link.status==='linked'&&link.providerId===String(provider.id));
}
function providerMatchesPatient(provider,patient){return providerLinkedProcedures(provider,patient).length>0;}
function providerPatientInterested(patient){return !patientHasPulzzoRejection(patient)&&!patientIsAdvancedStage(patient)&&currentPatientStage(patient)!=='offer_rejected_by_client';}
function providerLinkNotice(patient){
  const unresolved=providerProcedureLinks(patient).filter(link=>link.status!=='linked');
  return unresolved.length?`<p class="patient-profile-copy">${unresolved.length} vínculo${unresolved.length===1?'':'s'} de directorio pendiente${unresolved.length===1?'':'s'} de conciliar. Falta un ID válido y único por procedimiento; los nombres no generan asociaciones automáticas.</p>`:'';
}
function providerDistributionData(providers,patients){
  providers=providers||[];patients=patients||[];
  const search=normalizeSearchText(providerChartFilters.search||''),type=providerChartFilters.type||'all',metric=providerChartFilters.metric||'interested';
  let rows=providers.filter(p=>{
    const name=normalizeSearchText(providerDisplayName(p)),account=normalizeSearchText(p.profile?.accountType||'');
    return (!search||name.includes(search))&&(type==='all'||type==='doctor'&&account.includes('doctor')||type==='clinic'&&(account.includes('clinica')||account.includes('hospital')));
  }).map(provider=>{
    const linked=patients.filter(patient=>providerMatchesPatient(provider,patient));
    let value=0;
    if(metric==='interested')value=linked.filter(providerPatientInterested).length;
    if(metric==='to_operate')value=linked.filter(patientIsAdvancedStage).length;
    if(metric==='assigned_procedures')value=linked.reduce((sum,p)=>sum+providerLinkedProcedures(provider,p).length,0);
    if(metric==='paid_procedures')value=linked.filter(p=>p.application?.doctorPaymentPaid).reduce((sum,p)=>sum+providerLinkedProcedures(provider,p).length,0);
    if(metric==='doctor_payment_pending')value=linked.filter(p=>patientIsAdvancedStage(p)&&!p.application?.doctorPaymentPaid).length;
    return {provider,value,name:providerDisplayName(provider),type:provider.profile?.accountType||'Médico / clínica'};
  }).sort((a,b)=>b.value-a.value);
  return search?rows:rows.slice(0,10);
}
function renderSimpleBars(rows,accent='aqua'){
  const max=dashboardChartMax(rows);
  return `<div class="chart-bars">${rows.map(r=>`<div class="chart-bar-row">
    <div class="chart-bar-label">${r.label}</div>
    <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${Math.max(4,Math.round((Number(r.value||0)/max)*100))}%"></div></div>
    <div class="chart-bar-value">${r.value}</div>
  </div>`).join('')}</div>`;
}
function renderFunnel(rows){
  const max=dashboardChartMax(rows);
  return `<div class="chart-bars">${rows.map(r=>`<div class="funnel-row">
    <div class="chart-bar-label">${r.label}</div>
    <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${Math.max(4,Math.round((Number(r.value||0)/max)*100))}%"></div></div>
    <div class="funnel-percent">${r.value} · ${r.percent}%</div>
  </div>`).join('')}</div>`;
}
function updateProviderChartFilter(key,value){
  providerChartFilters[key]=value;
  renderProviderChartOnly();
}
function openProviderFromChart(providerId){
  if(!requireCapability('viewProviders'))return false;
  openProviderProfile(providerId);
}
function renderProviderDistributionChartContent(providers,patients){
  const rows=providerDistributionData(providers,patients);
  const search=String(providerChartFilters.search||'').trim();
  const note=search?`Mostrando resultados para “${search}”.`:'Mostrando Top 10 por métrica seleccionada.';
  const max=Math.max(1,...rows.map(r=>r.value));
  const body=rows.length?`<div class="chart-bars">${rows.map(r=>`<div class="chart-bar-row chart-provider-row">
    <div class="chart-bar-label"><strong>${pzEsc(r.name)}</strong><span style="display:block;color:var(--muted);font-size:11px;margin-top:2px">${pzEsc(r.type)}</span></div>
    <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${Math.max(0,Math.round((r.value/max)*100))}%"></div></div>
    <div class="chart-bar-value">${r.value}</div>
    <button class="dashboard-metric-view" onclick="openProviderFromChart('${r.provider.id}')">Ver detalle</button>
  </div>`).join('')}</div>`:`<div class="chart-empty">No hay médicos o clínicas para este filtro.</div>`;
  return `<div class="chart-legend"><span><i></i>Red médica</span></div><p class="provider-chart-note">${escapeHtml(note)} Solo asociaciones por ID. ${(patients||[]).reduce((sum,p)=>sum+providerProcedureLinks(p).filter(link=>link.status!=='linked').length,0)} vínculos por procedimiento pendientes de conciliar.</p>${body}`;
}

function renderProviderChartOnly(){
  const container=document.getElementById('providerDistributionChartBody');
  if(!container)return;
  const patients=dashboardFilteredPatients();
  const providers=dashboardFilteredProviders();
  container.innerHTML=renderProviderDistributionChartContent(providers,patients);
}
function renderProviderDistributionChart(providers,patients){
  const metrics=[
    ['interested','Pacientes interesados'],
    ['to_operate','Pacientes por operar'],
    ['assigned_procedures','Procedimientos con doctor asignado'],
    ['paid_procedures','Procedimientos pagados'],
    ['doctor_payment_pending','Pago a doctor pendiente']
  ];
  return `<section class="chart-card chart-card-wide provider-chart">
    <div class="chart-card-head"><div><h3>Distribución por doctor / clínica</h3><p>Médicos y clínicas por nombre, tipo y métrica seleccionada.</p></div></div>
    <div class="chart-body">
      <div class="chart-provider-controls">
        <div><label>Buscar doctor o clínica</label><input value="${providerChartFilters.search||''}" oninput="updateProviderChartFilter('search',this.value)" placeholder="Buscar doctor o clínica"></div>
        <div><label>Tipo</label><select onchange="updateProviderChartFilter('type',this.value)">
          <option value="all" ${providerChartFilters.type==='all'?'selected':''}>Todos</option>
          <option value="doctor" ${providerChartFilters.type==='doctor'?'selected':''}>Doctor independiente</option>
          <option value="clinic" ${providerChartFilters.type==='clinic'?'selected':''}>Clínica / hospital</option>
        </select></div>
        <div><label>Métrica</label><select onchange="updateProviderChartFilter('metric',this.value)">
          ${metrics.map(m=>`<option value="${m[0]}" ${providerChartFilters.metric===m[0]?'selected':''}>${m[1]}</option>`).join('')}
        </select></div>
      </div>
      <div id="providerDistributionChartBody">${renderProviderDistributionChartContent(providers,patients)}</div>
    </div>
  </section>`;
}

function renderDashboardCharts(patients,providers){
  const view=dashboardFilters.view||'general';
  if(view==='operation')return '';
  const showPatient=view==='general'||view==='patients';
  const showProvider=view==='general'||view==='providers';
  const trend=dashboardTrendData(patients);
  const funnel=dashboardFunnelData(patients);
  return `<section class="dashboard-charts">
    <div class="dashboard-block-head">
      <div><h3>Tendencias operativas</h3><p>Visualización simulada del comportamiento operativo en el periodo seleccionado.</p></div>
    </div>
    <div class="dashboard-charts-grid">
      ${showPatient?`<section class="chart-card">
        <div class="chart-card-head"><div><h3>Evolución de solicitudes</h3><p>Creadas, aprobadas y rechazadas.</p></div></div>
        <div class="chart-body"><div class="chart-legend"><span><i></i>Pacientes</span></div>${renderSimpleBars(trend)}</div>
      </section>
      <section class="chart-card">
        <div class="chart-card-head"><div><h3>Embudo de pacientes</h3><p>Conversión desde solicitud hasta operación.</p></div></div>
        <div class="chart-body">${renderFunnel(funnel)}</div>
      </section>`:''}
      ${showProvider?renderProviderDistributionChart(providers,patients):''}
    </div>
  </section>`;
}


function dashboardPct(num,den){
  if(!den)return '0%';
  return Math.round((num/den)*100)+'%';
}
function dashboardConversionRows(patients){
  patients=patients||[];
  const sent=patients.filter(p=>['offer_sent','offer_accepted','contract_pending_signature','contract_signed'].includes(currentPatientStage(p))).length;
  const accepted=patients.filter(p=>['offer_accepted','contract_pending_signature','contract_signed'].includes(currentPatientStage(p))).length;
  const contractPending=patients.filter(p=>currentPatientStage(p)==='contract_pending_signature').length;
  const contractSigned=patients.filter(p=>currentPatientStage(p)==='contract_signed').length;
  return [
    ['Oferta enviada → aceptada',dashboardPct(accepted,sent)],
    ['Aceptada → contrato pendiente',dashboardPct(contractPending,accepted)],
    ['Contrato pendiente → firmado',dashboardPct(contractSigned,contractPending)]
  ];
}
function dashboardSlaRows(patients){
  patients=patients||[];
  const unresolvedCorrections=patients.filter(p=>currentPatientStage(p)==='correction_pending').length;
  const withoutReview=patients.filter(p=>['in_review','correction_pending'].includes(currentPatientStage(p))).length;
  return [
    ['Tiempo prom. en evaluación','18h'],
    ['Casos > 24h sin revisión',withoutReview],
    ['Correcciones sin resolver',unresolvedCorrections]
  ];
}

function dashboardSlaHours(patient,index){
  const hours=[31,28,26,24,22];
  return hours[index%hours.length];
}
function dashboardStageLabel(stage){
  return {
    in_review:'En evaluación',
    correction_pending:'Corrección pendiente',
    offer_sent:'Oferta enviada',
    offer_accepted:'Oferta aceptada',
    contract_pending_signature:'Contrato pendiente de firma',
    contract_signed:'Contrato firmado',
    rejected:'No aprobada por Pulzzo',
    rejected_can_reapply:'No aprobada por Pulzzo',
    rejected_blocked:'No aprobada definitivamente',
    offer_rejected_by_client:'Oferta rechazada por cliente',
    rechazada:'Rechazada',
    created:'Solicitud creada'
  }[stage]||stage;
}
function dashboardSlaRecords(type){
  const patients=dashboardFilteredPatients();
  let rows=[];
  if(type==='overdue_review'){
    rows=patients.filter(p=>['in_review','correction_pending'].includes(currentPatientStage(p)));
  }else if(type==='unresolved_corrections'){
    rows=patients.filter(p=>currentPatientStage(p)==='correction_pending');
  }
  return rows.map((p,index)=>({
    id:p.id,
    title:p.patient?.fullName||p.id,
    stage:dashboardStageLabel(currentPatientStage(p)),
    owner:'Operaciones',
    hours:dashboardSlaHours(p,index),
    suffix:currentPatientStage(p)==='correction_pending'?'sin resolver':'sin revisión'
  }));
}
function openDashboardSlaModal(type){
  const title=type==='unresolved_corrections'?'Correcciones sin resolver':'Casos > 24h sin revisión';
  const empty=type==='unresolved_corrections'?'No hay correcciones pendientes en el periodo seleccionado.':'No hay casos fuera de SLA en el periodo seleccionado.';
  const records=dashboardSlaRecords(type);
  const body=records.length?`<div class="sla-modal-list">${records.map(r=>`<div class="sla-modal-item">
    <div><strong>${pzEsc(r.title)}</strong><span class="sla-modal-meta">${pzEsc(r.stage)} · Responsable: ${pzEsc(r.owner)} · ${r.hours}h ${r.suffix}</span></div>
    <button class="btn btn-sm btn-secondary" onclick="openDashboardRecord('patient','${r.id}')">Ver paciente</button>
  </div>`).join('')}</div>`:`<div class="dashboard-empty">${empty}</div>`;
  modal(`<div class="modal-head"><div><h3>${title}</h3><p>Periodo: ${formatLocalDateMX(dashboardFilters.from)} a ${formatLocalDateMX(dashboardFilters.visibleTo||dashboardFilters.to)}</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body">${body}</div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cerrar</button></div>`);
}

function renderDashboardInsights(patients){
  const conversion=dashboardConversionRows(patients);
  const sla=dashboardSlaRows(patients);
  const pctNumber=(value)=>Number(String(value).replace('%',''))||0;
  const actionFor=(label)=>{
    if(label==='Casos > 24h sin revisión')return `<button class="insight-inline-action" onclick="openDashboardSlaModal('overdue_review')">Ver</button>`;
    if(label==='Correcciones sin resolver')return `<button class="insight-inline-action" onclick="openDashboardSlaModal('unresolved_corrections')">Ver</button>`;
    return '';
  };
  return `<section class="dashboard-insights-grid">
    <div class="insight-card">
      <div class="insight-card-head"><h3>Conversión operativa</h3><p>Lectura rápida de avance entre etapas críticas.</p></div>
      <div class="insight-compact-list">
        ${conversion.map(r=>`<div class="insight-compact-row">
          <div class="insight-compact-head">
            <span class="insight-compact-label">${r[0]}</span>
            <strong class="insight-compact-value">${r[1]}</strong>
          </div>
          <div class="insight-progress-track"><div class="insight-progress-fill" style="width:${Math.max(3,pctNumber(r[1]))}%"></div></div>
        </div>`).join('')}
      </div>
    </div>
    <div class="insight-card">
      <div class="insight-card-head"><h3>Tiempo objetivo de atención</h3><p>Seguimiento simulado de atención y revisión.</p></div>
      <div class="insight-compact-list">
        ${sla.map(r=>`<div class="insight-sla-row">
          <span class="insight-compact-label">${r[0]}</span>
          <strong class="insight-compact-value">${r[1]}</strong>
          ${actionFor(r[0])}
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}
function dashboardOwnerForAlert(item){
  const txt=String(item.meta||item.text||item.title||'').toLowerCase();
  if(item.kind==='provider'||item.group==='providers'||txt.includes('doctor')||txt.includes('clínica')||txt.includes('clinica')||txt.includes('fiscal')||txt.includes('csf')||txt.includes('clabe')||txt.includes('pago a doctor'))return 'Provider Ops';
  if(txt.includes('buró')||txt.includes('buro')||txt.includes('rechaz')||txt.includes('bloque'))return 'Riesgo';
  if(txt.includes('oferta')||txt.includes('contrato')||txt.includes('pago inicial'))return 'Riesgo / Crédito';
  return 'Operaciones';
}
function dashboardOpenPriority(kind,id){
  return openDashboardRecord(kind,id||(kind==='provider'?selectedProviderId:selectedPatientId));
}
function dashboardEventDateLabel(value){
 const text=String(value||'');
 if(/^\d{4}-\d{2}-\d{2}$/.test(text))return formatLocalDateMX(text);
 if(/^\d{4}-\d{2}-\d{2}T/.test(text)){
  const date=new Date(text);if(!Number.isNaN(date.getTime()))return new Intl.DateTimeFormat('es-MX',{timeZone:'America/Mexico_City',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);
 }
 return text;
}
function dashboardRecentActivity(patients,providers){
  return [...(patients||[]).flatMap(p=>entityHistoryEvents(p).map(e=>({...e,owner:p.patient?.fullName||p.id}))),
    ...(providers||[]).flatMap(p=>entityHistoryEvents(p).map(e=>({...e,owner:providerDisplayName(p)})))]
    .sort((a,b)=>operationalEventTime(b)-operationalEventTime(a)).slice(0,5)
    .map(e=>({title:e.action||e.title||e.type||'Evento registrado',meta:[e.owner,e.comment||e.text||e.description,e.role||e.user,dashboardEventDateLabel(e.createdAt||e.at||e.date)].filter(Boolean).join(' · ')}));
}
function renderDashboard(){
  if(!requireCapability('viewDashboard'))return false;
  const patients=dashboardFilteredPatients();
  const providers=dashboardFilteredProviders();
  const audit=dashboardFilteredAudit();
  const fin=dashboardFinancials(patients);
  const view=dashboardFilters.view;
  const metricRows=(rows,source='patients')=>rows.map(r=>`<div class="metric-row"><span>${r[0]}</span><span class="metric-value-actions"><strong>${r[1]}</strong><button class="dashboard-metric-view" type="button" onclick="openDashboardMetricDetail('${r[2]||''}','${r[0].replace(/'/g,'&#39;')}', '${source}')">Ver</button></span></div>`).join('');
  const metricGroups=(groups,source)=>groups.map(g=>`<div class="metric-group"><span class="metric-group-title">${g.title}</span>${metricRows(g.rows,source)}</div>`).join('');
  const financialCards=[
    ['Monto solicitado',fmtMoney(fin.requested),'Total del periodo','requested'],
    ['Monto aprobado',fmtMoney(fin.approved),'Ofertas creadas','approved'],
    ['Monto en proceso',fmtMoney(fin.inProcess),'Solicitudes en proceso','inProcess'],
    ['Monto rechazado',fmtMoney(fin.rejected),'No viable / bloqueado','rejected'],
    ['Monto aceptado',fmtMoney(fin.accepted),'Cliente aceptó','accepted'],
    ['Monto pendiente pago doctor',fmtMoney(fin.doctorPaymentPendingAmount||0)+(fin.doctorPaymentUnresolvedCount?' + '+fin.doctorPaymentUnresolvedCount+' por conciliar':''),'Por operar','doctorPaymentPendingAmount']
  ];
  const urgent=dashboardUrgentItems(patients,providers);
  const logs=`<div class="activity-list">${dashboardRecentActivity(patients,providers).map(a=>`<div class="activity-card"><strong>${escapeHtml(a.title)}</strong><span>${escapeHtml(a.meta)}</span></div>`).join('')}</div>`;
  const periodLabels={today:'Hoy',week:'Semana',month:'Mes',year:'Año',custom:'Personalizado'};

  $('#dashboard').innerHTML=`<div class="workflow-secondary"><button class="btn btn-secondary" onclick="setView('history')">${backofficeNavIcon('history')}Historial operativo</button></div>

    <div class="dashboard-toolbar">
      <div>
        <div class="period-tabs">
          ${[
            ['today','Hoy'],['week','Semana'],['month','Mes'],['year','Año'],['custom','Personalizado']
          ].map(x=>`<button class="period-btn ${dashboardFilters.period===x[0]?'active':''}" type="button" onclick="setDashboardPeriod('${x[0]}')">${x[1]}</button>`).join('')}
        </div>
        <div class="dashboard-period-note">Fechas de Ciudad de México. Registros sin fecha quedan fuera del periodo. Periodo seleccionado: ${periodLabels[dashboardFilters.period]||'Personalizado'} · ${formatLocalDateMX(dashboardFilters.from)} a ${formatLocalDateMX(dashboardFilters.visibleTo||dashboardLastVisibleDay(dashboardFilters.to))}</div>
      </div>
      <div class="dashboard-filter-right">
        <div class="dashboard-filter-field"><label>Desde</label><input type="date" value="${dashboardFilters.from}" onchange="updateDashboardDate('from',this.value)"></div>
        <div class="dashboard-filter-field"><label>Hasta</label><input type="date" value="${dashboardFilters.visibleTo}" onchange="updateDashboardDate('to',this.value)"></div>
        <div class="dashboard-filter-field dashboard-view-field"><label>Vista</label><select onchange="updateDashboardView(this.value)">
          <option value="general" ${view==='general'?'selected':''}>General</option>
          <option value="patients" ${view==='patients'?'selected':''}>Pacientes</option>
          <option value="providers" ${view==='providers'?'selected':''}>Doctores y clínicas</option>
          <option value="operation" ${view==='operation'?'selected':''}>Operación</option>
        </select></div>
      </div>
    </div>

    <section class="dashboard-block ${view==='providers'||view==='operation'?'dashboard-hidden':''}">
      <div class="dashboard-block-head">
        <div><h3>Resumen financiero</h3><p>Montos simulados por periodo seleccionado.</p></div>
      </div>
      <div class="financial-grid">${financialCards.map(x=>`<div class="kpi" data-kpi="${x[3]}"><small>${x[0]}</small><strong>${x[1]}</strong><span>${x[2]}</span>${can('viewPatients')?`<button class="dashboard-metric-view" type="button" data-dashboard-financial="${x[3]}" onclick="openDashboardFinancialDetail('${x[3]}')">Ver</button>`:''}</div>`).join('')}</div>
    </section>

    ${renderDashboardCharts(patients,providers)}

    ${renderDashboardInsights(patients)}

    <div class="grid-2 dashboard-block ${view==='operation'?'dashboard-hidden':''}">
      <section class="metric-card ${view==='providers'?'dashboard-hidden':''}">
        <div class="metric-card-head"><div><h3>Pacientes</h3><p>Estados, ofertas, Buró y documentos.</p></div></div>
        <div class="metric-list">${metricGroups(dashboardPatientMetricGroups ? dashboardPatientMetricGroups(patients) : dashboardPatientMetricGroupsFallback(),'patients')}</div>
      </section>
      <section class="metric-card provider-metrics ${view==='patients'?'dashboard-hidden':''}">
        <div class="metric-card-head"><div><h3>Doctores y clínicas</h3><p>Perfiles, fiscal/banco, documentos y operación médica.</p></div></div>
        <div class="metric-list">${metricGroups(dashboardProviderMetricGroups ? dashboardProviderMetricGroups(providers,patients) : dashboardProviderMetricGroupsFallback(),'providers')}</div>
      </section>
    </div>

    <div class="grid-2 dashboard-block">
      <section class="card">
        <div class="card-head">
          <h3>Prioridad operativa</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm btn-secondary" onclick="setView('corrections')">Ver correcciones</button>
            <button class="btn btn-sm btn-secondary" onclick="setView('documents')">Ver documentos</button>
          </div>
        </div>
        <div class="card-body"><div class="priority-list">${urgent.map(i=>`<div class="priority-item"><span class="priority-dot ${i.kind==='provider'?'provider-dot':''}"></span><div><div class="priority-title">${pzEsc(i.title)}</div><div class="priority-meta">${pzEsc(i.meta)}</div><span class="priority-owner">Responsable: ${dashboardOwnerForAlert(i)}</span></div><button class="priority-action ${i.kind==='provider'?'provider-action':''}" onclick="dashboardOpenPriority('${i.kind}','${i.id}')">Ver</button></div>`).join('')||'<div class="muted">Sin prioridades para este filtro.</div>'}</div></div>
      </section>
      <section class="card">
        <div class="card-head">
          <h3>Actividad reciente</h3>
          <button class="btn btn-sm btn-secondary" onclick="setView('history')">Ver historial</button>
        </div>
        <div class="card-body"><div class="activity-log-list">${logs}</div></div>
      </section>
    </div>`;
}
function alerts(){let arr=[];db.patients.forEach(p=>{p.documents.filter(d=>['rejected','correction_required'].includes(d.status)).forEach(d=>arr.push(`<div class="alert"><span class="alert-dot"></span><div><strong>${escapeHtml(p.patient.fullName)}: ${escapeHtml(d.type)}</strong><p>${labelStatus(d.status)} · ${escapeHtml(d.rejectionReason||'Requiere revisión')}</p></div></div>`))});db.providers.forEach(p=>{p.files.filter(d=>['pending','correction_required'].includes(d.status)).slice(0,2).forEach(d=>arr.push(`<div class="alert"><span class="alert-dot"></span><div><strong>${escapeHtml(p.profile.prefix)} ${escapeHtml(p.profile.name)}: ${escapeHtml(d.type)}</strong><p>${labelStatus(d.status)} · </p></div></div>`))});return arr.slice(0,8)}

const PATIENT_REQUESTS_PAGE_SIZE=20;
function openPatientRequestDetail(id){
  if(!requireCapability('viewPatients'))return false;
  patientPersonalEditMode=false;
  patientReferencesEditMode=false;
  selectedPatientId=id;
  patientRequestMode='detail';
  patientTab='resumen';
  renderPatients();
}
function backToPatientRequests(){
  if(returnToCorrectionQueue()||returnToOperationalQueue())return;
  patientRequestMode='list';
  renderPatients();
}


function normalizeSearchText(value){
  return String(value||'')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/\s+/g,' ')
    .trim();
}
function normalizePhone(value){
  if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.normalizePhone)return PulzzoMoney.normalizePhone(value);
  if(value&&!/^[+\d\s().-]+$/.test(String(value))){const e=new Error('El teléfono sólo admite dígitos, espacios, paréntesis, guiones y prefijo +.');e.code='invalid_phone';throw e;}
  let digits=String(value||'').replace(/\D/g,'');
  if(digits.startsWith('00'))digits=digits.slice(2);
  if(digits.length===13&&digits.startsWith('521'))digits=digits.slice(3);
  else if(digits.length===12&&digits.startsWith('52'))digits=digits.slice(2);
  return digits;
}
function phoneSearchKey(value){
  if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.phoneSearchKey)return PulzzoMoney.phoneSearchKey(value);
  try{return normalizePhone(value);}catch(error){return '';}
}
function patientRequestSearchText(p){
  const app=p.application||{};
  const patient=p.patient||{};
  const assignments=app.procedureProviderAssignments||{};
  const providerContacts=app.procedureProviderContacts||{};
  const procedureCosts=app.procedureCosts||{};
  const procedures=Array.isArray(app.procedures)?app.procedures:[];
  const procedureProviders=Array.isArray(app.procedureProviders)?app.procedureProviders:[];
  const references=Array.isArray(p.references)?p.references:[];
  const providerRows=procedureProviders.flatMap(row=>[
    row.procedure,row.provider,row.name,row.phone,row.whatsapp,row.type,row.cost
  ]);
  const referenceRows=references.flatMap(r=>[r.fullName,r.phone,r.whatsapp,r.relationship,r.relationshipOther]);
  return normalizeSearchText([
    patient.fullName,
    patient.name,
    patient.borrowerName,
    patient.patientName,
    patient.phone,
    patient.telefono,
    patient.mobile,
    patient.whatsapp,
    patient.email,
    patient.correo,
    patient.rfc,
    patient.curp,
    patient.address,
    p.id,
    p.applicationDate,
    app.id,
    app.applicationId,
    app.borrowerName,
    app.patientName,
    app.patientRelationship,
    app.relationship,
    app.procedure,
    app.specialty,
    app.specialties,
    app.when,
    app.doctorSource,
    app.doctorPrefix,
    app.doctorName,
    app.providerName,
    app.clinicName,
    app.hospitalName,
    app.surgicalCenterName,
    app.centroQuirurgico,
    app.centerName,
    app.doctorWhatsApp,
    app.doctorPhone,
    app.providerPhone,
    app.providerWhatsApp,
    app.doctorState,
    ...procedures,
    ...Object.keys(assignments),
    ...Object.values(assignments),
    ...Object.keys(providerContacts),
    ...Object.values(providerContacts),
    ...Object.keys(procedureCosts),
    ...Object.values(procedureCosts),
    ...providerRows,
    ...referenceRows,
    p.offer?.status,
    p.offer?.providerName,
    p.offer?.procedureName,
    p.offer?.providerPhone
  ].flat(Infinity).filter(Boolean).join(' '));
}
function patientRequestPhoneText(p){
  const app=p.application||{};
  const patient=p.patient||{};
  const providerContacts=app.procedureProviderContacts||{};
  const procedureProviders=Array.isArray(app.procedureProviders)?app.procedureProviders:[];
  const references=Array.isArray(p.references)?p.references:[];
  const values=[
    patient.phone, patient.telefono, patient.mobile, patient.whatsapp, patient.celular,
    app.phone, app.telefono, app.mobile, app.whatsapp, app.patientPhone, app.patientWhatsapp,
    app.borrowerPhone, app.borrowerWhatsapp, app.doctorWhatsApp, app.doctorPhone,
    app.providerPhone, app.providerWhatsApp, app.providerWhatsapp,
    p.offer?.providerPhone,
    ...Object.values(providerContacts),
    ...procedureProviders.flatMap(row=>[row.phone,row.whatsapp,row.providerPhone,row.providerWhatsapp]),
    ...references.flatMap(r=>[r.phone,r.whatsapp,r.mobile])
  ];
  return values.map(phoneSearchKey).filter(Boolean).join(' ');
}

function patientRequestStageGroup(p){
  const stage=currentPatientStage(p);
  if(['created','in_review','correction_pending','approved_for_offer'].includes(stage))return 'solicitud';
  if((p.documents||[]).some(d=>d.status!=='approved'))return 'documentos';
  if(p.application?.requiresBureauNip)return 'buro';
  if(['offer_sent','offer_accepted','offer_rejected_by_client'].includes(stage))return 'oferta';
  if(['contract_pending_signature','contract_signed'].includes(stage))return 'contrato';
  if(p.application?.initialPaymentRequired&&!p.application?.initialPaymentPaid)return 'pago_inicial';
  if(p.application?.doctorPaymentPending||(patientIsAdvancedStage(p)&&!p.application?.doctorPaymentPaid))return 'pago_doctor';
  if(['rejected'].includes(stage))return 'cerrada';
  return 'solicitud';
}
function patientRequestStatusOptions(){
  return [
    ['','Todos los estatus'],
    ['in_review','En revisión'],
    ['correction_pending','Corrección pendiente'],
    ['approved_for_offer','Aprobada para oferta'],
    ['offer_sent','Oferta enviada'],
    ['offer_accepted','Oferta aceptada'],
    ['offer_rejected_by_client','Oferta rechazada por cliente'],
    ['contract_pending_signature','Contrato pendiente de firma'],
    ['contract_signed','Contrato firmado'],
    ['rejected_can_reapply','No aprobada por Pulzzo'],
    ['rejected_blocked','No aprobada definitivamente'],
    ['rejected','No aprobada por Pulzzo']
  ];
}
function patientRequestStageOptions(){
  return [
    ['','Todas las etapas'],
    ['solicitud','Solicitud'],
    ['documentos','Documentos'],
    ['buro','Buró'],
    ['oferta','Oferta'],
    ['contrato','Contrato'],
    ['pago_inicial','Pago inicial'],
    ['pago_doctor','Pago a doctor'],
    ['cerrada','Cerrada / rechazada']
  ];
}
function patientRequestNormalizedStatus(p){
  const app=p.application||{};
  const raw=normalizeSearchText(app.applicationStatus||'');
  const stage=currentPatientStage(p);
  if(raw==='aprobada_para_oferta'||raw==='approved_for_offer')return 'approved_for_offer';
  if(raw==='rejected_can_reapply')return 'rejected_can_reapply';
  if(raw==='rejected_blocked')return 'rejected_blocked';
  return stage||raw||'created';
}
function patientRequestMatchesStatus(p,status){
  if(!status)return true;
  const normalized=patientRequestNormalizedStatus(p);
  const stage=currentPatientStage(p);
  const raw=normalizeSearchText(p.application?.applicationStatus||'');
  if(status==='rejected')return ['rejected','rejected_can_reapply','rejected_blocked'].includes(normalized)||stage==='rejected'||raw.includes('rejected');
  return normalized===status||stage===status||raw===normalizeSearchText(status);
}
function setPatientRequestPage(page){
  patientRequestPage=Math.max(1,page);
  renderPatientList();
}
function resetPatientRequestPage(){
  patientRequestPage=1;
}
function clearPatientRequestFilters(){
  Object.keys(patientRequestFilters).forEach(id=>patientRequestFilters[id]='');
  ['pfName','pfStatus','pfStage','pfReapply','pfDateFrom','pfDateTo'].forEach(id=>{const el=$('#'+id);if(el)el.value='';});
  patientRequestPage=1;
  renderPatientList();
}
function patientRequestPagination(total){
  const pages=Math.max(1,Math.ceil(total/PATIENT_REQUESTS_PAGE_SIZE));
  patientRequestPage=Math.min(Math.max(1,patientRequestPage),pages);
  const start=total?((patientRequestPage-1)*PATIENT_REQUESTS_PAGE_SIZE)+1:0;
  const end=Math.min(total,patientRequestPage*PATIENT_REQUESTS_PAGE_SIZE);
  return {pages,start,end};
}

function renderPatients(){
  if(!requireCapability('viewPatients'))return false;
  if(patientRequestMode==='detail'){
    const p=db.patients.find(x=>x.id===selectedPatientId)||db.patients[0];
    if(p)selectedPatientId=p.id;
    const el=$('#patients');
    el.innerHTML=`<div class="patient-request-detail-view">
      <button class="patient-back-link" onclick="backToPatientRequests()">← ${correctionReturnContext?'Volver a correcciones':operationalReturnContext?.view==='portfolio'?'Volver a cartera':operationalReturnContext?.view==='offers'?'Volver a ofertas':operationalReturnContext?.view==='history'?'Volver al historial':['documents','corrections'].includes(operationalReturnContext?.view)?'Volver a revisión documental':'Volver a solicitudes'}</button>${correctionContextHtml('patient',selectedPatientId)}
      <div class="detail patient-detail-panel" id="patientDetail"></div>
    </div>`;
    renderPatientDetail();
    return;
  }

  const el=$('#patients');
  el.innerHTML=`${requestTabsHtml('patients')}<div class="patient-request-list-view">
    <div class="patient-request-list-card">
      <div class="patient-request-list-head">
        <div>
          <h2>Bandeja de solicitudes</h2>
          <p>Busca solicitudes por datos del paciente, estatus o etapa del proceso.</p>
        </div>
        <div class="patient-request-count-group"><span class="patient-request-count"><span class="patient-request-count-text">${db.patients.length} solicitudes</span></span>${typeof modoPruebasActivo==='function'&&modoPruebasActivo()&&can('approveCredit')?` <button type="button" class="btn btn-primary" id="modoPruebasNuevaSolicitudBtn" onclick="modoPruebasOpenNuevaSolicitud()">Nueva solicitud de prueba</button>`:''}</div>
      </div>
      <div class="tray patient-list-card">
        <div class="tray-head">
          <div><strong>Filtros</strong><p class="muted">Busca por nombre, teléfono, correo, RFC, CURP, ID, doctor, clínica, hospital o centro quirúrgico.</p></div>
          <div class="patient-request-filters">
            <div class="patient-filter-row patient-filter-row-search">
              <input id="pfName" class="patient-filter-search" aria-label="Buscar por paciente, contacto, ID, doctor, clínica u hospital" placeholder="Buscar por paciente, contacto, ID, doctor, clínica u hospital">
            </div>
            <div class="patient-filter-row patient-filter-row-selects">
              <select id="pfStatus" aria-label="Estado de la solicitud">${patientRequestStatusOptions().map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select>
              <select id="pfStage" aria-label="Etapa de la solicitud">${patientRequestStageOptions().map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select>
              <select id="pfReapply" aria-label="Reaplicación">
                <option value="">Reaplicación</option>
                <option value="allowed">Permitida</option>
                <option value="blocked">Bloqueada</option>
                <option value="none">No aplica</option>
              </select>
            </div>
            <div class="patient-filter-row patient-filter-row-dates">
              <label class="patient-date-filter"><span>Desde</span><input id="pfDateFrom" type="date"></label>
              <label class="patient-date-filter"><span>Hasta</span><input id="pfDateTo" type="date"></label>
              <button class="btn btn-secondary patient-filter-clear" onclick="clearPatientRequestFilters()">Limpiar</button>
            </div>
          </div>
        </div>
        <div class="list patient-list" id="patientList"></div>
        <div class="patient-request-pagination" id="patientPagination"></div>
      </div>
    </div>
  </div>`;
  ['pfName','pfStatus','pfStage','pfReapply','pfDateFrom','pfDateTo'].forEach(id=>{
    const el=$('#'+id);
    if(el){
      el.value=patientRequestFilters[id]||'';
      const update=()=>{patientRequestFilters[id]=el.value;patientRequestPage=1;renderPatientList();};
      el.oninput=update;el.onchange=update;
    }
  });
  renderPatientList();
}

function patientOfferPillClass(status){
  return operationalStatusPillClass(status,'offer');
}


function patientStatusLabel(status){
  return formatOperationalStatus(status,'application');
}
function patientContactLine(patient){
  const phone=patient?.phone||patient?.telefono||patient?.mobile||patient?.whatsapp||'Sin teléfono';
  const email=patient?.email||patient?.correo||'Sin correo';
  return `<strong>Contacto:</strong> ${pzEsc(pzPhone(phone))} · ${pzEsc(email)}`;
}
// v72.2 · Listas en tabla. Contacto con enlaces que solo abren la app del dispositivo
// (tel:, chat de WhatsApp, correo); no hay texto prellenado ni envío automático.
const PZ_WA_ICON='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="#25D366" d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2z"/><path fill="#fff" d="M9.2 7.3c-.2-.4-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.9 4.5 4 2.2.9 2.7.7 3.2.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3l-1.9-.9c-.3-.1-.5-.1-.7.1l-.8 1c-.1.2-.3.2-.6.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.3 0-.4.1-.5l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2z"/></svg>';
function pzContactNational(value){
  const d=String(value||'').replace(/\D/g,'');
  const n=d.length===13&&d.startsWith('521')?d.slice(3):d.length===12&&d.startsWith('52')?d.slice(2):d;
  return /^\d{10}$/.test(n)?n:'';
}
function pzContactCell(phone,email,emptyPhone,emptyEmail,waPhone){
  const shown=phone?pzPhone(phone):'';
  const n=pzContactNational(phone);
  const wa=pzContactNational(waPhone)||n;
  const phoneHtml=n
    ?`<span class="pz-contact-line"><a class="pz-contact-link pz-contact-tel" href="tel:+52${n}">${escapeHtml(shown)}</a><a class="pz-wa-link" href="https://wa.me/52${wa}" target="_blank" rel="noopener noreferrer" aria-label="Abrir chat de WhatsApp" title="Abrir chat de WhatsApp">${PZ_WA_ICON}</a></span>`
    :`<span class="pz-contact-line pz-contact-empty">${escapeHtml(shown||emptyPhone)}</span>`;
  const mail=String(email||'').trim();
  const emailHtml=/^[^\s@<>"'`]+@[^\s@<>"'`]+\.[^\s@<>"'`]+$/.test(mail)
    ?`<a class="pz-contact-link pz-contact-mail" href="mailto:${escapeAttr(mail)}">${escapeHtml(mail).replace('@','<wbr>@')}</a>`
    :`<span class="pz-contact-empty">${escapeHtml(mail||emptyEmail)}</span>`;
  return `<div class="pz-contact">${phoneHtml}${emailHtml}</div>`;
}
function pzTable(kind,headers,rows){
  const head=`<div class="pz-dt-head" role="row">${headers.map(h=>`<div class="pz-dt-th" role="columnheader">${h?escapeHtml(h):'<span class="pz-sr-only">Acción</span>'}</div>`).join('')}</div>`;
  return `<div class="pz-dt pz-dt--${kind}" role="table">${head}${rows.join('')}</div>`;
}
function pzRowHasLink(e){return !!(e&&e.target&&typeof e.target.closest==='function'&&e.target.closest('a[href]'));}


function patientProcedureProviderSummary(p){
  const app=p.application||{};
  const procedures=Array.isArray(app.procedures)&&app.procedures.length
    ? app.procedures
    : app.procedure
      ? [app.procedure]
      : [];

  const assignments=app.procedureProviderAssignments||{};
  const fallbackProvider=app.doctorName||app.providerName||app.clinicName||'Proveedor no asignado';

  const rows=procedures.map(proc=>({
    procedure:proc,
    provider:assignments[proc]||fallbackProvider
  }));

  const uniqueProviders=[...new Set(rows.map(r=>r.provider).filter(Boolean))];

  if(!rows.length){
    return {
      title:'Sin procedimiento',
      lines:['Proveedor no asignado'],
      hasMore:false
    };
  }

  if(rows.length===1){
    return {
      title:`${rows[0].procedure} · ${rows[0].provider}`,
      lines:[],
      hasMore:false
    };
  }

  const providerCount=uniqueProviders.length||1;
  return {
    title:`${rows.length} procedimientos · ${providerCount} proveedor${providerCount===1?'':'es'}`,
    lines:rows.slice(0,3).map(r=>`${r.procedure} · ${r.provider}`),
    hasMore:rows.length>3
  };
}


function statusPillClass(status){
  return operationalStatusPillClass(status,'application');
}


function patientRequestDateValue(p){
  return (
    p.application?.applicationSubmittedAt ||
    p.application?.submittedAt ||
    p.application?.applicationCreatedAt ||
    p.application?.createdAt ||
    p.application?.applicationDate ||
    p.application?.createdDate ||
    p.application?.submittedDate ||
    p.application?.requestDate ||
    p.applicationDate ||
    p.createdAt ||
    p.createdDate ||
    p.submittedAt ||
    ''
  );
}
function formatPatientRequestDate(p){
  const raw=patientRequestDateValue(p);
  if(!raw)return 'Sin fecha';
  const d=new Date(raw);
  if(Number.isNaN(d.getTime()))return String(raw);
  return d.toLocaleDateString('es-MX',{day:'2-digit',month:'2-digit',year:'numeric'});
}
function patientRequestDateForFilter(p){
  const raw=patientRequestDateValue(p);
  if(!raw)return null;
  const d=new Date(raw);
  if(Number.isNaN(d.getTime()))return null;
  d.setHours(0,0,0,0);
  return d;
}

function getFilteredPatientApplications(){
  const rawQuery=$('#pfName')?.value??patientRequestFilters.pfName;
  const q=normalizeSearchText(rawQuery);
  const phoneQuery=phoneSearchKey(rawQuery);
  const st=$('#pfStatus')?.value??patientRequestFilters.pfStatus;
  const stageFilter=$('#pfStage')?.value??patientRequestFilters.pfStage;
  const re=$('#pfReapply')?.value??patientRequestFilters.pfReapply;
  const dateFrom=$('#pfDateFrom')?.value??patientRequestFilters.pfDateFrom;
  const dateTo=$('#pfDateTo')?.value??patientRequestFilters.pfDateTo;

  return (db.patients||[]).filter(p=>{
    const matchesText=!q||patientRequestSearchText(p).includes(q);
    const matchesPhone=!!phoneQuery&&patientRequestPhoneText(p).includes(phoneQuery);
    const matchesSearch=!q||matchesText||matchesPhone;
    const matchesStatus=patientRequestMatchesStatus(p,st);
    const matchesStage=!stageFilter||patientRequestStageGroup(p)===stageFilter;
    const app=p.application||{};
    const matchesReapply=!re||
      (re==='allowed'?!!app.reapplyAllowed:
       re==='blocked'?!!app.reapplyBlocked:
       re==='none'?!app.reapplyAllowed&&!app.reapplyBlocked:true);

    let matchesDate=true;
    const requestDate=patientRequestDateForFilter(p);
    if(dateFrom){
      const from=new Date(dateFrom);
      from.setHours(0,0,0,0);
      matchesDate=matchesDate&&!!requestDate&&requestDate>=from;
    }
    if(dateTo){
      const to=new Date(dateTo);
      to.setHours(23,59,59,999);
      matchesDate=matchesDate&&!!requestDate&&requestDate<=to;
    }

    return matchesSearch&&matchesStatus&&matchesStage&&matchesReapply&&matchesDate;
  });
}

function patientRequestReapplyChip(app={}, status='', offerStatus=''){
  const rawValues=[app.reapplicationStatus,app.reapplyStatus,app.reapplyFlow,app.reapplication,app.applicationStatus,app.stage,status,offerStatus]
    .filter(v=>v!==undefined&&v!==null)
    .map(v=>String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''));
  const raw=rawValues.join(' ');
  const rejected=raw.includes('rejected')||raw.includes('rechaz')||raw.includes('bloquead')||raw.includes('blocked');
  const offerRejected=raw.includes('offer_rejected_by_client')||raw.includes('oferta rechazada por cliente')||raw.includes('client rejected offer');
  const reapplyFlow=raw.includes('reaplicacion')||raw.includes('reapplication')||raw.includes('reapply');

  if(app.reapplyAllowed===true||app.canReapply===true||app.reapplicationAllowed===true||raw.includes('allowed')||raw.includes('permitida')){
    return {label:'Reaplicación: permitida',cls:'pill-green'};
  }
  if((app.reapplyBlocked===true||app.reapplicationBlocked===true||app.deniedNoReapply===true||raw.includes('blocked')||raw.includes('bloqueada')||raw.includes('bloqueado'))&&(rejected||reapplyFlow)){
    return {label:'Reaplicación: bloqueada',cls:'pill-red'};
  }
  if(raw.includes('in_progress')||raw.includes('en curso')||raw.includes('habilitada')){
    return {label:'Reaplicación: en curso',cls:'pill-aqua'};
  }
  if(raw.includes('rejected_can_reapply')||raw.includes('can reapply')||raw.includes('con reaplicar')||raw.includes('con reaplicacion')){
    return {label:'Reaplicación: permitida',cls:'pill-green'};
  }
  if(raw.includes('rejected_blocked')||raw.includes('definitive rejection')||raw.includes('rechazo bloqueado')){
    return {label:'Reaplicación: bloqueada',cls:'pill-red'};
  }
  if(offerRejected){
    return {label:'Reaplicación: permitida',cls:'pill-green'};
  }
  return null;
}

function renderPatientList(){
  const list=$('#patientList');
  if(!list)return;

  const rows=getFilteredPatientApplications();

  const head=$('.patient-request-count');
  if(head){
    const countText=`${rows.length} solicitud${rows.length===1?'':'es'}`;
    const btn=typeof head.querySelector==='function'?head.querySelector('#modoPruebasNuevaSolicitudBtn'):null;
    if(btn&&btn.id==='modoPruebasNuevaSolicitudBtn'&&typeof document!=='undefined'&&typeof document.createTextNode==='function'&&typeof head.replaceChildren==='function'){
      head.replaceChildren(document.createTextNode(countText+' '),btn);
    }else{
      head.textContent=countText;
    }
  }

  const pageData=patientRequestPagination(rows.length);
  const visible=rows.slice((patientRequestPage-1)*PATIENT_REQUESTS_PAGE_SIZE,patientRequestPage*PATIENT_REQUESTS_PAGE_SIZE);

  list.innerHTML=visible.length?pzTable('requests',['Paciente','Procedimiento y proveedor','Contacto','Monto al paciente','Estado','Fecha de solicitud',''],visible.map(p=>{
    const app=p.application||{};
    const patient=p.patient||{};
    const docs=Array.isArray(p.documents)?p.documents:[];
    const approved=docs.filter(d=>d.status==='approved').length;
    const totalDocs=docs.length;
    const offerStatus=p.offer?.status||'';
    const offerLabel=p.offer?formatOperationalStatus(offerStatus,'offer').toLowerCase():'sin oferta';
    const status=patientRequestNormalizedStatus(p)||app.applicationStatus||currentPatientStage(p)||'created';
    const reapplyChip=patientRequestReapplyChip(app,status,offerStatus);
    const procSummary=patientProcedureProviderSummary(p);
    return `<div class="pz-dt-row" role="row" data-id="${p.id}">
      <div class="pz-dt-cell pz-dt-main" role="cell"><span class="request-title-name pz-dt-name">${escapeHtml(patient.fullName||app.patientName||app.borrowerName||p.id)}</span><span class="pz-dt-sub mono">${p.id}</span></div>
      <div class="pz-dt-cell" role="cell" data-label="Procedimiento y proveedor"><span class="pz-dt-text">${pzEsc(procSummary.title)}</span>
        ${procSummary.lines.length?`<div class="pz-dt-lines">
          ${procSummary.lines.map(line=>`<div>${pzEsc(line)}</div>`).join('')}
          ${procSummary.hasMore?`<div class="patient-request-more">Ver detalle de procedimientos</div>`:''}
        </div>`:''}
      </div>
      <div class="pz-dt-cell" role="cell" data-label="Contacto">${pzContactCell(patient?.phone||patient?.telefono||patient?.mobile||patient?.whatsapp,patient?.email||patient?.correo,'Sin teléfono','Sin correo')}</div>
      <div class="pz-dt-cell pz-dt-num" role="cell" data-label="Monto al paciente">${fmtMoney((()=>{const b=normalizeFinancialBreakdown(p);return b.patientProcedureAmount;})())}</div>
      <div class="pz-dt-cell pz-dt-status" role="cell" data-label="Estado"><span class="pill request-status-inline ${statusPillClass(status)}">${escapeHtml(patientStatusLabel(status))}</span>
        <div class="pz-dt-pills">
          <span class="pill pill-aqua">Buró: ${app.requiresBureauNip?'NIP requerido':'vigente'}</span>
          <span class="pill pill-gray">Docs: ${approved}/${totalDocs}</span>
          <span class="pill ${p.offer?patientOfferPillClass(offerStatus):'pill-gray'}">Oferta: ${offerLabel}</span>
          ${reapplyChip?`<span class="pill ${reapplyChip.cls}">${reapplyChip.label}</span>`:''}
          ${app.dispersionDemoScenario?`<span class="pill pill-blue">Demo pagos: ${escapeHtml(app.dispersionDemoScenario)}</span>`:''}
        </div>
      </div>
      <div class="pz-dt-cell pz-dt-date" role="cell" data-label="Fecha de solicitud">${formatPatientRequestDate(p)}</div>
      <div class="pz-dt-cell pz-dt-action" role="cell">
        <button class="btn btn-secondary patient-request-open" type="button" onclick="event.stopPropagation();openPatientRequestDetail('${p.id}')">Ver solicitud</button>
      </div>
    </div>`;
  })):`<div class="empty-detail patient-request-empty"><strong>Sin solicitudes encontradas</strong><p class="muted">Ajusta los filtros o busca con otro dato del paciente o solicitud.</p></div>`;

  const pagination=$('#patientPagination');
  if(pagination){
    pagination.innerHTML=`<div class="patient-request-page-info">Mostrando ${pageData.start}–${pageData.end} de ${rows.length} solicitudes</div>
      <div class="patient-request-page-actions">
        <button class="btn btn-secondary" ${patientRequestPage<=1?'disabled':''} onclick="setPatientRequestPage(${patientRequestPage-1})">Anterior</button>
        <span>Página ${patientRequestPage} de ${pageData.pages}</span>
        <button class="btn btn-secondary" ${patientRequestPage>=pageData.pages?'disabled':''} onclick="setPatientRequestPage(${patientRequestPage+1})">Siguiente</button>
      </div>`;
  }

  list.onclick=e=>{
    if(pzRowHasLink(e))return;
    const r=e.target.closest('.pz-dt-row[data-id]');
    if(r)openPatientRequestDetail(r.dataset.id);
  };
}
const patientTabs=['resumen','datos','documentos','buro','oferta','referencias','contrato','dispersion','historial','payload'];
function normalizePatientDetailTab(tab){
  const legacyMap={geo:'resumen',geolocalizacion:'resumen',procedimiento:'resumen',identidad:'datos',nueva:'resumen'};
  const normalized=legacyMap[tab]||tab||'resumen';
  return patientTabs.includes(normalized)?normalized:'resumen';
}
function setPatientDetailTab(tab){
  const normalized=normalizePatientDetailTab(tab);
  patientTab=normalized;
  if(patientTab!=='datos')patientPersonalEditMode=false;
  if(patientTab!=='referencias')patientReferencesEditMode=false;
  const p=db.patients.find(x=>x.id===selectedPatientId);
  const detail=$('#patientDetail');
  const body=detail?.querySelector('#patientTabBody');
  if(p&&detail&&body){
    detail.querySelectorAll('[data-patient-tab]').forEach(btn=>{
      btn.classList.toggle('active',btn.dataset.patientTab===patientTab);
    });
    body.innerHTML=patientTabContent(p,patientTab);
    return;
  }
  renderPatientDetail();
}
function renderPatientDetail(){
  if(!requireCapability('viewPatients'))return false;
  patientTab=normalizePatientDetailTab(patientTab);
  const p=db.patients.find(x=>x.id===selectedPatientId);
  const d=$('#patientDetail');
  if(!d||!p){if(d)d.innerHTML='<div class="empty-detail">Selecciona una solicitud.</div>';return}
  if(lastDispersionInnerPatientId!==p.id){
    dispersionInnerTab='resumen';
    lastDispersionInnerPatientId=p.id;
  }
  const visibleTabs=patientTabs.filter(t=>t!=='payload'||can('payload'));
  d.innerHTML=`<div class="detail-hero patient-detail-hero"><div class="detail-hero-top"><div><span class="pill pill-aqua mono">${p.id}</span><h3>${pzEsc(p.patient.fullName)}</h3><p class="muted">${pzEsc(p.application.procedure)} · ${pzEsc(p.application.doctorName)}</p></div><div>${statusPill(p.application.applicationStatus)}</div></div><div class="detail-grid patient-detail-grid"><div class="mini"><small>Monto al paciente</small><strong>${fmtMoney(normalizeFinancialBreakdown(p).patientProcedureAmount)}</strong></div><div class="mini"><small>Buró</small><strong>${p.application.requiresBureauNip?'Vencido / NIP':'Vigente'}</strong></div><div class="mini"><small>Oferta</small><strong>${p.offer?formatOperationalStatus(p.offer.status,'offer'):'Sin oferta'}</strong></div><div class="mini"><small>Docs</small><strong>${p.documents.filter(x=>x.status==='approved').length}/${p.documents.length} aprobados</strong></div></div><div class="action-bar">${patientActionButtons(p)}</div></div><div class="tabs patient-detail-tabs">${visibleTabs.map(t=>`<button type="button" class="tab ${patientTab===t?'active':''}" data-patient-tab="${t}" onclick="setPatientDetailTab('${t}')">${tabLabel(t)}</button>`).join('')}</div><div class="tab-body" id="patientTabBody">${patientTabContent(p,patientTab)}</div>`;
  const tabsEl=d.querySelector('.patient-detail-tabs');
  if(tabsEl){
    tabsEl.onclick=e=>{
      const btn=e.target.closest('[data-patient-tab]');
      if(!btn)return;
      e.preventDefault();
      e.stopPropagation();
      setPatientDetailTab(btn.dataset.patientTab);
    };
  }
}
function tabLabel(t){return ({resumen:'Resumen',datos:'Datos personales',documentos:'Documentos',buro:'Buró',oferta:'Oferta',referencias:'Referencias',contrato:'Contrato / firma',dispersion:'Dispersión y pagos',historial:'Historial',payload:'Payload operativo'})[t]||t}
function patientActionButtons(p){
  const stage=currentPatientStage(p),locked=patientHasContract(p)||financialOfferLocked(p),rejected=patientHasPulzzoRejection(p)||stage==='offer_rejected_by_client';
  const canApprove=can('approveCredit')&&!locked&&!rejected&&['created','in_review','correction_pending'].includes(stage);
  const canReject=can('riskActions')&&!locked&&!rejected;
  return `<button class="btn btn-sm btn-secondary" onclick="openNote('patient','${p.id}')" ${!can('notes')?'disabled':''}>Nota interna</button><button class="btn btn-sm btn-danger" onclick="openReject('patient','${p.id}')" ${!canReject?'disabled':''}>Rechazar</button><button class="btn btn-sm btn-approve" onclick="approvePatient('${p.id}')" ${!canApprove?'disabled':''}>Aprobar</button>${staffIsAdmin()&&rejected&&!locked?`<button class="btn btn-sm btn-warning" onclick="openPatientReopen('${p.id}')">Reabrir con autorización</button>`:''}`;
}
function formatInternalNoteDate(date){
  if(!date)return '';
  const d=new Date(date);
  if(Number.isNaN(d.getTime()))return String(date);
  return d.toLocaleString('es-MX',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
}
function renderInternalNotes(p){
  const notes=Array.isArray(p.notes)?p.notes:[];
  if(!notes.length){
    return `<div class="internal-notes-card">
      <h3>Notas internas</h3>
      <p class="muted">Sin notas internas registradas.</p>
    </div>`;
  }
  return `<div class="internal-notes-card">
    <h3>Notas internas</h3>
    <div class="internal-notes-list">
      ${notes.map(note=>`<div class="internal-note-item">
        <div class="internal-note-meta">${formatInternalNoteDate(note.createdAt||note.at)} · ${pzEsc(note.author||note.user||'Admin Pulzzo')}</div>
        <div class="internal-note-text">${pzEsc(note.text||'')}</div>
      </div>`).join('')}
    </div>
  </div>`;
}













function getProcedureSource(p){
  const a=p.application||{};
  const procedureObject=a.procedure&&typeof a.procedure==='object'?a.procedure:{};
  const procedureData=a.procedureData||a.procedurePayload||a.procedureInfo||{};
  return {
    ...procedureObject,
    ...procedureData,
    ...a,
    patientRecipient:a.patientRecipient||procedureObject.patientRecipient||procedureData.patientRecipient||{},
    procedureProviders:a.procedureProviders||procedureObject.procedureProviders||procedureData.procedureProviders||[],
    procedureProviderAssignments:a.procedureProviderAssignments||procedureObject.procedureProviderAssignments||procedureData.procedureProviderAssignments||{},
    procedureProviderContacts:a.procedureProviderContacts||procedureObject.procedureProviderContacts||procedureData.procedureProviderContacts||{},
    procedureCosts:a.procedureCosts||procedureObject.procedureCosts||procedureData.procedureCosts||{}
  };
}
function procedureHumanValue(value){
  if(value===true)return 'Sí, es para mí';
  if(value===false)return 'No, es para alguien más';
  const s=String(value||'').trim();
  if(!s)return 'No especificado';
  const key=s.toLowerCase();
  const map={
    'self':'Sí, es para mí',
    'me':'Sí, es para mí',
    'titular':'Sí, es para mí',
    'para mi':'Sí, es para mí',
    'para mí':'Sí, es para mí',
    'si':'Sí, es para mí',
    'sí':'Sí, es para mí',
    'true':'Sí, es para mí',
    'someone_else':'No, es para alguien más',
    'other_person':'No, es para alguien más',
    'alguien mas':'No, es para alguien más',
    'alguien más':'No, es para alguien más',
    'no':'No, es para alguien más',
    'false':'No, es para alguien más',
    'unknown':'Aún no sé',
    'pending':'Aún no sé',
    'aun no se':'Aún no sé',
    'aún no sé':'Aún no sé',
    'own':'Ya tengo doctor, clínica u hospital',
    'propio':'Ya tengo doctor, clínica u hospital',
    'doctor':'Ya tengo doctor, clínica u hospital',
    'ya tengo doctor':'Ya tengo doctor, clínica u hospital',
    'ya tengo doctor, clinica u hospital':'Ya tengo doctor, clínica u hospital',
    'ya tengo doctor, clínica u hospital':'Ya tengo doctor, clínica u hospital',
    'directory':'Quiero ver opciones Pulzzo',
    'directorio':'Quiero ver opciones Pulzzo',
    'pulzzo':'Quiero ver opciones Pulzzo',
    'elegir doctor pulzzo':'Quiero ver opciones Pulzzo',
    'quiero ver opciones pulzzo':'Quiero ver opciones Pulzzo',
    'otro':'Otro',
    'other':'Otro'
  };
  return map[key]||s;
}
function pzPhone(value){return window.PulzzoPhone?window.PulzzoPhone.format(value):value;}
function normalizePhoneDigits(value){
  return String(value||'').replace(/\D/g,'');
}
function procedureProviderDisplayName(prefix,name){
  const p=String(prefix||'').trim();
  const n=String(name||'').trim();
  if(!p)return n;
  if(!n)return p;
  if(n.toLowerCase().startsWith(p.toLowerCase()))return n;
  return `${p} ${n}`;
}
function normalizeProcedureProviderRows(a,procedures,fallbackProvider,fallbackContact){
  const providerRows=Array.isArray(a.procedureProviders)?a.procedureProviders:[];
  if(providerRows.length){
    return providerRows.map((row,index)=>{
      const proc=row.procedure||row.procedureName||row.name||procedures[index]||'Sin procedimiento';
      const provider=row.provider||row.providerName||row.doctorName||row.clinicName||row.hospitalName||row.surgicalCenterName||row.doctor||fallbackProvider||'Proveedor no asignado';
      const contact=row.phone||row.whatsapp||row.contact||row.doctorWhatsApp||row.providerPhone||row.providerWhatsApp||fallbackContact||'Sin teléfono';
      return {
        procedure:proc,
        provider,
        providerId:row.providerId||row.doctorId||(row.useMainProvider?(a.doctorId||a.providerId||''):'')||a.procedureProviderIds?.[proc]||'',
        contact,
        cost:Number(row.cost||row.amount||row.procedureCost||0),
        useMainProvider:!!row.useMainProvider
      };
    });
  }
  const assignments=a.procedureProviderAssignments||{};
  const contacts=a.procedureProviderContacts||{};
  const costs=a.procedureCosts||{};
  return procedures.map(proc=>({
    procedure:proc,
    provider:assignments[proc]||fallbackProvider||'Proveedor no asignado',
    providerId:a.procedureProviderIds?.[proc]||(!assignments[proc]?(a.doctorId||a.providerId||''):''),
    contact:contacts[proc]||fallbackContact||'Sin teléfono',
    cost:Number(costs[proc]||0),
    useMainProvider:false
  }));
}
function deriveProcedureProviderMode(a,rows){
  const raw=a.procedureProviderMode||a.providerAssignmentMode||a.providerMode||a.procedureProvidersMode||'';
  if(raw)return procedureHumanProviderMode(raw);
  const validProviders=rows.map(r=>r.provider).filter(v=>v&&v!=='Proveedor no asignado');
  if(!validProviders.length)return 'Pendiente / aún no sé';
  const unique=[...new Set(validProviders)];
  if(unique.length===1&&rows.length>1)return 'Mismo proveedor para todo';
  if(unique.length>1)return 'Diferentes proveedores por procedimiento';
  return 'Proveedor definido';
}
function procedureHumanProviderMode(value){
  const s=String(value||'').trim();
  const key=s.toLowerCase();
  const map={
    'same':'Mismo proveedor para todo',
    'same_provider':'Mismo proveedor para todo',
    'main':'Mismo proveedor para todo',
    'use_main':'Mismo proveedor para todo',
    'different':'Diferentes proveedores por procedimiento',
    'custom':'Diferentes proveedores por procedimiento',
    'some_different':'Diferentes proveedores por procedimiento',
    'unknown':'Pendiente / aún no sé',
    'pending':'Pendiente / aún no sé',
    'aun no se':'Pendiente / aún no sé',
    'aún no sé':'Pendiente / aún no sé'
  };
  return map[key]||s||'No especificado';
}
function patientProcedureData(p){
  const a=getProcedureSource(p);
  const recipient=a.patientRecipient||{};
  const procedureValue=a.procedure&&typeof a.procedure==='string'?a.procedure:'';
  const procedures=Array.isArray(a.procedures)&&a.procedures.length
    ? a.procedures
    : procedureValue
      ? [procedureValue]
      : [];

  const doctorBaseName=
    a.doctorName||
    a.providerName||
    a.clinicName||
    a.hospitalName||
    a.surgicalCenterName||
    a.centroQuirurgico||
    '';

  const fallbackProvider=procedureProviderDisplayName(a.doctorPrefix,doctorBaseName)||'Proveedor no asignado';
  const fallbackContact=
    a.doctorWhatsApp||
    a.doctorPhone||
    a.providerPhone||
    a.providerWhatsApp||
    a.clinicPhone||
    a.hospitalPhone||
    '';

  const rows=normalizeProcedureProviderRows(a,procedures,fallbackProvider,fallbackContact);
  const totalFromRows=rows.reduce((sum,row)=>sum+(Number(row.cost)||0),0);
  const amount=Number(a.amount||0);
  const procedureCost=Number(a.procedureCost||0);
  const requestedAmount=Number(a.requestedAmount||amount||procedureCost||0);
  const totalCost=totalFromRows||procedureCost||amount||0;
  const difference=totalCost&&requestedAmount?requestedAmount-totalCost:0;
  const isForApplicantRaw=
    recipient.isForApplicant!==undefined?recipient.isForApplicant:
    a.isForApplicant!==undefined?a.isForApplicant:
    a.forWhom||a.procedureFor||a.beneficiaryType||'';

  const providerSourceRaw=a.doctorSource||a.providerSource||'';
  const providerMode=deriveProcedureProviderMode(a,rows);
  const phoneDigits=normalizePhoneDigits(fallbackContact);
  const selectedPulzzo=String(providerSourceRaw||'').toLowerCase();
  const noProviderSelected=fallbackProvider==='Proveedor no asignado'||!doctorBaseName;

  return {
    source:a,
    isForApplicantRaw,
    isForApplicant:procedureHumanValue(isForApplicantRaw),
    creditHolder:recipient.borrowerName||a.borrowerName||a.creditHolder||p.patient?.fullName||'No especificado',
    beneficiaryName:recipient.patientName||a.patientName||a.beneficiaryName||a.recipientName||a.patientRecipientName||p.patient?.fullName||'No especificado',
    relationship:recipient.relationship||a.patientRelationship||a.relationship||a.beneficiaryRelationship||'No especificado',
    relationshipDetail:recipient.relationshipDetail||a.patientRelationshipDetail||a.relationshipDetail||'No especificado',
    relationshipOther:recipient.relationshipOther||a.relationshipOther||'',

    specialty:Array.isArray(a.specialties)?a.specialties.join(', '):(a.specialty||a.specialties||'No especificado'),
    otherSpecialty:a.otherSpecialty||'',
    procedures,
    procedureOther:a.procedureOther||a.otherProcedure||'',
    when:a.when||a.desiredDate||a.procedureDate||'No especificado',

    amount,
    procedureCost,
    requestedAmount,
    totalCost,
    difference,

    providerSource:procedureHumanValue(providerSourceRaw||'No especificado'),
    providerSourceRaw,
    doctorPrefix:a.doctorPrefix||'',
    doctorId:a.doctorId||a.providerId||'',
    doctorName:fallbackProvider,
    doctorContact:fallbackContact||'Sin teléfono',
    doctorPhoneDigits:phoneDigits,
    doctorState:a.doctorState||a.providerState||a.state||a.locationState||'No especificado',
    doctorCity:a.doctorCity||a.providerCity||a.city||'No especificado',
    doctorInstagram:a.doctorInstagram||a.providerInstagram||'',

    providerMode,
    rows,
    missingProviderCount:rows.filter(r=>!r.provider||r.provider==='Proveedor no asignado').length,
    missingContactCount:rows.filter(r=>!r.contact||r.contact==='Sin teléfono').length,
    missingCostCount:rows.filter(r=>!Number(r.cost)).length,
    selectedPulzzo:selectedPulzzo.includes('directory')||selectedPulzzo.includes('directorio')||selectedPulzzo.includes('pulzzo'),
    unknownProvider:selectedPulzzo.includes('unknown')||selectedPulzzo.includes('pending')||selectedPulzzo.includes('aun')||selectedPulzzo.includes('aún'),
    noProviderSelected
  };
}
function procedureInfo(label,value){
  return `<div class="patient-procedure-item"><small>${pzEsc(label)}</small><strong>${pzEsc(value||'No especificado')}</strong></div>`;
}
function formatProcedureDifference(value,totalCost,requestedAmount){
  if(!totalCost||!requestedAmount)return 'No calculado';
  if(value===0)return '$0';
  return `${value>0?'+':'-'}${fmtMoney(Math.abs(value))}`;
}
function renderProcedureAlerts(d){
  const alerts=[];
  if(!d.isForApplicantRaw&&d.isForApplicantRaw!==false)alerts.push('Falta definir si el procedimiento es para titular o alguien más.');
  const notForApplicant=d.isForApplicant==='No, es para alguien más';
  if(notForApplicant&&!d.beneficiaryName)alerts.push('Falta nombre de quien recibirá el procedimiento.');
  if(notForApplicant&&(d.relationship==='No especificado'||!d.relationship))alerts.push('Falta relación con beneficiario.');
  if(notForApplicant&&(d.relationshipDetail==='No especificado'||!d.relationshipDetail))alerts.push('Falta detalle de relación.');
  if(!d.doctorName||d.doctorName==='Proveedor no asignado')alerts.push('Falta proveedor principal.');
  if(!d.doctorState||d.doctorState==='No especificado')alerts.push('Falta estado del doctor/proveedor.');
  if(!d.doctorContact||d.doctorContact==='Sin teléfono')alerts.push('Falta teléfono/WhatsApp del proveedor principal.');
  if(d.doctorContact&&d.doctorContact!=='Sin teléfono'&&d.doctorPhoneDigits.length!==10)alerts.push('Teléfono/WhatsApp del proveedor principal no tiene 10 dígitos.');
  if(d.missingProviderCount)alerts.push(`Procedimientos sin proveedor: ${d.missingProviderCount}`);
  if(d.missingContactCount)alerts.push(`Procedimientos sin teléfono: ${d.missingContactCount}`);
  if(d.missingCostCount)alerts.push(`Procedimientos sin costo: ${d.missingCostCount}`);
  if(d.totalCost&&d.requestedAmount&&d.difference!==0)alerts.push('Monto solicitado distinto al costo total.');
  if(d.selectedPulzzo&&d.noProviderSelected)alerts.push('El paciente eligió opciones Pulzzo pero aún no hay proveedor seleccionado.');
  if(d.unknownProvider)alerts.push('El paciente indicó “Aún no sé” para proveedor.');
  if(!alerts.length)return `<div class="patient-procedure-ok">Sin alertas operativas del procedimiento.</div>`;
  return `<div class="patient-procedure-alerts">${alerts.map(a=>`<div class="patient-procedure-alert">${a}</div>`).join('')}</div>`;
}
function renderProcedureTab(p){
  const d=patientProcedureData(p);
  const isAdmin=staffIsAdmin();
  return `<div class="patient-procedure-tab">
    <div class="patient-procedure-actions">
      ${isAdmin?`<button class="btn btn-sm btn-secondary" onclick="openEditProcedureModal('${p.id}')">Editar procedimiento</button>`:`<span class="patient-procedure-readonly">Solo lectura</span>`}
    </div>

    <section class="patient-procedure-section">
      <h3>Resumen del procedimiento</h3>
      <div class="patient-procedure-grid">
        ${procedureInfo('Especialidad médica',d.specialty)}
        ${d.otherSpecialty?procedureInfo('Otra especialidad',d.otherSpecialty):''}
        ${procedureInfo('Procedimiento(s)',d.procedures.length?d.procedures.join(', '):'Sin procedimientos capturados')}
        ${d.procedureOther?procedureInfo('Otro procedimiento',d.procedureOther):''}
        ${procedureInfo('¿Cuándo quiere realizarlo?',d.when)}
        ${procedureInfo('Monto solicitado',fmtMoney(d.requestedAmount||0))}
        ${procedureInfo('Costo total de procedimiento(s)',d.totalCost?fmtMoney(d.totalCost):'No calculado')}
        ${procedureInfo('Diferencia',formatProcedureDifference(d.difference,d.totalCost,d.requestedAmount))}
      </div>
    </section>

    <section class="patient-procedure-section">
      <h3>Beneficiario del procedimiento</h3>
      <div class="patient-procedure-grid">
        ${procedureInfo('¿El procedimiento es para ti?',d.isForApplicant)}
        ${procedureInfo('Titular del crédito',d.creditHolder)}
        ${procedureInfo('Persona que recibirá el procedimiento',d.beneficiaryName)}
        ${procedureInfo('Relación',d.relationship)}
        ${procedureInfo('Detalle de relación',d.relationshipDetail)}
        ${d.relationshipOther?procedureInfo('Relación otro',d.relationshipOther):''}
      </div>
    </section>

    <section class="patient-procedure-section">
      <h3>Proveedor médico principal</h3>
      <div class="patient-procedure-grid">
        ${procedureInfo('¿Con quién se quiere atender?',d.providerSource)}
        ${procedureInfo('Título',d.doctorPrefix||'No especificado')}
        ${procedureInfo('Doctor / clínica / hospital principal',d.doctorName)}
        ${procedureInfo('Teléfono / WhatsApp',pzPhone(d.doctorContact))}
        ${procedureInfo('Estado',d.doctorState)}
        ${procedureInfo('Ciudad',d.doctorCity)}
        ${procedureInfo('Instagram / red social',d.doctorInstagram||'No especificado')}
        ${procedureInfo('Doctor ID / proveedor ID',d.doctorId||'No especificado')}
        ${procedureInfo('Modo de asignación por procedimiento',d.providerMode)}
      </div>
    </section>

    <section class="patient-procedure-section">
      <h3>Procedimientos y proveedores</h3>
      ${dispersionBeneficiaryTableHtml(p)|| (d.rows.length?`<table class="patient-procedure-table">
        <thead><tr><th>Procedimiento</th><th>Doctor / clínica / hospital</th><th>Teléfono / WhatsApp</th><th>Costo</th><th>Uso proveedor principal</th></tr></thead>
        <tbody>${d.rows.map(row=>`<tr>
          <td>${pzEsc(row.procedure||'Sin procedimiento')}</td>
          <td>${pzEsc(row.provider||'Proveedor no asignado')}</td>
          <td>${pzEsc(row.contact||'Sin teléfono')}</td>
          <td>${Number(row.cost)?fmtMoney(row.cost):'Sin costo'}</td>
          <td>${row.useMainProvider?'Sí':'No'}</td>
        </tr>`).join('')}</tbody>
      </table>`:`<div class="patient-procedure-ok">Sin procedimientos capturados.</div>`)}
    </section>

    <section class="patient-procedure-section">
      <h3>Alertas operativas</h3>
      ${renderProcedureAlerts(d)}
    </section>
  </div>`;
}
function escapeProcedureValue(value){
  return String(value??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function providerIdentityOptions(selectedId){
  return '<option value="">Sin vínculo de directorio</option>'+(db.providers||[]).map(provider=>`<option value="${escapeAttr(provider.id)}" ${String(provider.id)===String(selectedId||'')?'selected':''}>${escapeHtml(provider.id+' · '+providerDisplayName(provider))}</option>`).join('');
}
function selectProcedureProviderIdentity(id,index=null){
  if(!staffIsAdmin())return false;
  const matches=(db.providers||[]).filter(provider=>String(provider.id)===String(id));
  if(!id)return true;if(matches.length!==1)return false;
  const provider=matches[0],name=index===null?'editProcDoctorName':'editProcProvider'+index,phone=index===null?'editProcDoctorContact':'editProcContact'+index;
  const nameField=$('#'+name),phoneField=$('#'+phone);if(nameField)nameField.value=providerDisplayName(provider);if(phoneField)phoneField.value=provider.contact?.officeWhats||provider.contact?.registered||'';
  if(index!==null&&$('#editProcUseMain'+index))$('#editProcUseMain'+index).value='false';return true;
}
function openEditProcedureModal(patientId){
  if(!staffIsAdmin())return toast('Solo Admin puede editar procedimiento','err');
  const p=db.patients.find(x=>x.id===patientId);
  if(!p)return;
  const a=getProcedureSource(p);
  const d=patientProcedureData(p);
  const rows=d.rows.length?d.rows:[{procedure:a.procedure||'',provider:d.doctorName,contact:d.doctorContact,cost:Number(a.procedureCost||a.amount||a.requestedAmount||0),useMainProvider:false}];

  modal(`<div class="modal-head"><div><h3>Editar procedimiento</h3><p>Solo Admin puede modificar esta información.</p></div><button class="x" onclick="closeModal()">×</button></div>
    <div class="modal-body procedure-edit-modal">
      <div class="procedure-edit-grid">
        <div class="field"><label>¿El procedimiento es para ti?</label><select id="editProcIsForApplicant"><option value="true" ${d.isForApplicant==='Sí, es para mí'?'selected':''}>Sí, es para mí</option><option value="false" ${d.isForApplicant==='No, es para alguien más'?'selected':''}>No, es para alguien más</option><option value="unknown" ${d.isForApplicant==='Aún no sé'?'selected':''}>Aún no sé</option></select></div>
        <div class="field"><label>Titular del crédito</label><input id="editProcBorrower" value="${escapeProcedureValue(d.creditHolder==='No especificado'?'':d.creditHolder)}"></div>
        <div class="field"><label>Nombre de quien recibirá el procedimiento</label><input id="editProcBeneficiary" value="${escapeProcedureValue(d.beneficiaryName==='No especificado'?'':d.beneficiaryName)}"></div>
        <div class="field"><label>Relación</label><input id="editProcRelationship" value="${escapeProcedureValue(d.relationship==='No especificado'?'':d.relationship)}"></div>
        <div class="field"><label>Detalle de relación</label><input id="editProcRelationshipDetail" value="${escapeProcedureValue(d.relationshipDetail==='No especificado'?'':d.relationshipDetail)}"></div>
        <div class="field"><label>Relación otro</label><input id="editProcRelationshipOther" value="${escapeProcedureValue(d.relationshipOther)}"></div>
        <div class="field"><label>Especialidad médica</label><input id="editProcSpecialty" value="${escapeProcedureValue(d.specialty==='No especificado'?'':d.specialty)}"></div>
        <div class="field"><label>Otra especialidad</label><input id="editProcOtherSpecialty" value="${escapeProcedureValue(d.otherSpecialty)}"></div>
        <div class="field"><label>Procedimiento(s) separado por coma</label><input id="editProcProcedures" value="${escapeProcedureValue(d.procedures.join(', '))}"></div>
        <div class="field"><label>Otro procedimiento</label><input id="editProcOtherProcedure" value="${escapeProcedureValue(d.procedureOther)}"></div>
        <div class="field"><label>¿Cuándo quiere realizarlo?</label><input id="editProcWhen" value="${escapeProcedureValue(d.when==='No especificado'?'':d.when)}"></div>
        <div class="field"><label>Fuente del proveedor</label><input id="editProcDoctorSource" value="${escapeProcedureValue(d.providerSourceRaw||'')}"></div>
        <div class="field"><label>Título</label><input id="editProcDoctorPrefix" value="${escapeProcedureValue(d.doctorPrefix)}"></div>
        <div class="field"><label>ID de proveedor principal</label><select id="editProcDoctorId" onchange="selectProcedureProviderIdentity(this.value)">${providerIdentityOptions(d.doctorId)}</select></div>
        <div class="field"><label>Doctor / clínica / hospital principal</label><input id="editProcDoctorName" value="${escapeProcedureValue(d.doctorName==='Proveedor no asignado'?'':d.doctorName)}" oninput="$('#editProcDoctorId').value=''"></div>
        <div class="field"><label>Teléfono / WhatsApp</label><input id="editProcDoctorContact" value="${escapeProcedureValue(d.doctorContact==='Sin teléfono'?'':d.doctorContact)}"></div>
        <div class="field"><label>Estado</label><input id="editProcDoctorState" value="${escapeProcedureValue(d.doctorState==='No especificado'?'':d.doctorState)}"></div>
        <div class="field"><label>Ciudad</label><input id="editProcDoctorCity" value="${escapeProcedureValue(d.doctorCity==='No especificado'?'':d.doctorCity)}"></div>
        <div class="field"><label>Instagram</label><input id="editProcDoctorInstagram" value="${escapeProcedureValue(d.doctorInstagram)}"></div>
        <div class="field"><label>Monto solicitado</label><input id="editProcRequestedAmount" value="${Number(d.requestedAmount||0)}"></div>
      </div>

      <div class="procedure-edit-lines">
        <h4>Procedimientos por proveedor</h4>
        ${rows.map((row,i)=>`<div class="procedure-edit-row" data-index="${i}">
          <div class="field"><label>Procedimiento</label><input id="editProcName${i}" value="${escapeProcedureValue(row.procedure)}"></div>
          <div class="field"><label>ID de proveedor</label><select id="editProcProviderId${i}" onchange="selectProcedureProviderIdentity(this.value,${i})">${providerIdentityOptions(row.providerId)}</select></div>
          <div class="field"><label>Doctor / clínica / hospital</label><input id="editProcProvider${i}" value="${escapeProcedureValue(row.provider==='Proveedor no asignado'?'':row.provider)}" oninput="$('#editProcProviderId${i}').value='';$('#editProcUseMain${i}').value='false'"></div>
          <div class="field"><label>Teléfono / WhatsApp</label><input id="editProcContact${i}" value="${escapeProcedureValue(row.contact==='Sin teléfono'?'':row.contact)}"></div>
          <div class="field"><label>Costo</label><input id="editProcCost${i}" value="${Number(row.cost||0)}"></div>
          <div class="field"><label>Usa proveedor principal</label><select id="editProcUseMain${i}"><option value="false" ${!row.useMainProvider?'selected':''}>No</option><option value="true" ${row.useMainProvider?'selected':''}>Sí</option></select></div>
        </div>`).join('')}
      </div>
    </div>
    <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" onclick="saveProcedureEdit('${patientId}',${rows.length})">Guardar cambios</button></div>`);
}
function saveProcedureEdit(patientId,rowCount){
  if(!staffIsAdmin())return toast('Solo Admin puede editar procedimiento','err');
  const p=db.patients.find(x=>x.id===patientId);
  if(!p)return;
  if(financialOfferLocked(p))return toast('La oferta aceptada o firmada no permite cambiar el procedimiento.');
  const beforeProc=(typeof PulzzoAuditDiff!=='undefined'&&PulzzoAuditDiff.procedureSnapshot)?PulzzoAuditDiff.procedureSnapshot(p):null;
  const a=p.application||{};
  const isForApplicantValue=$('#editProcIsForApplicant')?.value;
  const isForApplicant=isForApplicantValue==='true'?true:isForApplicantValue==='false'?false:'unknown';
  const borrowerName=($('#editProcBorrower')?.value||'').trim();
  const patientName=($('#editProcBeneficiary')?.value||'').trim();
  const relationship=($('#editProcRelationship')?.value||'').trim();
  const relationshipDetail=($('#editProcRelationshipDetail')?.value||'').trim();
  const relationshipOther=($('#editProcRelationshipOther')?.value||'').trim();
  const specialty=($('#editProcSpecialty')?.value||'').trim();
  const otherSpecialty=($('#editProcOtherSpecialty')?.value||'').trim();
  const proceduresText=($('#editProcProcedures')?.value||'').trim();
  const procedures=proceduresText?proceduresText.split(',').map(x=>x.trim()).filter(Boolean):[];
  const otherProcedure=($('#editProcOtherProcedure')?.value||'').trim();
  const requestedAmount=dispersionNumber($('#editProcRequestedAmount')?.value,0);

  a.patientRecipient={isForApplicant,borrowerName,patientName,relationship,relationshipDetail,relationshipOther};
  a.isForApplicant=isForApplicant;
  a.borrowerName=borrowerName;
  a.patientName=patientName;
  a.patientRelationship=relationship;
  a.patientRelationshipDetail=relationshipDetail;
  a.relationshipOther=relationshipOther;

  a.specialty=specialty;
  a.specialties=specialty?[specialty]:[];
  a.otherSpecialty=otherSpecialty;
  a.procedures=procedures;
  a.procedure=procedures[0]||'';
  a.otherProcedure=otherProcedure;
  a.when=($('#editProcWhen')?.value||'').trim();
  a.amount=requestedAmount;
  a.requestedAmount=requestedAmount;

  a.doctorSource=($('#editProcDoctorSource')?.value||'').trim();
  a.doctorPrefix=($('#editProcDoctorPrefix')?.value||'').trim();
  a.doctorName=($('#editProcDoctorName')?.value||'').trim();
  a.doctorId=($('#editProcDoctorId')?.value||'').trim();a.providerId=a.doctorId;
  a.doctorWhatsApp=($('#editProcDoctorContact')?.value||'').trim();
  a.doctorState=($('#editProcDoctorState')?.value||'').trim();
  a.doctorCity=($('#editProcDoctorCity')?.value||'').trim();
  a.doctorInstagram=($('#editProcDoctorInstagram')?.value||'').trim();

  const procedureProviders=[];
  const assignments={};
  const providerIds={};
  const contacts={};
  const costs={};
  const editedProcedures=[];
  for(let i=0;i<rowCount;i++){
    const proc=($('#editProcName'+i)?.value||'').trim();
    if(!proc)continue;
    const provider=($('#editProcProvider'+i)?.value||'').trim();
    const contact=($('#editProcContact'+i)?.value||'').trim();
    const cost=dispersionNumber($('#editProcCost'+i)?.value,0);
    const useMainProvider=($('#editProcUseMain'+i)?.value||'false')==='true';
    editedProcedures.push(proc);
    const providerId=useMainProvider?a.doctorId:($('#editProcProviderId'+i)?.value||'').trim();
    procedureProviders.push({procedure:proc,provider:useMainProvider?a.doctorName:provider,providerId,phone:contact,cost,useMainProvider});
    providerIds[proc]=providerId;
    assignments[proc]=provider;
    contacts[proc]=contact;
    costs[proc]=cost;
  }
  if(editedProcedures.length){
    a.procedures=editedProcedures;
    a.procedure=editedProcedures[0]||a.procedure;
  }
  a.procedureProviders=procedureProviders;
  a.procedureProviderAssignments=assignments;
  a.procedureProviderIds=providerIds;
  a.procedureProviderContacts=contacts;
  a.procedureCosts=costs;
  a.procedureCost=Object.values(costs).reduce((sum,v)=>sum+(Number(v)||0),0);

  const afterProc=(typeof PulzzoAuditDiff!=='undefined'&&PulzzoAuditDiff.procedureSnapshot)?PulzzoAuditDiff.procedureSnapshot(p):null;
  addEntityEvent(p,'Procedimiento actualizado','Admin editó información del procedimiento',beforeProc,afterProc);
  persist();
  closeModal();
  patientTab='procedimiento';
  renderPatientDetail();
  toast('Procedimiento actualizado');
}


function getPatientApplicationSource(p){
  const a=p.application||{};
  return {
    ...a,
    patient:p.patient||{},
    procedure:a.procedure&&typeof a.procedure==='object'?a.procedure:{},
    identity:a.identity||a.ocr||{},
    ocr:a.ocr||a.identity||{},
    address:a.identity?.address||a.address||{},
    financial:a.financial||{},
    patientRecipient:a.patientRecipient||{}
  };
}
function pickFirst(...values){
  return values.find(v=>v!==undefined&&v!==null&&String(v).trim()!=='')??'';
}
function humanHousing(value){
  const s=String(value||'').trim();
  if(!s)return 'No especificado';
  const key=s.toLowerCase();
  const map={
    'own_no_mortgage':'Casa propia sin hipoteca',
    'casa propia sin hipoteca':'Casa propia sin hipoteca',
    'own_mortgage':'Pago hipoteca',
    'mortgage':'Pago hipoteca',
    'hipoteca':'Pago hipoteca',
    'casa propia con hipoteca':'Pago hipoteca',
    'pago hipoteca':'Pago hipoteca',
    'rent':'Pago renta',
    'renta':'Pago renta',
    'pago renta':'Pago renta',
    'family':'Vivo con familiares',
    'familiar':'Vivo con familiares',
    'vive con familiar':'Vivo con familiares',
    'vivo con familiares':'Vivo con familiares'
  };
  return map[key]||s;
}
function humanIncomeType(value){
  const s=String(value||'').trim();
  if(!s)return 'No especificado';
  const key=s.toLowerCase();
  const map={
    'payroll':'Empleado con nómina',
    'nomina':'Empleado con nómina',
    'nómina':'Empleado con nómina',
    'empleado con nomina':'Empleado con nómina',
    'empleado con nómina':'Empleado con nómina',
    'independent':'Independiente o negocio propio',
    'independiente':'Independiente o negocio propio',
    'independiente o negocio propio':'Independiente o negocio propio',
    'informal':'Independiente o negocio propio'
  };
  return map[key]||s;
}
function formatMaybeMoney(value){
  if(value===undefined||value===null||value==='')return 'No especificado';
  const n=Number(String(value).replace(/[^0-9.]/g,''));
  return n?fmtMoney(n):String(value);
}
function parseLocalDate(value){
  if(!value)return null;
  if(value instanceof Date){
    if(Number.isNaN(value.getTime()))return null;
    return new Date(value.getFullYear(),value.getMonth(),value.getDate());
  }
  const raw=String(value).trim();
  if(!raw)return null;
  let m=raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(m)return new Date(Number(m[1]),Number(m[2])-1,Number(m[3]));
  m=raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(m)return new Date(Number(m[3]),Number(m[2])-1,Number(m[1]));
  const parsed=new Date(raw);
  if(Number.isNaN(parsed.getTime()))return null;
  return new Date(parsed.getFullYear(),parsed.getMonth(),parsed.getDate());
}
function toLocalISODate(value){
  const d=parseLocalDate(value);
  if(!d)return '';
  const y=d.getFullYear();
  const m=String(d.getMonth()+1).padStart(2,'0');
  const day=String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}
function formatLocalDateMX(value){
  const d=parseLocalDate(value);
  if(!d)return value?String(value):'No especificado';
  const day=String(d.getDate()).padStart(2,'0');
  const month=String(d.getMonth()+1).padStart(2,'0');
  const year=d.getFullYear();
  return `${day}/${month}/${year}`;
}
function getTodayLocalMX(){return parseLocalDate(pulzzoBusinessDateMX());}
function formatMaybeDate(value){
  if(!value)return 'No especificado';
  return formatLocalDateMX(value);
}

function parsePatientAddressParts(raw){
  const value=String(raw||'').trim();
  if(!value)return {};
  const parts=value.split(',').map(x=>x.trim()).filter(Boolean);
  const first=parts[0]||'';
  const m=first.match(/^(.+?)\s+(\d+[A-Za-z0-9\-]*)$/);
  return {
    street:m?m[1]:first,
    exteriorNumber:m?m[2]:'No especificado',
    interiorNumber:'S/N',
    neighborhood:parts[1]||'No especificado',
    municipality:parts[2]||'Ciudad de México',
    city:parts[2]||'Ciudad de México',
    state:(parts[2]&&/cdmx|ciudad de méxico|ciudad de mexico/i.test(parts[2]))?'Ciudad de México':(parts[2]||'No especificado'),
    zip:'No especificado'
  };
}
function deriveBirthDateFromCurp(curp){
  const c=String(curp||'').trim().toUpperCase();
  const m=c.match(/^[A-Z]{4}(\d{2})(\d{2})(\d{2})/);
  if(!m)return '';
  const yy=Number(m[1]), mm=m[2], dd=m[3];
  const currentYear=(new Date()).getFullYear()%100;
  const century=yy<=currentYear?2000:1900;
  return `${century+yy}-${mm}-${dd}`;
}
function calculateAgeFromDate(dateValue){
  const d=parseLocalDate(dateValue);
  if(!d)return '';
  const today=getTodayLocalMX();
  let age=today.getFullYear()-d.getFullYear();
  const monthDiff=today.getMonth()-d.getMonth();
  if(monthDiff<0||(monthDiff===0&&today.getDate()<d.getDate()))age--;
  if(age<0||age>120)return '';
  return `${age} años`;
}

function patientPersonalData(p){
  const a=getPatientApplicationSource(p);
  const patient=p.patient||{};
  const r=a.patientRecipient||{};
  const address=a.address||{};
  const financial=a.financial||{};
  const identity=a.identity||a.ocr||{};
  const fullAddress=pickFirst(
    address.fullAddress,a.fullAddress,patient.fullAddress,
    [pickFirst(address.street,a.street),pickFirst(address.exterior,address.exteriorNumber,a.exteriorNumber),pickFirst(address.interior,address.interiorNumber,a.interiorNumber),pickFirst(address.neighborhood,address.colony,a.neighborhood,a.colony),pickFirst(address.city,a.city),pickFirst(address.state,a.state),pickFirst(address.zip,address.zipCode,address.postalCode,a.zip,a.zipCode,a.postalCode)].filter(Boolean).join(', ')
  );
  const parsedAddress=parsePatientAddressParts(fullAddress);
  const resolvedCurp=pickFirst(patient.curp,a.curp,identity.curp,a.ocrCurp);
  const resolvedBirthDate=pickFirst(patient.birthDate,a.birthDate,identity.birthDate,a.ocrBirthDate,deriveBirthDateFromCurp(resolvedCurp));

  const housingStatus=pickFirst(identity.housingStatus,a.housingStatus,a.housing,a.homeStatus,a.livingSituation,financial.housingStatus,patient.housingStatus);
  const housingPayment=pickFirst(identity.housingPayment,a.housingPayment,a.rentPayment,a.mortgagePayment,a.monthlyHousingPayment,financial.housingPayment,patient.housingPayment);
  const incomeType=pickFirst(a.incomeType,a.employmentType,a.incomeSource,financial.incomeType,patient.incomeType);
  const monthlyIncome=pickFirst(a.monthlyIncome,a.income,a.declaredIncome,financial.monthlyIncome,patient.monthlyIncome,patient.incomeMonthly);
  const comfortablePayment=pickFirst(a.comfortableMonthlyPayment,a.comfortablePayment,a.monthlyPayment,financial.comfortableMonthlyPayment,patient.comfortableMonthlyPayment,patient.comfortablePayment);

  return {
    creditHolder:pickFirst(r.borrowerName,a.borrowerName,a.creditHolder,patient.fullName),
    beneficiary:pickFirst(r.patientName,a.patientName,a.beneficiaryName,a.recipientName,a.patientRecipientName,patient.fullName),
    relationship:pickFirst(r.relationship,a.patientRelationship,a.relationship,a.beneficiaryRelationship),
    relationshipDetail:pickFirst(r.relationshipDetail,a.patientRelationshipDetail,a.relationshipDetail),
    fullName:pickFirst(patient.fullName,a.fullName,a.name),
    email:pickFirst(patient.email,patient.correo,a.email,a.correo),
    phone:pickFirst(patient.phone,patient.mobile,patient.cellphone,patient.whatsapp,a.phone,a.mobile,a.cellphone,a.whatsapp),
    curp:resolvedCurp,
    rfc:pickFirst(identity.rfc,patient.rfc,a.rfc),
    birthDate:resolvedBirthDate,
    age:calculateAgeFromDate(resolvedBirthDate),
    street:pickFirst(address.street,a.street,parsedAddress.street),
    exteriorNumber:pickFirst(address.exterior,address.exteriorNumber,a.exteriorNumber,parsedAddress.exteriorNumber),
    interiorNumber:pickFirst(address.interior,address.interiorNumber,a.interiorNumber,parsedAddress.interiorNumber),
    neighborhood:pickFirst(address.neighborhood,address.colony,a.neighborhood,a.colony,parsedAddress.neighborhood),
    municipality:pickFirst(address.municipality,a.municipality,parsedAddress.municipality),
    city:pickFirst(address.city,a.city,parsedAddress.city),
    state:pickFirst(address.state,a.state,parsedAddress.state),
    zip:pickFirst(address.zip,address.zipCode,address.postalCode,a.zip,a.zipCode,a.postalCode,parsedAddress.zip),
    fullAddress,
    housingStatus:humanHousing(housingStatus),
    housingStatusRaw:housingStatus,
    housingPayment,
    incomeType:humanIncomeType(incomeType),
    incomeTypeRaw:incomeType,
    monthlyIncome,
    comfortablePayment,
    occupation:pickFirst(a.occupation,a.activity,financial.occupation,patient.occupation),
    company:pickFirst(a.company,a.employer,financial.company,patient.company),
    seniority:pickFirst(a.seniority,a.employmentSeniority,financial.seniority,patient.seniority),
    ocrName:pickFirst(a.ocrName,a.ocrFullName,identity.ocrName,identity.ocrFullName,identity.name),
    ocrCurp:pickFirst(identity.curp,a.ocrCurp),
    ocrRfc:pickFirst(identity.rfc,a.ocrRfc),
    ocrBirthDate:pickFirst(identity.birthDate,a.ocrBirthDate),
    identityStatus:pickFirst(a.identityStatus,a.identityValidationStatus,identity.status),
    selfieStatus:pickFirst(a.selfieStatus,a.livenessStatus,identity.selfieStatus,identity.livenessStatus),
    ocrMatch:pickFirst(a.ocrMatch,a.nameMatch,a.curpMatch,a.rfcMatch,identity.ocrMatch),
    ciecChoice:pickFirst(a.ciecChoice,a.satPasswordChoice,a.sharesCiec,a.sharesSatPassword,a.ciecProvided,a.satPasswordProvided,financial.ciecChoice),
    ciecPassword:pickFirst(a.ciecPassword,a.satPassword,financial.ciecPassword)
  };
}

function patientPersonalInfo(k,v,full=false){
  return `<div class="info ${full?'info-full':''}"><small>${k}</small><strong>${escapeHtml(String(v??'—'))}</strong></div>`;
}
function hasSpecifiedValue(v){
  const text=String(v??'').trim();
  if(!text)return false;
  return !['no especificado','n/a','na','—','-','null','undefined'].includes(text.toLowerCase());
}
function patientEditField(id,label,value,type='text',full=false){
  return `<div class="field ${full?'patient-edit-full':''}"><label>${label}</label><input id="${id}" type="${type}" value="${escapeProcedureValue(value)}"${type==='tel'?' data-pz-phone inputmode="numeric"':''}></div>`;
}
function patientEditReadonly(id,label,value){
  // Dato calculado (se obtiene de la fecha de nacimiento): se ve como los demás campos, pero no se edita.
  return `<div class="field patient-edit-readonly"><label for="${id}">${label}</label><input id="${id}" type="text" value="${escapeProcedureValue(value)}" readonly aria-readonly="true"></div>`;
}
function patientEditSelect(id,label,value,options,full=false){
  const current=String(value||'');
  return `<div class="field ${full?'patient-edit-full':''}"><label>${label}</label><select id="${id}">${options.map(o=>`<option value="${escapeProcedureValue(o)}" ${current.toLowerCase()===String(o).toLowerCase()?'selected':''}>${o}</option>`).join('')}</select></div>`;
}
function isSamePatientAndBorrower(d){
  const borrower=String(d.creditHolder||d.fullName||'').trim().toLowerCase();
  const beneficiary=String(d.beneficiary||'').trim().toLowerCase();
  if(!beneficiary)return true;
  return borrower===beneficiary||['titular','sí, es para mí','si, es para mi','para mí','para mi'].includes(beneficiary);
}
function patientSharesCiec(d){
  const raw=String(d?.ciecChoice??'').trim().toLowerCase();
  const hasExplicitNo=raw.includes('no')||raw.includes('false')||raw.includes('prefiero subir')||raw.includes('sin ciec')||raw.includes('no compart');
  const hasExplicitYes=raw.includes('si')||raw.includes('sí')||raw.includes('true')||raw.includes('share')||raw.includes('comparte')||raw.includes('compartir')||raw.includes('con ciec');
  return !hasExplicitNo&&(hasExplicitYes||!!d?.ciecPassword);
}
function normalizedIncomeTypeText(d){
  return humanIncomeType(pickFirst(d?.incomeType,d?.incomeTypeRaw)).toLowerCase();
}
function isPayrollIncome(d){
  const income=normalizedIncomeTypeText(d);
  return income.includes('empleado con nómina')||income.includes('nomina')||income.includes('nómina')||income.includes('payroll');
}
function isIndependentIncome(d){
  const income=normalizedIncomeTypeText(d);
  return income.includes('independiente')||income.includes('negocio propio');
}
function isRentOrMortgageHousing(d){
  const status=humanHousing(d?.housingStatus||d?.housingStatusRaw||'').toLowerCase();
  return status==='pago renta'||status==='pago hipoteca';
}
function patientHousingMonthlyLabel(d){
  const status=humanHousing(d?.housingStatus||d?.housingStatusRaw||'');
  if(status==='No especificado')return 'No especificado';
  if(status==='Pago renta'||status==='Pago hipoteca')return hasSpecifiedValue(d?.housingPayment)?formatMaybeMoney(d?.housingPayment):'No especificado';
  if(status==='Casa propia sin hipoteca'||status==='Vivo con familiares')return 'No aplica';
  return 'No especificado';
}
function patientExpectedDocsText(d){
  if(isPayrollIncome(d))return 'Recibos de nómina y estados de cuenta';
  if(isIndependentIncome(d)){
    return patientSharesCiec(d)
      ? 'Contraseña SAT / CIEC y estados de cuenta'
      : 'Estados de cuenta, CSF, declaraciones anuales, declaración mensual y opinión de cumplimiento';
  }
  return 'No especificado';
}
function independentDocsSubcopy(p){
  const d=patientPersonalData(p);
  if(!isIndependentIncome(d))return 'La lista cambia según el tipo de ingreso capturado en Datos personales.';
  return patientSharesCiec(d)
    ? 'El paciente compartió su contraseña del SAT/CIEC. Solo se revisan la contraseña y los estados de cuenta.'
    : 'Si prefieres no compartir tu contraseña del SAT, necesitaremos estos documentos para revisar tu actividad e ingresos.';
}
function renderIncomeSpecificInfo(p,d){
  const income=normalizedIncomeTypeText(d);
  const ciecShared=patientSharesCiec(d);
  const housingRows=`
      ${patientPersonalInfo('Situación de vivienda',d.housingStatus||'No especificado')}
      ${patientPersonalInfo('¿Cuánto pagas al mes?',patientHousingMonthlyLabel(d))}`;
  let rows='';
  if(isPayrollIncome(d)){
    rows=`
      ${patientPersonalInfo('Tipo de ingreso',d.incomeType)}
      ${patientPersonalInfo('Ingresos mensuales',formatMaybeMoney(d.monthlyIncome))}
      ${patientPersonalInfo('Pago mensual cómodo',formatMaybeMoney(d.comfortablePayment))}
      ${housingRows}
      ${hasSpecifiedValue(d.company)?patientPersonalInfo('Empresa',d.company):''}
      ${hasSpecifiedValue(d.seniority)?patientPersonalInfo('Antigüedad',d.seniority):''}
      ${patientPersonalInfo('Documentos esperados',patientExpectedDocsText(d),true)}`;
  }else if(isIndependentIncome(d)){
    rows=`
      ${patientPersonalInfo('Tipo de ingreso',d.incomeType)}
      ${patientPersonalInfo('Ingresos mensuales',formatMaybeMoney(d.monthlyIncome))}
      ${patientPersonalInfo('Pago mensual cómodo',formatMaybeMoney(d.comfortablePayment))}
      ${housingRows}
      ${hasSpecifiedValue(d.occupation)?patientPersonalInfo('Actividad económica',d.occupation):''}
      ${patientPersonalInfo('RFC',d.rfc||'No especificado')}
      ${patientPersonalInfo('CIEC / contraseña SAT',ciecShared?'Compartida':'No compartida')}
      ${patientPersonalInfo('Documentos esperados',patientExpectedDocsText(d),true)}`;
  }else{
    rows=`
      ${patientPersonalInfo('Tipo de ingreso',d.incomeType)}
      ${patientPersonalInfo('Ingresos declarados',formatMaybeMoney(d.monthlyIncome))}
      ${patientPersonalInfo('Pago mensual cómodo',formatMaybeMoney(d.comfortablePayment))}
      ${housingRows}
      ${patientPersonalInfo('Documentos esperados',patientExpectedDocsText(d),true)}
      ${patientPersonalInfo('Notas de validación','Revisión manual del equipo operativo',true)}`;
  }
  return `<section class="patient-detail-section"><h3>Información financiera</h3><p class="patient-profile-copy">Información capturada para estimar capacidad de pago y definir documentación.</p><div class="info-grid">${rows}</div></section>`;
}
function startPatientPersonalEdit(){if(!requireCapability('patientActions'))return false;patientPersonalEditMode=true;patientTab='datos';renderPatientDetail();}
function cancelPatientPersonalEdit(){patientPersonalEditMode=false;patientTab='datos';renderPatientDetail();}
function renderPersonalDataTab(p){
  const d=patientPersonalData(p);
  const showHousingPayment=isRentOrMortgageHousing(d);
  const canEdit=can('patientActions');
  const samePatient=isSamePatientAndBorrower(d);
  if(patientPersonalEditMode&&canEdit){
    return `<div class="patient-profile-tab">
      <div class="patient-personal-toolbar">
        <button class="btn btn-sm btn-secondary" onclick="cancelPatientPersonalEdit()">Cancelar</button>
        <button class="btn btn-sm btn-primary" onclick="savePersonalDataEdit('${p.id}')">Guardar cambios</button>
      </div>
      <section class="patient-detail-section">
        <h3>Datos personales</h3>
        <p class="patient-profile-copy">Edita la información del acreditado y del paciente. Los cambios se guardan solo en esta demo local.</p>
        <div class="patient-edit-grid">
          ${patientEditField('editPersonalName','Nombre completo',d.fullName)}
          ${patientEditField('editPersonalBorrowerName','Acreditado / titular',d.creditHolder)}
          ${patientEditField('editPersonalBeneficiary','Nombre del paciente',d.beneficiary)}
          ${patientEditSelect('editPersonalRelationship','Relación',d.relationship,['Titular','Familiar - Abuelo/a','Familiar - Padre/Madre','Familiar - Hermano/a','Familiar - Hijo/a','Pareja','Otro'])}
          ${patientEditField('editPersonalEmail','Correo',d.email,'email')}
          ${patientEditField('editPersonalPhone','Celular',pzPhone(d.phone),'tel')}
          ${patientEditField('editPersonalCurp','CURP',d.curp)}
          ${patientEditField('editPersonalRfc','RFC',d.rfc)}
          ${patientEditField('editPersonalBirthDate','Fecha de nacimiento',d.birthDate,'date')}
          ${patientEditReadonly('editPersonalAge','Edad',d.age||'No especificado')}
          ${patientEditField('editPersonalRelationshipDetail','Detalle relación',d.relationshipDetail,'text',true)}
        </div>
      </section>
      <section class="patient-detail-section">
        <h3>Dirección</h3>
        <p class="patient-profile-copy">Domicilio capturado para validación y contacto operativo.</p>
        <div class="patient-edit-grid">
          ${patientEditField('editPersonalStreet','Calle',d.street)}
          ${patientEditField('editPersonalExteriorNumber','Número exterior',d.exteriorNumber)}
          ${patientEditField('editPersonalInteriorNumber','Número interior',d.interiorNumber)}
          ${patientEditField('editPersonalNeighborhood','Colonia',d.neighborhood)}
          ${patientEditField('editPersonalMunicipality','Alcaldía o municipio',d.municipality||d.city)}
          ${patientEditField('editPersonalState','Estado',d.state)}
          ${patientEditField('editPersonalZip','Código postal',d.zip)}
          ${patientEditSelect('editPersonalHousing','Situación de vivienda',d.housingStatus||'',['Pago renta','Pago hipoteca','Casa propia sin hipoteca','Vivo con familiares'])}
          ${patientEditField('editPersonalHousingPayment','¿Cuánto pagas al mes?',d.housingPayment)}
        </div>
      </section>
      <section class="patient-detail-section">
        <h3>Información financiera</h3>
        <div class="patient-edit-grid">
          ${patientEditSelect('editPersonalIncomeType','Tipo de ingreso',d.incomeTypeRaw||d.incomeType,['Empleado con nómina','Independiente o negocio propio'])}
          ${patientEditField('editPersonalMonthlyIncome','Ingresos mensuales',d.monthlyIncome)}
          ${patientEditField('editPersonalComfortablePayment','Pago mensual cómodo',d.comfortablePayment)}
          ${patientEditField('editPersonalOccupation','Ocupación / actividad',d.occupation)}
          ${patientEditField('editPersonalCompany','Empresa',d.company)}
          ${patientEditField('editPersonalSeniority','Antigüedad',d.seniority)}
          ${isIndependentIncome(d)?patientEditSelect('editPersonalCiecChoice','CIEC / contraseña SAT',patientSharesCiec(d)?'Compartida':'No compartida',['Compartida','No compartida'],true):''}
          ${isIndependentIncome(d)&&staffCanViewCiec()?patientEditField('editPersonalCiecPassword','Contraseña del SAT / CIEC',d.ciecPassword,'text',true):''}
        </div>
        <div class="patient-income-note" style="margin-top:12px">Al guardar, la administración actualizará visualmente los campos y documentos esperados según el tipo de ingreso seleccionado.</div>
      </section>
    </div>`;
  }
  return `<div class="patient-profile-tab">
    <div class="patient-personal-toolbar">
      ${canEdit?`<button class="btn btn-sm btn-secondary" onclick="startPatientPersonalEdit()">Editar datos</button>`:`<span class="patient-procedure-readonly">Solo lectura</span>`}
    </div>
    <section class="patient-detail-section">
      <h3>Datos personales</h3>
      <p class="patient-profile-copy">Información del acreditado y, cuando aplique, de la persona que recibirá el procedimiento.</p>
      <div class="info-grid">
        ${patientPersonalInfo('Acreditado',d.creditHolder||d.fullName||'No especificado')}
        ${patientPersonalInfo('Paciente',samePatient?'El acreditado también es el paciente':(d.beneficiary||'No especificado'))}
        ${patientPersonalInfo('Relación',samePatient?'Titular':(d.relationship||d.relationshipDetail||'No especificado'))}
        ${patientPersonalInfo('Correo',d.email||'No especificado')}
        ${patientPersonalInfo('Celular',pzPhone(d.phone)||'No especificado')}
        ${patientPersonalInfo('CURP',d.curp||'No especificado')}
        ${patientPersonalInfo('RFC',d.rfc||'No especificado')}
        ${patientPersonalInfo('Fecha de nacimiento',formatMaybeDate(d.birthDate))}
        ${patientPersonalInfo('Edad',d.age||'No especificado')}
      </div>
    </section>
    <section class="patient-detail-section">
      <h3>Dirección</h3>
      <p class="patient-profile-copy">Domicilio capturado para validación y contacto operativo.</p>
      <div class="info-grid">
        ${patientPersonalInfo('Calle',d.street||'No especificado')}
        ${patientPersonalInfo('Número exterior',d.exteriorNumber||'No especificado')}
        ${patientPersonalInfo('Número interior',d.interiorNumber||'No especificado')}
        ${patientPersonalInfo('Colonia',d.neighborhood||'No especificado')}
        ${patientPersonalInfo('Alcaldía o municipio',d.municipality||d.city||'No especificado')}
        ${patientPersonalInfo('Estado',d.state||'No especificado')}
        ${patientPersonalInfo('Código postal',d.zip||'No especificado')}
        ${patientPersonalInfo('Situación de vivienda',d.housingStatus||'No especificado')}
        ${patientPersonalInfo('¿Cuánto pagas al mes?',patientHousingMonthlyLabel(d))}
      </div>
    </section>
    ${renderIncomeSpecificInfo(p,d)}
  </div>`;
}
function openEditPersonalDataModal(patientId){
  if(!requireCapability('patientActions'))return false;
  patientPersonalEditMode=true;
  patientTab='datos';
  renderPatientDetail();
}
function savePersonalDataEdit(patientId){
  if(!requireCapability('patientActions'))return false;
  const p=db.patients.find(x=>x.id===patientId);
  if(!p)return;
  const email=($('#editPersonalEmail')?.value||'').trim();
  const phone=($('#editPersonalPhone')?.value||'').trim();
  const digits=normalizePhoneDigits(phone);
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return toast('Correo inválido','err');
  if(digits&&digits.length!==10)return toast('El celular debe tener 10 dígitos','err');
  const beforePersonal=(typeof PulzzoAuditDiff!=='undefined'&&PulzzoAuditDiff.personalSnapshot)?PulzzoAuditDiff.personalSnapshot(p):null;
  const a=p.application||{};
  p.application=a;
  if(!p.patient)p.patient={};
  if(!a.address)a.address={};
  if(!a.financial)a.financial={};
  if(!a.identity)a.identity={};
  if(!a.patientRecipient)a.patientRecipient={};
  p.patient.fullName=($('#editPersonalName')?.value||'').trim();
  p.patient.email=email;
  p.patient.phone=digits||phone;
  p.patient.curp=($('#editPersonalCurp')?.value||'').trim();
  p.patient.rfc=($('#editPersonalRfc')?.value||'').trim();
  p.patient.birthDate=($('#editPersonalBirthDate')?.value||'').trim();
  a.borrowerName=($('#editPersonalBorrowerName')?.value||p.patient.fullName||'').trim();
  a.patientRecipient.patientName=($('#editPersonalBeneficiary')?.value||'').trim();
  a.patientRecipient.relationship=($('#editPersonalRelationship')?.value||'').trim();
  a.patientRecipient.relationshipDetail=($('#editPersonalRelationshipDetail')?.value||'').trim();
  a.housingStatus=humanHousing(($('#editPersonalHousing')?.value||'').trim());
  a.housingPayment=isRentOrMortgageHousing({housingStatus:a.housingStatus})?(($('#editPersonalHousingPayment')?.value||'').trim()):'';
  a.address.street=($('#editPersonalStreet')?.value||'').trim();
  a.address.exteriorNumber=($('#editPersonalExteriorNumber')?.value||'').trim();
  a.address.interiorNumber=($('#editPersonalInteriorNumber')?.value||'').trim();
  a.address.neighborhood=($('#editPersonalNeighborhood')?.value||'').trim();
  a.address.municipality=($('#editPersonalMunicipality')?.value||'').trim();
  a.address.city=a.address.municipality;
  a.address.state=($('#editPersonalState')?.value||'').trim();
  a.address.zip=($('#editPersonalZip')?.value||'').trim();
  a.address.fullAddress=[a.address.street,a.address.exteriorNumber,a.address.interiorNumber,a.address.neighborhood,a.address.municipality,a.address.state,a.address.zip].filter(Boolean).join(', ');
  p.patient.address=a.address.fullAddress;
  a.incomeType=($('#editPersonalIncomeType')?.value||'').trim();
  p.patient.incomeType=a.incomeType;
  a.monthlyIncome=($('#editPersonalMonthlyIncome')?.value||'').trim();
  p.patient.incomeMonthly=a.monthlyIncome;
  a.comfortableMonthlyPayment=($('#editPersonalComfortablePayment')?.value||'').trim();
  a.occupation=($('#editPersonalOccupation')?.value||'').trim();
  a.company=($('#editPersonalCompany')?.value||'').trim();
  a.seniority=($('#editPersonalSeniority')?.value||'').trim();
  const ciecChoice=$('#editPersonalCiecChoice');
  if(ciecChoice)a.ciecChoice=ciecChoice.value==='Compartida'?'si':'no';
  const ciecInput=$('#editPersonalCiecPassword');
  if(ciecInput)a.ciecPassword=(ciecInput.value||'').trim();
  const afterPersonal=(typeof PulzzoAuditDiff!=='undefined'&&PulzzoAuditDiff.personalSnapshot)?PulzzoAuditDiff.personalSnapshot(p):null;
  addEntityEvent(p,'Datos personales actualizados','Backoffice editó datos personales o financieros',beforePersonal,afterPersonal);
  persist();
  patientPersonalEditMode=false;
  patientTab='datos';
  renderPatientDetail();
  toast('Datos actualizados');
}

function docNameForSearch(doc){
  return String(doc.type||doc.key||doc.name||doc.label||'').toLowerCase();
}
function makeExpectedDoc(key,name,description,status='pending'){
  return {type:key,key,name,label:name,description,status,expectedOnly:true};
}
function documentStatusLabel(doc){
  return formatOperationalStatus(doc.status||doc.documentStatus||'pending','documents');
}
function documentDecisionLabel(status){
  return formatOperationalStatus(status,'documents');
}
function documentRejectReasonFromStatus(status){
  const key=typeof normalizeStatusKey==='function'?normalizeStatusKey(status):String(status||'').toLowerCase();
  if(key==='correction_required'||key==='correction'||key==='correccion_requerida'||key==='correccion_required')return 'Para corregir';
  if(key==='rejected'||key==='rechazado')return 'No válido';
  return '';
}
function documentAllowsReupload(doc){
  const key=typeof normalizeStatusKey==='function'?normalizeStatusKey(doc&&doc.status):String(doc&&doc.status||'').toLowerCase();
  return key==='correction_required'||key==='correction'||key==='correccion_requerida'||key==='correccion_required';
}
function documentReviewSnapshot(doc,file){
  const src=file||doc||{};
  const status=src.status||doc.status||'';
  return {
    estatus:documentDecisionLabel(status),
    motivo:src.rejectReasonType||doc.rejectReasonType||documentRejectReasonFromStatus(status),
    comentario:src.rejectionReason||src.correctionReason||src.rejectReasonMessage||doc.rejectionReason||doc.correctionReason||''
  };
}
function applyDocumentDecisionFields(target,status,reason,reasonType){
  target.status=status;
  if(status==='approved')return target;
  if(reasonType)target.rejectReasonType=reasonType;
  else if(status==='correction_required')target.rejectReasonType='Para corregir';
  else if(status==='rejected')target.rejectReasonType='No válido';
  if(status==='correction_required'){
    target.correctionReason=reason||'';
    target.rejectionReason=reason||'';
    target.correctionRequestedAt=now();
  }else if(status==='rejected'){
    target.rejectionReason=reason||'';
    if(reason)target.rejectReasonMessage=reason;
  }
  return target;
}
function docPillClass(status){
  const s=String(status||'pending').toLowerCase();
  if(s==='approved'||s==='aprobado')return 'pill-green';
  if(s==='rejected'||s==='rechazado')return 'pill-red';
  if(s==='correction_required'||s.includes('correccion')||s.includes('corrección'))return 'pill-red';
  if(s==='pending'||s==='pendiente')return 'pill-gray';
  return 'pill-aqua';
}
function documentFiles(doc){
  if(Array.isArray(doc.files)&&doc.files.length)return doc.files.map((f,i)=>typeof f==='string'?{name:f,fileName:f,status:doc.status,index:i}:f);
  const fileName=doc.fileName||doc.file||doc.name||doc.label||doc.type;
  return fileName?[{name:fileName,fileName,status:doc.status,index:0,mimeType:doc.mimeType,size:doc.size}]:[];
}

function isFinancialMultiDoc(doc){
  const n=docNameForSearch(doc)+' '+String(doc.description||'').toLowerCase();
  if(n.includes('domicilio')||n.includes('proof')||n.includes('address'))return false;
  return n.includes('bank')||n.includes('estado de cuenta')||n.includes('estados de cuenta')||n.includes('recibo')||n.includes('nómina')||n.includes('nomina')||n.includes('payroll');
}
function documentFilesForRender(doc){
  let files=documentFiles(doc);
  const n=docNameForSearch(doc);
  const label=doc.label||doc.name||doc.type||'documento';
  if(files.length<=1 && isFinancialMultiDoc(doc)){
    const base=String(files[0]?.fileName||files[0]?.name||label).replace(/\.pdf$/i,'');
    const kind=n.includes('recibo')||n.includes('nomina')||n.includes('nómina')?'recibo_nomina':'estado_cuenta';
    files=[1,2,3].map((x,i)=>({
      name:files[i]?.name||files[i]?.fileName||`${kind}_${x}.pdf`,
      fileName:files[i]?.fileName||files[i]?.name||`${kind}_${x}.pdf`,
      mimeType:files[i]?.mimeType||files[i]?.type||'application/pdf',
      size:files[i]?.size||'',
      status:i===0?(doc.status||'pending'):(files[i]?.status||'review'),
      rejectionReason:i===0?(doc.rejectionReason||doc.reason||doc.correctionReason||doc.rejectReason||''):(files[i]?.rejectionReason||files[i]?.reason||files[i]?.correctionReason||'')
    }));
  }
  return files;
}
function isCiecDocument(doc){
  const n=docNameForSearch(doc)+' '+String(doc.label||doc.name||doc.description||'').toLowerCase();
  return n.includes('ciec')||n.includes('contraseña sat')||n.includes('password sat');
}
function staffCanViewCiec(){
  try{
    const current=typeof staffCurrentSession==='function'?staffCurrentSession():(typeof session!=='undefined'?session:null);
    if(current&&staffAccess&&typeof staffAccess.canViewCiec==='function')return !!staffAccess.canViewCiec(current);
    if(!current)return false;
    const roles=[].concat(current.roles||[]);
    const id=String(current.roleId||current.role||'').toLowerCase();
    const label=String(current.label||current.roleLabel||'').toLowerCase();
    return roles.includes('admin')||roles.includes('risk')||id==='admin'||id==='risk'||label==='administrador'||label==='riesgo';
  }catch(error){return false;}
}
function renderCiecDocumentRow(patientId,doc){
  const id=doc.id||doc.key||doc.type||'ciec';
  const status=doc.status||doc.documentStatus||'pending';
  const secret=staffCanViewCiec()?(doc.secretValue||doc.ciecPassword||''):'';
  const canReveal=staffCanViewCiec()&&!!secret;
  const reason=doc.rejectionReason||doc.reason||doc.correctionReason||doc.rejectReason||'';
  return `<div class="document-op-row document-sensitive-row" id="docrow-${escapeProcedureValue(String(id)).replace(/[^a-zA-Z0-9_-]/g,'')}">
    <div class="document-op-main">
      <strong>${escapeHtml(String(doc.label||doc.name||'Contraseña del SAT / CIEC'))}</strong>
      <small>${escapeHtml(String(doc.description||'No es la e.firma (FIEL). Pulzzo solo usa la CIEC para consultar la información fiscal del paciente con el SAT.'))}</small>
      ${reason?`<div class="document-reason"><b>Motivo de corrección/rechazo:</b> ${escapeHtml(String(reason))}</div>`:''}
    </div>
    <div class="document-sensitive-value">${canReveal?`<span data-secret="${escapeProcedureValue(secret)}">••••••••</span><button type="button" class="document-eye-btn" aria-label="Mostrar u ocultar contraseña SAT / CIEC" onclick="toggleDocumentSecret(this)">${eyeIconSvg()}</button>`:`<span>••••••••</span>`}</div>
    <span class="pill ${docPillClass(status)}">${documentStatusLabel(doc)}</span>
    <div class="document-actions document-sensitive-actions"><button class="btn btn-sm btn-approve" onclick="backofficePatientDocAction('${patientId}','${escapeProcedureValue(id)}','approved')" ${!can('docs')?'disabled':''}>Aprobar</button><button class="btn btn-sm btn-danger" onclick="backofficePatientDocReject('${patientId}','${escapeProcedureValue(id)}')" ${!can('docs')?'disabled':''}>Rechazar</button></div>
  </div>`;
}
function eyeIconSvg(){
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
}
function toggleDocumentSecret(btn){
  const wrap=btn.closest('.document-sensitive-value');
  const span=wrap?.querySelector('span');
  if(!span)return;
  const showing=span.dataset.showing==='true';
  span.textContent=showing?'••••••••':(span.dataset.secret||'No registrada');
  span.dataset.showing=showing?'false':'true';
  btn.classList.toggle('is-visible',!showing);
}
function renderDocumentRow(patientId,doc){
  if(isCiecDocument(doc))return renderCiecDocumentRow(patientId,doc);
  const id=doc.id||doc.key||doc.type||doc.name||'doc';
  const label=doc.label||doc.name||doc.type||'Documento';
  const status=doc.status||doc.documentStatus||'pending';
  const reason=doc.rejectionReason||doc.reason||doc.correctionReason||doc.rejectReason||'';
  const files=documentFiles(doc);
  const hasMultiple=files.length>1;
  const fileName=files[0]?.fileName||files[0]?.name||doc.fileName||label;
  const showMainReason=!!reason&&!hasMultiple;
  const description=doc.description||`${files.length||0} archivo${files.length===1?'':'s'} adjunto${files.length===1?'':'s'}`;
  return `<div class="document-op-row has-files ${String(status).toLowerCase().includes('correction')||String(status).toLowerCase().includes('corrección')||String(status).toLowerCase().includes('correccion')?'document-needs-correction':''}" id="docrow-${escapeProcedureValue(String(id)).replace(/[^a-zA-Z0-9_-]/g,'')}">
    <div class="document-op-main">
      <strong>${escapeHtml(String(label))}</strong>
      <small>${escapeHtml(String(description))}</small>
      ${showMainReason?`<div class="document-reason"><b>Motivo de corrección/rechazo:</b> ${escapeHtml(String(reason))}</div>`:''}
    </div>
    <span class="pill ${docPillClass(status)}">${documentStatusLabel(doc)}</span>
    <div class="document-actions">
      <div class="document-main-actions">
        <button class="btn btn-sm btn-secondary" onclick="openDocumentReview('patient','${patientId}','${escapeProcedureValue(id)}')">Revisar</button>${hasMultiple?`<button class="btn btn-sm btn-secondary" onclick="togglePatientDocFiles(this)">Ver documentos</button>`:''}
      </div>
    </div>
    ${hasMultiple?`<div class="document-file-list">${files.map((f,i)=>{
      const fileStatus=f.status||doc.status||'review';
      const fileReason=f.rejectionReason||f.reason||f.correctionReason||'';
      const rejected=String(fileStatus).toLowerCase().includes('reject')||String(fileStatus).toLowerCase().includes('rechaz')||String(fileStatus).toLowerCase().includes('correction')||String(fileStatus).toLowerCase().includes('corrección')||String(fileStatus).toLowerCase().includes('correccion');
      const fn=escapeProcedureValue(f.fileName||f.name||`Archivo ${i+1}`);
      return `<div class="document-file-row ${rejected?'document-file-issue':''}"><div><b>${escapeHtml(String(f.name||f.fileName||`Archivo ${i+1}`))}</b><small>${escapeHtml(String(f.mimeType||f.type||'Archivo'))}${f.size?` · ${escapeHtml(String(f.size))}`:''}</small>${fileReason?`<div class="document-reason"><b>Motivo de corrección/rechazo:</b> ${escapeHtml(String(fileReason))}</div>`:''}</div><span class="pill ${docPillClass(fileStatus)}">${labelStatus(fileStatus)}</span><div class="document-file-actions"><button class="btn btn-sm btn-secondary" onclick="openDocumentReview('patient','${patientId}','${escapeProcedureValue(id)}',${i})">Revisar</button></div></div>`;
    }).join('')}</div>`:''}
  </div>`;
}
function togglePatientDocFiles(btn){
  const row=btn.closest('.document-op-row');
  if(!row)return;
  row.classList.toggle('expanded');
  btn.textContent=row.classList.contains('expanded')?'Ocultar documentos':'Ver documentos';
}
function renderOtherDocumentUploader(patientId){
  return `<div class="document-upload-card clean-uploader">
    <div class="document-upload-grid clean-uploader-grid">
      <div class="field document-upload-name"><label>Nombre del documento</label><input id="otherDocName" placeholder="Ej. Carta aclaratoria, comprobante adicional"></div>
      <div class="field document-upload-files"><label>Adjuntos</label><input id="otherDocFiles" class="document-upload-native" type="file" multiple onchange="updateOtherDocFileLabel(this)"><div class="document-file-picker"><button type="button" class="btn btn-primary" onclick="document.getElementById('otherDocFiles').click()">Seleccionar archivo</button><span id="otherDocFileLabel">Sin archivos seleccionados</span></div></div>
      <button class="btn btn-primary document-add-btn" onclick="addPatientOtherDocument('${patientId}')">Agregar documento</button>
    </div>
    <div class="document-upload-help">Documento interno: se agregará solo a esta solicitud y quedará con estatus En revisión.</div>
  </div>`;
}
function updateOtherDocFileLabel(input){
  const label=document.getElementById('otherDocFileLabel');
  if(!label)return;
  const count=input?.files?.length||0;
  label.textContent=count?`${count} archivo${count===1?'':'s'} seleccionado${count===1?'':'s'}`:'Sin archivos seleccionados';
}
function documentGroup(patientId,title,docs,subcopy='',options={}){
  return `<section class="patient-detail-section">
    <h3>${title}</h3>
    ${subcopy?`<p class="patient-profile-copy">${subcopy}</p>`:''}
    ${options.uploader?renderOtherDocumentUploader(patientId):''}
    <div class="document-op-list">${docs.length?docs.map(d=>renderDocumentRow(patientId,d)).join(''):`<div class="patient-procedure-ok">Sin documentos registrados.</div>`}</div>
  </section>`;
}
function addPatientOtherDocument(patientId){
  if(!requireCapability('patientActions')||!requireCapability('docs'))return false;
  const p=db.patients.find(x=>x.id===patientId);
  if(!p)return;
  const name=($('#otherDocName')?.value||'').trim();
  const input=$('#otherDocFiles');
  const files=[...(input?.files||[])];
  if(!name)return toast('Agrega el nombre del documento','err');
  if(!files.length)return toast('Adjunta al menos un archivo','err');
  if(!Array.isArray(p.documents))p.documents=[];
  const doc={id:'other_'+Date.now(),type:name,label:name,name,description:`${files.length} archivo${files.length===1?'':'s'} agregado${files.length===1?'':'s'} por backoffice`,status:'review',source:'backoffice',files:files.map(f=>({name:f.name,fileName:f.name,mimeType:f.type||'Archivo',size:`${(f.size/1024/1024).toFixed(1)} MB`,status:'review'})),createdAt:now(),addedBy:session?.email||'backoffice'};
  p.documents.push(doc);
  addEntityEvent(p,'Documento interno agregado',name);
  persist();
  patientTab='documentos';
  renderPatientDetail();
  toast('Documento agregado');
}
function patientExpectedFinancialDocs(p){
  const d=patientPersonalData(p);
  const sharesCiec=patientSharesCiec(d);

  if(isPayrollIncome(d)){
    return [
      makeExpectedDoc('payrollReceipts','Recibos de nómina','3 recibos de nómina más recientes'),
      makeExpectedDoc('bankStatements','Estados de cuenta','Sube tus 3 estados de cuenta más recientes en PDF.')
    ];
  }

  if(isIndependentIncome(d)){
    if(sharesCiec){
      return [
        {...makeExpectedDoc('ciec','Contraseña del SAT / CIEC','No es la e.firma (FIEL). Pulzzo solo usa la CIEC para consultar la información fiscal del paciente con el SAT.',d.ciecPassword?'review':'pending'),sensitive:true,secretValue:d.ciecPassword||''},
        makeExpectedDoc('bankStatements','Estados de cuenta','Sube tus 3 estados de cuenta más recientes en PDF.')
      ];
    }
    return [
      makeExpectedDoc('bankStatements','Estados de cuenta','Sube tus 3 estados de cuenta más recientes en PDF.'),
      makeExpectedDoc('csf','Constancia de situación fiscal','Sube tu constancia de situación fiscal actualizada, no mayor a un mes.'),
      makeExpectedDoc('annualTaxReturns','Declaraciones anuales','Sube tus últimas 2 declaraciones anuales.'),
      makeExpectedDoc('monthlyTaxReturn','Declaración mensual','Sube tu última declaración mensual.'),
      makeExpectedDoc('taxComplianceOpinion','Opinión de cumplimiento','Sube tu opinión de cumplimiento vigente.')
    ];
  }

  return [];
}
function mergeExistingDocs(expected,existing){
  const used=new Set();
  return expected.map(exp=>{
    const expName=String(exp.name||'').toLowerCase();
    const expKey=String(exp.key||'').toLowerCase();
    const match=existing.find((doc,i)=>{
      if(used.has(i))return false;
      const n=docNameForSearch(doc);
      return n.includes(expKey)||n.includes(expName.split(' ')[0])||expName.split(' ').some(part=>part.length>4&&n.includes(part));
    });
    if(match){used.add(existing.indexOf(match));return {...exp,...match,label:match.label||match.name||exp.name,description:match.description||exp.description,expectedOnly:false};}
    return exp;
  });
}
function renderDocumentsTab(p){
  const a=p.application||{};
  const docs=Array.isArray(p.documents)?p.documents:[];
  const identityExpected=[
    makeExpectedDoc('ineFront','INE frente','Identificación oficial'),
    makeExpectedDoc('ineBack','INE reverso','Identificación oficial'),
    makeExpectedDoc('videoSelfie','Video selfie','Prueba de vida')
  ];
  const addressExpected=[makeExpectedDoc('proofOfAddress','Comprobante de domicilio','Comprobante de domicilio reciente')];
  const financialExpected=patientExpectedFinancialDocs(p);
  const identityDocs=mergeExistingDocs(identityExpected,docs);
  const addressDocs=mergeExistingDocs(addressExpected,docs);
  const financialDocs=mergeExistingDocs(financialExpected,docs);
  const knownKeys=['ine','selfie','video','address','domicilio','bank','estado','nomina','nómina','payroll','ciec','sat','csf','constancia','annual','declaracion','declaración','monthly','opinion','opinión','income','ingreso'];
  const otherDocs=docs.filter(d=>!knownKeys.some(k=>docNameForSearch(d).includes(k)));
  const authStatus=pickFirst(a.creditAuthConfirmed?'Vigente':'Pendiente',a.bureauAuthorizationStatus,a.bureauStatus,'Pendiente');
  return `<div class="patient-documents-tab patient-profile-tab">
    <section class="patient-detail-section">
      <h3>Autorización crediticia</h3>
      <p class="patient-profile-copy">Evidencia del consentimiento electrónico y NIP de autorización.</p>
      <div class="document-auth-grid">
        ${patientPersonalInfo('Estado',authStatus)}
        ${patientPersonalInfo('Medio de confirmación',pickFirst(a.creditAuthMedium,a.bureauAuthMedium,a.authorizationMedium,'SMS'))}
        ${patientPersonalInfo('Fecha de autorización',formatMaybeDate(pickFirst(a.creditAuthDate,a.bureauAuthorizedAt,a.bureauAuthorizationDate)))}
        ${patientPersonalInfo('Vigencia Buró',formatMaybeDate(pickFirst(a.creditAuthValidUntil,a.bureauValidUntil)))}
        ${patientPersonalInfo('NIP requerido',a.requiresBureauNip?'Sí':'No')}
        ${patientPersonalInfo('Estatus Buró',patientStatusLabel(pickFirst(a.bureauAuthorizationStatus,a.bureauStatus,'authorized')))}
      </div>
    </section>
    ${documentGroup(p.id,'Identidad',identityDocs,'INE y prueba de vida del acreditado.')}
    ${documentGroup(p.id,'Domicilio',addressDocs,'Comprobante de domicilio del acreditado.')}
    ${documentGroup(p.id,'Documentos por tipo de ingreso',financialDocs,independentDocsSubcopy(p))}
    ${documentGroup(p.id,'Otros documentos',otherDocs,'Agrega documentos internos con nombre y uno o varios adjuntos.',{uploader:true})}
  </div>`;
}
function findPatientDocument(p,docId){
  if(reviewContext)return (p.documents||[]).find(d=>d.id===docId);
  if(!Array.isArray(p.documents))p.documents=[];
  const key=String(docId||'').toLowerCase();
  let doc=p.documents.find(d=>String(d.id||'').toLowerCase()===key||String(d.key||'').toLowerCase()===key||String(d.type||'').toLowerCase()===key||String(d.name||'').toLowerCase()===key);
  if(!doc){
    doc={id:docId,type:docId,fileName:'Documento pendiente',source:'backoffice',status:'pending',simulatedPreview:'Documento esperado por backoffice'};
    p.documents.push(doc);
  }
  return doc;
}
function backofficePatientDocAction(patientId,docId,status,reason='',reasonType=''){
  if(reviewContext&&!reviewTargetValid('patient',patientId,docId,null))return false;
  if(!requireCapability('patientActions')||!requireCapability('docs'))return false;
  const p=db.patients.find(x=>x.id===patientId);
  if(!p)return false;
  const d=findPatientDocument(p,docId);
  if(!d)return false;
  const before=documentReviewSnapshot(d);
  applyDocumentDecisionFields(d,status,reason,reasonType);
  d.reviewedBy=session?.email||'backoffice';
  d.reviewedAt=now();
  const after=documentReviewSnapshot(d);
  addEntityEvent(p,`${d.type||docId}: ${documentDecisionLabel(status)}`,d.rejectionReason||d.correctionReason||'',before,after);
  persist();
  patientTab='documentos';
  renderPatientDetail();
  toast(`${d.type||docId}: ${documentDecisionLabel(status)}`);
  return true;
}
function openPatientDocCorrection(patientId,docId){
  modal(`<div class="modal-head"><div><h3>Pedir corrección</h3><p>Escribe la razón que verá el cliente en su perfil para volver a subir este documento.</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body"><div class="field"><label>Razón de corrección</label><textarea id="modalCorrectionReason" placeholder="Ej. El documento no corresponde al periodo solicitado o no se ve completo."></textarea></div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" onclick="savePatientDocCorrection('${patientId}','${docId}')">Guardar corrección</button></div>`);
}
function savePatientDocCorrection(patientId,docId){
  if(reviewContext&&!reviewTargetValid('patient',patientId,docId,null))return false;
  const reason=($('#modalCorrectionReason')?.value||'').trim();
  if(!reason)return toast('Escribe la razón de corrección','err');
  backofficePatientDocAction(patientId,docId,'correction_required',reason);
  closeModal();
}

const patientDocRejectMessages={
  'Documento ilegible':'Por favor vuelve a subir el documento. La imagen o archivo no es legible y no podemos validar la información.',
  'Documento incompleto':'Por favor vuelve a subir el documento completo. Falta información necesaria para poder validarlo.',
  'Documento no corresponde al periodo solicitado':'Por favor vuelve a subir el documento correcto. El archivo no corresponde al periodo solicitado.',
  'Documento vencido':'Por favor vuelve a subir un documento vigente. El archivo enviado está vencido o fuera del periodo permitido.',
  'Documento no corresponde al titular':'Por favor vuelve a subir el documento correcto. El archivo enviado no corresponde al titular de la solicitud.',
  'Archivo incorrecto':'Por favor vuelve a subir el archivo correcto. El documento enviado no corresponde al tipo de documento solicitado.',
  'Falta una página o información':'Por favor vuelve a subir el documento completo. Falta una página o información necesaria para la revisión.',
  'No coincide con la información capturada':'Por favor revisa y vuelve a subir el documento. La información del archivo no coincide con los datos capturados en tu solicitud.',
  'Otro motivo':''
};
function patientDocRejectOptions(){
  return ['Selecciona un motivo','Documento ilegible','Documento incompleto','Documento no corresponde al periodo solicitado','Documento vencido','Documento no corresponde al titular','Archivo incorrecto','Falta una página o información','No coincide con la información capturada','Otro motivo']
    .map(x=>`<option value="${escapeProcedureValue(x)}">${escapeHtml(x)}</option>`).join('');
}
function updatePatientDocRejectMessage(){
  const reason=$('#modalRejectReasonType')?.value||'';
  const msg=$('#modalRejectMessage');
  const err=$('#modalRejectError');
  if(err)err.classList.add('hidden');
  if(msg)msg.value=patientDocRejectMessages[reason]||'';
}
function renderPatientRejectModal(title,subtitle,saveAction){
  return `<div class="modal-head"><div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(subtitle)}</p></div><button class="x" onclick="closeModal()">×</button></div>
  <div class="modal-body">
    <div id="modalRejectError" class="document-reason hidden" style="margin-bottom:12px">Selecciona un motivo y escribe el mensaje que verá el cliente.</div>
    <div class="field"><label>Motivo de rechazo</label><select id="modalRejectReasonType" onchange="updatePatientDocRejectMessage()">${patientDocRejectOptions()}</select></div>
    <div class="field"><label>Mensaje para el cliente</label><textarea id="modalRejectMessage" placeholder="Selecciona un motivo o escribe el mensaje que verá el cliente."></textarea></div>
  </div>
  <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-danger" onclick="${saveAction}">Guardar rechazo</button></div>`;
}
function getPatientRejectModalValues(){
  const reasonType=($('#modalRejectReasonType')?.value||'').trim();
  const message=($('#modalRejectMessage')?.value||'').trim();
  if(!reasonType||reasonType==='Selecciona un motivo'||!message){
    const err=$('#modalRejectError');
    if(err)err.classList.remove('hidden');
    return null;
  }
  return {reasonType,message};
}
function backofficePatientDocReject(patientId,docId){
  openDocumentRejectModal({kind:'patient',ownerId:patientId,docId,fileIndex:null});
}
function savePatientDocReject(patientId,docId){
  if(reviewContext&&!reviewTargetValid('patient',patientId,docId,null))return false;
  if(!requireCapability('patientActions')||!requireCapability('docs'))return false;
  const result=getPatientRejectModalValues();
  if(!result)return;
  const p=db.patients.find(x=>x.id===patientId);
  if(p){
    const d=findPatientDocument(p,docId);
    d.rejectReasonType=result.reasonType;
    d.rejectReasonMessage=result.message;
  }
  backofficePatientDocAction(patientId,docId,'correction_required',result.message);
  closeModal();
  toast('Documento rechazado');
}
function ensurePatientDocumentFiles(doc){
  if(Array.isArray(doc.files)){doc.files=doc.files.map((f,index)=>{if(typeof f!=='string')return f;const normalized={fileName:f,name:f,status:doc.status||'pending'};if(reviewContext?.documentRef===doc&&reviewContext.attachmentIndex===index&&reviewContext.attachmentRef===f)reviewContext.attachmentRef=normalized;return normalized;});}
  if(!Array.isArray(doc.files)||!doc.files.length){
    doc.files=documentFilesForRender(doc).map(f=>({
      name:f.name||f.fileName||doc.fileName||doc.type||'Documento',
      fileName:f.fileName||f.name||doc.fileName||doc.type||'Documento',
      mimeType:f.mimeType||f.type||'application/pdf',
      size:f.size||'',
      status:f.status||doc.status||'review',
      rejectionReason:f.rejectionReason||f.reason||f.correctionReason||''
    }));
  }
  return doc.files;
}
function refreshDocumentGroupStatus(doc){
  const files=Array.isArray(doc.files)?doc.files:[];
  if(!files.length)return;
  const statuses=files.map(f=>String(f.status||'pending').toLowerCase());
  if(statuses.every(s=>s==='approved'||s==='aprobado'))doc.status='approved';
  else if(statuses.some(s=>s==='rejected'||s==='correction_required'||s.includes('rechaz')||s.includes('correccion')||s.includes('corrección')))doc.status='correction_required';
  else if(statuses.some(s=>s==='review'||s.includes('revision')||s.includes('revisión')))doc.status='review';
  else doc.status='pending';
}
function backofficePatientDocFileAction(patientId,docId,fileIndex,status,reason='',reasonType=''){
  if(reviewContext&&!reviewTargetValid('patient',patientId,docId,fileIndex))return false;
  if(!requireCapability('patientActions')||!requireCapability('docs'))return false;
  const p=db.patients.find(x=>x.id===patientId);
  if(!p)return false;
  const d=findPatientDocument(p,docId);
  const files=ensurePatientDocumentFiles(d);
  const f=files[fileIndex];
  if(!f){toast('No encontré el archivo','err');return false;}
  const before=documentReviewSnapshot(d,f);
  applyDocumentDecisionFields(f,status,reason,reasonType);
  f.reviewedBy=session?.email||'backoffice';
  f.reviewedAt=now();
  refreshDocumentGroupStatus(d);
  const after=documentReviewSnapshot(d,f);
  addEntityEvent(p,`${f.name||f.fileName}: ${documentDecisionLabel(status)}`,f.rejectionReason||f.correctionReason||'',before,after);
  persist();
  patientTab='documentos';
  renderPatientDetail();
  toast(status==='approved'?'Archivo aprobado':`Archivo: ${documentDecisionLabel(status)}`);
  return true;
}
function backofficePatientDocFileReject(patientId,docId,fileIndex){
  openDocumentRejectModal({kind:'patient',ownerId:patientId,docId,fileIndex});
}
function savePatientDocFileReject(patientId,docId,fileIndex){
  if(reviewContext&&!reviewTargetValid('patient',patientId,docId,fileIndex))return false;
  if(!requireCapability('patientActions')||!requireCapability('docs'))return false;
  const result=getPatientRejectModalValues();
  if(!result)return;
  const p=db.patients.find(x=>x.id===patientId);
  if(p){
    const d=findPatientDocument(p,docId);
    const files=ensurePatientDocumentFiles(d);
    const f=files[fileIndex];
    if(f){
      f.rejectReasonType=result.reasonType;
      f.rejectReasonMessage=result.message;
    }
  }
  backofficePatientDocFileAction(patientId,docId,fileIndex,'correction_required',result.message);
  closeModal();
}
function viewDocument(id){toast('Vista de documento demo: '+id);}
function approveDocument(id){toast('Documento aprobado: '+id);}
function rejectDocument(id){toast('Documento rechazado: '+id,'err');}
function requestDocumentCorrection(id){toast('Corrección solicitada: '+id);}

const BUREAU_CREDIT_DASHBOARD_HTML = "<!DOCTYPE html>\n\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\"/>\n<meta content=\"width=device-width, initial-scale=1.0\" name=\"viewport\"/>\n<title>Reporte de Credito - Pulzzo Capital</title>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');\n\n  :root {\n    --navy: #07142F;\n    --aqua: #20C7D4;\n    --aqua-dim: rgba(32,199,212,0.12);\n    --aqua-dim2: rgba(32,199,212,0.06);\n    --white: #ffffff;\n    --gray-50: #F7F9FC;\n    --gray-100: #EEF2F7;\n    --gray-300: #C8D2E0;\n    --gray-500: #7A8BA0;\n    --gray-700: #3D4F63;\n    --green: #00C48C;\n    --yellow: #F5A623;\n    --red: #E8394A;\n    --green-dim: rgba(0,196,140,0.1);\n    --yellow-dim: rgba(245,166,35,0.1);\n    --red-dim: rgba(232,57,74,0.1);\n  }\n\n  * { box-sizing: border-box; margin: 0; padding: 0; }\n  body { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--white); color: var(--navy); min-height: 100vh; }\n\n\n  /* EXPANDIBLE */\n  .expand-btn { background: none; border: 1px solid var(--gray-300); border-radius: 4px; width: 20px; height: 20px; cursor: pointer; font-size: 11px; color: var(--gray-500); display: flex; align-items: center; justify-content: center; transition: all 0.2s; }\n  .expand-btn:hover { border-color: var(--aqua); color: var(--aqua); }\n  .expand-btn.open { background: var(--white); border-color: var(--aqua); color: var(--aqua); }\n  .expand-row { display: none; }\n  .expand-row.visible { display: table-row; }\n  .expand-panel { background: var(--white); border-top: 1px solid var(--gray-100); padding: 16px 20px; }\n  .expand-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 10px; margin-bottom: 14px; }\n  .expand-section-label { font-size: 10px; font-weight: 560; text-transform: uppercase; letter-spacing: 1px; color: var(--gray-500); margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1px solid var(--gray-100); }\n  .mop-history-big { display: flex; gap: 3px; flex-wrap: wrap; margin-top: 6px; }\n  .mop-cell-big { width: 22px; height: 26px; border-radius: 4px; border: 1px solid var(--gray-300); background: var(--white); display: flex; align-items: center; justify-content: center; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 520; color: var(--navy); cursor: default; position: relative; }\n  .mop-cell-big:hover { border-color: var(--aqua); background: var(--white); }\n  .mop-cell-big:hover::after, .mop-cell-big:focus::after { content: attr(data-tip); position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); background: var(--white); color: #172C40; font-size: 9px; padding: 3px 7px; border-radius: 4px; white-space: nowrap; z-index: 10; pointer-events: none; }\n  .can-panel { background: var(--white); border: 1px solid rgba(32,199,212,0.2); border-radius: 8px; padding: 10px 14px; margin-top: 10px; }\n\n  /* TOPBAR */\n  .topbar { background: var(--white); padding: 14px 32px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(32,199,212,0.2); }\n  .topbar-logo { font-size: 18px; font-weight: 520; color: var(--white); letter-spacing: -0.5px; }\n  .topbar-logo span { color: var(--aqua); }\n  .topbar-badge { background: var(--white); border: 1px solid rgba(32,199,212,0.3); color: var(--aqua); font-size: 10px; font-weight: 520; padding: 3px 8px; border-radius: 4px; letter-spacing: 0.5px; text-transform: uppercase; margin-left: 10px; }\n  .topbar-left { display: flex; align-items: center; }\n  .topbar-meta { font-size: 12px; color: var(--gray-500); font-family: 'Plus Jakarta Sans', sans-serif; }\n  .topbar-meta span { color: var(--aqua); }\n\n  /* LAYOUT */\n  .page { max-width: 1300px; margin: 0 auto; padding: 24px 20px 60px; }\n\n  /* HEADER */\n  .header-card { background: var(--white); border-radius: 12px; border: 1px solid var(--gray-100); padding: 20px 24px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }\n  .header-label { font-size: 10px; font-weight: 520; color: var(--gray-500); letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 5px; }\n  .header-name { font-size: 20px; font-weight: 520; color: var(--navy); letter-spacing: -0.3px; margin-bottom: 10px; }\n  .header-meta { display: flex; gap: 16px; flex-wrap: wrap; }\n  .hm-item { display: flex; flex-direction: column; gap: 2px; }\n  .hm-label { font-size: 9px; color: var(--gray-500); text-transform: uppercase; letter-spacing: 0.8px; font-weight: 520; }\n  .hm-value { font-size: 11px; font-weight: 520; color: var(--navy); font-family: 'Plus Jakarta Sans', sans-serif; }\n  .header-folio { background: var(--white); border: 1px solid var(--gray-100); border-radius: 10px; padding: 12px 16px; text-align: right; flex-shrink: 0; }\n  .hf-label { font-size: 9px; color: var(--gray-500); text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 3px; font-weight: 520; }\n  .hf-value { font-size: 18px; font-weight: 560; color: var(--aqua); font-family: 'Plus Jakarta Sans', sans-serif; }\n  .hf-sub { font-size: 10px; color: var(--gray-500); margin-top: 3px; font-family: 'Plus Jakarta Sans', sans-serif; }\n\n  /* GRID */\n  .g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }\n  .g3 { display: grid; grid-template-columns: repeat(3,1fr); gap: 10px; margin-bottom: 10px; }\n  .g4 { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; margin-bottom: 14px; }\n  .gfull { margin-bottom: 10px; }\n  .span2 { grid-column: span 2; }\n  .span3 { grid-column: span 3; }\n\n  /* STAT ROW */\n  .stat-row { display: flex; flex-direction: row; flex-wrap: nowrap; gap: 0; background: var(--white); border-radius: 12px; border: 1px solid var(--gray-100); overflow: hidden; margin-bottom: 14px; }\n  .stat-item { flex: 1; background: var(--white); padding: 12px 16px; display: flex; flex-direction: column; gap: 3px; border-right: 1px solid var(--gray-100); }\n  .stat-item:last-child { border-right: none; }\n  .stat-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--gray-500); font-weight: 520; }\n  .stat-value { font-size: 18px; font-weight: 520; color: var(--navy); font-family: 'Plus Jakarta Sans', sans-serif; }\n  .stat-sub { font-size: 10px; color: var(--gray-500); }\n\n  /* CARD */\n  .card { background: var(--white); border-radius: 12px; border: 1px solid var(--gray-100); overflow: hidden; }\n  .card-header { padding: 12px 18px; border-bottom: 1px solid var(--gray-100); display: flex; align-items: center; justify-content: space-between; }\n  .card-title { font-size: 10px; font-weight: 560; text-transform: uppercase; letter-spacing: 1px; color: var(--gray-500); }\n  .card-body { padding: 16px 18px; }\n\n  /* SCORE DONUT */\n  .score-card { background: var(--white); border-radius: 12px; border: 1px solid var(--gray-100); padding: 20px 16px; display: flex; flex-direction: column; align-items: center; gap: 10px; justify-content: center; }\n  .score-label { font-size: 10px; font-weight: 560; text-transform: uppercase; letter-spacing: 1px; color: var(--gray-500); }\n  .score-donut-wrap { position: relative; width: 140px; height: 140px; }\n  .score-donut-wrap svg { width: 140px; height: 140px; transform: rotate(135deg); }\n  .score-donut-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }\n  .score-number { font-size: 34px; font-weight: 520; color: var(--navy); font-family: 'Plus Jakarta Sans', sans-serif; line-height: 1; }\n  .score-number-label { font-size: 9px; font-weight: 520; text-transform: uppercase; letter-spacing: 1px; color: var(--gray-500); }\n  .score-range-labels { display: flex; justify-content: space-between; width: 100%; font-size: 9px; color: var(--gray-500); font-family: 'Plus Jakarta Sans', sans-serif; }\n  .score-verdict { padding: 6px 16px; border-radius: 6px; font-size: 11px; font-weight: 560; letter-spacing: 0.5px; }\n  .verdict-green { background: var(--white); color: var(--green); }\n  .verdict-yellow { background: var(--white); color: var(--yellow); }\n  .verdict-red { background: var(--white); color: var(--red); }\n\n  /* RAZONES SCORE */\n  .razones-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; width: 100%; }\n  .razon-item { background: var(--white); border: 1px solid var(--gray-100); border-radius: 6px; padding: 5px 8px; }\n  .razon-code { font-size: 10px; font-weight: 560; font-family: 'Plus Jakarta Sans', sans-serif; color: var(--navy); }\n  .razon-desc { font-size: 9px; color: var(--gray-500); margin-top: 1px; }\n\n  /* PLD */\n  .pld-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; align-content: start; }\n  .pld-item { display: flex; align-items: center; gap: 8px; padding: 10px; background: var(--white); border-radius: 8px; border: 1px solid var(--gray-100); }\n  .pld-item.alert { background: var(--white); border-color: rgba(232,57,74,0.2); }\n  .pld-icon { font-size: 14px; flex-shrink: 0; }\n  .pld-name { font-size: 11px; font-weight: 560; color: var(--navy); }\n  .pld-status { font-size: 10px; color: var(--gray-500); margin-top: 1px; }\n  .pld-item.alert .pld-name { color: var(--red); }\n\n  /* CHIP */\n  .chip { display: inline-block; padding: 2px 7px; border-radius: 4px; font-size: 10px; font-weight: 520; letter-spacing: 0.3px; }\n  .chip-aqua { background: var(--white); color: var(--aqua); }\n  .chip-gray { background: var(--gray-100); color: var(--gray-500); }\n  .chip-green { background: var(--white); color: var(--green); }\n  .chip-red { background: var(--white); color: var(--red); }\n  .chip-yellow { background: var(--white); color: var(--yellow); }\n\n  /* TABLE */\n  .table-wrap { overflow-x: auto; }\n  table { width: 100%; border-collapse: collapse; font-size: 11px; }\n  thead tr { background: var(--white); }\n  th { padding: 9px 12px; text-align: left; font-size: 9px; font-weight: 560; text-transform: uppercase; letter-spacing: 0.8px; color: var(--gray-500); white-space: nowrap; border-bottom: 1px solid var(--gray-100); }\n  td { padding: 11px 12px; border-bottom: 1px solid var(--gray-100); color: var(--gray-700); vertical-align: middle; }\n  tr:last-child td { border-bottom: none; }\n  tr:hover td { background: var(--white); }\n  .mono { font-family: 'Plus Jakarta Sans', sans-serif; }\n\n  /* MOP badge */\n  .mop { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 5px; font-size: 10px; font-weight: 560; font-family: 'Plus Jakarta Sans', sans-serif; }\n  .mop-ok { background: var(--white); color: var(--green); }\n  .mop-warn { background: var(--white); color: var(--yellow); }\n  .mop-bad { background: var(--white); color: var(--red); }\n  .mop-na { background: var(--gray-100); color: var(--gray-500); }\n\n  /* HISTORIAL MOP CELLS */\n  .mop-history { display: flex; gap: 2px; align-items: center; flex-wrap: nowrap; }\n  .mop-cell { width: 15px; height: 17px; border-radius: 3px; border: 1px solid var(--gray-300); background: var(--white); flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 8px; font-weight: 520; color: var(--navy); cursor: default; position: relative; }\n  .mop-cell:hover { border-color: var(--aqua); }\n  .mop-cell:hover::after { content: attr(data-tip); position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); background: var(--white); color: var(--white); font-size: 9px; padding: 3px 6px; border-radius: 4px; white-space: nowrap; z-index: 10; pointer-events: none; }\n\n  /* INFO GRID */\n  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n  .info-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }\n  .info-item { display: flex; flex-direction: column; gap: 2px; }\n  .info-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--gray-500); font-weight: 520; }\n  .info-value { font-size: 12px; font-weight: 520; color: var(--navy); }\n\n  /* LISTA ITEMS */\n  .list-item { display: flex; align-items: flex-start; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--gray-100); gap: 12px; }\n  .list-item:last-child { border-bottom: none; }\n  .list-left { display: flex; flex-direction: column; gap: 2px; }\n  .list-nombre { font-size: 12px; font-weight: 560; color: var(--navy); }\n  .list-sub { font-size: 10px; color: var(--gray-500); }\n  .list-right { font-size: 10px; color: var(--gray-500); font-family: 'Plus Jakarta Sans', sans-serif; white-space: nowrap; text-align: right; }\n\n  /* EMPLEO */\n  .empleo-item { display: flex; align-items: flex-start; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--gray-100); }\n  .empleo-item:last-child { border-bottom: none; }\n  .empleo-icon { width: 32px; height: 32px; background: var(--white); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }\n\n  /* MENSAJE */\n  .mensaje-item { display: flex; align-items: flex-start; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--gray-100); }\n  .mensaje-item:last-child { border-bottom: none; }\n  .msg-dot { width: 6px; height: 6px; border-radius: 50%; margin-top: 5px; flex-shrink: 0; }\n  .msg-dot-info { background: var(--aqua); }\n  .msg-dot-pld { background: var(--red); }\n  .msg-dot-sic { background: var(--yellow); }\n  .msg-text { font-size: 11px; color: var(--gray-700); line-height: 1.5; }\n  .msg-code { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 9px; color: var(--gray-500); margin-top: 2px; }\n\n  /* SECTION TITLE */\n  .section-title { font-size: 10px; font-weight: 560; text-transform: uppercase; letter-spacing: 1.5px; color: var(--gray-500); margin-bottom: 10px; display: flex; align-items: center; gap: 8px; }\n  .section-title::after { content: ''; flex: 1; height: 1px; background: var(--gray-100); }\n  .tag-count { background: var(--white); color: var(--white); font-size: 9px; font-weight: 560; padding: 2px 6px; border-radius: 8px; }\n\n  /* DEFUNCION ALERT */\n  .defuncion-alert { background: var(--white); border: 1px solid rgba(232,57,74,0.3); border-radius: 8px; padding: 10px 14px; display: flex; align-items: center; gap: 10px; margin-top: 10px; }\n  .defuncion-alert .da-text { font-size: 11px; font-weight: 560; color: var(--red); }\n\n  /* CAN badge */\n  .can-badge { background: var(--white); border: 1px solid rgba(32,199,212,0.3); border-radius: 5px; padding: 2px 6px; font-size: 9px; font-weight: 560; color: var(--aqua); margin-left: 4px; }\n\n  /* IMPUGNADO */\n  .impugnado-badge { background: var(--white); border: 1px solid rgba(245,166,35,0.3); border-radius: 4px; padding: 1px 5px; font-size: 9px; font-weight: 560; color: var(--yellow); }\n\n  /* DOMICILIO */\n  .domicilio-item { padding: 12px 0; border-bottom: 1px solid var(--gray-100); }\n  .domicilio-item:last-child { border-bottom: none; }\n  .dom-tipo { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }\n\n  /* RESPONSIVE */\n  @media (max-width: 900px) {\n    .topbar { padding: 12px 16px; flex-direction: column; gap: 8px; align-items: flex-start; }\n    .page { padding: 16px 12px 40px; }\n    .header-card { flex-direction: column; align-items: flex-start; gap: 14px; padding: 18px 20px; }\n    .header-folio { width: 100%; text-align: left; }\n    .g2, .g3, .g4 { grid-template-columns: 1fr; }\n    .span2, .span3 { grid-column: span 1; }\n    .stat-row { flex-wrap: nowrap; }\n    .stat-item { min-width: auto; }\n    .expand-grid { grid-template-columns: 1fr 1fr; }\n    .pld-grid { grid-template-columns: 1fr 1fr; }\n    .razones-grid { grid-template-columns: 1fr; }\n    .score-card { flex-direction: row; flex-wrap: wrap; justify-content: center; }\n    table { font-size: 10px; }\n    th, td { padding: 8px 8px; }\n    .header-meta { gap: 10px; }\n    .hm-value { font-size: 11px; }\n    .mop-cell-big { width: 18px; height: 22px; font-size: 10px; }\n  }\n  @media (max-width: 600px) {\n    .stat-item { min-width: auto; }\n    .topbar-meta { font-size: 10px; }\n    .header-name { font-size: 18px; }\n    .expand-grid { grid-template-columns: 1fr; }\n    .pld-grid { grid-template-columns: 1fr; }\n    .g2 { grid-template-columns: 1fr; }\n    th:nth-child(4), td:nth-child(4),\n    th:nth-child(5), td:nth-child(5) { display: none; }\n  }\n\n  /* Buró v159: tipografía ligera y controles expandibles claros */\n  .header-name{font-weight:600;}\n  .header-label,.hm-label,.hf-label,.stat-label,.info-label,th,.card-title,.section-title,.expand-section-label{font-weight:500;}\n  .hm-value,.info-value,.mono,td,.stat-sub,.hf-sub{font-weight:500;}\n  .stat-value,.score-number,.hf-value,.list-nombre{font-weight:560;}\n  td strong{font-weight:540;}\n  .chip,.mop{font-weight:540;}\n  .expand-btn{width:28px;height:28px;border-radius:7px;background:#fff;border:1px solid #C8D2E0;color:#64748B;font-size:17px;font-weight:500;line-height:1;}\n  .expand-btn:hover{background:rgba(32,199,212,0.08);border-color:var(--aqua);color:#0E7490;}\n  .expand-btn.open{background:rgba(32,199,212,0.10);border-color:var(--aqua);color:#0E7490;}\n  #btn-todos{display:inline-flex;align-items:center;justify-content:center;background:#fff;border:1px solid rgba(32,199,212,0.55);border-radius:10px;padding:8px 16px;font-size:12px;font-weight:540;color:#0E7490;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all 0.18s;}\n  #btn-todos:hover{background:rgba(32,199,212,0.08);border-color:var(--aqua);color:#0E7490;}\n  .expand-panel{background:#FBFDFF;}\n</style>\n</head>\n<body>\n<div class=\"page\">\n<!-- HEADER -->\n<div class=\"header-card\">\n<div style=\"position:relative;\">\n<div class=\"header-label\">Reporte de Cr\u00e9dito Consolidado + FICO\u00ae Score + PLD Check\u00ae</div>\n<div class=\"header-name\" id=\"h-nombre\">JUAN CARLOS SESENTAYDOS PEREZ</div>\n<div class=\"header-meta\" id=\"h-meta\"><div class=\"hm-item\"><span class=\"hm-label\">RFC</span><span class=\"hm-value\">SEPJ650809JG1</span></div><div class=\"hm-item\"><span class=\"hm-label\">CURP</span><span class=\"hm-value\">SEPJ650809HDFXXX01</span></div><div class=\"hm-item\"><span class=\"hm-label\">Nacimiento</span><span class=\"hm-value\">1965-08-09</span></div><div class=\"hm-item\"><span class=\"hm-label\">NSS</span><span class=\"hm-value\">67890123401</span></div><div class=\"hm-item\"><span class=\"hm-label\">Sexo</span><span class=\"hm-value\">Masculino</span></div><div class=\"hm-item\"><span class=\"hm-label\">Estado Civil</span><span class=\"hm-value\">Casado</span></div><div class=\"hm-item\"><span class=\"hm-label\">Residencia</span><span class=\"hm-value\">Propietario</span></div><div class=\"hm-item\"><span class=\"hm-label\">Dependientes</span><span class=\"hm-value\">2</span></div><div class=\"hm-item\"><span class=\"hm-label\">Clave IFE</span><span class=\"hm-value\">SEPJUA65080901H100</span></div><div class=\"hm-item\"><span class=\"hm-label\">Nac.</span><span class=\"hm-value\">MX</span></div></div>\n<div id=\"h-defuncion\"></div>\n</div>\n<div class=\"header-folio\">\n<div class=\"hf-label\">Folio Consulta</div>\n<div class=\"hf-value\" id=\"h-folio\">386636538</div>\n<div class=\"hf-sub\" id=\"h-folio-sub\">Otorgante: 0000001</div>\n<div class=\"hf-sub\" id=\"h-declaracion\"></div>\n</div>\n</div>\n<!-- STATS -->\n<div class=\"stat-row\" id=\"stat-row\"><div class=\"stat-item\"><span class=\"stat-label\">Cr\u00e9ditos Activos</span><span class=\"stat-value\">4</span><span class=\"stat-sub\">de 6 totales</span></div><div class=\"stat-item\"><span class=\"stat-label\">Saldo Total</span><span class=\"stat-value\">$84,200</span><span class=\"stat-sub\">vigente</span></div><div class=\"stat-item\"><span class=\"stat-label\">Saldo Vencido</span><span class=\"stat-value\">$0</span><span class=\"stat-sub\">sin vencidos</span></div><div class=\"stat-item\"><span class=\"stat-label\">L\u00edmite Total</span><span class=\"stat-value\">$390,000</span><span class=\"stat-sub\">otorgado</span></div><div class=\"stat-item\"><span class=\"stat-label\">Consultas</span><span class=\"stat-value\">3</span><span class=\"stat-sub\">en expediente</span></div><div class=\"stat-item\"><span class=\"stat-label\">Peor MOP</span><span class=\"stat-value\">3</span><span class=\"stat-sub\">30-59d</span></div></div>\n<!-- SCORE + PLD -->\n<div style=\"display:flex;gap:14px;margin-bottom:14px;align-items:stretch;\">\n<div class=\"score-card\" style=\"flex:1;min-width:0;\">\n<div class=\"score-label\">FICO\u00ae Score</div>\n<div class=\"score-donut-wrap\">\n<svg viewbox=\"0 0 160 160\" xmlns=\"http://www.w3.org/2000/svg\">\n<defs>\n<lineargradient id=\"donutGrad\" x1=\"0%\" x2=\"100%\" y1=\"0%\" y2=\"0%\">\n<stop offset=\"0%\" style=\"stop-color:#E8394A\"></stop>\n<stop offset=\"40%\" style=\"stop-color:#F5A623\"></stop>\n<stop offset=\"73%\" style=\"stop-color:#00C48C\"></stop>\n<stop offset=\"100%\" style=\"stop-color:#00e5a0\"></stop>\n</lineargradient>\n</defs>\n<!-- Track: 270 grados -->\n<circle cx=\"80\" cy=\"80\" fill=\"none\" r=\"60\" stroke=\"#EEF2F7\" stroke-dasharray=\"282.74 94.25\" stroke-linecap=\"round\" stroke-width=\"16\"></circle>\n<!-- Fill donut: 270 grados maximo -->\n<circle cx=\"80\" cy=\"80\" fill=\"none\" id=\"gauge-fill\" r=\"60\" stroke=\"#00C48C\" stroke-dasharray=\"215.91054545454548 161.07945454545452\" stroke-linecap=\"round\" stroke-width=\"16\"></circle>\n</svg>\n<div class=\"score-donut-center\">\n<div class=\"score-number\" id=\"score-valor\">720</div>\n<div class=\"score-number-label\">de 850</div>\n</div>\n</div>\n<div class=\"score-range-labels\"><span>300</span><span>575</span><span>850</span></div>\n<div class=\"score-verdict\" id=\"score-verdict\">\u2713 PERFIL ACEPTABLE</div>\n<div style=\"width:100%\">\n<div class=\"info-label\" style=\"margin-bottom:6px;\">Razones del Score</div>\n<div class=\"razones-grid\" id=\"score-razones\"><div class=\"razon-item\"><div class=\"razon-code\">D8</div><div class=\"razon-desc\">Saldo elevado vs l\u00edmite</div></div><div class=\"razon-item\"><div class=\"razon-code\">E4</div><div class=\"razon-desc\">Pocos cr\u00e9ditos activos</div></div><div class=\"razon-item\"><div class=\"razon-code\">K0</div><div class=\"razon-desc\">Antig\u00fcedad corta</div></div><div class=\"razon-item\"><div class=\"razon-code\">D2</div><div class=\"razon-desc\">Consultas recientes</div></div></div>\n</div>\n</div>\n<div class=\"card\" style=\"flex:2;min-width:0;\">\n<div class=\"card-header\">\n<div class=\"card-title\">PLD Check\u00ae - Prevenci\u00f3n de Lavado de Dinero</div>\n<div id=\"pld-resumen-chip\"><span class=\"chip chip-green\">SIN COINCIDENCIAS</span></div>\n</div>\n<div class=\"card-body\" style=\"height:calc(100% - 45px);\">\n<div class=\"pld-grid\" id=\"pld-grid\"><div class=\"pld-item\">\n<span class=\"pld-icon\">\u2705</span>\n<div><div class=\"pld-name\">OFAC</div><div class=\"pld-status\">Sin coincidencias</div></div>\n</div><div class=\"pld-item\">\n<span class=\"pld-icon\">\u2705</span>\n<div><div class=\"pld-name\">PEPs Nacionales</div><div class=\"pld-status\">Sin coincidencias</div></div>\n</div><div class=\"pld-item\">\n<span class=\"pld-icon\">\u2705</span>\n<div><div class=\"pld-name\">PEPs Internacionales</div><div class=\"pld-status\">Sin coincidencias</div></div>\n</div><div class=\"pld-item\">\n<span class=\"pld-icon\">\u2705</span>\n<div><div class=\"pld-name\">Al Qaida / ONU</div><div class=\"pld-status\">Sin coincidencias</div></div>\n</div><div class=\"pld-item\">\n<span class=\"pld-icon\">\u2705</span>\n<div><div class=\"pld-name\">SAT 69 Incumplidos</div><div class=\"pld-status\">Sin coincidencias</div></div>\n</div><div class=\"pld-item\">\n<span class=\"pld-icon\">\u2705</span>\n<div><div class=\"pld-name\">SAT 69-B</div><div class=\"pld-status\">Sin coincidencias</div></div>\n</div></div>\n<div id=\"pld-detalle\" style=\"margin-top:10px;\"></div>\n</div>\n</div>\n</div>\n<!-- CR\u00c9DITOS -->\n<div style=\"display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;\">\n<div class=\"section-title\" style=\"margin-bottom:0;flex:1\">Historial de Cr\u00e9ditos <span class=\"tag-count\" id=\"cnt-creditos\">6</span></div>\n<button id=\"btn-todos\" type=\"button\" onclick=\"toggleTodos()\">Ver todo</button>\n</div>\n<div class=\"card gfull\">\n<div class=\"table-wrap\">\n<table>\n<thead>\n<tr>\n<th style=\"width:28px\"></th>\n<th>Otorgante</th>\n<th>Tipo</th>\n<th>Cuenta</th>\n<th>Apertura</th>\n<th>Saldo Actual</th>\n<th>Saldo Vencido</th>\n<th>Limite</th>\n<th>MOP Act.</th>\n<th>Estatus</th>\n</tr>\n</thead>\n<tbody id=\"tbody-creditos\"><tr onclick=\"toggleExpand(0)\" style=\"cursor:pointer\">\n<td><button class=\"expand-btn\" id=\"btn-0\" onclick=\"event.stopPropagation();toggleExpand(0)\">+</button></td>\n<td><strong>BANAMEX</strong></td>\n<td><span class=\"chip chip-aqua\" title=\"Revolvente / Tarjeta Cr\u00e9dito\">R / TC</span></td>\n<td class=\"mono\">****4821</td>\n<td class=\"mono\">2018-03-01</td>\n<td class=\"mono\"><strong>$12,400</strong></td>\n<td class=\"mono\" style=\"color:inherit;font-weight:400\">$0</td>\n<td class=\"mono\">$30,000</td>\n<td><span class=\"mop mop-ok\">1</span></td>\n<td><span class=\"chip chip-green\">VIGENTE</span></td>\n</tr><tr class=\"expand-row\" id=\"exp-0\">\n<td colspan=\"10\" style=\"padding:0\">\n<div class=\"expand-panel\">\n<div class=\"expand-grid\">\n<div class=\"info-item\"><span class=\"info-label\">Responsabilidad</span><span class=\"info-value\">Individual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Cuenta</span><span class=\"info-value\">Revolvente</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Credito</span><span class=\"info-value\">Tarjeta Cr\u00e9dito</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Frecuencia</span><span class=\"info-value\">Mensual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pago Mensual</span><span class=\"info-value mono\">$2,000</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Ult. Pago</span><span class=\"info-value mono\">2024-05-15</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Monto Ult. Pago</span><span class=\"info-value mono\">$2,000</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Cierre</span><span class=\"info-value mono\"></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Peor Atraso</span><span class=\"info-value\" style=\"color:inherit\">Sin atrasos</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Peor Atraso</span><span class=\"info-value mono\"></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pagos Vencidos</span><span class=\"info-value\">0</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Total Pagos Report.</span><span class=\"info-value\">75</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Garantia</span><span class=\"info-value\">Sin garantia</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Clave Prevencion</span><span class=\"info-value\">Ninguna</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Reg. Impugnado</span><span class=\"info-value\">No</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Moneda</span><span class=\"info-value\">MX</span></div>\n</div>\n<div class=\"expand-section-label\">Historial de Pagos (24 meses)</div>\n<div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-bottom:4px;font-family:'Plus Jakarta Sans', sans-serif\"><span>Reciente: 2024-05-01</span><span>Antiguo: 2022-06-01</span></div><div class=\"mop-history-big\"><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -0: 1 - Al corriente\" aria-label=\"Mes -0: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -1: 1 - Al corriente\" aria-label=\"Mes -1: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -2: 1 - Al corriente\" aria-label=\"Mes -2: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -3: 1 - Al corriente\" aria-label=\"Mes -3: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -4: 1 - Al corriente\" aria-label=\"Mes -4: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -5: 1 - Al corriente\" aria-label=\"Mes -5: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -6: 1 - Al corriente\" aria-label=\"Mes -6: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -7: 1 - Al corriente\" aria-label=\"Mes -7: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -8: 1 - Al corriente\" aria-label=\"Mes -8: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -9: 1 - Al corriente\" aria-label=\"Mes -9: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -10: 1 - Al corriente\" aria-label=\"Mes -10: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -11: 1 - Al corriente\" aria-label=\"Mes -11: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -12: 1 - Al corriente\" aria-label=\"Mes -12: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -13: 1 - Al corriente\" aria-label=\"Mes -13: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -14: 1 - Al corriente\" aria-label=\"Mes -14: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -15: 1 - Al corriente\" aria-label=\"Mes -15: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -16: 1 - Al corriente\" aria-label=\"Mes -16: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -17: 1 - Al corriente\" aria-label=\"Mes -17: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -18: 1 - Al corriente\" aria-label=\"Mes -18: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -19: 1 - Al corriente\" aria-label=\"Mes -19: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -20: 1 - Al corriente\" aria-label=\"Mes -20: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -21: 1 - Al corriente\" aria-label=\"Mes -21: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -22: 1 - Al corriente\" aria-label=\"Mes -22: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -23: 1 - Al corriente\" aria-label=\"Mes -23: 1 - Al corriente\">1</div></div><div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-top:3px\"><span>\u2190 mas reciente</span><span>mas antiguo \u2192</span></div>\n</div>\n</td>\n</tr><tr onclick=\"toggleExpand(1)\" style=\"cursor:pointer\">\n<td><button class=\"expand-btn\" id=\"btn-1\" onclick=\"event.stopPropagation();toggleExpand(1)\">+</button></td>\n<td><strong>INFONAVIT</strong> <span class=\"can-badge\">CAN:ACTIVO</span></td>\n<td><span class=\"chip chip-aqua\" title=\"Hipoteca / Hipotecario/Vivienda\">H / HV</span></td>\n<td class=\"mono\">****0032</td>\n<td class=\"mono\">2010-06-15</td>\n<td class=\"mono\"><strong>$48,200</strong></td>\n<td class=\"mono\" style=\"color:inherit;font-weight:400\">$0</td>\n<td class=\"mono\">$250,000</td>\n<td><span class=\"mop mop-ok\">1</span></td>\n<td><span class=\"chip chip-green\">VIGENTE</span></td>\n</tr><tr class=\"expand-row\" id=\"exp-1\">\n<td colspan=\"10\" style=\"padding:0\">\n<div class=\"expand-panel\">\n<div class=\"expand-grid\">\n<div class=\"info-item\"><span class=\"info-label\">Responsabilidad</span><span class=\"info-value\">Individual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Cuenta</span><span class=\"info-value\">Hipoteca</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Credito</span><span class=\"info-value\">Hipotecario/Vivienda</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Frecuencia</span><span class=\"info-value\">Quincenal</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pago Mensual</span><span class=\"info-value mono\">$3,200</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Ult. Pago</span><span class=\"info-value mono\">2024-05-01</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Monto Ult. Pago</span><span class=\"info-value mono\">$3,200</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Cierre</span><span class=\"info-value mono\"></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Peor Atraso</span><span class=\"info-value\" style=\"color:inherit\">Sin atrasos</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Peor Atraso</span><span class=\"info-value mono\"></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pagos Vencidos</span><span class=\"info-value\">0</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Total Pagos Report.</span><span class=\"info-value\">168</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Garantia</span><span class=\"info-value\">Vivienda INFONAVIT</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Clave Prevencion</span><span class=\"info-value\">Ninguna</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Reg. Impugnado</span><span class=\"info-value\">No</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Moneda</span><span class=\"info-value\">MX</span></div>\n</div>\n<div class=\"expand-section-label\">Historial de Pagos (24 meses)</div>\n<div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-bottom:4px;font-family:'Plus Jakarta Sans', sans-serif\"><span>Reciente: 2024-05-01</span><span>Antiguo: 2022-06-01</span></div><div class=\"mop-history-big\"><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -0: 1 - Al corriente\" aria-label=\"Mes -0: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -1: 1 - Al corriente\" aria-label=\"Mes -1: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -2: 1 - Al corriente\" aria-label=\"Mes -2: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -3: 1 - Al corriente\" aria-label=\"Mes -3: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -4: 1 - Al corriente\" aria-label=\"Mes -4: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -5: 1 - Al corriente\" aria-label=\"Mes -5: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -6: 1 - Al corriente\" aria-label=\"Mes -6: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -7: 1 - Al corriente\" aria-label=\"Mes -7: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -8: 1 - Al corriente\" aria-label=\"Mes -8: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -9: 1 - Al corriente\" aria-label=\"Mes -9: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -10: 1 - Al corriente\" aria-label=\"Mes -10: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -11: 1 - Al corriente\" aria-label=\"Mes -11: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -12: 1 - Al corriente\" aria-label=\"Mes -12: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -13: 1 - Al corriente\" aria-label=\"Mes -13: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -14: 1 - Al corriente\" aria-label=\"Mes -14: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -15: 1 - Al corriente\" aria-label=\"Mes -15: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -16: 1 - Al corriente\" aria-label=\"Mes -16: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -17: 1 - Al corriente\" aria-label=\"Mes -17: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -18: 1 - Al corriente\" aria-label=\"Mes -18: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -19: 1 - Al corriente\" aria-label=\"Mes -19: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -20: 1 - Al corriente\" aria-label=\"Mes -20: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -21: 1 - Al corriente\" aria-label=\"Mes -21: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -22: 1 - Al corriente\" aria-label=\"Mes -22: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -23: 1 - Al corriente\" aria-label=\"Mes -23: 1 - Al corriente\">1</div></div><div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-top:3px\"><span>\u2190 mas reciente</span><span>mas antiguo \u2192</span></div>\n<div class=\"can-panel\">\n<div class=\"expand-section-label\" style=\"margin-bottom:6px\">Credito Asociado a Nomina (CAN)</div>\n<div class=\"expand-grid\" style=\"grid-template-columns:repeat(4,1fr)\">\n<div class=\"info-item\"><span class=\"info-label\">Estatus CAN</span><span class=\"info-value\">Activo</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Prelacion Origen</span><span class=\"info-value mono\">1</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Prelacion Actual</span><span class=\"info-value mono\">1</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha MR CAN</span><span class=\"info-value mono\">2024-05-01</span></div>\n</div>\n<div class=\"expand-section-label\" style=\"margin-top:8px\">Historico CAN</div><div class=\"mop-history-big\"><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M1: Activo\" aria-label=\"M1: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M2: Activo\" aria-label=\"M2: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M3: Activo\" aria-label=\"M3: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M4: Activo\" aria-label=\"M4: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M5: Activo\" aria-label=\"M5: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M6: Activo\" aria-label=\"M6: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M7: Activo\" aria-label=\"M7: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M8: Activo\" aria-label=\"M8: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M9: Activo\" aria-label=\"M9: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M10: Activo\" aria-label=\"M10: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M11: Activo\" aria-label=\"M11: Activo\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"M12: Activo\" aria-label=\"M12: Activo\">1</div></div>\n</div>\n</div>\n</td>\n</tr><tr onclick=\"toggleExpand(2)\" style=\"cursor:pointer\">\n<td><button class=\"expand-btn\" id=\"btn-2\" onclick=\"event.stopPropagation();toggleExpand(2)\">+</button></td>\n<td><strong>HSBC</strong></td>\n<td><span class=\"chip chip-aqua\" title=\"Pagos Fijos / Automotriz Bancario\">F / AB</span></td>\n<td class=\"mono\">****7743</td>\n<td class=\"mono\">2020-01-10</td>\n<td class=\"mono\"><strong>$18,600</strong></td>\n<td class=\"mono\" style=\"color:inherit;font-weight:400\">$0</td>\n<td class=\"mono\">$80,000</td>\n<td><span class=\"mop mop-ok\">1</span></td>\n<td><span class=\"chip chip-green\">VIGENTE</span></td>\n</tr><tr class=\"expand-row\" id=\"exp-2\">\n<td colspan=\"10\" style=\"padding:0\">\n<div class=\"expand-panel\">\n<div class=\"expand-grid\">\n<div class=\"info-item\"><span class=\"info-label\">Responsabilidad</span><span class=\"info-value\">Individual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Cuenta</span><span class=\"info-value\">Pagos Fijos</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Credito</span><span class=\"info-value\">Automotriz Bancario</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Frecuencia</span><span class=\"info-value\">Mensual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pago Mensual</span><span class=\"info-value mono\">$4,100</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Ult. Pago</span><span class=\"info-value mono\">2024-05-10</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Monto Ult. Pago</span><span class=\"info-value mono\">$4,100</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Cierre</span><span class=\"info-value mono\"></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Peor Atraso</span><span class=\"info-value\" style=\"color:var(--red)\">1 pago(s)</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Peor Atraso</span><span class=\"info-value mono\">2023-03-01</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pagos Vencidos</span><span class=\"info-value\">0</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Total Pagos Report.</span><span class=\"info-value\">52</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Garantia</span><span class=\"info-value\">Sin garantia</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Clave Prevencion</span><span class=\"info-value\">Ninguna</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Reg. Impugnado</span><span class=\"info-value\">No</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Moneda</span><span class=\"info-value\">MX</span></div>\n</div>\n<div class=\"expand-section-label\">Historial de Pagos (24 meses)</div>\n<div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-bottom:4px;font-family:'Plus Jakarta Sans', sans-serif\"><span>Reciente: 2024-05-01</span><span>Antiguo: 2022-06-01</span></div><div class=\"mop-history-big\"><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -0: 1 - Al corriente\" aria-label=\"Mes -0: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -1: 1 - Al corriente\" aria-label=\"Mes -1: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -2: 1 - Al corriente\" aria-label=\"Mes -2: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -3: 1 - Al corriente\" aria-label=\"Mes -3: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -4: 1 - Al corriente\" aria-label=\"Mes -4: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -5: 1 - Al corriente\" aria-label=\"Mes -5: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -6: 1 - Al corriente\" aria-label=\"Mes -6: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -7: 1 - Al corriente\" aria-label=\"Mes -7: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -8: 1 - Al corriente\" aria-label=\"Mes -8: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -9: 1 - Al corriente\" aria-label=\"Mes -9: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -10: 2 - 1-29d atraso\" aria-label=\"Mes -10: 2 - 1-29d atraso\">2</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -11: 3 - 30-59d\" aria-label=\"Mes -11: 3 - 30-59d\">3</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -12: 1 - Al corriente\" aria-label=\"Mes -12: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -13: 1 - Al corriente\" aria-label=\"Mes -13: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -14: 1 - Al corriente\" aria-label=\"Mes -14: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -15: 1 - Al corriente\" aria-label=\"Mes -15: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -16: 1 - Al corriente\" aria-label=\"Mes -16: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -17: 1 - Al corriente\" aria-label=\"Mes -17: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -18: 1 - Al corriente\" aria-label=\"Mes -18: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -19: 1 - Al corriente\" aria-label=\"Mes -19: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -20: 1 - Al corriente\" aria-label=\"Mes -20: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -21: 1 - Al corriente\" aria-label=\"Mes -21: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -22: 1 - Al corriente\" aria-label=\"Mes -22: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -23: 1 - Al corriente\" aria-label=\"Mes -23: 1 - Al corriente\">1</div></div><div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-top:3px\"><span>\u2190 mas reciente</span><span>mas antiguo \u2192</span></div>\n</div>\n</td>\n</tr><tr onclick=\"toggleExpand(3)\" style=\"cursor:pointer\">\n<td><button class=\"expand-btn\" id=\"btn-3\" onclick=\"event.stopPropagation();toggleExpand(3)\">+</button></td>\n<td><strong>BANCOMER</strong></td>\n<td><span class=\"chip chip-aqua\" title=\"Quirografario / Quirografario\">Q / PQ</span></td>\n<td class=\"mono\">****2291</td>\n<td class=\"mono\">2021-09-01</td>\n<td class=\"mono\"><strong>$5,000</strong></td>\n<td class=\"mono\" style=\"color:inherit;font-weight:400\">$0</td>\n<td class=\"mono\">$10,000</td>\n<td><span class=\"mop mop-ok\">1</span></td>\n<td><span class=\"chip chip-green\">VIGENTE</span></td>\n</tr><tr class=\"expand-row\" id=\"exp-3\">\n<td colspan=\"10\" style=\"padding:0\">\n<div class=\"expand-panel\">\n<div class=\"expand-grid\">\n<div class=\"info-item\"><span class=\"info-label\">Responsabilidad</span><span class=\"info-value\">Mancomunado</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Cuenta</span><span class=\"info-value\">Quirografario</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Credito</span><span class=\"info-value\">Quirografario</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Frecuencia</span><span class=\"info-value\">Mensual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pago Mensual</span><span class=\"info-value mono\">$900</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Ult. Pago</span><span class=\"info-value mono\">2024-05-02</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Monto Ult. Pago</span><span class=\"info-value mono\">$900</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Cierre</span><span class=\"info-value mono\"></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Peor Atraso</span><span class=\"info-value\" style=\"color:inherit\">Sin atrasos</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Peor Atraso</span><span class=\"info-value mono\"></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pagos Vencidos</span><span class=\"info-value\">0</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Total Pagos Report.</span><span class=\"info-value\">32</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Garantia</span><span class=\"info-value\">Sin garantia</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Clave Prevencion</span><span class=\"info-value\">Ninguna</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Reg. Impugnado</span><span class=\"info-value\">No</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Moneda</span><span class=\"info-value\">MX</span></div>\n</div>\n<div class=\"expand-section-label\">Historial de Pagos (24 meses)</div>\n<div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-bottom:4px;font-family:'Plus Jakarta Sans', sans-serif\"><span>Reciente: 2024-05-01</span><span>Antiguo: 2022-06-01</span></div><div class=\"mop-history-big\"><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -0: 1 - Al corriente\" aria-label=\"Mes -0: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -1: 1 - Al corriente\" aria-label=\"Mes -1: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -2: 1 - Al corriente\" aria-label=\"Mes -2: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -3: 1 - Al corriente\" aria-label=\"Mes -3: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -4: 1 - Al corriente\" aria-label=\"Mes -4: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -5: 1 - Al corriente\" aria-label=\"Mes -5: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -6: 1 - Al corriente\" aria-label=\"Mes -6: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -7: 1 - Al corriente\" aria-label=\"Mes -7: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -8: 1 - Al corriente\" aria-label=\"Mes -8: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -9: 1 - Al corriente\" aria-label=\"Mes -9: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -10: 1 - Al corriente\" aria-label=\"Mes -10: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -11: 1 - Al corriente\" aria-label=\"Mes -11: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -12: 1 - Al corriente\" aria-label=\"Mes -12: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -13: 1 - Al corriente\" aria-label=\"Mes -13: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -14: 1 - Al corriente\" aria-label=\"Mes -14: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -15: 1 - Al corriente\" aria-label=\"Mes -15: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -16: 1 - Al corriente\" aria-label=\"Mes -16: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -17: 1 - Al corriente\" aria-label=\"Mes -17: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -18: 1 - Al corriente\" aria-label=\"Mes -18: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -19: 1 - Al corriente\" aria-label=\"Mes -19: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -20: 1 - Al corriente\" aria-label=\"Mes -20: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -21: 1 - Al corriente\" aria-label=\"Mes -21: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -22: 1 - Al corriente\" aria-label=\"Mes -22: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -23: 1 - Al corriente\" aria-label=\"Mes -23: 1 - Al corriente\">1</div></div><div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-top:3px\"><span>\u2190 mas reciente</span><span>mas antiguo \u2192</span></div>\n</div>\n</td>\n</tr><tr onclick=\"toggleExpand(4)\" style=\"cursor:pointer\">\n<td><button class=\"expand-btn\" id=\"btn-4\" onclick=\"event.stopPropagation();toggleExpand(4)\">+</button></td>\n<td><strong>COPPEL</strong> <span class=\"impugnado-badge\">IMPUGNADO</span></td>\n<td><span class=\"chip chip-aqua\" title=\"Revolvente / Tarjeta Departamental\">R / TD</span></td>\n<td class=\"mono\">****8812</td>\n<td class=\"mono\">2015-04-20</td>\n<td class=\"mono\"><strong>$0</strong></td>\n<td class=\"mono\" style=\"color:inherit;font-weight:400\">$0</td>\n<td class=\"mono\">$5,000</td>\n<td><span class=\"mop mop-ok\">1</span></td>\n<td><span class=\"chip chip-gray\">LIQUIDADO</span></td>\n</tr><tr class=\"expand-row\" id=\"exp-4\">\n<td colspan=\"10\" style=\"padding:0\">\n<div class=\"expand-panel\">\n<div class=\"expand-grid\">\n<div class=\"info-item\"><span class=\"info-label\">Responsabilidad</span><span class=\"info-value\">Individual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Cuenta</span><span class=\"info-value\">Revolvente</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Credito</span><span class=\"info-value\">Tarjeta Departamental</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Frecuencia</span><span class=\"info-value\">Mensual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pago Mensual</span><span class=\"info-value mono\"></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Ult. Pago</span><span class=\"info-value mono\">2019-11-15</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Monto Ult. Pago</span><span class=\"info-value mono\">$500</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Cierre</span><span class=\"info-value mono\">2019-11-30</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Peor Atraso</span><span class=\"info-value\" style=\"color:var(--red)\">1 pago(s)</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Peor Atraso</span><span class=\"info-value mono\">2017-06-01</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pagos Vencidos</span><span class=\"info-value\">0</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Total Pagos Report.</span><span class=\"info-value\">56</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Garantia</span><span class=\"info-value\">Sin garantia</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Clave Prevencion</span><span class=\"info-value\">Ninguna</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Reg. Impugnado</span><span class=\"info-value\"><span class=\"impugnado-badge\">SI</span></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Moneda</span><span class=\"info-value\">MX</span></div>\n</div>\n<div class=\"expand-section-label\">Historial de Pagos (24 meses)</div>\n<div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-bottom:4px;font-family:'Plus Jakarta Sans', sans-serif\"><span>Reciente: 2019-11-01</span><span>Antiguo: 2017-12-01</span></div><div class=\"mop-history-big\"><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -0: 1 - Al corriente\" aria-label=\"Mes -0: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -1: 1 - Al corriente\" aria-label=\"Mes -1: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -2: 1 - Al corriente\" aria-label=\"Mes -2: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -3: 1 - Al corriente\" aria-label=\"Mes -3: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -4: 1 - Al corriente\" aria-label=\"Mes -4: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -5: 2 - 1-29d atraso\" aria-label=\"Mes -5: 2 - 1-29d atraso\">2</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -6: 1 - Al corriente\" aria-label=\"Mes -6: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -7: 1 - Al corriente\" aria-label=\"Mes -7: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -8: 1 - Al corriente\" aria-label=\"Mes -8: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -9: 1 - Al corriente\" aria-label=\"Mes -9: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -10: 1 - Al corriente\" aria-label=\"Mes -10: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -11: 1 - Al corriente\" aria-label=\"Mes -11: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -12: 1 - Al corriente\" aria-label=\"Mes -12: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -13: 1 - Al corriente\" aria-label=\"Mes -13: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -14: 1 - Al corriente\" aria-label=\"Mes -14: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -15: 1 - Al corriente\" aria-label=\"Mes -15: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -16: 1 - Al corriente\" aria-label=\"Mes -16: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -17: 1 - Al corriente\" aria-label=\"Mes -17: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -18: 1 - Al corriente\" aria-label=\"Mes -18: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -19: 1 - Al corriente\" aria-label=\"Mes -19: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -20: 1 - Al corriente\" aria-label=\"Mes -20: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -21: 1 - Al corriente\" aria-label=\"Mes -21: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -22: 1 - Al corriente\" aria-label=\"Mes -22: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -23: 1 - Al corriente\" aria-label=\"Mes -23: 1 - Al corriente\">1</div></div><div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-top:3px\"><span>\u2190 mas reciente</span><span>mas antiguo \u2192</span></div>\n</div>\n</td>\n</tr><tr onclick=\"toggleExpand(5)\" style=\"cursor:pointer\">\n<td><button class=\"expand-btn\" id=\"btn-5\" onclick=\"event.stopPropagation();toggleExpand(5)\">+</button></td>\n<td><strong>SANTANDER</strong></td>\n<td><span class=\"chip chip-aqua\" title=\"Revolvente / Tarjeta Cr\u00e9dito\">R / TC</span></td>\n<td class=\"mono\">****3390</td>\n<td class=\"mono\">2013-07-01</td>\n<td class=\"mono\"><strong>$0</strong></td>\n<td class=\"mono\" style=\"color:inherit;font-weight:400\">$0</td>\n<td class=\"mono\">$15,000</td>\n<td><span class=\"mop mop-ok\">1</span></td>\n<td><span class=\"chip chip-gray\">LIQUIDADO</span></td>\n</tr><tr class=\"expand-row\" id=\"exp-5\">\n<td colspan=\"10\" style=\"padding:0\">\n<div class=\"expand-panel\">\n<div class=\"expand-grid\">\n<div class=\"info-item\"><span class=\"info-label\">Responsabilidad</span><span class=\"info-value\">Individual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Cuenta</span><span class=\"info-value\">Revolvente</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tipo Credito</span><span class=\"info-value\">Tarjeta Cr\u00e9dito</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Frecuencia</span><span class=\"info-value\">Mensual</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pago Mensual</span><span class=\"info-value mono\"></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Ult. Pago</span><span class=\"info-value mono\">2017-03-10</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Monto Ult. Pago</span><span class=\"info-value mono\">$1,200</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Cierre</span><span class=\"info-value mono\">2017-03-15</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Peor Atraso</span><span class=\"info-value\" style=\"color:var(--red)\">2 pago(s)</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Fecha Peor Atraso</span><span class=\"info-value mono\">2014-09-01</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Pagos Vencidos</span><span class=\"info-value\">0</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Total Pagos Report.</span><span class=\"info-value\">45</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Garantia</span><span class=\"info-value\">Sin garantia</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Clave Prevencion</span><span class=\"info-value\"><span class=\"chip chip-yellow\">AD</span></span></div>\n<div class=\"info-item\"><span class=\"info-label\">Reg. Impugnado</span><span class=\"info-value\">No</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Moneda</span><span class=\"info-value\">MX</span></div>\n</div>\n<div class=\"expand-section-label\">Historial de Pagos (24 meses)</div>\n<div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-bottom:4px;font-family:'Plus Jakarta Sans', sans-serif\"><span>Reciente: 2017-03-01</span><span>Antiguo: 2015-04-01</span></div><div class=\"mop-history-big\"><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -0: 1 - Al corriente\" aria-label=\"Mes -0: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -1: 1 - Al corriente\" aria-label=\"Mes -1: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -2: 1 - Al corriente\" aria-label=\"Mes -2: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -3: 1 - Al corriente\" aria-label=\"Mes -3: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -4: 1 - Al corriente\" aria-label=\"Mes -4: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -5: 1 - Al corriente\" aria-label=\"Mes -5: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -6: 3 - 30-59d\" aria-label=\"Mes -6: 3 - 30-59d\">3</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -7: 2 - 1-29d atraso\" aria-label=\"Mes -7: 2 - 1-29d atraso\">2</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -8: 1 - Al corriente\" aria-label=\"Mes -8: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -9: 1 - Al corriente\" aria-label=\"Mes -9: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -10: 1 - Al corriente\" aria-label=\"Mes -10: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -11: 1 - Al corriente\" aria-label=\"Mes -11: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -12: 1 - Al corriente\" aria-label=\"Mes -12: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -13: 1 - Al corriente\" aria-label=\"Mes -13: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -14: 1 - Al corriente\" aria-label=\"Mes -14: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -15: 1 - Al corriente\" aria-label=\"Mes -15: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -16: 1 - Al corriente\" aria-label=\"Mes -16: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -17: 1 - Al corriente\" aria-label=\"Mes -17: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -18: 1 - Al corriente\" aria-label=\"Mes -18: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -19: 1 - Al corriente\" aria-label=\"Mes -19: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -20: 1 - Al corriente\" aria-label=\"Mes -20: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -21: 1 - Al corriente\" aria-label=\"Mes -21: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -22: 1 - Al corriente\" aria-label=\"Mes -22: 1 - Al corriente\">1</div><div class=\"mop-cell-big\" tabindex=\"0\" data-tip=\"Mes -23: 1 - Al corriente\" aria-label=\"Mes -23: 1 - Al corriente\">1</div></div><div style=\"display:flex;justify-content:space-between;font-size:9px;color:var(--gray-500);margin-top:3px\"><span>\u2190 mas reciente</span><span>mas antiguo \u2192</span></div>\n</div>\n</td>\n</tr></tbody>\n</table>\n</div>\n</div>\n<!-- CONSULTAS + EMPLEOS -->\n<div class=\"g2\">\n<div class=\"card\">\n<div class=\"card-header\">\n<div class=\"card-title\">Consultas Previas al Bur\u00f3</div>\n<span class=\"tag-count\" id=\"cnt-consultas\">3</span>\n</div>\n<div class=\"card-body\" id=\"list-consultas\"><div class=\"list-item\">\n<div class=\"list-left\">\n<div class=\"list-nombre\">HSBC MEXICO SA</div>\n<div class=\"list-sub\">Compra Autom\u00f3vil \u00b7 Individual \u00b7 $80,000</div>\n<div class=\"list-sub\">REFORMA 156 CDMX</div>\n</div>\n<div class=\"list-right\">2024-01-15</div>\n</div><div class=\"list-item\">\n<div class=\"list-left\">\n<div class=\"list-nombre\">CREDIFIEL SA DE CV</div>\n<div class=\"list-sub\">Personal \u00b7 Individual \u00b7 $50,000</div>\n<div class=\"list-sub\">INSURGENTES 445 CDMX</div>\n</div>\n<div class=\"list-right\">2023-09-03</div>\n</div><div class=\"list-item\">\n<div class=\"list-left\">\n<div class=\"list-nombre\">BANAMEX SA</div>\n<div class=\"list-sub\">Tarjeta Cr\u00e9dito \u00b7 Individual </div>\n<div class=\"list-sub\">ISABEL LA CAT\u00d3LICA 44 CDMX</div>\n</div>\n<div class=\"list-right\">2023-05-20</div>\n</div></div>\n</div>\n<div class=\"card\">\n<div class=\"card-header\">\n<div class=\"card-title\">Empleos Registrados</div>\n<span class=\"tag-count\" id=\"cnt-empleos\">2</span>\n</div>\n<div class=\"card-body\" id=\"list-empleos\"><div class=\"empleo-item\">\n<div class=\"empleo-icon\">\ud83c\udfe2</div>\n<div style=\"flex:1\">\n<div style=\"font-size:12px;font-weight:560;color:var(--navy);margin-bottom:2px\">GRUPO INDUSTRIAL DEL NORTE SA <span class=\"chip chip-green\">ACTIVO</span></div>\n<div style=\"font-size:11px;color:var(--gray-500)\">Gerente de Operaciones</div>\n<div style=\"font-size:11px;color:var(--gray-500)\">CIUDAD DE MEXICO CDMX \u00b7 2019-03-01 </div>\n<div style=\"font-size:12px;font-weight:520;margin-top:4px\">$28,500 / mes</div>\n</div>\n</div><div class=\"empleo-item\">\n<div class=\"empleo-icon\">\ud83c\udfe2</div>\n<div style=\"flex:1\">\n<div style=\"font-size:12px;font-weight:560;color:var(--navy);margin-bottom:2px\">MANUFACTURAS NORTE\u00d1AS SA DE CV </div>\n<div style=\"font-size:11px;color:var(--gray-500)\">Supervisor</div>\n<div style=\"font-size:11px;color:var(--gray-500)\">MONTERREY NL \u00b7 2012-01-01 \u2192 2019-02-28</div>\n<div style=\"font-size:12px;font-weight:520;margin-top:4px\">$18,000 / mes</div>\n</div>\n</div></div>\n</div>\n</div>\n<!-- DOMICILIOS + MENSAJES -->\n<div class=\"g2\">\n<div class=\"card\">\n<div class=\"card-header\">\n<div class=\"card-title\">Domicilios Registrados</div>\n<span class=\"tag-count\" id=\"cnt-domicilios\">2</span>\n</div>\n<div class=\"card-body\" id=\"list-domicilios\"><div class=\"domicilio-item\">\n<div class=\"dom-tipo\">\n<span class=\"chip chip-aqua\">Casa</span>\n<span style=\"font-size:10px;color:var(--gray-500)\">Desde: 2010-01-01</span>\n<span style=\"font-size:10px;color:var(--gray-500)\">Reg: 2018-03-01</span>\n</div>\n<div class=\"info-grid\">\n<div class=\"info-item\"><span class=\"info-label\">Direcci\u00f3n</span><span class=\"info-value\">PASADISO ENCONTRADO 58</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Colonia</span><span class=\"info-value\">MONTEVIDEO</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Municipio</span><span class=\"info-value\">GUSTAVO A MADERO</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Ciudad / CP / Estado</span><span class=\"info-value\">CIUDAD DE MEXICO 07730 CDMX</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tel\u00e9fono</span><span class=\"info-value mono\">5551234567</span></div>\n</div>\n</div><div class=\"domicilio-item\">\n<div class=\"dom-tipo\">\n<span class=\"chip chip-aqua\">Empleo</span>\n<span style=\"font-size:10px;color:var(--gray-500)\">Reg: 2020-06-15</span>\n</div>\n<div class=\"info-grid\">\n<div class=\"info-item\"><span class=\"info-label\">Direcci\u00f3n</span><span class=\"info-value\">INSURGENTES SUR 1004</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Colonia</span><span class=\"info-value\">DEL VALLE</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Municipio</span><span class=\"info-value\">BENITO JUAREZ</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Ciudad / CP / Estado</span><span class=\"info-value\">CIUDAD DE MEXICO 03100 CDMX</span></div>\n<div class=\"info-item\"><span class=\"info-label\">Tel\u00e9fono</span><span class=\"info-value mono\">5559876543</span></div>\n</div>\n</div></div>\n</div>\n<div class=\"card\">\n<div class=\"card-header\">\n<div class=\"card-title\">Mensajes del Bur\u00f3</div>\n<span class=\"tag-count\" id=\"cnt-mensajes\">3</span>\n</div>\n<div class=\"card-body\" id=\"list-mensajes\"><div class=\"mensaje-item\">\n<div class=\"msg-dot msg-dot-pld\"></div>\n<div>\n<div class=\"msg-text\">Sin coincidencia exacta en listas PLD: ABCDEF</div>\n<div class=\"msg-code\">Tipo 3 - PLD</div>\n</div>\n</div><div class=\"mensaje-item\">\n<div class=\"msg-dot msg-dot-sic\"></div>\n<div>\n<div class=\"msg-text\">Respuesta exitosa de otras SIC\u00b4s</div>\n<div class=\"msg-code\">Tipo 2 - Otras SIC's</div>\n</div>\n</div><div class=\"mensaje-item\">\n<div class=\"msg-dot msg-dot-info\"></div>\n<div>\n<div class=\"msg-text\">Expediente sin bloqueo</div>\n<div class=\"msg-code\">Tipo 1 - Expediente</div>\n</div>\n</div></div>\n</div>\n</div>\n</div>\n\n\n<script>\n  function bureauCreditRows(){return Array.from(document.querySelectorAll('#tbody-creditos > tr:not(.expand-row)'));}\n  function bureauExpandedRows(){return Array.from(document.querySelectorAll('#tbody-creditos > tr.expand-row'));}\n  function setBureauRowExpanded(index,isOpen){\n    var exp=document.getElementById('exp-'+index);\n    var btn=document.getElementById('btn-'+index);\n    if(exp){exp.classList.toggle('visible',!!isOpen);}\n    if(btn){\n      btn.classList.toggle('open',!!isOpen);\n      btn.textContent=isOpen?'−':'+';\n      btn.setAttribute('aria-expanded',isOpen?'true':'false');\n    }\n  }\n  function syncBureauCreditVisibility(){\n    var rows=bureauCreditRows();\n    rows.forEach(function(row){row.style.display='';});\n    bureauExpandedRows().forEach(function(row){row.style.display='';});\n    var allExpanded=rows.length>0 && rows.every(function(row,index){\n      var exp=document.getElementById('exp-'+index);\n      return !!(exp && exp.classList.contains('visible'));\n    });\n    var allBtn=document.getElementById('btn-todos');\n    if(allBtn){\n      allBtn.style.display=rows.length?'inline-flex':'none';\n      allBtn.textContent=allExpanded?'Ver menos':'Ver todo';\n      allBtn.setAttribute('aria-expanded',allExpanded?'true':'false');\n    }\n  }\n  function toggleTodos(){\n    var rows=bureauCreditRows();\n    var allExpanded=rows.length>0 && rows.every(function(row,index){\n      var exp=document.getElementById('exp-'+index);\n      return !!(exp && exp.classList.contains('visible'));\n    });\n    rows.forEach(function(row,index){setBureauRowExpanded(index,!allExpanded);});\n    syncBureauCreditVisibility();\n  }\n  function toggleExpand(index){\n    var exp=document.getElementById('exp-'+index);\n    if(!exp)return;\n    setBureauRowExpanded(index,!exp.classList.contains('visible'));\n    syncBureauCreditVisibility();\n  }\n  document.addEventListener('DOMContentLoaded',function(){\n    bureauCreditRows().forEach(function(row,index){\n      row.style.display='';\n      var btn=document.getElementById('btn-'+index);\n      if(btn){btn.setAttribute('type','button');btn.setAttribute('aria-label','Ver detalle de crédito '+(index+1));btn.setAttribute('aria-expanded','false');}\n      setBureauRowExpanded(index,false);\n    });\n    syncBureauCreditVisibility();\n  });\n<\/script>\n</body>\n</html>\n";
const BUREAU_LAE_DASHBOARD_HTML = "<!DOCTYPE html>\n\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\"/>\n<meta content=\"width=device-width, initial-scale=1.0\" name=\"viewport\"/>\n<title>Loan Amount Estimator - Pulzzo Capital</title>\n<style>\n  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');\n\n  :root {\n    --navy: #07142F;\n    --aqua: #20C7D4;\n    --aqua-dim: rgba(32,199,212,0.12);\n    --aqua-dim2: rgba(32,199,212,0.06);\n    --white: #ffffff;\n    --gray-50: #F7F9FC;\n    --gray-100: #EEF2F7;\n    --gray-300: #C8D2E0;\n    --gray-500: #7A8BA0;\n    --gray-700: #3D4F63;\n    --green: #00C48C;\n    --yellow: #F5A623;\n    --red: #E8394A;\n    --green-dim: rgba(0,196,140,0.1);\n    --yellow-dim: rgba(245,166,35,0.1);\n    --red-dim: rgba(232,57,74,0.1);\n  }\n\n  * { box-sizing: border-box; margin: 0; padding: 0; }\n  body { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--white); color: var(--navy); min-height: 100vh; }\n\n  /* topbar removido */\n\n  .page { max-width: 900px; margin: 0 auto; padding: 32px 20px 60px; }\n\n  /* header-card navy removido */\n\n  /* REASON CODE BANNER */\n  .reason-banner { border-radius: 12px; padding: 16px 20px; display: flex; align-items: center; gap: 14px; margin-bottom: 20px; border: 1px solid; }\n  .rb-icon { font-size: 22px; flex-shrink: 0; }\n  .rb-code { font-size: 13px; font-weight: 600; font-family: 'Plus Jakarta Sans', sans-serif; margin-bottom: 2px; color: var(--navy); }\n  .rb-desc { font-size: 12px; font-weight: 500; color: var(--gray-700); }\n  .rb-sub { font-size: 11px; margin-top: 3px; opacity: 0.8; }\n  .rb-valid { background: var(--white); border-color: var(--gray-100); color: var(--navy); }\n  .rb-warn { background: var(--white); border-color: var(--gray-100); color: var(--navy); }\n  .rb-error { background: var(--white); border-color: var(--gray-100); color: var(--navy); }\n\n  /* SEGMENTO BADGE */\n  .segmento-badge { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 600; background: var(--white); color: var(--aqua); border: 1px solid rgba(32,199,212,0.3); font-family: 'Plus Jakarta Sans', sans-serif; margin-bottom: 16px; }\n\n  /* SCORES GRID */\n  .scores-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px; }\n\n  .score-item { background: var(--white); border-radius: 12px; border: 1px solid var(--gray-100); padding: 20px; display: flex; flex-direction: column; align-items: center; gap: 12px; }\n  .si-numero { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: var(--gray-500); }\n\n  /* Donut */\n  .si-donut-wrap { position: relative; width: 180px; height: 180px; }\n  .si-donut-wrap svg { width: 180px; height: 180px; transform: rotate(135deg); }\n  .si-donut-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }\n  .si-valor { font-size: 28px; font-weight: 600; color: var(--navy); font-family: 'Plus Jakarta Sans', sans-serif; line-height: 1; }\n  .si-de { font-size: 9px; color: var(--gray-500); font-weight: 600; text-transform: uppercase; margin-top: 3px; }\n\n  /* Barra min/max */\n  .si-range-wrap { width: 100%; }\n  .si-range-bar { width: 100%; height: 6px; background: var(--gray-100); border-radius: 3px; overflow: hidden; margin-bottom: 4px; }\n  .si-range-fill { height: 100%; border-radius: 3px; }\n  .si-range-labels { display: flex; justify-content: space-between; font-size: 9px; color: var(--gray-500); font-family: 'Plus Jakarta Sans', sans-serif; }\n\n  /* INTERPRETACION */\n  .interp-card { background: var(--white); border-radius: 12px; border: 1px solid var(--gray-100); padding: 20px; margin-bottom: 20px; }\n  .interp-title { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: var(--gray-500); margin-bottom: 14px; }\n  .interp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n  .interp-item { background: var(--white); border-radius: 8px; padding: 10px 14px; border: 1px solid var(--gray-100); }\n  .interp-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--gray-500); font-weight: 600; margin-bottom: 4px; }\n  .interp-value { font-size: 13px; font-weight: 600; color: var(--navy); }\n  .interp-value.highlight { color: var(--navy); font-size: 18px; font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; }\n\n  /* REASON CODES TABLE */\n  .cat-card { background: var(--white); border-radius: 12px; border: 1px solid var(--gray-100); overflow: hidden; }\n  .cat-header { padding: 14px 18px; border-bottom: 1px solid var(--gray-100); }\n  .cat-title { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: var(--gray-500); }\n  table { width: 100%; border-collapse: collapse; font-size: 12px; }\n  th { padding: 9px 14px; text-align: left; font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: var(--gray-500); background: var(--white); border-bottom: 1px solid var(--gray-100); }\n  td { padding: 10px 14px; border-bottom: 1px solid var(--gray-100); color: var(--gray-700); }\n  tr:last-child td { border-bottom: none; }\n  tr:hover td { background: var(--white); }\n  .mono { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; }\n  .chip { display: inline-block; padding: 2px 7px; border-radius: 4px; font-size: 10px; font-weight: 600; }\n  .chip-green { background: var(--white); color: var(--green); }\n  .chip-yellow { background: var(--white); color: var(--yellow); }\n  .chip-red { background: var(--white); color: var(--red); }\n  .chip-gray { background: var(--gray-100); color: var(--gray-500); }\n\n  .section-title { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: var(--gray-500); margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }\n  .section-title::after { content: ''; flex: 1; height: 1px; background: var(--gray-100); }\n</style>\n</head>\n<body>\n<div class=\"page\">\n<!-- HEADER LIMPIO -->\n<div style=\"background:var(--white);border-radius:12px;border:1px solid var(--gray-100);padding:18px 20px;margin-bottom:16px;display:flex;align-items:flex-start;justify-content:space-between;gap:16px;\">\n<div style=\"flex:1\">\n<div style=\"font-size:10px;font-weight:600;color:var(--aqua);letter-spacing:1.2px;text-transform:uppercase;margin-bottom:4px\">Loan Amount Estimator V1.2 - Prediccion de Monto</div>\n<div id=\"h-nombre\" style=\"font-size:20px;font-weight:600;color:var(--navy);margin-bottom:10px\">ANGEL PINEDA GENARO</div>\n<div id=\"h-meta\" style=\"display:flex;gap:14px;flex-wrap:wrap\"><div style=\"display:flex;flex-direction:column;gap:2px\"><span style=\"font-size:9px;text-transform:uppercase;letter-spacing:0.8px;color:var(--gray-500);font-weight:600\">Nacimiento</span><span style=\"font-size:11px;font-weight:600;color:var(--navy);font-family:'Plus Jakarta Sans', sans-serif\">1982-03-06</span></div><div style=\"display:flex;flex-direction:column;gap:2px\"><span style=\"font-size:9px;text-transform:uppercase;letter-spacing:0.8px;color:var(--gray-500);font-weight:600\">RFC</span><span style=\"font-size:11px;font-weight:600;color:var(--navy);font-family:'Plus Jakarta Sans', sans-serif\">No proporcionado</span></div><div style=\"display:flex;flex-direction:column;gap:2px\"><span style=\"font-size:9px;text-transform:uppercase;letter-spacing:0.8px;color:var(--gray-500);font-weight:600\">Segmento</span><span style=\"font-size:11px;font-weight:600;color:var(--navy);font-family:'Plus Jakarta Sans', sans-serif\">Prestamo Personal</span></div></div>\n</div>\n<div style=\"display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0\">\n<div style=\"font-size:9px;text-transform:uppercase;letter-spacing:0.8px;color:var(--gray-500);font-weight:600\">Folio Consulta LAE</div>\n<div id=\"h-folio\" style=\"font-size:16px;font-weight:600;color:var(--aqua);font-family:'Plus Jakarta Sans', sans-serif\">389992433</div>\n<div id=\"h-folio-sub\" style=\"font-size:10px;color:var(--gray-500);font-family:'Plus Jakarta Sans', sans-serif\">Otorgante: 1001</div>\n<div style=\"margin-top:4px\"><span style=\"background:var(--white);border:1px solid rgba(32,199,212,0.3);color:var(--aqua);font-size:9px;font-weight:600;padding:2px 8px;border-radius:4px;letter-spacing:0.5px\">LAE SANDBOX</span> <span style=\"font-size:10px;color:var(--gray-500);font-family:'Plus Jakarta Sans', sans-serif\">2024-06-02 14:32:07</span></div>\n</div>\n</div>\n<!-- REASON CODE -->\n<div id=\"reason-banner\">\n<div class=\"reason-banner rb-valid\" style=\"margin-bottom:20px\">\n<span class=\"rb-icon\">\u2705</span>\n<div>\n<div class=\"rb-code\">C0 - Score Valido</div>\n<div class=\"rb-desc\">Valor default, score valido. El monto estimado es confiable.</div>\n</div>\n</div></div>\n<!-- SCORES -->\n<div class=\"section-title\">Scores por Segmento</div>\n<div class=\"scores-grid\" id=\"scores-grid\">\n<div class=\"score-item\">\n<div class=\"si-numero\">Score 1</div>\n<div class=\"si-donut-wrap\">\n<svg viewbox=\"0 0 180 180\" xmlns=\"http://www.w3.org/2000/svg\">\n<!-- Track 270 grados -->\n<circle cx=\"90\" cy=\"90\" fill=\"none\" r=\"60\" stroke=\"#EEF2F7\" stroke-dasharray=\"282.74 94.25\" stroke-linecap=\"round\" stroke-width=\"14\"></circle>\n<!-- Fill activo -->\n<circle cx=\"90\" cy=\"90\" fill=\"none\" r=\"60\" stroke=\"#E8394A\" stroke-dasharray=\"20.09 356.90\" stroke-linecap=\"round\" stroke-width=\"14\"></circle>\n</svg>\n<div class=\"si-donut-center\">\n<div class=\"si-valor\">8,500</div>\n<div class=\"si-de\">MXN est.</div>\n</div>\n</div>\n<div class=\"si-range-wrap\">\n<div class=\"si-range-bar\">\n<div class=\"si-range-fill\" style=\"width:7%;background:#E8394A\"></div>\n</div>\n<div class=\"si-range-labels\">\n<span>$1,500</span>\n<span style=\"font-weight:600;color:var(--navy)\">$8,500</span>\n<span>$99,999</span>\n</div>\n</div>\n</div>\n<div class=\"score-item\">\n<div class=\"si-numero\">Score 2</div>\n<div class=\"si-donut-wrap\">\n<svg viewbox=\"0 0 180 180\" xmlns=\"http://www.w3.org/2000/svg\">\n<!-- Track 270 grados -->\n<circle cx=\"90\" cy=\"90\" fill=\"none\" r=\"60\" stroke=\"#EEF2F7\" stroke-dasharray=\"282.74 94.25\" stroke-linecap=\"round\" stroke-width=\"14\"></circle>\n<!-- Fill activo -->\n<circle cx=\"90\" cy=\"90\" fill=\"none\" r=\"60\" stroke=\"#E8394A\" stroke-dasharray=\"30.14 346.85\" stroke-linecap=\"round\" stroke-width=\"14\"></circle>\n</svg>\n<div class=\"si-donut-center\">\n<div class=\"si-valor\">12,000</div>\n<div class=\"si-de\">MXN est.</div>\n</div>\n</div>\n<div class=\"si-range-wrap\">\n<div class=\"si-range-bar\">\n<div class=\"si-range-fill\" style=\"width:11%;background:#E8394A\"></div>\n</div>\n<div class=\"si-range-labels\">\n<span>$1,500</span>\n<span style=\"font-weight:600;color:var(--navy)\">$12,000</span>\n<span>$99,999</span>\n</div>\n</div>\n</div>\n<div class=\"score-item\">\n<div class=\"si-numero\">Score 3</div>\n<div class=\"si-donut-wrap\">\n<svg viewbox=\"0 0 180 180\" xmlns=\"http://www.w3.org/2000/svg\">\n<!-- Track 270 grados -->\n<circle cx=\"90\" cy=\"90\" fill=\"none\" r=\"60\" stroke=\"#EEF2F7\" stroke-dasharray=\"282.74 94.25\" stroke-linecap=\"round\" stroke-width=\"14\"></circle>\n<!-- Fill activo -->\n<circle cx=\"90\" cy=\"90\" fill=\"none\" r=\"60\" stroke=\"#E8394A\" stroke-dasharray=\"13.49 363.50\" stroke-linecap=\"round\" stroke-width=\"14\"></circle>\n</svg>\n<div class=\"si-donut-center\">\n<div class=\"si-valor\">6,200</div>\n<div class=\"si-de\">MXN est.</div>\n</div>\n</div>\n<div class=\"si-range-wrap\">\n<div class=\"si-range-bar\">\n<div class=\"si-range-fill\" style=\"width:5%;background:#E8394A\"></div>\n</div>\n<div class=\"si-range-labels\">\n<span>$1,500</span>\n<span style=\"font-weight:600;color:var(--navy)\">$6,200</span>\n<span>$99,999</span>\n</div>\n</div>\n</div></div>\n<!-- INTERPRETACION -->\n<div class=\"section-title\">Interpretacion del Resultado</div>\n<div class=\"interp-card\">\n<div class=\"interp-title\">Resumen de Decision</div>\n<div class=\"interp-grid\" id=\"interp-grid\">\n<div class=\"interp-item\">\n<div class=\"interp-label\">Monto Estimado Minimo</div>\n<div class=\"interp-value highlight\">$6,200</div>\n</div>\n<div class=\"interp-item\">\n<div class=\"interp-label\">Monto Estimado Maximo</div>\n<div class=\"interp-value highlight\">$12,000</div>\n</div>\n<div class=\"interp-item\">\n<div class=\"interp-label\">Monto Promedio Scores</div>\n<div class=\"interp-value highlight\">$8,900</div>\n</div>\n<div class=\"interp-item\">\n<div class=\"interp-label\">Segmento Consultado</div>\n<div class=\"interp-value\">Prestamo Personal</div>\n</div>\n<div class=\"interp-item\">\n<div class=\"interp-label\">Numero de Scores</div>\n<div class=\"interp-value\">3 scores calculados</div>\n</div>\n<div class=\"interp-item\">\n<div class=\"interp-label\">Calidad del Score</div>\n<div class=\"interp-value\">Score valido y confiable</div>\n</div></div>\n</div>\n<!-- NOTAS METODOLOGICAS -->\n<div class=\"section-title\">Como interpretar los Scores</div>\n<div style=\"background:var(--white);border-radius:12px;border:1px solid var(--gray-100);padding:20px;margin-bottom:20px\">\n<div style=\"display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:16px\">\n<div style=\"background:var(--white);border-radius:10px;border:1px solid var(--gray-100);padding:16px\">\n<div style=\"font-size:11px;font-weight:600;color:var(--aqua);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px\">Score 1</div>\n<div style=\"font-size:12px;font-weight:600;color:var(--navy);margin-bottom:4px\">Comportamiento a corto plazo</div>\n<div style=\"font-size:11px;color:var(--gray-500);line-height:1.5\">Predice la probabilidad de pago en los proximos 3 a 6 meses. Basado principalmente en historial reciente de pagos y utilizacion de credito actual.</div>\n</div>\n<div style=\"background:var(--white);border-radius:10px;border:1px solid var(--gray-100);padding:16px\">\n<div style=\"font-size:11px;font-weight:600;color:var(--aqua);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px\">Score 2</div>\n<div style=\"font-size:12px;font-weight:600;color:var(--navy);margin-bottom:4px\">Comportamiento a mediano plazo</div>\n<div style=\"font-size:11px;color:var(--gray-500);line-height:1.5\">Predice la capacidad de pago en los proximos 6 a 12 meses. Incorpora variables de estabilidad crediticia, antiguedad del historial y diversidad de productos.</div>\n</div>\n<div style=\"background:var(--white);border-radius:10px;border:1px solid var(--gray-100);padding:16px\">\n<div style=\"font-size:11px;font-weight:600;color:var(--aqua);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px\">Score 3</div>\n<div style=\"font-size:12px;font-weight:600;color:var(--navy);margin-bottom:4px\">Modelo alternativo de variables</div>\n<div style=\"font-size:11px;color:var(--gray-500);line-height:1.5\">Corre un conjunto distinto de variables sociodemograficas y geograficas. Util como validacion cruzada de los scores 1 y 2. Circulo de Credito no publica el detalle exacto del modelo.</div>\n</div>\n</div>\n<div style=\"background:var(--white);border:1px solid rgba(32,199,212,0.25);border-radius:10px;padding:14px 18px;margin-bottom:14px\">\n<div style=\"font-size:11px;font-weight:600;color:var(--navy);margin-bottom:8px\">Regla de decision recomendada para Pulzzo</div>\n<div style=\"display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px\">\n<div>\n<div style=\"font-size:10px;text-transform:uppercase;letter-spacing:0.8px;color:var(--gray-500);font-weight:600;margin-bottom:3px\">Monto a ofrecer (base)</div>\n<div style=\"font-size:12px;font-weight:600;color:var(--navy)\">Minimo de los 3 scores</div>\n<div style=\"font-size:11px;color:var(--gray-500)\">Postura conservadora. Protege a Pulzzo de sobreestimar la capacidad de pago.</div>\n</div>\n<div>\n<div style=\"font-size:10px;text-transform:uppercase;letter-spacing:0.8px;color:var(--gray-500);font-weight:600;margin-bottom:3px\">Monto negociable (medio)</div>\n<div style=\"font-size:12px;font-weight:600;color:var(--navy)\">Promedio de los 3 scores</div>\n<div style=\"font-size:11px;color:var(--gray-500)\">Postura balanceada. Usar cuando el FICO Score del RCC es mayor a 650.</div>\n</div>\n<div>\n<div style=\"font-size:10px;text-transform:uppercase;letter-spacing:0.8px;color:var(--gray-500);font-weight:600;margin-bottom:3px\">Monto techo (maximo)</div>\n<div style=\"font-size:12px;font-weight:600;color:var(--navy)\">Maximo de los 3 scores</div>\n<div style=\"font-size:11px;color:var(--gray-500)\">Solo para perfiles con FICO mayor a 720 y sin atrasos en los ultimos 24 meses.</div>\n</div>\n</div>\n</div>\n<div style=\"background:var(--white);border:1px solid rgba(245,166,35,0.2);border-radius:8px;padding:12px 16px;display:flex;gap:10px;align-items:flex-start\">\n<span style=\"font-size:16px;flex-shrink:0\">\u26a0\ufe0f</span>\n<div>\n<div style=\"font-size:11px;font-weight:600;color:var(--yellow);margin-bottom:3px\">Consideracion importante</div>\n<div style=\"font-size:11px;color:var(--gray-700);line-height:1.5\">El LAE estima montos de credito basados en el comportamiento historico del expediente en buro. No considera el monto solicitado por el paciente ni el costo del procedimiento medico. Siempre cruzar con el monto solicitado en la solicitud y el resultado del RCC antes de hacer una oferta.</div>\n</div>\n</div>\n</div>\n<!-- CATALOGO REASON CODES -->\n<div class=\"section-title\">Catalogo de Reason Codes</div>\n<div class=\"cat-card\">\n<div class=\"cat-header\"><div class=\"cat-title\">Codigos de Razon - LAE</div></div>\n<table>\n<thead><tr><th>Codigo</th><th>Significado</th><th>Descripcion</th><th>Estado</th></tr></thead>\n<tbody id=\"tbody-razones\"><tr style=\"background:var(--white)\">\n<td><span class=\"mono\">C0</span> <span class=\"chip chip-green\" style=\"margin-left:4px\">Actual</span></td>\n<td style=\"font-weight:600\">Score Valido</td>\n<td style=\"font-size:11px;color:var(--gray-500)\">Valor default, score valido. El monto estimado es confiable.</td>\n<td><span class=\"chip chip-green\">Valido</span></td>\n</tr><tr style=\"\">\n<td><span class=\"mono\">C3</span> </td>\n<td style=\"font-weight:400\">Fallecido</td>\n<td style=\"font-size:11px;color:var(--gray-500)\">El titular del expediente encontrado esta marcado como fallecido.</td>\n<td><span class=\"chip chip-red\">Rechazo</span></td>\n</tr><tr style=\"\">\n<td><span class=\"mono\">C4</span> </td>\n<td style=\"font-weight:400\">Datos Insuficientes</td>\n<td style=\"font-size:11px;color:var(--gray-500)\">El expediente no tiene suficiente informacion para calcular el score o la informacion no ha sido actualizada en los ultimos 24 meses.</td>\n<td><span class=\"chip chip-yellow\">Atencion</span></td>\n</tr><tr style=\"\">\n<td><span class=\"mono\">C5</span> </td>\n<td style=\"font-weight:400\">Fraude</td>\n<td style=\"font-size:11px;color:var(--gray-500)\">Fraude cometido por el cliente en cualquiera de las cuentas.</td>\n<td><span class=\"chip chip-red\">Rechazo</span></td>\n</tr><tr style=\"\">\n<td><span class=\"mono\">C6</span> </td>\n<td style=\"font-weight:400\">Segmentacion no determinada</td>\n<td style=\"font-size:11px;color:var(--gray-500)\">No se puede identificar el tipo de producto (Tarjeta Bancaria o Departamental).</td>\n<td><span class=\"chip chip-yellow\">Atencion</span></td>\n</tr><tr style=\"\">\n<td><span class=\"mono\">C7</span> </td>\n<td style=\"font-weight:400\">Cuenta cerrada o sin historia</td>\n<td style=\"font-size:11px;color:var(--gray-500)\">La cuenta de interes esta cerrada, no tiene al menos 6 meses de historia o no se encuentra actualizada.</td>\n<td><span class=\"chip chip-yellow\">Atencion</span></td>\n</tr><tr style=\"\">\n<td><span class=\"mono\">C8</span> </td>\n<td style=\"font-weight:400\">Disputa o fraude en cuenta</td>\n<td style=\"font-size:11px;color:var(--gray-500)\">La cuenta de interes se encuentra en aclaracion, extraviada, robada o presenta fraude no atribuible al consumidor.</td>\n<td><span class=\"chip chip-yellow\">Atencion</span></td>\n</tr><tr style=\"\">\n<td><span class=\"mono\">C9</span> </td>\n<td style=\"font-weight:400\">Morosidad en cuenta</td>\n<td style=\"font-size:11px;color:var(--gray-500)\">La cuenta de interes presenta morosidad.</td>\n<td><span class=\"chip chip-red\">Rechazo</span></td>\n</tr><tr style=\"\">\n<td><span class=\"mono\">SC</span> </td>\n<td style=\"font-weight:400\">Error de servicio</td>\n<td style=\"font-size:11px;color:var(--gray-500)\">No se calculo el Score por servicio temporalmente no disponible o tiempo de espera demasiado largo.</td>\n<td><span class=\"chip chip-red\">Rechazo</span></td>\n</tr></tbody>\n</table>\n</div>\n</div>\n\n</body>\n</html>\n";
function setBureauDashboardTab(tab){
  bureauDashboardTab = tab === 'lae' ? 'lae' : 'credit';
  const p=db.patients.find(x=>x.id===selectedPatientId);
  const body=document.querySelector('#patientTabBody');
  if(p && body && patientTab==='buro'){
    body.innerHTML=renderBureauTab(p);
  }else{
    renderPatientDetail();
  }
}
window.setBureauDashboardTab=setBureauDashboardTab;

function bureauDashboardInjectApiResponse(template,response){
  if(!response)return template;
  const payload=JSON.stringify(response).replace(/<\/script/gi,'<\\/script');
  return template.replace(/const\s+apiResponse\s*=\s*\{[\s\S]*?\n\};/,`const apiResponse = ${payload};`);
}

// v2 · Buró: solo cambia lo que se muestra. El nombre del encabezado es el del expediente del paciente y las fechas
// AAAA-MM-DD se muestran DD/MM/AAAA. No cambia datos ni puntajes del reporte; en modo noche el reporte usa los colores de noche.
function bureauDisplayAdjustHtml(html,p){
  let out=String(html||'');
  const name=String(p&&p.patient&&p.patient.fullName||p&&p.name||'').trim();
  if(name){
    const safe=escapeHtml(name);
    out=out.replace(/(<div[^>]*\bid="h-nombre"[^>]*>)([\s\S]*?)(<\/div>)/,(m,a,b,c)=>a+safe+c);
  }
  out=out.replace(/>([^<]*)</g,(m,text)=>'>'+text.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,'$3/$2/$1')+'<');
  const dark='<style id="pz-buro-noche">html[data-pz-theme="dark"]{--white:#0f1e3b;--navy:#E6EDF7;--gray-50:#0c1a33;--gray-100:#243149;--gray-300:#374353;--gray-500:#9FB0C6;--gray-700:#C9D4E3;color-scheme:dark}'
    +'html[data-pz-theme="dark"] body{background:#0b1730}'
    +'html[data-pz-theme="dark"] .expand-btn,html[data-pz-theme="dark"] #btn-todos{background:#0f1e3b;border-color:#374353;color:#8FD8E3}'
    +'html[data-pz-theme="dark"] .expand-panel{background:#0c1a33}'
    +'html[data-pz-theme="dark"] .mop-cell-big:hover::after,html[data-pz-theme="dark"] .mop-cell-big:focus::after{color:#E6EDF7}</style>';
  const isDark=document.documentElement.getAttribute('data-pz-theme')==='dark';
  out=out.replace(/<html(\s|>)/,(m,e)=>'<html'+(isDark?' data-pz-theme="dark"':'')+e);
  out=out.includes('</head>')?out.replace('</head>',dark+'</head>'):dark+out;
  return out;
}
function bureauDashboardFrame(template,response,height,title,p){
  const html=bureauDisplayAdjustHtml(bureauDashboardInjectApiResponse(template,response),p);
  return `<div class="bureau-dashboard-frame-wrap"><iframe class="bureau-dashboard-frame" title="${escapeAttr(title)}" sandbox="allow-scripts allow-same-origin" style="height:${height}px" srcdoc="${escapeAttr(html)}"></iframe></div>`;
}

function getCreditReportApiResponse(p){
  const a=p.application||{};
  const bureau=a.bureauResult||a.bureau||{};
  return bureau.creditReportApiResponse||bureau.rccFicoPldApiResponse||a.creditReportApiResponse||a.rccFicoPldApiResponse||null;
}

function getLaeApiResponse(p){
  const a=p.application||{};
  const bureau=a.bureauResult||a.bureau||{};
  return bureau.laeApiResponse||a.laeApiResponse||a.loanAmountEstimatorApiResponse||null;
}

function renderBureauTab(p){
  const active=bureauDashboardTab==='lae'?'lae':'credit';
  const creditResponse=getCreditReportApiResponse(p);
  const laeResponse=getLaeApiResponse(p);
  const creditActive=active==='credit';
  const laeActive=active==='lae';
  const content=creditActive
    ? bureauDashboardFrame(BUREAU_CREDIT_DASHBOARD_HTML,creditResponse,3100,'Reporte de crédito consolidado, FICO Score y PLD Check',p)
    : bureauDashboardFrame(BUREAU_LAE_DASHBOARD_HTML,laeResponse,2100,'Loan Amount Estimator V1.2',p);
  return `<div class="patient-section-card"><div class="patient-section-head"><div><h3>Buró de Crédito</h3><p>Vista operativa del resultado de consulta crediticia. Aquí se mostrará la información procesada de Círculo de Crédito cuando esté disponible.</p></div></div>
    <div class="bureau-dashboard-tabs" role="tablist" aria-label="Vistas de Buró">
      <button type="button" class="bureau-dashboard-tab ${creditActive?'active':''}" role="tab" aria-selected="${creditActive?'true':'false'}" onclick="setBureauDashboardTab('credit')">Reporte de crédito</button>
      <button type="button" class="bureau-dashboard-tab ${laeActive?'active':''}" role="tab" aria-selected="${laeActive?'true':'false'}" onclick="setBureauDashboardTab('lae')">Loan Amount Estimator</button>
    </div>
    ${content}
  </div>`;
}
function renderGeolocationTab(p){
 const a=p.application||{},geo=p.locationCapture?.geolocation||a.geolocation||a.geo||a.location||{};
 const valid=geo.status==='authorized'&&geo.consent===true&&Number.isFinite(geo.latitude)&&Math.abs(geo.latitude)<=90&&Number.isFinite(geo.longitude)&&Math.abs(geo.longitude)<=180;
 return `<div class="info-grid">${info('Ubicación',valid?'Capturada por el titular':'Pendiente del titular')}${info('Consentimiento del dispositivo',valid?'Autorizado':'No acreditado')}${info('Latitud',valid?geo.latitude:'No disponible')}${info('Longitud',valid?geo.longitude:'No disponible')}${info('Precisión (metros)',valid?geo.accuracy:'No disponible')}${info('Origen',geo.source||'Sin captura')}${info('Fecha/hora',formatMaybeDate(geo.capturedAt))}${info('Capturada por',geo.actorId||'Sin constancia de titular')}${info('Revisión administrativa',a.locationReview?.note||'Sin revisión')}</div>`;
}

const PATIENT_REFERENCE_RELATIONSHIPS=['Madre','Padre','Primo','Hermano','Tío','Otro'];
function cleanMxReferencePhone(value){
  return String(value||'').replace(/\D/g,'').slice(0,10);
}
function formatMxReferencePhone(value){
  const d=cleanMxReferencePhone(value);
  if(d.length<=2)return d;
  if(d.length<=6)return d.slice(0,2)+' '+d.slice(2);
  return d.slice(0,2)+' '+d.slice(2,6)+' '+d.slice(6,10);
}
function formatMxReferencePhoneInput(el){
  if(!el)return '';
  el.value=formatMxReferencePhone(el.value);
  return el.value;
}

function getPatientReferences(p){
  let refs=p.references||p.application?.references||p.application?.personalReferences||[];
  if(!Array.isArray(refs))refs=[];
  return refs.map((r,i)=>({
    fullName:r.fullName||r.name||r.nombre||'',
    phone:cleanMxReferencePhone(r.phone||r.telefono||r.mobile||r.whatsapp||r.whatsApp||''),
    relationship:r.relationship||r.parentesco||r.kinship||'',
    relationshipOther:r.relationshipOther||r.otherRelationship||r.parentescoOtro||r.relationshipDetail||'',
    status:r.status||r.validationStatus||'',
    note:r.note||r.notes||r.comment||''
  })).filter(r=>r.fullName||r.phone||r.relationship||r.relationshipOther||r.status||r.note);
}
function referenceRelationshipDisplay(r){
  if(String(r.relationship||'').toLowerCase()==='otro')return r.relationshipOther||'Otro';
  return r.relationship||'No especificado';
}
function renderReferenceReadCard(r,i){
  const isOther=String(r.relationship||'').toLowerCase()==='otro';
  return `<div class="patient-reference-card">
    <strong>Referencia ${i+1}</strong>
    <div class="patient-reference-meta">
      <span><b>Nombre completo:</b> ${escapeHtml(String(r.fullName||'No especificado'))}</span>
      <span><b>Teléfono y/o WhatsApp:</b> ${escapeHtml(r.phone?formatMxReferencePhone(r.phone):'No especificado')}</span>
      <span><b>Parentesco:</b> ${escapeHtml(String(r.relationship||'No especificado'))}</span>
      ${isOther?`<span><b>Especifica el parentesco:</b> ${escapeHtml(String(r.relationshipOther||'No especificado'))}</span>`:''}
      ${r.status?`<span><b>Estatus:</b> ${escapeHtml(String(r.status))}</span>`:''}
      ${r.note?`<small>${escapeHtml(String(r.note))}</small>`:''}
    </div>
  </div>`;
}
function renderReferenceEditBlock(r,i){
  const relationship=r.relationship||'';
  const showOther=String(relationship).toLowerCase()==='otro';
  return `<div class="patient-reference-edit-card">
    <h4>Referencia ${i+1}</h4>
    <div class="patient-reference-edit-fields">
      <div class="field"><label>Nombre completo</label><input id="refName${i}" value="${escapeAttr(r.fullName||'')}" placeholder="Nombre completo"></div>
      <div class="field"><label>Teléfono y/o WhatsApp</label><input id="refPhone${i}" type="tel" inputmode="numeric" autocomplete="tel" maxlength="12" value="${escapeAttr(formatMxReferencePhone(r.phone||''))}" placeholder="55 1234 5678" oninput="formatMxReferencePhoneInput(this)" onpaste="setTimeout(()=>formatMxReferencePhoneInput(this),0)"></div>
      <div class="field"><label>Parentesco</label><select id="refRelationship${i}" onchange="toggleReferenceOther(${i})"><option value="">Selecciona</option>${PATIENT_REFERENCE_RELATIONSHIPS.map(opt=>`<option value="${opt}" ${relationship===opt?'selected':''}>${opt}</option>`).join('')}</select></div>
      <div class="field reference-other-field ${showOther?'':'hidden'}" id="refOtherField${i}"><label>Especifica el parentesco</label><input id="refOther${i}" value="${escapeAttr(r.relationshipOther||'')}" placeholder="Ej. Amigo"></div>
    </div>
  </div>`;
}
function renderReferencesEditTab(p){
  if(!can('patientActions'))return renderReferencesTab(p);
  const refs=getPatientReferences(p);
  while(refs.length<2)refs.push({fullName:'',phone:'',relationship:'',relationshipOther:'',status:'',note:''});
  return `<section class="patient-detail-section">
    <div class="patient-reference-toolbar">
      <div class="patient-reference-toolbar-text"><h3>Referencias</h3><p class="patient-profile-copy">Edita los contactos personales capturados para validación y seguimiento.</p></div>
    </div>
    <div id="referenceEditError" class="patient-reference-error"></div>
    <div class="patient-reference-edit-grid">${refs.slice(0,2).map((r,i)=>renderReferenceEditBlock(r,i)).join('')}</div>
    <div class="patient-reference-actions">
      <button class="btn btn-secondary" onclick="cancelReferencesEdit()">Cancelar</button>
      <button class="btn btn-primary" onclick="savePatientReferences()">Guardar referencias</button>
    </div>
  </section>`;
}
function renderReferencesTab(p){
  if(patientReferencesEditMode&&can('patientActions'))return renderReferencesEditTab(p);
  const editButton=can('patientActions')?'<button class="btn btn-secondary" onclick="startReferencesEdit()">Editar referencias</button>':'<span class="patient-procedure-readonly">Solo lectura</span>';
  const normalized=getPatientReferences(p);
  if(!normalized.length&&p.application?.referencesSaved){
    return `<section class="patient-detail-section">
      <div class="patient-reference-toolbar"><div class="patient-reference-toolbar-text"><h3>Referencias</h3><p class="patient-profile-copy">Contactos personales para validación y seguimiento.</p></div>${editButton}</div>
      <div class="patient-procedure-ok">Referencias guardadas, pero sin detalle disponible en el demo.</div>
    </section>`;
  }
  if(!normalized.length)return `<section class="patient-detail-section">
    <div class="patient-reference-toolbar"><div class="patient-reference-toolbar-text"><h3>Referencias</h3><p class="patient-profile-copy">Contactos personales para validación y seguimiento.</p></div>${editButton}</div>
    <div class="patient-procedure-ok">Sin referencias registradas.</div>
  </section>`;
  return `<section class="patient-detail-section">
    <div class="patient-reference-toolbar"><div class="patient-reference-toolbar-text"><h3>Referencias</h3><p class="patient-profile-copy">Nombre, parentesco, teléfono y/o WhatsApp capturados para validación operativa.</p></div>${editButton}</div>
    <div class="patient-reference-grid">${normalized.map((r,i)=>renderReferenceReadCard(r,i)).join('')}</div>
  </section>`;
}
function startReferencesEdit(){if(!requireCapability('patientActions'))return false;patientReferencesEditMode=true;patientTab='referencias';renderPatientDetail();}
function cancelReferencesEdit(){patientReferencesEditMode=false;patientTab='referencias';renderPatientDetail();}
function toggleReferenceOther(i){
  const select=document.getElementById(`refRelationship${i}`);
  const field=document.getElementById(`refOtherField${i}`);
  const input=document.getElementById(`refOther${i}`);
  const show=select&&String(select.value).toLowerCase()==='otro';
  if(field)field.classList.toggle('hidden',!show);
  if(!show&&input)input.value='';
}
function showReferenceEditError(msg){
  const box=document.getElementById('referenceEditError');
  if(box){box.textContent=msg;box.classList.add('show');}
}
function savePatientReferences(){
  if(!requireCapability('patientActions'))return false;
  const p=db.patients.find(x=>x.id===selectedPatientId);
  if(!p)return;
  const refs=[];
  for(let i=0;i<2;i++){
    const fullName=(document.getElementById(`refName${i}`)?.value||'').trim();
    const phone=cleanMxReferencePhone(document.getElementById(`refPhone${i}`)?.value||'');
    const relationship=(document.getElementById(`refRelationship${i}`)?.value||'').trim();
    const relationshipOther=(document.getElementById(`refOther${i}`)?.value||'').trim();
    if(!fullName||!relationship){showReferenceEditError('Completa nombre, teléfono/WhatsApp y parentesco de ambas referencias.');return;}
    const phoneEl=document.getElementById(`refPhone${i}`);
    if(phoneEl)phoneEl.value=formatMxReferencePhone(phone);
    if(!/^\d{10}$/.test(phone)){showReferenceEditError('El teléfono de la referencia debe tener 10 dígitos.');return;}
    if(relationship==='Otro'&&!relationshipOther){showReferenceEditError('Especifica el parentesco cuando selecciones Otro.');return;}
    refs.push({fullName,phone,relationship,relationshipOther:relationship==='Otro'?relationshipOther:''});
  }
  const beforeRefs=(typeof PulzzoAuditDiff!=='undefined'&&PulzzoAuditDiff.referencesSnapshot)?PulzzoAuditDiff.referencesSnapshot(p):null;
  p.references=refs;
  if(!p.application)p.application={};
  p.application.referencesSaved=true;
  const afterRefs=(typeof PulzzoAuditDiff!=='undefined'&&PulzzoAuditDiff.referencesSnapshot)?PulzzoAuditDiff.referencesSnapshot(p):null;
  addEntityEvent(p,'Referencias actualizadas','Referencias editadas desde administración',beforeRefs,afterRefs);
  patientReferencesEditMode=false;
  patientTab='referencias';
  persist();
  renderPatientDetail();
  toast('Referencias guardadas');
}
function formatOfferDateLong(value){
  if(!value)return 'No especificado';
  const d=parseLocalDate(value);
  if(!d)return String(value);
  return d.toLocaleDateString('es-MX',{day:'2-digit',month:'long',year:'numeric'});
}
function offerStatusMeta(p,o){
  const s=String(o?.status||'').toLowerCase();
  if(s.includes('acept')||s.includes('accepted')||p.application?.offerAccepted)return {label:'ACEPTADA',cls:'pill-green'};
  if(s.includes('rechaz')||s.includes('rejected')||p.application?.offerRejected)return {label:'RECHAZADA',cls:'pill-red'};
  if(s.includes('enviad')||s.includes('sent')||p.application?.offerReady)return {label:'ENVIADA',cls:'pill-aqua'};
  if(s.includes('borrador')||s.includes('draft'))return {label:'BORRADOR',cls:'pill-gray'};
  return {label:'SIN OFERTA',cls:'pill-gray'};
}
function offerValue(value,fallback='No especificado'){
  return value===undefined||value===null||value===''?fallback:value;
}
function offerMoney(value){
  return value===undefined||value===null||value===''?'No especificado':fmtMoney(value);
}
function offerPercent(value){
  if(value===undefined||value===null||value==='')return 'No especificado';
  return `${Number(value).toFixed(2)}%`;
}
function offerInputValue(value){
  return escapeHtml(String(value===undefined||value===null?'':value));
}
function dateInputValue(value){
  if(!value)return '';
  return toLocalISODate(value);
}
function renderOfferMetric(label,value){
  return `<div class="patient-offer-info"><small>${label}</small><strong>${value===undefined||value===null||value===''?'No especificado':String(value)}</strong></div>`;
}
function parseOfferNumber(value){
  if(value===undefined||value===null||value==='')return 0;
  const raw=String(value).trim();
  if(/e/i.test(raw)||/^[+-]?0x/i.test(raw)||/infinity/i.test(raw))return NaN;
  const cleaned=raw.replace(/[^0-9.-]/g,'');
  const num=Number(cleaned);
  return Number.isFinite(num)?num:0;
}
function formatOfferMoneyInputValue(value){
  const n=parseOfferNumber(value);
  return n?fmtMoney(n):'';
}
function formatOfferMoneyInput(el){
  if(!el)return;
  const n=parseOfferNumber(el.value);
  el.dataset.raw=String(n||'');
  el.value=n?fmtMoney(n):'';
}
function offerCurrencyInput(id,value,extra=''){
  const raw=parseOfferNumber(value);
  return `<input id="${id}" type="text" inputmode="decimal" value="${offerInputValue(raw?fmtMoney(raw):'')}" data-raw="${raw||''}" onfocus="this.value=this.dataset.raw||parseOfferNumber(this.value)||''" onblur="formatOfferMoneyInput(this);refreshOfferCalculations()" oninput="${extra}refreshOfferCalculations()">`;
}
function getOfferStatusLabel(status){
  const raw=String(status||'').toLowerCase();
  if(raw.includes('acept'))return 'Aceptada';
  if(raw.includes('rechaz'))return 'Rechazada';
  if(raw.includes('envi'))return 'Enviada';
  if(raw.includes('borr'))return 'Borrador';
  return 'Sin oferta';
}
function normalizeOfferStatus(status){
  const label=getOfferStatusLabel(status);
  return label==='Sin oferta'?'sin_oferta':label.toLowerCase();
}
function getRequestedProceduresForOffer(p){
  const a=p.application||{};
  const providers=Array.isArray(a.procedureProviders)?a.procedureProviders:[];
  if(providers.length){
    return providers.map((item,i)=>({
      id:item.procedureId||item.id||`proc-${i}`,
      procedureName:item.procedure||item.procedureName||`Procedimiento ${i+1}`,
      specialty:(Array.isArray(a.specialties)?a.specialties.join(', '):a.specialty)||'No especificado',
      requestedCost:Number(item.cost||item.requestedCost||a.procedureCosts?.[item.procedure]||a.procedureCost||a.requestedAmount||0),
      approvedCost:Number(item.approvedCost||item.cost||item.requestedCost||a.procedureCosts?.[item.procedure]||a.procedureCost||a.requestedAmount||0),
      selected:item.selected!==false,
      providerType:item.providerType||item.type||'Doctor',
      providerName:item.provider||item.providerName||a.doctorName||'',
      providerPhone:item.phone||item.providerPhone||a.doctorWhatsApp||'',
      providerId:item.providerId||item.doctorId||providerProcedureLinks(p)[i]?.providerId||'',
      manual:false
    }));
  }
  const names=Array.isArray(a.procedures)&&a.procedures.length?a.procedures:[a.procedure||'Procedimiento'];
  return names.map((name,i)=>({
    id:`proc-${i}`,
    procedureName:name,
    specialty:(Array.isArray(a.specialties)?a.specialties.join(', '):a.specialty)||'No especificado',
    requestedCost:Number(a.procedureCosts?.[name]||a.procedureCost||a.requestedAmount||0),
    approvedCost:Number(a.procedureCosts?.[name]||a.procedureCost||a.requestedAmount||0),
    selected:names.length===1?true:i===0,
    providerType:a.doctorSource&&String(a.doctorSource).toLowerCase().includes('clínica')?'Clínica':'Doctor',
    providerName:a.procedureProviderAssignments?.[name]||a.doctorName||'',
    providerPhone:a.procedureProviderContacts?.[name]||a.doctorWhatsApp||'',
    providerId:providerProcedureLinks(p)[i]?.providerId||'',
    manual:false
  }));
}
function getOfferProceduresBase(p){
  const offered=Array.isArray(p.offer?.financedProcedures)&&p.offer.financedProcedures.length?p.offer.financedProcedures:null;
  const base=getRequestedProceduresForOffer(p);
  if(!offered)return base.map((x)=>({...x,selected:x.selected!==false,approvedCost:Number(x.approvedCost||x.requestedCost||0)}));
  const merged=[];
  offered.forEach((item,i)=>{
    const name=String(item.procedureName||item.procedure||'');
    const baseMatch=base.find(x=>String(x.procedureName)===name)||base[i]||{};
    merged.push({
      ...baseMatch,
      ...item,
      id:item.procedureId||item.id||baseMatch.id||`proc-${i}`,
      procedureName:item.procedureName||item.procedure||baseMatch.procedureName||`Procedimiento ${i+1}`,
      specialty:item.specialty||baseMatch.specialty||'No especificado',
      requestedCost:Number(item.requestedCost||baseMatch.requestedCost||item.approvedCost||0),
      approvedCost:Number(item.approvedCost||item.requestedCost||baseMatch.approvedCost||baseMatch.requestedCost||0),
      selected:item.selected!==false,
      providerType:item.providerType||baseMatch.providerType||'Doctor',
      providerName:item.providerName||baseMatch.providerName||'',
      providerPhone:item.providerPhone||baseMatch.providerPhone||'',
      providerId:item.providerId??(item.providerName&&item.providerName!==baseMatch.providerName?'':baseMatch.providerId||''),
      manual:!!item.manual
    });
  });
  base.forEach((b)=>{
    if(!merged.some(x=>String(x.procedureName)===String(b.procedureName))){merged.push({...b,selected:false,approvedCost:Number(b.approvedCost||b.requestedCost||0)});}
  });
  return merged;
}
function getOfferProcedures(p){
  const rows=getOfferProceduresBase(p),b=normalizeFinancialBreakdown(p);
  const payouts=p.application?.providerDispersions||p.offer?.providerDispersions||[];
  return rows.map((row,i)=>({...row,providerPayout:row.providerPayout??payouts.find(x=>(x.concept||x.procedure)===row.procedureName)?.amount??(rows.length===1?b.amountToDisperse:row.approvedCost)}));
}
function offerProcedureSelectedClass(proc){return proc.selected!==false?'is-selected':'';}
function renderOfferProcedureEditor(procedures){
  const total=procedures.filter(x=>x.selected!==false).reduce((a,x)=>a+Number(x.approvedCost||x.requestedCost||0),0);
  return `<div class="patient-offer-section">
    <div class="patient-offer-section-head"><div><h3>Procedimiento(s) a financiar</h3><p>Selecciona, agrega o ajusta los procedimientos que se incluirán en la oferta.</p></div><button class="btn btn-sm btn-secondary" type="button" onclick="addOfferProcedure()">Agregar procedimiento</button></div>
    <div class="offer-procedure-list" id="offerProcedureList">
      ${procedures.map((proc,i)=>`<div class="offer-procedure-card ${offerProcedureSelectedClass(proc)}" id="offerProcCard${i}" data-index="${i}" data-procedure-id="${escapeAttr(proc.id||'proc-'+i)}" data-manual="${proc.manual?'true':'false'}">
        <div class="offer-procedure-top">
          <label class="offer-check"><input type="checkbox" id="offerProcSelected${i}" ${proc.selected!==false?'checked':''} onchange="refreshOfferCalculations()">✓</label>
          <div class="offer-procedure-title"><b id="offerProcTitle${i}">${escapeHtml(proc.procedureName||`Procedimiento ${i+1}`)}</b><span id="offerProcSubtitle${i}">${escapeHtml(proc.specialty||'No especificado')} · Proveedor solicitado: ${escapeHtml(proc.providerName||'No especificado')} · Teléfono y/o WhatsApp: ${escapeHtml(pzPhone(proc.providerPhone)||'No especificado')}</span></div>
          <button class="offer-remove-btn" type="button" onclick="removeOfferProcedure(${i})">Quitar</button>
        </div>
        <div class="offer-procedure-fields">
          <div class="field"><label>Procedimiento</label><input id="offerProcName${i}" value="${offerInputValue(proc.procedureName||'')}" oninput="syncOfferProcedureName(${i});refreshOfferCalculations()"></div>
          <div class="field"><label>Especialidad</label><input id="offerProcSpecialty${i}" value="${offerInputValue(proc.specialty||'')}" oninput="syncOfferProcedureName(${i});refreshOfferCalculations()"></div>
          <div class="field"><label>Monto al paciente</label>${offerCurrencyInput(`offerProcAmount${i}`,proc.approvedCost||proc.requestedCost||0,`syncOfferProcedureAmount(${i});`)}</div>
        </div>
      </div>`).join('')}
    </div>
    <div class="offer-total-line"><strong>Total procedimientos seleccionados:</strong> <span id="offerProceduresTotal">${fmtMoney(total)}</span><span id="offerManualAmountNote" class="offer-manual-note" style="display:none">El monto aprobado fue ajustado manualmente.</span></div>
  </div>`;
}
function renderOfferProviderEditor(procedures){
  return `<div class="patient-offer-section">
    <div class="patient-offer-section-head"><div><h3>Doctor, clínica u hospital</h3><p>Confirma el proveedor que recibirá el pago o edítalo si la oferta se aprobará con otro proveedor.</p></div></div>
    <div class="offer-provider-edit-list" id="offerProviderList">
      ${procedures.map((proc,i)=>`<div class="offer-provider-edit-card ${proc.selected===false?'is-hidden':''}" id="offerProviderCard${i}">
        <h4 id="offerProviderCardTitle${i}">${escapeHtml(proc.procedureName||`Procedimiento ${i+1}`)}</h4>
        <div class="offer-provider-grid">
          <div class="field"><label>Tipo de proveedor</label><select id="offerProviderType${i}" onchange="refreshOfferCalculations()"><option ${proc.providerType==='Doctor'?'selected':''}>Doctor</option><option ${proc.providerType==='Clínica'?'selected':''}>Clínica</option><option ${proc.providerType==='Hospital'?'selected':''}>Hospital</option></select></div>
          <div class="field"><label>Vínculo al directorio (ID)</label><select id="offerProviderId${i}" onchange="setOfferProviderId(${i},this.value)"><option value="">Sin vínculo de directorio</option>${(db.providers||[]).map(provider=>`<option value="${escapeAttr(provider.id)}" ${String(proc.providerId||'')===String(provider.id)?'selected':''}>${escapeHtml(provider.id+' · '+providerDisplayName(provider))}</option>`).join('')}</select><span class="offer-help-text">Selecciona el ID para asociar este procedimiento. Un nombre escrito no crea un vínculo.</span></div>
          <div class="field"><label>Nombre del proveedor</label><input id="offerProviderName${i}" value="${offerInputValue(proc.providerName||'')}" oninput="clearOfferProviderLink(${i});refreshOfferCalculations()"></div>
          <div class="field"><label>Teléfono y/o WhatsApp</label><input id="offerProviderPhone${i}" value="${offerInputValue(proc.providerPhone||'')}" oninput="refreshOfferCalculations()"></div>
          <div class="field"><label>Procedimiento asociado</label><input id="offerProcedureName${i}" value="${offerInputValue(proc.procedureName||'')}" oninput="syncOfferProviderProcedure(${i});refreshOfferCalculations()"></div>
          <div class="field"><label>Costo asociado</label>${offerCurrencyInput(`offerProcedureCost${i}`,proc.approvedCost||proc.requestedCost||0,`syncOfferProviderAmount(${i});`)}</div>
          <div class="field"><label>Dispersión asignada (interna)</label>${offerCurrencyInput(`offerProviderPayout${i}`,proc.providerPayout??proc.approvedCost??0,`refreshOfferCalculations();`)}</div>
        </div>
      </div>`).join('')}
    </div>
  </div>`;
}
function setOfferProviderId(index,id){
  const patient=db.patients.find(p=>p.id===selectedPatientId);if(!requireOfferEdit(patient))return false;
  const selected=(db.providers||[]).filter(p=>String(p.id)===String(id));
  if(id&&selected.length!==1){toast('No hay un proveedor único para ese ID.');return false;}
  const provider=selected[0];
  if(provider){const name=document.getElementById(`offerProviderName${index}`),phone=document.getElementById(`offerProviderPhone${index}`);if(name)name.value=providerDisplayName(provider);if(phone)phone.value=provider.contact?.officeWhats||provider.contact?.registered||provider.profile?.phone||'';}
  refreshOfferCalculations();return true;
}
function clearOfferProviderLink(index){const field=document.getElementById(`offerProviderId${index}`);if(field)field.value='';}
function renderOfferClientPreview(p,o,procedures){
  const status=offerStatusMeta(p,o||{});
  const termMonths=offerValue(o?.termMonths||o?.term||p.application?.termMonths||p.application?.term,'');
  const initialMonths=Number(o?.initialPaymentMonths??p.application?.initialInstallments??p.application?.initialPaymentMonths??3);
  const monthly=Number(o?.monthlyPayment||p.application?.monthlyPayment||0);
  const payCfg=dispersionNormalizePaymentConfig(p);
  const biweeklyAmounts=splitMonthlyPaymentIntoBiweeklyAmounts(monthly);
  const paymentPerPeriod=payCfg.paymentFrequency==='biweekly'?biweeklyAmounts.firstAmount:roundToCents(monthly);
  const initialAmountValue=initialMonths>0?calculateInitialRequiredAmountFromPeriods({paymentFrequency:payCfg.paymentFrequency,monthlyPayment:monthly,biweeklyPaymentAmounts:biweeklyAmounts},initialMonths):0;
  const initialAmount=initialMonths>0?offerMoney(initialAmountValue):'No aplica';
  const periodPaymentLabel=paymentPeriodDisplayLabel(payCfg.paymentFrequency,monthly,offerMoney);
  const selected=procedures.filter(x=>x.selected!==false);
  const intro=o?.clientIntroText||'Revisa cuidadosamente monto, plazo, pago, vigencia y condiciones antes de aceptar la oferta.';
  const initialText=o?.initialPaymentText||buildInitialPaymentText(initialMonths);
  const initialStatus=initialMonths>0?offerValue(o?.initialPaymentStatus||p.application?.initialPaymentStatus,'Pendiente'):'No aplica';
  const providerLines=selected.length?selected.map(x=>`<div><strong>Doctor, clínica u hospital:</strong> ${escapeHtml(String(x.providerName||'Proveedor no asignado'))} · <strong>Procedimiento:</strong> ${escapeHtml(String(x.procedureName||'Procedimiento'))} · <strong>Teléfono y/o WhatsApp:</strong> ${escapeHtml(String(pzPhone(x.providerPhone)||'Sin teléfono'))}</div>`).join(''):`<div><strong>Doctor, clínica u hospital:</strong> ${escapeHtml(String(o?.providerName||p.application?.doctorName||'Proveedor no asignado'))} · <strong>Procedimiento:</strong> ${escapeHtml(String(o?.procedureName||p.application?.procedure||'Procedimiento no especificado'))} · <strong>Teléfono y/o WhatsApp:</strong> ${escapeHtml(String(pzPhone(o?.providerPhone||p.application?.doctorWhatsApp)||'Sin teléfono'))}</div>`;
  return `<div class="patient-offer-section">
    <div class="offer-preview-label">Vista previa para cliente</div><p class="offer-preview-subcopy">Así se verá la oferta cuando se envíe al perfil del paciente.</p>
    <div class="patient-offer-final">
      <div class="patient-offer-final-head"><div><h3>Oferta final</h3><p id="previewIntroText">${escapeHtml(intro)}</p></div><span id="previewOfferStatus" class="pill ${status.cls}">${status.label}</span></div>
      <div class="patient-offer-grid">
        ${renderOfferMetric('Monto del procedimiento',`<span id="previewProcedureAmount">${offerMoney((()=>{const b=normalizeFinancialBreakdown(p);return b.procedureAmount;})())}</span>`)}
        ${renderOfferMetric('Comisión por apertura',`<span id="previewOpeningFee">${offerPercent(((normalizeFinancialBreakdown(p).openingFeeRate||0)*100))}</span>`)}
        ${renderOfferMetric('Comisión por apertura',`<span id="previewOpeningFeeAmount">${offerMoney(normalizeFinancialBreakdown(p).openingFeeAmount)}</span>`)}
        ${renderOfferMetric('Modalidad comisión',`<span id="previewOpeningFeeMode">${openingFeeModeLabel(normalizeFinancialBreakdown(p).openingFeeMode)}</span>`)}
        ${renderOfferMetric('Monto a financiar',`<span id="previewApprovedAmount">${offerMoney(normalizeFinancialBreakdown(p).totalFinancedAmount)}</span>`)}
        ${renderOfferMetric('Monto a dispersar al proveedor',`<span id="previewDisperseAmount">${offerMoney(normalizeFinancialBreakdown(p).amountToDisperse)}</span>`)}
        ${renderOfferMetric('Pago mensual estimado',`<span id="previewMonthlyPayment">${offerMoney(o?.monthlyPayment||p.application?.monthlyPayment)}</span>`)}
        ${renderOfferMetric('Frecuencia de pago',`<span id="previewPaymentFrequency">${escapeHtml(payCfg.paymentFrequencyLabel)}</span>`)}
        ${renderOfferMetric('Día(s) de pago',`<span id="previewPaymentDays">${escapeHtml(payCfg.paymentDaysLabel)}</span>`)}
        ${renderOfferMetric(payCfg.paymentFrequency==='biweekly'?'Pago quincenal':'Pago mensual',`<span id="previewPeriodPayment">${paymentPerPeriod?periodPaymentLabel:'No especificado'}</span>`)}
        ${renderOfferMetric('Plazo',`<span id="previewTermMonths">${termMonths?`${termMonths} meses`:'No especificado'}</span>`)}
        ${renderOfferMetric('Tasa de interés anual',`<span id="previewAnnualRate">${offerPercent(o?.annualInterestRate??o?.annualRate??o?.rate)}</span>`)}
        ${renderOfferMetric('Pago inicial',`<span id="previewInitialAmount">${initialAmount}</span>`)}
        ${renderOfferMetric('Equivale a',`<span id="previewInitialMonths">${initialMonths>0?`${initialMonths} pagos iniciales`:'No aplica'}</span>`)}
      </div>
      <div class="financial-breakdown-note">La comisión upfront se paga antes de dispersar y no entra al crédito; la comisión financiada se suma al monto a financiar.</div><div class="financial-breakdown-note" id="previewOpeningFeeTaxNotice">${escapeHtml(openingFeeTaxNotice(p))}</div>
      <div class="financial-breakdown-note">La base seleccionada define cómo se estima el interés ordinario y los pagos aproximados antes de generar el calendario final.</div>
      <div id="previewProviderLines" class="offer-preview-provider-list">${providerLines}</div>
      <div class="patient-offer-initial"><h4>Pagos iniciales requeridos</h4><p id="previewInitialText">${escapeHtml(initialMonths>0?initialText:'Esta oferta no requiere pagos iniciales.')}</p><div class="patient-offer-initial-grid">${renderOfferMetric(`<span id="previewInitialCountLabel">Pagos iniciales</span>`,`<span id="previewInitialMonthsCard">${initialMonths>0?initialMonths:0}</span>`)}${renderOfferMetric(`<span id="previewInitialPerPeriodLabel">Monto por pago inicial</span>`,`<span id="previewInitialPerMonthCard">${initialMonths>0&&paymentPerPeriod?periodPaymentLabel:'No aplica'}</span>`)}${renderOfferMetric('Pago inicial total',`<span id="previewInitialAmountCard">${initialAmount}</span>`)}</div></div>
    </div>
  </div>`;
}
function buildInitialPaymentText(months){
  const n=Number(months||0);
  if(n<=0)return 'Esta oferta no requiere pagos iniciales.';
  return `Esta oferta requiere cubrir un pago inicial equivalente a ${n} ${n===1?'pago':'pagos'}. Puedes cubrirlos conforme a tu calendario de pagos elegido o liquidarlos antes en una sola exhibición si quieres avanzar más rápido. El pago completo al doctor, clínica u hospital se liberará cuando esos pagos iniciales queden cubiertos. El número de pagos puede variar según las condiciones aprobadas.`;
}
function renderOfferTab(p){
  if(financialOfferLocked(p)||!can('approveCredit'))return `<div class="patient-offer-section"><h3>Oferta · Solo lectura</h3><p>${financialOfferLocked(p)?'Las condiciones aceptadas o firmadas están bloqueadas. Para cambiarlas se requiere una nueva oferta.':'Tu rol permite consultar esta oferta.'}</p></div>${renderOfferClientPreview(p,p.offer||{},getOfferProcedures(p))}`;
  const a=p.application||{};
  const o=p.offer||{};
  const procedures=getOfferProcedures(p);
  const selectedTotal=procedures.filter(x=>x.selected!==false).reduce((sum,x)=>sum+Number(x.approvedCost||x.requestedCost||0),0);
  const breakdown=normalizeFinancialBreakdown(p);
  const procedureAmount=selectedTotal||breakdown.procedureAmount;
  const openingRate=openingFeeRateForPatient(p);
  const openingFeeAmount=openingFeeTaxBreakdown(p,roundToCents(procedureAmount*openingRate)).openingFeeAmount;
  const openingFeeMode=normalizeOpeningFeeMode(p);
  const approvedAmount=roundToCents(openingFeeMode==='financed'?procedureAmount+openingFeeAmount:procedureAmount);
  const monthlyPayment=Number(o.monthlyPayment||a.monthlyPayment||0);
  const interestBase=normalizeInterestCalculationBase(p);
  const initialMonths=Number(o.initialPaymentMonths??a.initialInstallments??3);
  const intro=o.clientIntroText||'Revisa cuidadosamente monto, plazo, pago, vigencia y condiciones antes de aceptar la oferta.';
  const initialText=o.initialPaymentText||buildInitialPaymentText(initialMonths);
  const payCfg=dispersionNormalizePaymentConfig(p);
  const biweeklyAmounts=splitMonthlyPaymentIntoBiweeklyAmounts(monthlyPayment);
  const paymentPerPeriod=payCfg.paymentFrequency==='biweekly'?biweeklyAmounts.firstAmount:roundToCents(monthlyPayment);
  const periodPaymentLabel=paymentPeriodDisplayLabel(payCfg.paymentFrequency,monthlyPayment,offerMoney);
  const initialAmount=initialMonths>0?calculateInitialRequiredAmountFromPeriods({paymentFrequency:payCfg.paymentFrequency,monthlyPayment:monthlyPayment,biweeklyPaymentAmounts:biweeklyAmounts},initialMonths):0;
  return `<div class="patient-offer-config">
    <div class="offer-form-error" id="offerFormError"></div>
    <div class="patient-offer-section"><div class="patient-offer-section-head"><div><h3>Configurar oferta</h3><p>Captura las condiciones aprobadas y define qué procedimiento(s) se financiarán antes de enviar la oferta al cliente.</p></div><span class="pill ${offerStatusMeta(p,o).cls}">${offerStatusMeta(p,o).label}</span></div></div>
    ${renderOfferProcedureEditor(procedures)}
    ${renderOfferProviderEditor(procedures)}
    <div class="patient-offer-section">
      <div class="patient-offer-section-head"><div><h3>Condiciones financieras</h3><p>Captura las condiciones finales que verá el cliente.</p></div></div>
      <div class="offer-finance-groups">
        <div class="offer-finance-group">
          <div class="offer-finance-group-head"><h4>Parámetros del crédito</h4><p>Datos que configura el operador para construir la oferta.</p></div>
          <div class="offer-finance-grid">
            <div class="field"><label>Monto del procedimiento</label><input id="offerProcedureAmount" class="offer-readonly-input" type="text" value="${fmtMoney(procedureAmount)}" data-raw="${procedureAmount}" readonly></div>
            <div class="field"><label>Monto real proveedor (interno)</label>${offerCurrencyInput('offerProviderBaseAmount',breakdown.providerBaseAmount,`refreshOfferCalculations();`)}</div>
            <div class="field"><label>Extra doctor/proveedor (interno)</label>${offerCurrencyInput('offerProviderExtraAmount',breakdown.providerExtraAmount,`refreshOfferCalculations();`)}</div>
            <div class="field"><label>Comisión por apertura</label><div class="offer-input-suffix is-percent"><input id="offerOpeningFee" type="number" step="0.01" value="${offerInputValue(openingRate*100)}" oninput="refreshOfferCalculations()"><span class="suffix">%</span></div></div>
            <div class="field offer-calculated-field"><label>Comisión por apertura $ <span class="offer-calculated-badge">calculado</span></label><input id="offerOpeningFeeAmount" class="offer-readonly-input" type="text" value="${fmtMoney(openingFeeAmount)}" data-raw="${openingFeeAmount}" readonly></div>
            <div class="field"><label>Modalidad de comisión</label><select id="offerOpeningFeeMode" onchange="refreshOfferCalculations()"><option value="upfront" ${openingFeeMode==='upfront'?'selected':''}>Upfront</option><option value="financed" ${openingFeeMode==='financed'?'selected':''}>Financiada</option></select><span class="offer-help-text">Upfront se paga antes de dispersar. Financiada se suma al crédito.</span></div>
            <div class="field"><label>Tasa de interés anual</label><div class="offer-input-suffix is-percent"><input id="offerAnnualInterestRate" type="number" step="0.01" value="${offerInputValue(Math.round(normalizeOrdinaryAnnualRate(p)*1e8)/1e6)}" oninput="this.dataset.manual='1';refreshOfferCalculations()"><span class="suffix">%</span></div></div>
            <div class="field"><label>Plazo</label><div class="offer-input-suffix"><input id="offerTermMonths" type="number" min="1" value="${offerInputValue(o.termMonths||a.termMonths||a.selectedTerm||a.term||24)}" oninput="refreshOfferCalculations()"><span class="suffix">meses</span></div></div>
            <div class="field"><label>Vigencia</label><input id="offerValidUntil" type="date" value="${dateInputValue(o.validUntil||o.expiresAt||o.validityDate)}" onchange="refreshOfferCalculations()"><span class="offer-help-text">Fecha límite para que el cliente acepte esta oferta.</span></div>
          </div>
          <div class="offer-calc-actions"><button class="btn btn-sm btn-primary offer-calc-btn" type="button" onclick="calculateOfferMonthlyPayment(true);refreshOfferCalculations()">Calcular pago mensual</button></div>
        </div>
        <div class="offer-finance-group">
          <div class="offer-finance-group-head"><h4>Resumen calculado</h4><p>Resultado generado con base en los parámetros capturados.</p></div>
          <div class="offer-finance-grid">
            <div class="field offer-calculated-field"><label>Monto a financiar <span class="offer-calculated-badge">aproximado</span></label><input id="offerApprovedAmount" class="offer-readonly-input" type="text" value="${fmtMoney(approvedAmount)}" data-raw="${approvedAmount}" readonly></div>
            <div class="field offer-calculated-field"><label>Monto a dispersar al proveedor <span class="offer-calculated-badge">aproximado</span></label><input id="offerAmountToDisperse" class="offer-readonly-input" type="text" value="${fmtMoney(breakdown.amountToDisperse)}" data-raw="${breakdown.amountToDisperse}" readonly></div>
            <div class="field offer-calculated-field"><label>Pago mensual estimado <span class="offer-calculated-badge">aproximado</span></label>${offerCurrencyInput('offerMonthlyPayment',monthlyPayment,`markOfferMonthlyManual();`)}</div>
          </div>
        </div>
        <div class="offer-finance-group">
          <div class="offer-finance-group-head"><h4>Pagos iniciales</h4><p>Configuración de pagos iniciales antes del calendario ordinario.</p></div>
          <div class="offer-finance-grid offer-initial-payments-grid">
            <div class="field"><label>Base de cálculo de interés ordinario</label><select id="offerInterestCalculationBase" onchange="offerApplyConfiguredRate();clearOfferMonthlyManual();refreshOfferCalculations()"><option value="global" ${interestBase==='global'?'selected':''}>Sobre monto total del crédito</option><option value="outstanding_balance" ${interestBase==='outstanding_balance'?'selected':''}>Sobre saldo insoluto</option></select><span class="offer-help-text">La base seleccionada define cómo se estima el interés ordinario y los pagos aproximados antes de generar el calendario final.</span></div>
            <div class="field"><label id="offerInitialPaymentCountLabel">Pagos iniciales requeridos</label><input id="offerInitialPaymentMonths" type="number" min="0" value="${offerInputValue(initialMonths)}" oninput="refreshOfferCalculations()"></div>
            <div class="field offer-calculated-field"><label id="offerInitialPaymentPerPeriodLabel">Monto por pago inicial <span class="offer-label-approx">· aproximado</span></label><input id="offerInitialPaymentPerMonth" class="offer-readonly-input" type="text" value="${initialMonths>0&&paymentPerPeriod?periodPaymentLabel:'No aplica'}" readonly></div>
            <div class="field offer-calculated-field"><label>Pago inicial total <span class="offer-label-approx">· aproximado</span></label><input id="offerInitialPaymentAmount" class="offer-readonly-input" type="text" value="${initialMonths>0&&initialAmount?fmtMoney(initialAmount):'No aplica'}" data-raw="${initialAmount||''}" readonly></div>
          </div>
        </div>
      </div>
      <div class="financial-breakdown-note">La comisión upfront se paga antes de dispersar y no entra al crédito; la comisión financiada se suma al monto a financiar.</div><div class="financial-breakdown-note" id="openingFeeTaxNotice">${escapeHtml(openingFeeTaxNotice(p))}</div>
      <div class="financial-breakdown-note">La base seleccionada define cómo se estima el interés ordinario y los pagos aproximados antes de generar el calendario final.</div>
    </div>
    <div class="patient-offer-section">
      <div class="patient-offer-section-head"><div><h3>Texto para el cliente</h3><p>Estos textos se muestran en la oferta final del perfil paciente.</p></div></div>
      <div class="field"><label>Texto introductorio</label><textarea id="offerClientIntroText" oninput="refreshOfferCalculations()">${escapeHtml(intro)}</textarea></div>
      <div class="field" style="margin-top:12px"><label>Texto de pagos iniciales</label><textarea id="offerInitialPaymentText" oninput="this.dataset.manual='true';refreshOfferCalculations()">${escapeHtml(initialText)}</textarea></div>
    </div>
    ${renderOfferClientPreview(p,o,procedures)}
    <div class="offer-actions">
      <button class="btn btn-secondary" onclick="savePatientOffer(false)" ${!can('approveCredit')?'disabled':''}>Guardar oferta</button>
      <button class="btn btn-primary" onclick="savePatientOffer(true)" ${!can('approveCredit')?'disabled':''}>Enviar oferta al cliente</button>
      ${!staffPatientRequiresHolder(p)&&['enviada','sent'].includes(String(o.status||'').toLowerCase())&&!o.accepted&&!a.offerAccepted?`<button class="btn btn-secondary" type="button" id="offerAcceptTestBtn" onclick="markOffer('${escapeAttr(p.id)}','aceptada')" ${!can('approveCredit')?'disabled':''}>Registrar aceptación (prueba, sin titular vinculado)</button><button class="btn btn-secondary" type="button" id="offerRejectTestBtn" onclick="markOffer('${escapeAttr(p.id)}','rechazada')" ${!can('approveCredit')?'disabled':''}>Registrar rechazo (prueba)</button><p class="offer-help-text">En un caso sin cuenta vinculada, Administración puede registrar la aceptación o el rechazo para continuar el ciclo en el backoffice. Esto no acredita una decisión del titular.</p>`:''}
    </div>
  </div>`;
}
function getOfferProcedureCount(){return document.querySelectorAll('.offer-procedure-card').length;}
function syncOfferProcedureName(i){
  const name=document.getElementById(`offerProcName${i}`)?.value||`Procedimiento ${i+1}`;
  const spec=document.getElementById(`offerProcSpecialty${i}`)?.value||'No especificado';
  const title=document.getElementById(`offerProcTitle${i}`);if(title)title.textContent=name;
  const assoc=document.getElementById(`offerProcedureName${i}`);if(assoc)assoc.value=name;
  const providerTitle=document.getElementById(`offerProviderCardTitle${i}`);if(providerTitle)providerTitle.textContent=name;
  const subtitle=document.getElementById(`offerProcSubtitle${i}`);if(subtitle){const prov=document.getElementById(`offerProviderName${i}`)?.value||'No especificado';const phone=document.getElementById(`offerProviderPhone${i}`)?.value||'No especificado';subtitle.textContent=`${spec} · Proveedor solicitado: ${prov} · Teléfono y/o WhatsApp: ${pzPhone(phone)}`;}
}
function syncOfferProviderProcedure(i){const name=document.getElementById(`offerProcedureName${i}`)?.value||'';const proc=document.getElementById(`offerProcName${i}`);if(proc)proc.value=name;syncOfferProcedureName(i);}
function syncOfferProcedureAmount(i){const a=document.getElementById(`offerProcAmount${i}`);const b=document.getElementById(`offerProcedureCost${i}`);if(a&&b){b.dataset.raw=String(parseOfferNumber(a.value));b.value=a.value;}}
function syncOfferProviderAmount(i){const a=document.getElementById(`offerProcedureCost${i}`);const b=document.getElementById(`offerProcAmount${i}`);if(a&&b){b.dataset.raw=String(parseOfferNumber(a.value));b.value=a.value;}}
function markOfferAmountManual(){const el=document.getElementById('offerApprovedAmount');if(el)el.dataset.manual='true';}
function markOfferMonthlyManual(){const el=document.getElementById('offerMonthlyPayment');if(el)el.dataset.manual='true';}
function clearOfferMonthlyManual(){const el=document.getElementById('offerMonthlyPayment');if(el)delete el.dataset.manual;}
function calculateOfferMonthlyPayment(force=false){
  const monthlyEl=document.getElementById('offerMonthlyPayment');
  if(!monthlyEl)return 0;
  const amount=parseOfferNumber(document.getElementById('offerApprovedAmount')?.value);
  const months=Number(document.getElementById('offerTermMonths')?.value||0);
  const annual=Number(document.getElementById('offerAnnualInterestRate')?.value||0);
  const interestBase=document.getElementById('offerInterestCalculationBase')?.value||'global';
  if(monthlyEl.dataset.manual==='true'&&!force&&monthlyEl.dataset.interestBase===interestBase)return parseOfferNumber(monthlyEl.value);
  if(!amount||!months)return 0;
  const currentPatient=db.patients.find(x=>x.id===selectedPatientId)||{};
  const payCfg=dispersionNormalizePaymentConfig(currentPatient);
  const paymentFrequency=payCfg.paymentFrequency||'monthly';
  const paymentDayOption=normalizePaymentDayOption(payCfg.paymentDayOption,paymentFrequency);
  const paymentDays=paymentDaysFromOption(paymentDayOption,paymentFrequency);
  const totalPeriods=paymentFrequency==='biweekly'?months*2:months;
  const startDate=dispersionBusinessDateMX();
  monthlyEl.dataset.quoteStartDate=startDate;
  const terms={
    approvedAmount:amount,
    totalFinancedAmount:amount,
    ordinaryAnnualRate:normalizePercentRate(annual,dispersionConfiguredAnnualRate(currentPatient,interestBase),'percent'),
    annualInterestRate:annual,
    interestCalculationBase:interestBase,
    paymentFrequency,
    paymentDayOption,
    paymentDays,
    preferredDay:Array.isArray(paymentDays)?paymentDays[0]:15,
    numberOfPeriods:totalPeriods,
    termMonths:months,
    interestRateType:dispersionInterestRateType(currentPatient)
  };
  const dueDates=dispersionGeneratePaymentDates(startDate,terms,totalPeriods);
  let periodPayment=calculateFixedPeriodPayment({principal:amount,totalPeriods,dueDates,startDate,terms,interestCalculationBase:interestBase,ivaCredit:currentPatient.id?currentPatient:null});
  if(!periodPayment){
    const r=dispersionPeriodRate(annual/100,paymentFrequency==='biweekly'?24:12,terms.interestRateType);
    periodPayment=r===0?amount/totalPeriods:amount*r/(1-Math.pow(1+r,-totalPeriods));
  }
  const monthlyEstimate=paymentFrequency==='biweekly'?roundToCents(periodPayment*2):roundToCents(periodPayment);
  const rounded=roundToCents(monthlyEstimate);
  monthlyEl.dataset.raw=String(rounded);
  monthlyEl.dataset.interestBase=interestBase;
  monthlyEl.value=fmtMoney(rounded);
  if(force)monthlyEl.dataset.manual='true';
  return rounded;
}
function formatOfferDateLongFromInput(value){return value?formatOfferDateLong(value):'No especificado';}
function collectOfferProceduresFromDom(){
  const count=getOfferProcedureCount();
  const rows=[];
  for(let i=0;i<count;i++){
    const card=document.getElementById(`offerProcCard${i}`); if(!card)continue;
    rows.push({
      id:card.dataset.procedureId||`proc-${i}`,
      procedureId:card.dataset.procedureId||`proc-${i}`,
      providerId:String(document.getElementById(`offerProviderId${i}`)?.value||'').trim(),
      manual:card.dataset.manual==='true',
      selected:!!document.getElementById(`offerProcSelected${i}`)?.checked,
      procedureName:(document.getElementById(`offerProcName${i}`)?.value||document.getElementById(`offerProcedureName${i}`)?.value||'').trim(),
      specialty:(document.getElementById(`offerProcSpecialty${i}`)?.value||'').trim(),
      requestedCost:parseOfferNumber(document.getElementById(`offerProcAmount${i}`)?.value||document.getElementById(`offerProcedureCost${i}`)?.value),
      approvedCost:parseOfferNumber(document.getElementById(`offerProcAmount${i}`)?.value||document.getElementById(`offerProcedureCost${i}`)?.value),
      providerType:(document.getElementById(`offerProviderType${i}`)?.value||'Doctor').trim(),
      providerName:(document.getElementById(`offerProviderName${i}`)?.value||'').trim(),
      providerPhone:(document.getElementById(`offerProviderPhone${i}`)?.value||'').trim(),
      providerPayout:parseOfferNumber(document.getElementById(`offerProviderPayout${i}`)?.value)
    });
  }
  return rows;
}
function refreshOfferCalculations(){
  const procedures=collectOfferProceduresFromDom();
  let total=0;
  procedures.forEach((proc,i)=>{
    const card=document.getElementById(`offerProcCard${i}`);
    const providerCard=document.getElementById(`offerProviderCard${i}`);
    if(card)card.classList.toggle('is-selected',proc.selected);
    if(providerCard)providerCard.classList.toggle('is-hidden',!proc.selected);
    if(proc.selected)total+=Number(proc.approvedCost||0);
    syncOfferProcedureName(i);
  });
  const totalEl=document.getElementById('offerProceduresTotal'); if(totalEl)totalEl.textContent=fmtMoney(total);
  const openingRate=normalizePercentRate(document.getElementById('offerOpeningFee')?.value,0.05,'percent');
  const currentPatient=db.patients.find(x=>x.id===selectedPatientId)||{};
  const openingFeeAmount=openingFeeTaxBreakdown(currentPatient,roundToCents(total*openingRate)).openingFeeAmount;
  const openingFeeMode=document.getElementById('offerOpeningFeeMode')?.value||'upfront';
  const totalFinanced=roundToCents(openingFeeMode==='financed'?total+openingFeeAmount:total);
  const payout=roundToCents(Math.min(total,Math.max(0,parseOfferNumber(document.getElementById('offerProviderBaseAmount')?.value))+Math.max(0,parseOfferNumber(document.getElementById('offerProviderExtraAmount')?.value))));
  const procedureAmountEl=document.getElementById('offerProcedureAmount'); if(procedureAmountEl){procedureAmountEl.dataset.raw=String(total||'');procedureAmountEl.value=total?fmtMoney(total):'';}
  const openingFeeAmountEl=document.getElementById('offerOpeningFeeAmount'); if(openingFeeAmountEl){openingFeeAmountEl.dataset.raw=String(openingFeeAmount||'');openingFeeAmountEl.value=openingFeeAmount?fmtMoney(openingFeeAmount):fmtMoney(0);}
  const disperseEl=document.getElementById('offerAmountToDisperse'); if(disperseEl){disperseEl.dataset.raw=String(payout);disperseEl.value=fmtMoney(payout);}
  const approved=document.getElementById('offerApprovedAmount');
  const manualNote=document.getElementById('offerManualAmountNote');
  if(approved){
    approved.dataset.raw=String(totalFinanced||'');
    approved.value=totalFinanced?fmtMoney(totalFinanced):'';
  }
  if(manualNote)manualNote.style.display='none';
  calculateOfferMonthlyPayment(false);
  const monthly=parseOfferNumber(document.getElementById('offerMonthlyPayment')?.value);
  const payCfg=dispersionNormalizePaymentConfig(currentPatient);
  const paymentFrequency=payCfg.paymentFrequency||'monthly';
  const paymentDayOption=normalizePaymentDayOption(payCfg.paymentDayOption,paymentFrequency);
  const paymentDays=paymentDaysFromOption(paymentDayOption,paymentFrequency);
  const paymentFrequencyLabel=paymentFrequency==='biweekly'?'Quincenal':'Mensual';
  const paymentDaysLabel=paymentDayOptionLabel(paymentDayOption,paymentFrequency);
  const biweeklyAmounts=splitMonthlyPaymentIntoBiweeklyAmounts(monthly);
  const paymentPerPeriod=paymentFrequency==='biweekly'?biweeklyAmounts.firstAmount:roundToCents(monthly);
  const periodPaymentLabel=paymentPeriodDisplayLabel(paymentFrequency,monthly,fmtMoney);
  const initialMonths=Number(document.getElementById('offerInitialPaymentMonths')?.value||0);
  const initialAmount=initialMonths>0?calculateInitialRequiredAmountFromPeriods({paymentFrequency,monthlyPayment:monthly,biweeklyPaymentAmounts:biweeklyAmounts},initialMonths):0;
  const countLabel=document.getElementById('offerInitialPaymentCountLabel'); if(countLabel)countLabel.textContent='Pagos iniciales requeridos';
  const perLabel=document.getElementById('offerInitialPaymentPerPeriodLabel'); if(perLabel)perLabel.textContent='Monto por pago inicial';
  const perMonthEl=document.getElementById('offerInitialPaymentPerMonth');
  if(perMonthEl){perMonthEl.value=initialMonths>0&&paymentPerPeriod?periodPaymentLabel:'No aplica';perMonthEl.dataset.raw=initialMonths>0&&paymentPerPeriod?String(paymentPerPeriod):'';}
  const initialEl=document.getElementById('offerInitialPaymentAmount');
  if(initialEl){initialEl.dataset.raw=String(initialAmount||'');initialEl.value=initialMonths>0&&initialAmount?fmtMoney(initialAmount):'No aplica';}
  const textEl=document.getElementById('offerInitialPaymentText');
  if(textEl&&textEl.dataset.manual!=='true')textEl.value=buildInitialPaymentText(initialMonths);
  const set=(id,val)=>{const el=document.getElementById(id);if(el)el.textContent=val;};
  set('previewProcedureAmount',total?fmtMoney(total):'No especificado');
  set('previewOpeningFeeAmount',fmtMoney(openingFeeAmount));
  const feeBase=roundToCents(total*openingRate);const feeTax=openingFeeTaxBreakdown(currentPatient,feeBase);const feeIvaLabel=openingFeeIvaPercentLabel(feeTax.openingFeeBaseAmount?roundToCents(feeTax.openingFeeIvaAmount/feeTax.openingFeeBaseAmount*100)/100:openingFeeIvaRate(currentPatient));const feeNotice=`Comisión base ${fmtMoney(feeBase)} + ${feeIvaLabel} ${fmtMoney(feeTax.openingFeeIvaAmount)} = ${fmtMoney(feeTax.openingFeeAmount)}. El IVA no se aplica al capital del procedimiento.`;set('previewOpeningFeeTaxNotice',feeNotice);set('openingFeeTaxNotice',feeNotice);
  set('previewOpeningFeeMode',openingFeeModeLabel(openingFeeMode));
  set('previewDisperseAmount',fmtMoney(payout));
  set('previewApprovedAmount',parseOfferNumber(approved?.value)?fmtMoney(parseOfferNumber(approved.value)):'No especificado');
  set('previewMonthlyPayment',monthly?fmtMoney(monthly):'No especificado');
  set('previewPaymentFrequency',paymentFrequencyLabel);
  set('previewPaymentDays',paymentDaysLabel);
  set('previewPeriodPayment',paymentPerPeriod?periodPaymentLabel:'No especificado');
  const term=document.getElementById('offerTermMonths')?.value||''; set('previewTermMonths',term?`${term} meses`:'No especificado');
  set('previewValidUntil',formatOfferDateLongFromInput(document.getElementById('offerValidUntil')?.value));
  const opening=document.getElementById('offerOpeningFee')?.value; set('previewOpeningFee',opening!==''?`${Number(opening).toFixed(2)}%`:'No especificado');
  const annual=document.getElementById('offerAnnualInterestRate')?.value; set('previewAnnualRate',annual!==''?`${Number(annual).toFixed(2)}%`:'No especificado');
  set('previewInitialAmount',initialMonths>0&&initialAmount?fmtMoney(initialAmount):'No aplica');
  set('previewInitialAmountCard',initialMonths>0&&initialAmount?fmtMoney(initialAmount):'No aplica');
  set('previewInitialPerMonthCard',initialMonths>0&&paymentPerPeriod?periodPaymentLabel:'No aplica');
  set('previewInitialMonths',initialMonths>0?`${initialMonths} pagos iniciales`:'No aplica');
  set('previewInitialMonthsCard',initialMonths>0?String(initialMonths):'0');
  set('previewInitialCountLabel','Pagos iniciales');
  set('previewInitialPerPeriodLabel','Monto por pago inicial');
  const intro=document.getElementById('offerClientIntroText')?.value||''; const introEl=document.getElementById('previewIntroText'); if(introEl)introEl.textContent=intro;
  const initialText=textEl?.value||buildInitialPaymentText(initialMonths); const it=document.getElementById('previewInitialText'); if(it)it.textContent=initialMonths>0?initialText:'Esta oferta no requiere pagos iniciales.';
  const selected=procedures.filter(x=>x.selected);
  const lines=document.getElementById('previewProviderLines');
  if(lines)lines.innerHTML=selected.length?selected.map(x=>`<div><strong>Doctor, clínica u hospital:</strong> ${escapeHtml(x.providerName||'Proveedor no asignado')} · <strong>Procedimiento:</strong> ${escapeHtml(x.procedureName||'Procedimiento')} · <strong>Teléfono y/o WhatsApp:</strong> ${escapeHtml(pzPhone(x.providerPhone)||'Sin teléfono')}</div>`).join(''):'<div><strong>Doctor, clínica u hospital:</strong> No especificado · <strong>Procedimiento:</strong> No especificado · <strong>Teléfono y/o WhatsApp:</strong> No especificado</div>';
}
function saveOfferDraftFromDom(skipValidation=true){
  const original=db.patients.find(x=>x.id===selectedPatientId); if(!requireOfferEdit(original))return null;
  const p=JSON.parse(JSON.stringify(original));
  const financed=collectOfferProceduresFromDom();
  const initialMonths=Number(document.getElementById('offerInitialPaymentMonths')?.value||0);
  const monthly=parseOfferNumber(document.getElementById('offerMonthlyPayment')?.value);
  const payCfg=dispersionNormalizePaymentConfig(p);
  const paymentFrequency=payCfg.paymentFrequency||'monthly';
  const paymentDayOption=normalizePaymentDayOption(payCfg.paymentDayOption,paymentFrequency);
  const paymentDays=paymentDaysFromOption(paymentDayOption,paymentFrequency);
  const biweeklyAmounts=splitMonthlyPaymentIntoBiweeklyAmounts(monthly);
  p.offer={...(p.offer||{}),
    status:p.offer?.status||'borrador',
    financedProcedures:financed,
    approvedAmount:parseOfferNumber(document.getElementById('offerApprovedAmount')?.value),
    monthlyPayment:monthly,
    termMonths:Number(document.getElementById('offerTermMonths')?.value||0),
    validUntil:document.getElementById('offerValidUntil')?.value||'',
    openingFee:Number(document.getElementById('offerOpeningFee')?.value||0),
    openingFeeMode:document.getElementById('offerOpeningFeeMode')?.value||'upfront',
    openingFeeTaxVersion:1,
    configurationVersionId:typeof configResolveRules==='function'?configResolveRules(p).versionId:'config-base',
    openingFeeRate:normalizePercentRate(document.getElementById('offerOpeningFee')?.value,0.05,'percent'),
    openingFeeAmount:parseOfferNumber(document.getElementById('offerOpeningFeeAmount')?.value),
    procedureAmount:financed.filter(x=>x.selected!==false).reduce((sum,x)=>sum+x.approvedCost,0),
    patientProcedureAmount:financed.filter(x=>x.selected!==false).reduce((sum,x)=>sum+x.approvedCost,0),
    providerBaseAmount:parseOfferNumber(document.getElementById('offerProviderBaseAmount')?.value),
    providerExtraAmount:parseOfferNumber(document.getElementById('offerProviderExtraAmount')?.value),
    totalFinancedAmount:parseOfferNumber(document.getElementById('offerApprovedAmount')?.value),
    amountToDisperse:parseOfferNumber(document.getElementById('offerAmountToDisperse')?.value),
    providerDispersions:financed.filter(x=>x.selected!==false).map((x,i)=>{
      const previous=(p.offer?.providerDispersions||[]).find(row=>row.procedureId===(x.procedureId||x.id));
      return {id:previous?.id||`${p.id}:payout:${x.procedureId||x.id}`,payoutId:previous?.payoutId||`${p.id}:payout:${x.procedureId||x.id}`,procedureId:x.procedureId||x.id,providerId:x.providerId||'',provider:x.providerName,concept:x.procedureName,amount:x.providerPayout,status:''};
    }),
    annualInterestRate:Number(document.getElementById('offerAnnualInterestRate')?.value||0),
    ordinaryAnnualRate:normalizePercentRate(document.getElementById('offerAnnualInterestRate')?.value,dispersionConfiguredAnnualRate(p,document.getElementById('offerInterestCalculationBase')?.value||'global'),'percent'),
    interestCalculationBase:document.getElementById('offerInterestCalculationBase')?.value||'global',
    paymentFrequency:paymentFrequency,
    paymentDayOption:paymentDayOption,
    paymentDays:paymentDays,
    paymentCalendarType:paymentCalendarTypeFromConfig(paymentFrequency,paymentDayOption),
    paymentCalendarSignature:getPaymentCalendarSignature({paymentFrequency:paymentFrequency,paymentDayOption:paymentDayOption,termMonths:Number(document.getElementById('offerTermMonths')?.value||0),numberOfPeriods:paymentFrequency==='biweekly'?Number(document.getElementById('offerTermMonths')?.value||0)*2:Number(document.getElementById('offerTermMonths')?.value||0),signedAt:p.application?.signedAt||p.application?.contractSignedAt||new Date().toISOString(),dispersionDate:p.application?.dispersionDate||p.application?.disbursedAt}),
    paymentAmountPerPeriod:paymentFrequency==='biweekly'?biweeklyAmounts.firstAmount:roundToCents(monthly),
    biweeklyPaymentAmounts:biweeklyAmounts,
    initialPaymentAmount:initialMonths>0?calculateInitialRequiredAmountFromPeriods({paymentFrequency:paymentFrequency,monthlyPayment:monthly,biweeklyPaymentAmounts:biweeklyAmounts},initialMonths):0,
    initialPaymentTotal:initialMonths>0?calculateInitialRequiredAmountFromPeriods({paymentFrequency:paymentFrequency,monthlyPayment:monthly,biweeklyPaymentAmounts:biweeklyAmounts},initialMonths):0,
    initialPaymentEach:paymentFrequency==='biweekly'?biweeklyAmounts.firstAmount:roundToCents(monthly),
    initialRequiredPeriods:initialMonths,
    initialPaymentMonths:initialMonths,
    initialPaymentStatus:initialMonths>0?(p.offer?.initialPaymentStatus||p.application?.initialPaymentStatus||'Pendiente'):'No aplica',
    clientIntroText:(document.getElementById('offerClientIntroText')?.value||'').trim(),
    initialPaymentText:(document.getElementById('offerInitialPaymentText')?.value||buildInitialPaymentText(initialMonths)).trim()
  };
  if(!p.application)p.application={};
  p.application.procedureAmount=p.offer.procedureAmount;
  p.application.patientProcedureAmount=p.offer.patientProcedureAmount;
  p.application.providerBaseAmount=p.offer.providerBaseAmount;
  p.application.providerExtraAmount=p.offer.providerExtraAmount;
  const tax=openingFeeTaxBreakdown(p,roundToCents(p.offer.patientProcedureAmount*p.offer.openingFeeRate));
  Object.assign(p.offer,tax);
  Object.assign(p.application,tax);
  p.application.openingFeeRate=p.offer.openingFeeRate;
  p.application.openingFeeAmount=p.offer.openingFeeAmount;
  p.application.openingFeeMode=p.offer.openingFeeMode||'upfront';
  p.application.upfrontOpeningFeeDue=p.application.openingFeeMode==='upfront'?p.offer.openingFeeAmount:0;
  p.application.totalFinancedAmount=p.offer.totalFinancedAmount;
  p.application.approvedAmount=p.offer.totalFinancedAmount;
  p.application.amountToDisperse=p.offer.amountToDisperse;
  p.application.providerDispersions=(p.offer.providerDispersions||[]).map(x=>({...x}));
  p.application.interestCalculationBase=p.offer.interestCalculationBase||'global';
  p.application.paymentFrequency=p.offer.paymentFrequency||'monthly';
  p.application.paymentDayOption=p.offer.paymentDayOption||'15';
  p.application.paymentDays=Array.isArray(p.offer.paymentDays)?p.offer.paymentDays:[15];
  p.application.paymentCalendarType=p.offer.paymentCalendarType||paymentCalendarTypeFromConfig(p.application.paymentFrequency,p.application.paymentDayOption);
  p.application.paymentCalendarSignature=p.offer.paymentCalendarSignature||getPaymentCalendarSignature({paymentFrequency:p.application.paymentFrequency,paymentDayOption:p.application.paymentDayOption,termMonths:p.offer.termMonths||p.application.termMonths,numberOfPeriods:(p.application.paymentFrequency==='biweekly'?(p.offer.termMonths||p.application.termMonths||1)*2:(p.offer.termMonths||p.application.termMonths||1)),signedAt:p.application.signedAt||p.application.contractSignedAt,dispersionDate:p.application.dispersionDate||p.application.disbursedAt});
  p.application.paymentAmountPerPeriod=p.offer.paymentAmountPerPeriod||0;
  p.application.initialRequiredPeriods=p.offer.initialRequiredPeriods||p.offer.initialPaymentMonths||0;
  p.application.ordinaryAnnualRate=p.offer.ordinaryAnnualRate||normalizePercentRate(p.offer.annualInterestRate,dispersionConfiguredAnnualRate(p),'percent');
  p.application.annualInterestRate=p.offer.annualInterestRate;
  if(p.offer.interestCalculationBase==='outstanding_balance'){
    p.offer.disbursementSchedulePolicyVersion=1;
    const quoteStartDate=document.getElementById('offerMonthlyPayment')?.dataset.quoteStartDate||dispersionBusinessDateMX();
    p.offer.contractedSchedule=dispersionCreateContractedSchedule(p,quoteStartDate);
  }else{delete p.offer.disbursementSchedulePolicyVersion;delete p.offer.contractedSchedule;}
  return p;
}
function addOfferProcedure(){
  const p=saveOfferDraftFromDom(true); if(!p)return;
  if(!Array.isArray(p.offer.financedProcedures))p.offer.financedProcedures=[];
  p.offer.financedProcedures.push({id:`manual-${Date.now()}`,manual:true,selected:true,procedureName:'',specialty:'',requestedCost:0,approvedCost:0,providerType:'Doctor',providerName:'',providerPhone:''});
  p.offer.status='borrador';p.offer.sent=false;p.application.offerReady=false;p.application.applicationStatus='oferta_borrador';p.application.stage='Oferta borrador';
  commitOfferCandidate(p);persist(); patientTab='oferta'; renderPatientDetail();
}
function removeOfferProcedure(i){
  const p=saveOfferDraftFromDom(true); if(!p)return;
  const rows=p.offer.financedProcedures||[];
  if(rows[i]?.manual){rows.splice(i,1);}else if(rows[i]){rows[i].selected=false;}
  p.offer.financedProcedures=rows;
  p.offer.status='borrador';p.offer.sent=false;p.application.offerReady=false;p.application.applicationStatus='oferta_borrador';p.application.stage='Oferta borrador';
  commitOfferCandidate(p);persist(); patientTab='oferta'; renderPatientDetail();
}
function commitOfferCandidate(p){
  if(!requireCapability('approveCredit'))return false;
  const index=db.patients.findIndex(x=>x.id===p.id);
  if(index<0||!staffOfferCandidateAllowed(db.patients[index],p)){toast('La oferta contiene cambios fuera de su alcance autorizado.');return false;}
  staffOfferDecisionCandidates.delete(p);db.patients[index]=p;return true;
}
function syncOfferProcedureSources(p){
  const a=p.application,o=p.offer,selected=o.financedProcedures.filter(x=>x.selected!==false);
  if(!a.originalProcedureRequest)a.originalProcedureRequest={requestedAmount:a.requestedAmount,procedureCosts:a.procedureCosts,procedureProviders:a.procedureProviders};
  a.procedures=selected.map(x=>x.procedureName);a.procedure=a.procedures.join(', ');
  a.procedureCosts={};a.procedureProviderAssignments={};a.procedureProviderContacts={};a.procedureProviderIds={};
  a.procedureProviders=selected.map(x=>{
    a.procedureCosts[x.procedureName]=roundToCents((a.procedureCosts[x.procedureName]||0)+x.approvedCost);
    a.procedureProviderAssignments[x.procedureName]=x.providerName;a.procedureProviderContacts[x.procedureName]=x.providerPhone;
    a.procedureProviderIds[x.procedureName]=x.providerId||x.doctorId||'';
    return {id:x.id,procedureId:x.procedureId||x.id,procedure:x.procedureName,provider:x.providerName,providerId:x.providerId||x.doctorId||'',phone:x.providerPhone,cost:x.approvedCost,providerPayout:x.providerPayout};
  });
  a.providerDispersions=o.providerDispersions.map(x=>({...x}));
  a.amount=o.patientProcedureAmount;a.requestedAmount=o.patientProcedureAmount;a.procedureCost=o.patientProcedureAmount;
  o.procedureCost=o.patientProcedureAmount;
  a.doctorName=selected[0]?.providerName||'';a.doctorWhatsApp=selected[0]?.providerPhone||'';a.doctorId=selected[0]?.providerId||selected[0]?.doctorId||'';a.providerId=a.doctorId;
}
function showOfferError(msg){const box=document.getElementById('offerFormError');if(box){box.textContent=msg;box.classList.add('show');box.scrollIntoView({behavior:'smooth',block:'center'});}}
function savePatientOffer(sendToClient=false){
  const previous=db.patients.find(x=>x.id===selectedPatientId);
  if(!requireOfferEdit(previous))return false;
  refreshOfferCalculations();
  const p=saveOfferDraftFromDom(false);
  if(!p)return;
  const financed=p.offer.financedProcedures||[];
  const selected=financed.filter(x=>x.selected!==false);
  if(!selected.length){showOfferError('Selecciona al menos un procedimiento a financiar.');return;}
  for(const row of selected){
    if(!row.procedureName||!row.providerType||!row.providerName||!row.providerPhone||!Number.isFinite(row.approvedCost)||row.approvedCost<=0){showOfferError('Completa procedimientos, proveedor y condiciones financieras antes de guardar la oferta.');return;}
  }
  const requiredOk=Number.isFinite(p.offer.approvedAmount)&&p.offer.approvedAmount>0&&Number.isFinite(p.offer.monthlyPayment)&&p.offer.monthlyPayment>0&&Number(p.offer.termMonths)&&p.offer.validUntil&&Number(p.offer.openingFee)>=0&&Number(p.offer.annualInterestRate)>=0;
  if(!requiredOk){showOfferError('Completa procedimientos, proveedor y condiciones financieras antes de guardar la oferta.');return;}
  const numericFields=[p.offer.patientProcedureAmount,p.offer.providerBaseAmount,p.offer.providerExtraAmount,p.offer.openingFee,p.offer.annualInterestRate,p.offer.termMonths,p.offer.initialPaymentMonths];
  if(numericFields.some(v=>!Number.isFinite(v)||v<0)||p.offer.termMonths<1||!Number.isInteger(p.offer.termMonths)||!Number.isInteger(p.offer.initialPaymentMonths)){
    showOfferError('Usa montos y tasas no negativos, y números enteros para plazo y pagos iniciales.');return;
  }
  if(!requireCurrentOffer(p)){showOfferError('La vigencia debe incluir hoy en Ciudad de México o una fecha posterior.');return false;}
  if(p.offer.disbursementSchedulePolicyVersion===1){
    const quote=dispersionValidateContractedQuote(p,p.offer.contractedSchedule.startDate);
    if(quote.error){showOfferError(quote.error);return false;}
    p.offer.contractedSchedule.projectedFinalPayment=quote.rows.at(-1).payment;
  }
  const breakdown=normalizeFinancialBreakdown(p);
  if(selected.length===1)p.offer.providerDispersions[0].amount=breakdown.amountToDisperse;
  const providerTotal=p.offer.providerDispersions.reduce((sum,row)=>sum+row.amount,0);
  if(p.offer.providerDispersions.some(row=>!Number.isFinite(row.amount)||row.amount<0)||!dispersionExactTotal(p.offer.providerDispersions,breakdown.amountToDisperse)){showOfferError('Las dispersiones asignadas deben sumar el monto a dispersar al proveedor. Ajusta la asignación por procedimiento.');return;}
  syncOfferProcedureSources(p);
  applyFinancialBreakdownToPatient(p);
  p.application.initialPaymentRequired=p.offer.initialPaymentMonths>0;
  p.application.initialInstallments=p.offer.initialPaymentMonths;
  p.application.initialPaymentsRequired=p.offer.initialPaymentMonths;
  p.offer.initialPaymentsRequired=p.offer.initialPaymentMonths;
  p.offer.initialInstallments=p.offer.initialPaymentMonths;
  const wasAccepted=false;

  archiveOfferRevision(p,previous);
  p.offer.status=sendToClient?'enviada':'borrador';
  p.offer.sent=!!sendToClient;
  p.offer.sentAt=sendToClient?new Date().toISOString():null;
  p.offer.rejected=false;p.application.offerRejected=false;
  p.offer.accepted=wasAccepted&&!sendToClient;
  p.offer.providerName=selected[0]?.providerName||'';
  p.offer.providerPhone=selected[0]?.providerPhone||'';
  p.offer.procedureName=selected.map(x=>x.procedureName).join(', ');
  if(!p.application)p.application={};
  p.application.offerReady=!!sendToClient;
  p.application.offerAccepted=wasAccepted&&!sendToClient;
  p.application.applicationStatus=sendToClient?'oferta_enviada':(wasAccepted?'oferta_aceptada':'oferta_borrador');
  p.application.stage=sendToClient?'Oferta enviada':(wasAccepted?'Oferta aceptada':'Oferta borrador');
  if(!commitOfferChange(p,sendToClient?'Oferta enviada al cliente':'Oferta guardada',fmtMoney(p.offer.approvedAmount)))return false;
  patientTab='oferta';
  renderPatientDetail();
  toast(sendToClient?'Oferta enviada al cliente':'Oferta guardada');
}
function contractField(label,value){
  return `<div style="border:1px solid #E6EEF7;border-radius:14px;background:#fff;padding:11px 13px;min-width:0;"><small style="display:block;color:#64748B;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.07em;margin-bottom:4px;">${label}</small><strong style="display:block;color:#07142F;font-size:13px;font-weight:600;line-height:1.3;word-break:break-word;">${value||'No especificado'}</strong></div>`;
}
function contractStatusChip(text,tone='neutral'){
  const palette={
    aqua:['rgba(32,199,216,.10)','#0E7490','rgba(32,199,216,.28)'],
    green:['#DCFCE7','#166534','rgba(22,163,74,.22)'],
    amber:['#FEF3C7','#92400E','rgba(245,158,11,.24)'],
    red:['#FEE2E2','#991B1B','rgba(220,38,38,.22)'],
    neutral:['#F8FAFC','#475569','#E2E8F0']
  };
  const c=palette[tone]||palette.neutral;
  return `<span style="display:inline-flex;align-items:center;border-radius:999px;padding:7px 11px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;background:${c[0]};color:${c[1]};border:1px solid ${c[2]};white-space:nowrap;">${text}</span>`;
}
function contractActionButton(label,type='secondary',disabled=false,attrs=''){
  return `<button type="button" class="btn ${type==='primary'?'btn-primary':'btn-secondary'}" ${disabled?'disabled':''} ${attrs}>${label}</button>`;
}
function renderContractFileControl(label){
  return `<label style="display:grid;gap:8px;font-size:13px;font-weight:600;color:#07142F;min-width:0;">${label}
    <span style="display:flex;align-items:center;gap:12px;border:1px solid #D7E1EE;border-radius:14px;background:#fff;padding:8px 10px;min-width:0;">
      <input data-contract-file-input type="file" accept="application/pdf" style="display:none;" onchange="const n=this.files&&this.files[0]?this.files[0].name:'Sin archivo seleccionado';this.parentElement.querySelector('[data-contract-file-name]').textContent=n;">
      <span onclick="this.parentElement.querySelector('[data-contract-file-input]').click()" style="background:#fff;border:1px solid rgba(32,199,216,.55);color:#0E7490;border-radius:12px;padding:10px 14px;font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer;">Seleccionar archivo</span>
      <span data-contract-file-name style="color:#64748B;font-size:13px;font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Sin archivo seleccionado</span>
    </span>
  </label>`;
}
function renderContractUploadPanel(title,copy,fields,buttonLabel,options={}){
  const isSigned=!!options.isSigned;
  const defaultSignature=options.defaultSignature||'Digital';
  const currentPatient=contractSelectedPatient();
  const currentContract=currentPatient?.contract||{};
  const currentApplication=currentPatient?.application||{};
  const contractDocumentUrl=pickFirst(currentContract.contractDocumentUrl,currentApplication.contractDocumentUrl,currentContract.url,currentApplication.contractUrl,currentContract.contractUrl);
  const modeSelect=!isSigned?`<label style="display:grid;gap:8px;font-size:13px;font-weight:600;color:#07142F;">Método de firma para paciente<select data-contract-signature-flow style="min-height:44px;border:1px solid #D7E1EE;border-radius:12px;background:#fff;padding:0 12px;color:#07142F;"><option value="digital_manual">Digital manual / externa</option><option value="autografa">Autógrafa</option></select></label>`:'';
  const signedTypeSelect=isSigned?`<label style="display:grid;gap:8px;font-size:13px;font-weight:600;color:#07142F;">Tipo de firma<select data-signed-signature-type style="min-height:44px;border:1px solid #D7E1EE;border-radius:12px;background:#fff;padding:0 12px;color:#07142F;"><option value="digital" ${defaultSignature==='Digital'?'selected':''}>Digital</option><option value="autografa" ${defaultSignature==='Autógrafa'?'selected':''}>Autógrafa</option></select></label>`:'';
  const manualGenerateActions=!isSigned?`<div style="display:grid;gap:8px;"><div style="font-size:13px;font-weight:600;color:#07142F;">Documento contractual</div><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">${contractActionButton('Generar contrato','secondary',false,'onclick="contractGenerateManualBaseDocument(this)"')}${contractActionButton('Ver documento contractual','secondary',!contractDocumentUrl,contractDocumentUrl?`onclick="window.open('${escapeAttr(contractDocumentUrl)}','_blank')"`:'')}</div></div>`:'';
  const action=options.isSigned?'contractSaveSignedDocument(this)':'contractSaveBaseDocument(this)';
  return `<details class="contract-manual-card" data-contract-upload-panel="${isSigned?'signed':'base'}">
    <summary>
      <div style="min-width:0;">
        <div class="contract-manual-title">${title}</div>
        <p class="contract-manual-copy">${copy}</p>
      </div>
      <span class="contract-toggle-mark" aria-hidden="true"></span>
    </summary>
    <div class="contract-manual-body">
      ${manualGenerateActions}
      <div style="display:grid;grid-template-columns:1fr;gap:14px;">
        ${fields.map(f=>renderContractFileControl(f)).join('')}
      </div>
      ${modeSelect}
      ${signedTypeSelect}
      <label style="display:grid;gap:8px;font-size:13px;font-weight:600;color:#07142F;">Nota interna<textarea data-contract-note placeholder="Agrega una nota operativa, si aplica" style="min-height:82px;border:1px solid #D7E1EE;border-radius:12px;background:#fff;padding:12px;color:#07142F;resize:vertical;"></textarea></label>
      <div>${contractActionButton(buttonLabel,'primary',false,`onclick="${action}"`)}</div>
    </div>
  </details>`;
}
function contractSelectedPatient(){return db.patients.find(x=>x.id===selectedPatientId)||null;}
function contractEnsureState(p){
  if(!p)return null;
  if(!p.application)p.application={};
  if(!p.contract)p.contract={};
  if(!Array.isArray(p.timeline))p.timeline=[];
  return p.contract;
}
function contractUploadedFileName(btn){
  const panel=btn?.closest?.('[data-contract-upload-panel]');
  const file=panel?.querySelector?.('[data-contract-file-input]')?.files?.[0];
  return file?.name||'';
}
function contractPanelNote(btn){return (btn?.closest?.('[data-contract-upload-panel]')?.querySelector?.('[data-contract-note]')?.value||'').trim();}
function contractNowIso(){return new Date().toISOString();}
function contractSyncCommon(p){
  const a=p.application,c=p.contract;
  if(staffPatientRequiresHolder(p)&&(c.signedAt||c.signedContractUrl||contractSignatureIsSigned(c.signatureStatus))){toast('La firma debe recibirse del titular mediante el portal vinculado.');return false;}
  a.contractReady=!!(c.contractDocumentUrl||a.contractDocumentUrl||a.contractReady);
  a.contractSigned=!!(c.signedContractUrl||a.signedContractUrl||a.contractSigned);
  a.contractDocumentStatus=c.contractDocumentStatus||a.contractDocumentStatus;
  a.contractDocumentSource=c.contractDocumentSource||a.contractDocumentSource;
  a.contractDocumentUrl=c.contractDocumentUrl||a.contractDocumentUrl;
  a.contractDocumentCreatedAt=c.contractDocumentCreatedAt||a.contractDocumentCreatedAt;
  a.signatureMethod=c.signatureMethod||a.signatureMethod;
  a.signatureSource=c.signatureSource||a.signatureSource;
  a.signatureStatus=c.signatureStatus||a.signatureStatus;
  a.signatureSentAt=c.signatureSentAt||a.signatureSentAt;
  a.signedContractUrl=c.signedContractUrl||a.signedContractUrl;
  a.signedAt=c.signedAt||a.signedAt;
  a.contractSignedAt=c.signedAt||a.contractSignedAt;
}
function requireContractPreparation(p){
  if(!p)return false;
  if(dispersionContractSigned(p)){toast('El contrato firmado se conserva. No puede volver a prepararse o sustituirse desde este flujo.');return false;}
  const refs=typeof getPatientReferences==='function'?getPatientReferences(p):(p.references||[]),a=p.application||{},o=p.offer||{};
  if(!contractOfferIsAccepted(p)||!(a.referencesSaved||refs.filter(r=>r&&(r.fullName||r.name)&&(r.phone||r.whatsapp||r.mobile)).length>=2)||!(Number(o.approvedAmount||a.approvedAmount||a.requestedAmount||0)>0&&Number(o.termMonths||a.termMonths||0)>0)){toast('Completa la oferta aceptada, las referencias y los datos mínimos antes de preparar el contrato.');return false;}return true;
}
function contractGenerateDocument(){
  if(!requireCapability('patientActions'))return false;
  const p=contractSelectedPatient();if(!requireContractPreparation(p))return false;const c=contractEnsureState(p);if(!c)return false;
  const t=contractNowIso();
  c.contractDocumentStatus='generated'; c.contractDocumentSource='api'; c.contractDocumentUrl=c.contractDocumentUrl||`#contrato-${p.id}`; c.contractDocumentCreatedAt=c.contractDocumentCreatedAt||t;
  c.ready=true; c.status='generated';
  c.signatureMethod=c.signatureMethod||'digital'; c.signatureSource=c.signatureSource||'api'; c.signatureStatus=c.signatureStatus||'pending';
  p.application.contractReady=true; p.application.contractSigned=false; p.application.applicationStatus='contrato_generado'; p.application.stage='Contrato generado';
  contractSyncCommon(p); addEntityEvent(p,'Documento contractual preparado','Preparación local; sin emisión contractual por API'); persist(); patientTab='contrato'; renderPatientDetail(); toast('Preparación guardada. El PDF contractual real requiere integración.');
}
function contractSendDigitalSignature(){
  if(!requireCapability('patientActions'))return false;
  const p=contractSelectedPatient();if(!requireContractPreparation(p))return false;const c=contractEnsureState(p);if(!c)return false;
  const t=contractNowIso();
  if(!p.application.contractReady&&!c.contractDocumentUrl){contractGenerateDocument(); return contractSendDigitalSignature();}
  c.signatureMethod='digital'; c.signatureSource='api'; c.signatureStatus='sent'; c.signatureSentAt=t;
  p.application.signatureMethod='digital'; p.application.signatureSource='api'; p.application.signatureStatus='sent'; p.application.signatureSentAt=t; p.application.contractSigned=false;
  addEntityEvent(p,'Solicitud de firma simulada','No se envió a un proveedor externo'); persist(); patientTab='contrato'; renderPatientDetail(); toast('Simulación guardada. No se envió una solicitud de firma externa.');
}
function contractGenerateManualBaseDocument(btn){
  if(!requireCapability('patientActions'))return false;
  const p=contractSelectedPatient();if(!requireContractPreparation(p))return false;const c=contractEnsureState(p);if(!c)return false;
  const panel=btn?.closest?.('[data-contract-upload-panel]');
  const flow=panel?.querySelector?.('[data-contract-signature-flow]')?.value||'digital_manual';
  const t=contractNowIso();
  c.contractDocumentStatus='generated';
  c.contractDocumentSource='api';
  c.contractDocumentUrl=c.contractDocumentUrl||`#contrato-${p.id}`;
  c.contractDocumentCreatedAt=c.contractDocumentCreatedAt||t;
  c.ready=true;
  c.status='generated';
  if(flow==='autografa'){
    c.signatureMethod='autografa';
    c.signatureSource='manual';
    c.signatureStatus='pending';
  }else{
    c.signatureMethod='digital';
    c.signatureSource='manual';
    c.signatureStatus='pending';
  }
  c.contractNote=contractPanelNote(btn)||c.contractNote;
  p.application.contractReady=true;
  p.application.contractSigned=false;
  p.application.applicationStatus='contrato_generado';
  p.application.stage='Contrato generado';
  contractSyncCommon(p);
  addEntityEvent(p,'Documento contractual generado desde contingencia',flow==='autografa'?'Firma autógrafa':'Firma digital manual');
  persist();
  patientTab='contrato';
  renderPatientDetail();
  toast('Preparación guardada. El PDF contractual real requiere integración.');
}
function contractSaveBaseDocument(btn){
  if(!requireCapability('patientActions'))return false;
  const p=contractSelectedPatient();if(!requireContractPreparation(p))return false;const c=contractEnsureState(p);if(!c)return false;
  const panel=btn?.closest?.('[data-contract-upload-panel]');
  const flow=panel?.querySelector?.('[data-contract-signature-flow]')?.value||'digital_manual';
  const fileName=contractUploadedFileName(btn);
  const t=contractNowIso();
  const hasExistingDocument=!!(c.contractDocumentUrl||p.application?.contractDocumentUrl);
  if(fileName){
    c.contractDocumentStatus='uploaded';
    c.contractDocumentSource='manual';
    c.contractDocumentUrl=`#contrato-base-${encodeURIComponent(fileName)}`;
    c.contractDocumentFileName=fileName;
    c.contractDocumentCreatedAt=t;
    c.ready=true;
    c.status='uploaded';
  }else if(hasExistingDocument){
    c.contractDocumentUrl=c.contractDocumentUrl||p.application.contractDocumentUrl;
    c.contractDocumentStatus=c.contractDocumentStatus||p.application.contractDocumentStatus||'generated';
    c.contractDocumentSource=c.contractDocumentSource||p.application.contractDocumentSource||'api';
    c.contractDocumentCreatedAt=c.contractDocumentCreatedAt||p.application.contractDocumentCreatedAt||t;
    c.ready=true;
    c.status=c.status||c.contractDocumentStatus;
  }else{
    toast('Genera o adjunta un documento contractual antes de guardar.');
    return;
  }
  if(flow==='autografa'){
    c.signatureMethod='autografa';
    c.signatureSource='manual';
    c.signatureStatus='pending';
  }else{
    c.signatureMethod='digital';
    c.signatureSource='manual';
    c.signatureStatus='pending';
  }
  c.contractNote=contractPanelNote(btn)||c.contractNote;
  p.application.contractReady=true;
  p.application.contractSigned=false;
  p.application.applicationStatus=fileName?'contrato_adjuntado':'contrato_generado';
  p.application.stage=fileName?'Contrato adjuntado':'Contrato generado';
  contractSyncCommon(p);
  addEntityEvent(p,fileName?'Documento contractual adjuntado':'Método de firma actualizado',flow==='autografa'?'Firma autógrafa':'Firma digital manual');
  persist();
  patientTab='contrato';
  renderPatientDetail();
  toast('Documento contractual guardado');
}
function contractSaveSignedDocument(btn){
  if(!requireCapability('patientActions'))return false;
  const p=contractSelectedPatient();if(!requireUnlinkedHolderSimulation(p)||!requireContractPreparation(p))return false;
  const panel=btn?.closest?.('[data-contract-upload-panel]');
  const type=panel?.querySelector?.('[data-signed-signature-type]')?.value||'digital';
  const fileName=contractUploadedFileName(btn),file=panel?.querySelector?.('[data-contract-file-input]')?.files?.[0];
  if(!fileName||!file||!(file.size>0)||file.type!=='application/pdf'){toast('Selecciona un PDF firmado con contenido. No se puede marcar firmado sin un archivo.');return false;}
  const c=contractEnsureState(p);if(!c)return false;
  const t=contractNowIso();
  c.signatureMethod=type==='autografa'?'autografa':'digital'; c.signatureSource='manual'; c.signatureStatus='signed'; c.signedAt=t; c.signedContractUrl=fileName?`#contrato-firmado-${encodeURIComponent(fileName)}`:(c.signedContractUrl||`#contrato-firmado-${p.id}`); c.signedContractFileName=fileName||c.signedContractFileName||'Documento contractual firmado PDF'; c.signedNote=contractPanelNote(btn)||c.signedNote;
  if(!c.contractDocumentUrl){c.contractDocumentStatus=c.contractDocumentStatus||'uploaded'; c.contractDocumentSource=c.contractDocumentSource||'manual'; c.contractDocumentUrl=`#contrato-base-${p.id}`; c.contractDocumentCreatedAt=c.contractDocumentCreatedAt||t;}
  c.ready=true; c.status='signed';
  p.application.contractReady=true; p.application.contractSigned=true; p.application.applicationStatus='contrato_firmado'; p.application.stage='Contrato firmado';
  contractSyncCommon(p); addEntityEvent(p,type==='autografa'?'Prueba: documento firmado autógrafo adjuntado':'Prueba: documento firmado digital adjuntado',(fileName||'')+' · Caso ficticio sin cuenta vinculada; no acredita consentimiento del titular'); persist(); patientTab='contrato'; renderPatientDetail(); toast('Firma de prueba guardada en este caso sin cuenta vinculada. No acredita el consentimiento del titular.');
}
function renderContractTab(p){
  const a=p.application||{};
  const o=p.offer||{};
  const c=p.contract||a.contract||{};
  const refs=typeof getPatientReferences==='function'?getPatientReferences(p):(Array.isArray(p.references)?p.references:[]);
  const refsComplete=!!a.referencesSaved||refs.filter(r=>r&&(r.fullName||r.name)&&(r.phone||r.whatsapp||r.mobile)).length>=2;
  const offerStatus=String(o.status||a.offerStatus||a.applicationStatus||a.stage||'').toLowerCase();
  const offerAccepted=contractOfferIsAccepted(p);
  const minimumData=!!(Number(o.approvedAmount||a.approvedAmount||a.requestedAmount||0)&&Number(o.termMonths||a.termMonths||0));
  const rawContractStatus=String(pickFirst(c.contractDocumentStatus,a.contractDocumentStatus,c.status,a.contractStatus,'')).toLowerCase();
  const rawContractSource=String(pickFirst(c.contractDocumentSource,a.contractDocumentSource,c.source,a.contractSource,c.method,a.contractMethod,'')).toLowerCase();
  const rawSignatureStatus=String(pickFirst(c.signatureStatus,a.signatureStatus,c.signStatus,a.signStatus,'')).toLowerCase();
  const rawSignatureMethod=String(pickFirst(c.signatureMethod,a.signatureMethod,c.signatureType,a.signatureType,c.signatureProvider,a.signatureProvider,'')).toLowerCase();
  const rawSignatureSource=String(pickFirst(c.signatureSource,a.signatureSource,c.signatureChannel,a.signatureChannel,c.signatureProvider,a.signatureProvider,'')).toLowerCase();
  const hasContractDocument=!!(a.contractReady||c.ready||c.contractDocumentUrl||a.contractDocumentUrl||c.url||a.contractUrl||c.contractUrl||c.promissoryNoteUrl||['generated','uploaded','pending_signature','sent','signed'].includes(rawContractStatus));
  const hasSignedDocument=!!(a.contractSigned||a.contractSignedAt||c.signedAt||c.contractSignedAt||c.signatureCompletedAt||a.signatureCompletedAt||c.signedUrl||c.signedContractUrl||c.signedContractUrl||a.signedContractUrl||c.signedDocumentUrl||a.signedDocumentUrl||contractSignatureIsSigned(rawSignatureStatus));
  const contractPrepared=hasContractDocument||hasSignedDocument;
  const contractSigned=hasSignedDocument;
  const canPrepare=offerAccepted&&refsComplete&&minimumData;
  let mainTitle='Pendiente de oferta aceptada';
  let mainTone='amber';
  let mainCopy='El documento contractual se habilitará cuando el cliente acepte la oferta y complete sus referencias obligatorias.';
  if(offerAccepted&&!refsComplete){
    mainTitle='Pendiente de referencias';
    mainTone='amber';
    mainCopy='Para preparar el documento contractual, primero el cliente debe completar sus referencias obligatorias.';
  }else if(canPrepare&&!contractPrepared){
    mainTitle='Listo para preparar contrato';
    mainTone='aqua';
    mainCopy='La solicitud ya cuenta con oferta aceptada y referencias completas. Operaciones puede generar el documento contractual o adjuntarlo manualmente si se preparó fuera del sistema.';
  }else if(contractPrepared&&!contractSigned){
    mainTitle='Documento contractual listo';
    mainTone='green';
    mainCopy='El documento contractual ya está preparado. Ahora puedes enviarlo a firma digital o cargar el documento firmado manualmente.';
  }else if(contractSigned){
    mainTitle='Documento contractual firmado';
    mainTone='green';
    mainCopy='El contrato y pagaré ya fueron firmados y están disponibles en un solo documento contractual.';
  }
  const contractWasUploaded=rawContractStatus.includes('upload')||rawContractStatus.includes('uploaded')||rawContractStatus.includes('adjunt')||rawContractSource.includes('upload')||rawContractSource.includes('uploaded')||rawContractSource.includes('adjunt')||rawContractSource.includes('manual')||rawContractSource.includes('conting')||rawContractSource.includes('carga');
  const contractWasGenerated=rawContractStatus.includes('generated')||rawContractStatus.includes('generad')||rawContractSource.includes('api')||rawContractSource.includes('system')||rawContractSource.includes('sistema')||rawContractSource.includes('backend')||rawContractSource.includes('auto')||(!contractWasUploaded&&contractPrepared);
  let documentStatusLabel='Pendiente';
  if(contractSigned) documentStatusLabel='Firmado';
  else if(contractPrepared&&contractWasUploaded) documentStatusLabel='Adjuntado manualmente';
  else if(contractPrepared&&contractWasGenerated) documentStatusLabel='Generado por sistema';
  const documentGeneratedAt=pickFirst(c.contractDocumentCreatedAt,a.contractDocumentCreatedAt,c.contractCreatedAt,a.contractCreatedAt,c.generatedAt,a.contractGeneratedAt,c.contractGeneratedAt,a.contractGeneratedAt,c.createdAt,a.contractCreatedAt);
  const documentUploadedAt=pickFirst(c.contractUploadedAt,a.contractUploadedAt,c.contractDocumentUploadedAt,a.contractDocumentUploadedAt,c.uploadedAt,a.contractUploadedAt,c.createdAt,a.contractCreatedAt);
  const documentDateValue=contractWasUploaded?pickFirst(documentUploadedAt,documentGeneratedAt):pickFirst(documentGeneratedAt,documentUploadedAt);
  const documentDateLabel=contractPrepared?(formatMaybeDate(documentDateValue)||'No especificado'):'No especificado';
  const signatureIsRejected=rawSignatureStatus.includes('rechaz')||rawSignatureStatus.includes('reject')||rawSignatureStatus.includes('cancel');
  const signatureHasError=rawSignatureStatus.includes('error')||rawSignatureStatus.includes('fail')||rawSignatureStatus.includes('fall');
  const signatureWasSent=rawSignatureStatus.includes('enviado')||rawSignatureStatus.includes('sent')||rawSignatureStatus.includes('pending_signature')||rawSignatureStatus.includes('pendiente_firma')||rawSignatureStatus.includes('in_progress');
  const signatureIsManual=rawSignatureSource.includes('manual')||rawSignatureSource.includes('upload')||rawSignatureSource.includes('uploaded')||rawSignatureSource.includes('adjunt')||rawSignatureSource.includes('carga')||rawSignatureStatus.includes('manual')||rawSignatureStatus.includes('uploaded')||rawSignatureStatus.includes('adjunt');
  const signatureIsApi=rawSignatureSource.includes('api')||rawSignatureSource.includes('provider')||rawSignatureSource.includes('proveedor')||rawSignatureSource.includes('docusign')||rawSignatureSource.includes('pulzzo')||rawSignatureSource.includes('integration')||rawSignatureSource.includes('integracion')||rawSignatureSource.includes('integración')||rawSignatureMethod.includes('api')||rawSignatureMethod.includes('docusign')||rawSignatureMethod.includes('proveedor')||rawSignatureMethod.includes('provider')||rawSignatureMethod.includes('pulzzo');
  const signatureIsAutographic=/aut[oó]gra|autograph|fisic|físic|physical|handwritten|wet|ink|paper/.test(rawSignatureMethod);
  const signatureIsDigital=rawSignatureMethod.includes('digital')||rawSignatureMethod.includes('docusign')||rawSignatureMethod.includes('api')||rawSignatureMethod.includes('proveedor')||rawSignatureMethod.includes('provider')||rawSignatureStatus.includes('digital')||(!signatureIsAutographic&&contractSigned);
  let signatureStatusLabel='No disponible';
  if(contractPrepared){
    if(contractSigned){
      if(signatureIsAutographic) signatureStatusLabel='Firmado autógrafo';
      else if(signatureIsDigital&&signatureIsManual&&!signatureIsApi) signatureStatusLabel='Firmado digitalmente manual';
      else if(signatureIsDigital&&signatureIsApi) signatureStatusLabel='Firmado digitalmente por API';
      else if(signatureIsManual) signatureStatusLabel='Firmado digitalmente manual';
      else signatureStatusLabel='Firmado digitalmente por API';
    }else if(signatureIsRejected){
      signatureStatusLabel='Firma rechazada';
    }else if(signatureHasError){
      signatureStatusLabel='Error en firma';
    }else if(signatureWasSent){
      signatureStatusLabel=signatureIsManual&&!signatureIsApi?'Enviado a firma digital manualmente':'Enviado a firma digital por API';
    }else{
      signatureStatusLabel='Pendiente de firma';
    }
  }
  let signType='Pendiente';
  if(contractPrepared){
    if(signatureIsAutographic) signType='Autógrafa';
    else if(signatureIsDigital) signType='Digital';
    else signType='Pendiente';
  }
  const signatureDateValue=pickFirst(c.signedAt,a.contractSignedAt,c.contractSignedAt,c.signatureCompletedAt,a.signatureCompletedAt,c.signedDocumentUploadedAt,a.signedDocumentUploadedAt,c.signedContractUploadedAt,a.signedContractUploadedAt,c.signedUploadedAt,a.signedUploadedAt,a.contractSignedUploadedAt);
  const signatureDateLabel=contractSigned?(formatMaybeDate(signatureDateValue)||'No especificado'):'No especificado';
  const disabledPrepare=!canPrepare||contractSigned;
  const disabledSignature=!contractPrepared||contractSigned;
  const actionRow='display:flex;align-items:center;gap:10px;flex-wrap:nowrap;margin-top:auto;';
  return `<section class="patient-detail-section" style="display:grid;gap:18px;">
    <div style="border:1px solid #E6EEF7;border-radius:24px;background:#fff;padding:24px;display:grid;gap:18px;">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:18px;flex-wrap:wrap;">
        <div style="min-width:0;flex:1;"><h3 style="margin:0;color:#07142F;font-size:22px;font-weight:600;">Contrato / firma</h3><p style="margin:6px 0 0;color:#64748B;font-size:14px;line-height:1.55;">Prepara estados y registra metadatos. No genera un PDF contractual real, no conserva los archivos originales y no envía solicitudes de firma externas.</p></div>
        ${contractStatusChip(mainTitle,mainTone)}
      </div>
      <div style="border:1px solid #E6EEF7;border-radius:20px;background:#fff;padding:20px;display:grid;gap:14px;">
        <div><h4 style="margin:0 0 6px;color:#07142F;font-size:18px;font-weight:600;">${mainTitle}</h4><p style="margin:0;color:#64748B;font-size:14px;line-height:1.55;">${mainCopy}</p></div>
        <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;">
          ${contractField('Oferta',offerAccepted?'Aceptada':formatOperationalStatus(a.applicationStatus||o.status||a.stage||'Pendiente','application'))}
          ${contractField('Referencias',refsComplete?'Completas':'Pendientes')}
          ${contractField('Documento contractual',contractPrepared?(contractSigned?'Firmado':'Preparado'):(canPrepare?'Listo':'Bloqueado'))}
          ${contractField('Firma',contractSigned?'Firmada':contractPrepared?'Pendiente de firma':'No disponible')}
          ${contractField('Tipo de firma',signType)}
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:stretch;">
      <div style="border:1px solid #E6EEF7;border-radius:22px;background:#fff;padding:22px;display:flex;flex-direction:column;gap:16px;height:100%;">
        <div><h3 style="margin:0;color:#07142F;font-size:18px;font-weight:600;">Documento contractual</h3><p style="margin:6px 0 0;color:#64748B;font-size:13px;line-height:1.55;">Contrato y pagaré integrados en un solo PDF.</p></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          ${contractField('Estatus del documento',documentStatusLabel)}
          ${contractField('Fecha de documento',documentDateLabel)}
        </div>
        <div style="${actionRow}">
          ${contractActionButton('Simular preparación contractual','primary',disabledPrepare,'onclick="contractGenerateDocument()"')}
          ${contractActionButton('Ver documento contractual','secondary',!contractPrepared,pickFirst(c.contractDocumentUrl,a.contractDocumentUrl,c.url,a.contractUrl,c.contractUrl)?`onclick="window.open('${escapeAttr(pickFirst(c.contractDocumentUrl,a.contractDocumentUrl,c.url,a.contractUrl,c.contractUrl))}','_blank')"`:'')}
        </div>
      </div>

      <div style="border:1px solid #E6EEF7;border-radius:22px;background:#fff;padding:22px;display:flex;flex-direction:column;gap:16px;height:100%;">
        <div><h3 style="margin:0;color:#07142F;font-size:18px;font-weight:600;">Firma</h3><p style="margin:6px 0 0;color:#64748B;font-size:13px;line-height:1.55;">Envía el documento contractual a firma digital o registra el documento firmado manualmente.</p></div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">
          ${contractField('Estatus de firma',signatureStatusLabel)}
          ${contractField('Fecha de firma',signatureDateLabel)}
        </div>
        <div style="${actionRow}">
          ${contractActionButton('Simular solicitud de firma','primary',disabledSignature,'onclick="contractSendDigitalSignature()"')}
          ${contractActionButton('Ver documento contractual firmado','secondary',!contractSigned,pickFirst(c.signedContractUrl,a.signedContractUrl,c.signedDocumentUrl,a.signedDocumentUrl)?`onclick="window.open('${escapeAttr(pickFirst(c.signedContractUrl,a.signedContractUrl,c.signedDocumentUrl,a.signedDocumentUrl))}','_blank')"`:'')}
        </div>
      </div>
    </div>

    <div style="border:1px solid #E6EEF7;border-radius:22px;background:#fff;padding:22px;display:grid;gap:16px;">
      <div><h3 style="margin:0;color:#07142F;font-size:18px;font-weight:600;">Carga manual / contingencia</h3><p style="margin:6px 0 0;color:#64748B;font-size:13px;line-height:1.55;">Usa estas opciones si el documento se preparó o firmó fuera del sistema.</p></div>
      <div class="contract-manual-grid">
        ${!disabledPrepare?renderContractUploadPanel('Adjuntar o generar documento contractual','Genera el contrato desde el sistema o sube un PDF preparado fuera del sistema. Después define cómo deberá firmarlo el paciente.',['Documento contractual PDF'],'Guardar documento contractual'):`<div style="border:1px dashed #D7E1EE;border-radius:18px;padding:18px;color:#64748B;font-size:13px;background:#fff;display:flex;align-items:center;">Adjuntar documento contractual estará disponible cuando la oferta esté aceptada y las referencias estén completas.</div>`}
        ${staffPatientRequiresHolder(p)?`<div class="patient-procedure-readonly">La aceptación, el rechazo y la firma de este expediente vinculado deben recibirse del titular en su portal. El personal puede preparar el documento y consultar la firma recibida.</div>`:contractPrepared&&!contractSigned?renderContractUploadPanel('Simular documento firmado · caso de prueba','Solo para este caso de prueba sin cuenta vinculada. Los metadatos del PDF no acreditan una firma ni el consentimiento de un titular.',['Documento contractual firmado PDF'],'Guardar firma ficticia',{isSigned:true,defaultSignature:'Digital'}):`<div style="border:1px dashed #D7E1EE;border-radius:18px;padding:18px;color:#64748B;font-size:13px;background:#fff;display:flex;align-items:center;">Adjuntar documento contractual firmado estará disponible cuando exista documento contractual preparado.</div>`}
      </div>
    </div>
  </section>`;
}
function dispersionNumber(value,fallback=0){
  if(value===null||value===undefined||value==='')return fallback;
  if(typeof value==='number'&&Number.isFinite(value))return value;
  const raw=String(value).trim();
  if(/e/i.test(raw)||/^[+-]?0x/i.test(raw)||/infinity/i.test(raw))return fallback;
  const clean=raw.replace(/[^0-9.-]/g,'');
  const n=Number(clean);
  return Number.isFinite(n)?n:fallback;
}
function normalizePercentRate(value,defaultRate=0.05,unit='rate'){
  if(value===null||value===undefined||value==='')return defaultRate;
  const n=dispersionNumber(value,NaN);
  if(!Number.isFinite(n)||n<0)return defaultRate;
  return unit==='percent'||String(value).includes('%')||n>1?n/100:n;
}
function openingFeeRateForPatient(p){
  const a=p?.application||{},o=p?.offer||{};
  const rate=pickFirst(o.openingFeeRate,a.openingFeeRate,o.commissionRate,a.commissionRate);
  if(rate!=='')return normalizePercentRate(rate,0.05,'rate');
  const percent=pickFirst(o.openingFeePercent,a.openingFeePercent,o.commissionPercent,a.commissionPercent,o.openingFee,a.openingFee);
  if(percent!=='')return normalizePercentRate(percent,0.05,'percent');
  return typeof configResolveRules==='function'?configResolveRules(p).openingFeeRate:0.05;
}

function normalizeOpeningFeeMode(p){
  const a=p?.application||{}, o=p?.offer||{};
  const selected=pickFirst(o.openingFeeMode,a.openingFeeMode,o.commissionMode,a.commissionMode,o.openingFeePaymentMode,a.openingFeePaymentMode);
  const raw=String(selected||(typeof configResolveRules==='function'?configResolveRules(p).openingFeeMode:'upfront')||'upfront').toLowerCase();
  if(raw.includes('financ')||raw.includes('difer')||raw.includes('defer'))return 'financed';
  return 'upfront';
}
function openingFeeModeLabel(mode){
  return mode==='financed'?'Financiada':'Upfront';
}
function dispersionUpfrontOpeningFeePaidAmount(p,feeAmount){
  const a=p?.application||{},o=p?.offer||{};
  const ledger=Array.isArray(p?.payments)?p.payments:[];
  const payments=ledger.filter(pay=>['opening_fee_upfront','commission_upfront'].includes(String(pay.paymentType||pay.type||pay.target||''))&&!ledger.some(rev=>rev.reversalOf&&rev.reversalOf===pay.receiptId));
  const recorded=payments.reduce((sum,pay)=>sum+Math.max(0,dispersionNumber(pay.appliedAmount??pay.amount,0)),0);
  const explicit=[a.openingFeeUpfrontPaidAmount,o.openingFeeUpfrontPaidAmount,a.upfrontOpeningFeePaidAmount,o.upfrontOpeningFeePaidAmount].filter(v=>v!==undefined&&v!==null&&v!=='');
  if(payments.length||explicit.length)return roundToCents(Math.max(recorded,...explicit.map(v=>Math.max(0,dispersionNumber(v,0)))));
  // Retain compatibility with old fully-paid demos only when no amount evidence exists.
  return [a.openingFeeUpfrontPaid,a.upfrontOpeningFeePaid,a.openingFeePaid,o.openingFeeUpfrontPaid].includes(true)?roundToCents(feeAmount||0):0;
}
function dispersionUpfrontTaxAllocation(p,applied,terms=dispersionTerms(p)){
  if(!terms.openingFeeTaxVersion)return {tax:0,roundingAdjustment:0};
  const previouslyPaid=dispersionUpfrontOpeningFeePaidAmount(p,terms.openingFeeAmount),ledger=p.payments||[];
  const prior=ledger.filter(m=>['opening_fee_upfront','commission_upfront'].includes(String(m.paymentType||m.type||m.target||''))&&!ledger.some(r=>r.reversalOf&&r.reversalOf===m.receiptId));
  let documented=0,recordedTax=0;
  const error='Revisión fiscal requerida: las aplicaciones históricas de comisión e IVA no permiten conciliar este cobro. Se conservan los recibos; revisa el desglose antes de registrar otro pago.';
  for(const receipt of prior){
    const allocations=Array.isArray(receipt.allocations)?receipt.allocations:[];
    const feeAllocations=allocations.filter(a=>['commission_upfront','commission_upfront_iva'].includes(a.concept));
    const total=roundToCents(feeAllocations.reduce((sum,a)=>sum+dispersionNumber(a.amount,0),0));
    const receivedApplied=roundToCents(dispersionNumber(receipt.totalApplied??receipt.appliedAmount??receipt.amount,0));
    if(feeAllocations.some(a=>!Number.isFinite(Number(a.amount))||Number(a.amount)<0)||Math.abs(total-receivedApplied)>0.005)return {error};
    documented=roundToCents(documented+total);
    recordedTax=roundToCents(recordedTax+feeAllocations.filter(a=>a.concept==='commission_upfront_iva').reduce((sum,a)=>sum+Number(a.amount),0));
  }
  if(Math.abs(documented-previouslyPaid)>0.005)return {error};
  const ratio=dispersionNumber(terms.openingFeeIvaAmount,0)/Math.max(terms.openingFeeAmount,0.01);
  const tax=roundToCents(roundToCents((previouslyPaid+applied)*ratio)-recordedTax);
  if(tax<0||tax>applied)return {error};
  return {tax,roundingAdjustment:roundToCents(roundToCents(previouslyPaid*ratio)-recordedTax)};
}
function dispersionIsUpfrontOpeningFeePaid(p){
  const b=normalizeFinancialBreakdown(p);
  return b.openingFeeMode!=='upfront'||dispersionUpfrontOpeningFeePaidAmount(p,b.openingFeeAmount)>=b.openingFeeAmount;
}

function dispersionUpfrontOpeningFeePending(p,terms){
  const t=terms||dispersionTerms(p);
  if((t.openingFeeMode||'upfront')!=='upfront')return 0;
  return roundToCents(Math.max(0,(t.openingFeeAmount||0)-dispersionUpfrontOpeningFeePaidAmount(p,t.openingFeeAmount)));
}
function dispersionFormatAnnualRate(value){
  if(value===null||value===undefined||value==='')return '—';
  const n=dispersionNumber(value,NaN);
  if(!Number.isFinite(n))return '—';
  const percent=n>1?n:n*100;
  if(!Number.isFinite(percent))return '—';
  const rounded=Math.round(percent*100)/100;
  return `${Number.isInteger(rounded)?rounded.toFixed(0):rounded.toFixed(2).replace(/0+$/,'').replace(/\.$/,'')}%`;
}
function dispersionHasPostedFinancialTerms(p){
  const a=p?.application||{};
  return financialOfferLocked(p)||!!(a.dispersed||a.disbursed||a.dispersionDate||a.disbursedAt||a.dispersedAt||(p?.payments||[]).length);
}
function dispersionStoredMoney(...values){
  const raw=values.find(value=>value!==undefined&&value!==null&&!(typeof value==='string'&&value.trim()===''));
  if(raw===undefined)return {present:false,value:null,invalid:false};
  const numeric=typeof raw==='number'||(typeof raw==='string'&&/^[0-9]+(?:[.][0-9]{1,2})?$/.test(raw.trim()));
  const valid=numeric&&Number.isFinite(Number(raw))&&Number(raw)>=0&&Math.abs(Number(raw)-roundToCents(Number(raw)))<0.0000001;
  return {present:true,value:valid?roundToCents(Number(raw)):null,invalid:!valid};
}
function openingFeeIvaRate(p,date){
  try{
    let rules=typeof configResolveRules==='function'?configResolveRules(p,date):(typeof dispersionIvaRules==='function'?dispersionIvaRules(p,date):null);
    if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.pulzzoApplyIvaSnapshotToRules)rules=PulzzoMoney.pulzzoApplyIvaSnapshotToRules(p,rules);
    if(rules&&rules.__pulzzoIva527&&typeof PulzzoMoney!=='undefined'&&PulzzoMoney.ivaRateFromConfig){
      return PulzzoMoney.ivaRateFromConfig(rules,{concept:'commission',ignoreGlobalSwitch:true});
    }
    // Number(null) is 0; only a present ivaRate (including 0%) is used. Missing rules stay at 16%.
    if(rules&&rules.ivaRate!=null&&rules.ivaRate!==''){
      const rate=Number(rules.ivaRate);
      if(Number.isFinite(rate)&&rate>=0)return rate;
    }
  }catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return 0.16;
}
function openingFeeIvaPercentLabel(rate){
  const pct=Math.round((Number(rate)||0)*10000)/100;
  const text=Number.isInteger(pct)?String(pct):String(pct);
  return 'IVA '+text+'%';
}
function openingFeeTaxBreakdown(p,baseAmount){
  const a=p?.application||{},o=p?.offer||{},historical=dispersionHasPostedFinancialTerms(p);
  const versions=[o.openingFeeTaxVersion,a.openingFeeTaxVersion].filter(value=>value!==undefined&&value!==null&&value!=='');
  const validVersion=value=>(typeof value==='number'||typeof value==='string')&&[0,1].includes(Number(value));
  const recorded=versions.length?validVersion(versions[0])&&Number(versions[0])===1:false;
  const totalField=dispersionStoredMoney(o.openingFeeAmount,a.openingFeeAmount),baseField=dispersionStoredMoney(o.openingFeeBaseAmount,a.openingFeeBaseAmount),vatField=dispersionStoredMoney(o.openingFeeIvaAmount,a.openingFeeIvaAmount);
  const versionIssue=versions.some(value=>!validVersion(value))||versions.some(value=>Number(value)!==Number(versions[0]));
  const invalid=versionIssue||[totalField,baseField,vatField].some(field=>field.invalid)||(!recorded&&vatField.present&&vatField.value!==0);
  if(historical&&invalid)return {openingFeeBaseAmount:baseField.value,openingFeeIvaAmount:vatField.value,openingFeeAmount:totalField.value,openingFeeTaxVersion:recorded?1:0,openingFeeTaxReviewPending:!recorded,openingFeeAmountReviewPending:true};
  if(historical&&[totalField,baseField,vatField].some(field=>field.present)){
    // Preserve posted amounts. Only infer a genuinely missing component when
    // the recorded total/base and tax version determine it without repricing.
    let total=totalField.value,base=baseField.value,vat=vatField.value;
    if(!recorded){total=total??base;base=base??total;vat=0;}
    else if(total!==null){vat=vat??(base!==null?roundToCents(total-base):roundToCents(total*0.16/1.16));base=base??roundToCents(total-vat);}
    else if(base!==null){vat=vat??roundToCents(base*0.16);total=roundToCents(base+vat);}
    const issue=total===null||base===null||vat===null||base<0||vat<0||Math.abs(roundToCents(base+vat)-total)>0.005||(recorded&&Math.abs(roundToCents(base*0.16)-vat)>0.005);
    return {openingFeeBaseAmount:base,openingFeeIvaAmount:vat,openingFeeAmount:total,openingFeeTaxVersion:recorded?1:0,openingFeeTaxReviewPending:!recorded,openingFeeAmountReviewPending:issue};
  }
  const enabled=recorded||!historical,base=roundToCents(baseAmount),ivaRate=openingFeeIvaRate(p),vat=enabled?roundToCents(base*ivaRate):0;
  return {openingFeeBaseAmount:base,openingFeeIvaAmount:vat,openingFeeAmount:roundToCents(base+vat),openingFeeTaxVersion:enabled?1:0,openingFeeTaxReviewPending:!enabled};
}
function openingFeeTaxNotice(p){
  const b=normalizeFinancialBreakdown(p);
  if(b.financialTermsReviewPending)return 'Revisión contable requerida: las condiciones registradas no concilian entre procedimiento, comisión, IVA y monto financiado. Se conservan los importes guardados y se bloquean nuevos cobros y dispersión hasta conciliarlos.';
  const ivaRate=b.openingFeeBaseAmount?roundToCents(b.openingFeeIvaAmount/b.openingFeeBaseAmount*100)/100:openingFeeIvaRate(p);
  return b.openingFeeTaxReviewPending?'Condiciones históricas conservadas: la comisión registrada no desglosa IVA. Requiere revisión fiscal y migración autorizada; no se recalcula automáticamente.':`Comisión base ${fmtMoney(b.openingFeeBaseAmount)} + ${openingFeeIvaPercentLabel(ivaRate)} ${fmtMoney(b.openingFeeIvaAmount)} = ${fmtMoney(b.openingFeeAmount)}. El IVA grava la comisión, no el capital del procedimiento. Si la comisión se incluye en el crédito, base e IVA se incorporan al monto del crédito.`;
}
function normalizeFinancialBreakdown(p){
  const a=p?.application||{}, o=p?.offer||{};
  const financed=Array.isArray(o.financedProcedures)?o.financedProcedures.filter(x=>x.selected!==false):[];
  const selectedTotal=financed.reduce((sum,x)=>sum+dispersionNumber(pickFirst(x.patientAmount,x.approvedAmount,x.approvedCost,x.requestedCost,x.cost,x.amount),0),0);
  const applicationProcedureCosts=(a.procedureCosts&&typeof a.procedureCosts==='object')?Object.values(a.procedureCosts).reduce((sum,value)=>sum+dispersionNumber(value,0),0):0;
  const applicationProcedureProviders=Array.isArray(a.procedureProviders)?a.procedureProviders.reduce((sum,x)=>sum+dispersionNumber(pickFirst(x.patientAmount,x.cost,x.amount,x.monto,x.amountToDisperse),0),0):0;
  const providerRows=(Array.isArray(a.providerDispersions)&&a.providerDispersions.length?a.providerDispersions:(Array.isArray(o.providerDispersions)&&o.providerDispersions.length?o.providerDispersions:[]));
  const providerRowsTotal=providerRows.reduce((sum,x)=>sum+dispersionNumber(pickFirst(x.amount,x.cost,x.monto,x.amountToDisperse),0),0);

  // Monto que acepta financiar el paciente por el procedimiento. Este manda para tabla/contrato.
  const patientProcedureAmount=Math.max(0,dispersionNumber(pickFirst(
    o.patientProcedureAmount,a.patientProcedureAmount,
    o.procedurePatientAmount,a.procedurePatientAmount,
    o.procedureAmount,a.procedureAmount,
    selectedTotal||null,applicationProcedureCosts||null,applicationProcedureProviders||null,
    o.approvedAmount,a.approvedAmount,
    a.procedureCost,a.requestedAmount,
    o.procedureCost,o.amountToDisperse,a.amountToDisperse,o.requestedAmount
  ),0));

  // Monto real del proveedor: base interna que no ve el paciente.
  const providerBaseAmount=Math.max(0,dispersionNumber(pickFirst(
    o.providerBaseAmount,a.providerBaseAmount,
    o.providerRealAmount,a.providerRealAmount,
    o.providerNetAmount,a.providerNetAmount,
    o.realProcedureAmount,a.realProcedureAmount,
    providerRowsTotal||null,
    o.amountToDisperse,a.amountToDisperse,
    patientProcedureAmount
  ),0));

  // Extra incluido en el precio al paciente que se queda el doctor/proveedor además de su monto real.
  const providerExtraAmount=Math.max(0,dispersionNumber(pickFirst(
    o.providerExtraAmount,a.providerExtraAmount,
    o.doctorExtraAmount,a.doctorExtraAmount,
    o.providerCommercialExtra,a.providerCommercialExtra,
    0
  ),0));

  const amountToDisperse=roundToCents(Math.min(patientProcedureAmount,providerBaseAmount+providerExtraAmount));
  const commercialSpread=roundToCents(Math.max(patientProcedureAmount-providerBaseAmount,0));
  const pulzzoCommercialFee=roundToCents(Math.max(patientProcedureAmount-amountToDisperse,0));
  const providerExtraCapped=roundToCents(Math.max(amountToDisperse-providerBaseAmount,0));

  // Comisión por apertura del crédito. Se calcula sobre lo que el paciente acepta como procedimiento, no sobre la dispersión neta.
  const rate=openingFeeRateForPatient(p);
  const feeTax=openingFeeTaxBreakdown(p,roundToCents(patientProcedureAmount*rate));
  const openingFeeAmount=feeTax.openingFeeAmount;
  const openingFeeMode=normalizeOpeningFeeMode(p);
  const recordedFinanced=dispersionStoredMoney(o.totalFinancedAmount,a.totalFinancedAmount);
  const expectedFinanced=roundToCents(openingFeeMode==='financed'?patientProcedureAmount+openingFeeAmount:patientProcedureAmount);
  const hasRecordedFinanced=dispersionHasPostedFinancialTerms(p)&&recordedFinanced.present;
  const totalFinancedAmount=hasRecordedFinanced?recordedFinanced.value:expectedFinanced;
  const financialTermsReviewPending=!!feeTax.openingFeeAmountReviewPending||(hasRecordedFinanced&&(recordedFinanced.invalid||Math.abs(totalFinancedAmount-expectedFinanced)>0.005));
  const upfrontOpeningFeeDue=openingFeeMode==='upfront'?openingFeeAmount:0;
  return {
    procedureAmount:patientProcedureAmount,
    patientProcedureAmount,
    providerBaseAmount,
    providerExtraAmount:providerExtraCapped,
    commercialSpread,
    pulzzoCommercialFee,
    openingFeeRate:rate,
    ...feeTax,
    openingFeeAmount,
    openingFeeMode,
    totalFinancedAmount,
    amountToDisperse,
    providerTotal:amountToDisperse,
    upfrontOpeningFeeDue,
    financialTermsReviewPending
  };
}

function normalizeInterestCalculationBase(p){
  const a=p?.application||{}, o=p?.offer||{};
  const selected=pickFirst(o.interestCalculationBase,a.interestCalculationBase,o.interestBase,a.interestBase);
  const raw=String(selected||(typeof configResolveRules==='function'?configResolveRules(p).defaultInterestCalculationBase:'global')||'global').toLowerCase();
  if(raw.includes('insoluto')||raw.includes('outstanding')||raw.includes('saldo'))return 'outstanding_balance';
  return 'global';
}
function interestCalculationBaseLabel(value){
  return value==='outstanding_balance'?'Sobre saldo insoluto':'Sobre monto total del crédito';
}
function amortizationTypeDisplayLabel(value){
  return value==='outstanding_balance'?'Saldos insolutos':'Saldos globales';
}
// v72.4.6 (PZ-035, Alfred Pulzzo transmite decisión de AP, 30/11/2026): la tasa anual predeterminada de las ofertas nuevas sale de
// Configuración › Producto según la modalidad (Saldos insolutos 50%, Global 28% en la base desde v72.4.8; antes 29%). Solo cambia el valor propuesto:
// la tasa guardada en la oferta o en la solicitud siempre manda. Registros que ya existían sin tasa (contrato firmado antes del
// 30/11/2026 u oferta ya enviada o aceptada) conservan el 60% anterior; no se migra ningún crédito.
function dispersionAnnualRateSince(){return '2026-11-30';}
function dispersionConfiguredAnnualRate(p,base){
  const a=p?.application||{},o=p?.offer||{},c=p?.contract||{},legacy=0.60;
  let date=String(pickFirst(c.signedAt,a.signedAt,a.contractSignedAt,c.contractSignedAt,a.dispersionDate,o.dispersionDate)||'').slice(0,10);
  const dated=/^\d{4}-\d{2}-\d{2}$/.test(date);
  if(dated&&date<dispersionAnnualRateSince())return legacy;
  // v72.4.7: una oferta enviada conserva lo ofrecido; con fecha de envío se resuelve a esa fecha, sin fecha queda en 60%.
  const sent=dispersionOfferSentDate(p);
  if(sent){if(sent<dispersionAnnualRateSince())return legacy;date=sent;}
  else if(o.sent===true||o.accepted===true||/enviad|aceptad/i.test(String(o.status||'')))return legacy;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){try{date=dispersionBusinessDateMX();}catch(error){date='';}}
  let rules=null;
  try{if(typeof configResolveRules==='function')rules=date?configResolveRules(p,date):configResolveRules(p);}catch(error){rules=null;}
  const modality=base||normalizeInterestCalculationBase(p);
  const value=Number(modality==='outstanding_balance'?rules?.defaultAnnualInsolutoRate:rules?.defaultAnnualGlobalRate);
  return Number.isFinite(value)&&value>0&&value<=1?value:legacy;
}
function normalizeOrdinaryAnnualRate(p){
  const a=p?.application||{}, o=p?.offer||{};
  const rate=pickFirst(o.ordinaryAnnualRate,a.ordinaryAnnualRate);
  if(rate!=='')return normalizePercentRate(rate,0.60,'rate');
  const percent=pickFirst(o.annualInterestRate,a.annualInterestRate,o.annualRate,a.annualRate,o.rate,a.rate);
  if(percent!=='')return normalizePercentRate(percent,0.60,'percent');
  return dispersionConfiguredAnnualRate(p);
}
// Formulario de oferta: al cambiar la modalidad se propone la tasa configurada, salvo que el operador ya haya escrito una.
function offerApplyConfiguredRate(){
  const field=document.getElementById('offerAnnualInterestRate'),base=document.getElementById('offerInterestCalculationBase')?.value||'global';
  if(!field||field.dataset.manual==='1'||field.dataset.v1Preferential==='1')return;
  const p=(db.patients||[]).find(x=>x.id===selectedPatientId)||null;
  if(pickFirst(p?.offer?.ordinaryAnnualRate,p?.application?.ordinaryAnnualRate,p?.offer?.annualInterestRate,p?.application?.annualInterestRate)!=='')return;
  field.value=offerInputValue(Math.round(dispersionConfiguredAnnualRate(p,base)*1e8)/1e6);
}

function dispersionPeriodDays(fromDate,toDate){
  const from=parseLocalDate(fromDate)||getTodayLocalMX();
  const to=parseLocalDate(toDate)||getTodayLocalMX();
  const diff=Math.round((to-from)/86400000);
  // v36: a 0-day period accrues 0 days (never a silent 30). Inverted dates stop the
  // calculation instead of being charged or silently recalculated.
  if(!Number.isFinite(diff)){const error=new Error('Fechas del periodo no válidas: no se calculó interés.');error.code='INVALID_PERIOD_DATES';throw error;}
  if(diff<0){const error=new Error('El periodo tiene fechas invertidas ('+dispersionDateOnly(from)+' → '+dispersionDateOnly(to)+'). Revisa el calendario; no se calculó interés.');error.code='NEGATIVE_PERIOD_DAYS';throw error;}
  return diff;
}
function dispersionPeriodsPerYearForFrequency(terms){
  return terms?.paymentFrequency==='biweekly'?24:12;
}
// v72.4.5 (PZ-034, reportado por Alfred Pulzzo el 29/11/2026, pendiente de confirmación directa de AP): tipo de tasa ordinaria.
// «nominal» (anterior): tasa anual / 12, / 24, / 52 o × días / 360. «equivalente» (default para créditos nuevos): tasa compuesta
// equivalente, (1 + anual)^(1/periodos) − 1 por periodo y (1 + anual)^(días/360) − 1 por días reales.
// v72.4.7 (30/11/2026, decisión de AP vía Alfred Pulzzo): base de 360 días para la fórmula equivalente por días (antes /365);
// un periodo de 30 días da exactamente la tasa mensual equivalente (1 + anual)^(1/12) − 1.
// Los créditos con contrato firmado antes del 29/11/2026 conservan la tasa nominal con la que se firmaron, salvo que traigan el tipo explícito.
function dispersionEquivalentRateSince(){return '2026-11-29';}
// Fecha (AAAA-MM-DD) en que se envió la oferta vigente: offer.sentAt (desde v72.4.7) o el último evento «Oferta enviada» del historial.
function dispersionOfferSentDate(p){
  const o=p?.offer||{},stamp=String(o.sentAt||'').slice(0,10);
  if(/^\d{4}-\d{2}-\d{2}$/.test(stamp))return stamp;
  // Una versión nueva de la oferta (sentAt: null) todavía no se envía: no se usa el envío de una versión anterior.
  if(Object.prototype.hasOwnProperty.call(o,'sentAt'))return '';
  const ev=(Array.isArray(p?.timeline)?p.timeline:[]).find(x=>x&&x.action==='Oferta enviada'&&/^\d{4}-\d{2}-\d{2}/.test(String(x.createdAt||'')));
  return ev?String(ev.createdAt).slice(0,10):'';
}
function dispersionNormalizeInterestRateType(value){return value==='nominal'||value==='equivalente'?value:'';}
function dispersionInterestRateType(p){
  const a=p?.application||{},o=p?.offer||{},c=p?.contract||{};
  const explicit=dispersionNormalizeInterestRateType(o.interestRateType)||dispersionNormalizeInterestRateType(a.interestRateType);
  if(explicit)return explicit;
  // Casos de prueba fijos (v68): reproducen cifras aprobadas con tasa nominal; su constructor fija el tipo mientras arma el caso.
  const forced=dispersionNormalizeInterestRateType(globalThis.__pulzzoCasosRateType);
  if(forced)return forced;
  // v72.4.7 (decisión de AP vía Alfred Pulzzo, 30/11/2026): manda la fecha de ENVÍO de la oferta. Una oferta enviada antes del
  // 29/11/2026 conserva la tasa y el método (nominal) ofrecidos aunque se firme después. Sin fecha de envío, la fecha de firma.
  const raw=pickFirst(dispersionOfferSentDate(p),c.signedAt,a.signedAt,a.contractSignedAt,c.contractSignedAt,a.dispersionDate,o.dispersionDate);
  let date=String(raw||'').slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){try{date=dispersionBusinessDateMX();}catch(error){date='';}}
  if(!date||date<dispersionEquivalentRateSince())return 'nominal';
  try{if(typeof configResolveRules==='function'){const type=dispersionNormalizeInterestRateType(configResolveRules(p||null,date).interestRateType);if(type)return type;}}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return 'equivalente';
}
function dispersionRateTypeOf(source){return dispersionNormalizeInterestRateType(source?.interestRateType)||'nominal';}
function dispersionPeriodRate(annualRate,periodsPerYear,type){const r=Number(annualRate)||0,n=Number(periodsPerYear)||12;return type==='equivalente'?Math.pow(1+r,1/n)-1:r/n;}
function dispersionDaysRate(annualRate,days,type){const r=Number(annualRate)||0,d=Number(days)||0;return type==='equivalente'?Math.pow(1+r,d/360)-1:r*d/360;}
function dispersionFullPeriodDays(terms){const n=dispersionPeriodsPerYearForFrequency(terms)||12;return Math.max(1,Math.round(360/n));}
// v72.5.0 (PZ-039 / F-6): en Global, la primera cuota más corta que un periodo cobra días reales / 360.
function dispersionGlobalFirstShortApplies(p,terms,periodNumber,periodDays){
  if(periodNumber!==1||!(periodDays>0)||periodDays>=dispersionFullPeriodDays(terms))return false;
  try{if(typeof configResolveRules==='function'){const date=terms&&terms.dispersionDate|| (typeof today==='function'?today():undefined);return configResolveRules(p||null,date).globalFirstShortCuota==='dias_reales';}}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return false;
}
// v72.5.2 (PZ-060): en Global, la primera cuota más larga que un periodo cobra días reales / 360 (créditos nuevos).
function dispersionGlobalFirstLongApplies(p,terms,periodNumber,periodDays){
  if(periodNumber!==1||!(periodDays>0)||periodDays<=dispersionFullPeriodDays(terms))return false;
  try{if(typeof configResolveRules==='function'){const date=terms&&terms.dispersionDate|| (typeof today==='function'?today():undefined);return configResolveRules(p||null,date).globalFirstLongCuota==='dias_reales';}}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return false;
}
function dispersionGlobalSettlementUsesOutstanding(p,terms){
  if((terms&&terms.interestCalculationBase)==='outstanding_balance')return true;
  if((terms&&terms.interestCalculationBase)!=='global')return false;
  try{if(typeof configResolveRules==='function'){const date=terms&&terms.dispersionDate|| (typeof today==='function'?today():undefined);return configResolveRules(p||null,date).globalSettlementInterestOnOutstanding===true;}}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return false;
}
function dispersionInterestForPeriod(terms,balanceStart,dueDate,previousDate){
  const interestCalculationBase=terms.interestCalculationBase||'global';
  const interestBase=interestCalculationBase==='outstanding_balance'?balanceStart:(terms.totalFinancedAmount||terms.approvedAmount||balanceStart||0);
  const periodDays=dispersionPeriodDays(previousDate,dueDate);
  const rateType=dispersionRateTypeOf(terms);
  const dailyOrdinaryRate=dispersionDaysRate(terms.ordinaryAnnualRate||0,1,rateType);
  if(interestCalculationBase==='global'){
    const periodsPerYear=dispersionPeriodsPerYearForFrequency(terms);
    const periodOrdinaryRate=dispersionPeriodRate(terms.ordinaryAnnualRate||0,periodsPerYear,rateType);
    const interest=interestBase*periodOrdinaryRate;
    return {interestBase,periodDays,periodOrdinaryRate,dailyOrdinaryRate,interestCalculationBase,interest};
  }
  const interest=interestBase*dispersionDaysRate(terms.ordinaryAnnualRate||0,periodDays,rateType);
  return {interestBase,periodDays,dailyOrdinaryRate,interestCalculationBase,interest};
}
function calculateFixedPeriodPayment(config){
  const principal=roundToCents(dispersionNumber(config?.principal,0));
  const terms=config?.terms||{};
  const totalPeriods=Math.max(1,Math.round(dispersionNumber(config?.totalPeriods,terms.numberOfPeriods||terms.termMonths||1)));
  const dueDates=Array.isArray(config?.dueDates)?config.dueDates:[];
  const startDate=config?.startDate||terms.dispersionDate||terms.signedAt||dueDates[0]||dispersionDateOnly(new Date());
  const interestCalculationBase=config?.interestCalculationBase||terms.interestCalculationBase||'global';
  if(!principal||!totalPeriods)return 0;
  if(interestCalculationBase==='outstanding_balance')return calculateFixedPaymentOutstandingBalance({principal,totalPeriods,dueDates,startDate,terms,ivaCredit:config?.ivaCredit});
  let previousDate=startDate;
  let financialTotal=0;
  for(let i=0;i<totalPeriods;i++){
    const dueDate=dueDates[i]||dispersionNextPreferredDate(startDate,terms.preferredDay||15,i);
    const calc=dispersionInterestForPeriod({...terms,interestCalculationBase:'global',approvedAmount:principal,totalFinancedAmount:principal},principal,dueDate,previousDate);
    const interest=roundToCents(calc.interest);
    const interestIva=roundToCents(interest*dispersionInterestIvaRate(dueDate,config?.ivaCredit));
    financialTotal=roundToCents(financialTotal+interest+interestIva);
    previousDate=dueDate;
  }
  return roundToCents((principal+financialTotal)/totalPeriods);
}
function calculateFixedPaymentOutstandingBalance(config){
  const principal=roundToCents(dispersionNumber(config?.principal,0));
  const totalPeriods=Math.max(1,Math.round(dispersionNumber(config?.totalPeriods,1)));
  const dueDates=Array.isArray(config?.dueDates)?config.dueDates:[];
  const terms=config?.terms||{};
  const startDate=config?.startDate||terms.dispersionDate||terms.signedAt||dueDates[0]||dispersionDateOnly(new Date());
  const ivaRates=Array.from({length:totalPeriods},(_,i)=>dispersionInterestIvaRate(dueDates[i]||dispersionNextPreferredDate(startDate,terms.preferredDay||15,i),config?.ivaCredit));
  const simulate=(payment)=>{
    let balance=principal;
    let previousDate=startDate;
    for(let i=0;i<totalPeriods;i++){
      const dueDate=dueDates[i]||dispersionNextPreferredDate(startDate,terms.preferredDay||15,i);
      const calc=dispersionInterestForPeriod({...terms,interestCalculationBase:'outstanding_balance'},balance,dueDate,previousDate);
      const interest=roundToCents(calc.interest);
      const interestIva=roundToCents(interest*ivaRates[i]);
      let capital=roundToCents(payment-interest-interestIva);
      capital=Math.min(Math.max(capital,0),balance);
      balance=roundToCents(Math.max(balance-capital,0));
      previousDate=dueDate;
    }
    return balance;
  };
  let low=roundToCents(principal/totalPeriods);
  let high=Math.max(roundToCents(principal*2),roundToCents(low*2),1);
  let guard=0;
  while(simulate(high)>0.005&&guard<40){high=roundToCents(high*2); guard++;}
  if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.bisectInstallment)high=PulzzoMoney.bisectInstallment(simulate,low,high);
  else for(let i=0;i<60;i++){
    const mid=(low+high)/2;
    if(simulate(mid)>0.005)low=mid; else high=mid;
  }
  const base=roundToCents(high);
  // v72.5.27.4: tolerancia de la última cuota (solo créditos nuevos). Sin regla vigente se conserva la cuota de siempre.
  const tolerance=dispersionInsolutoLastTolerance(config?.ivaCredit,startDate);
  if(!tolerance)return base;
  const lastFor=(payment)=>{
    let balance=principal;
    let previousDate=startDate;
    for(let i=0;i<totalPeriods;i++){
      const dueDate=dueDates[i]||dispersionNextPreferredDate(startDate,terms.preferredDay||15,i);
      const calc=dispersionInterestForPeriod({...terms,interestCalculationBase:'outstanding_balance'},balance,dueDate,previousDate);
      const interest=roundToCents(calc.interest);
      const interestIva=roundToCents(interest*ivaRates[i]);
      if(i===totalPeriods-1)return roundToCents(balance+interest+interestIva);
      let capital=roundToCents(payment-interest-interestIva);
      capital=Math.min(Math.max(capital,0),balance);
      balance=roundToCents(Math.max(balance-capital,0));
      previousDate=dueDate;
    }
    return 0;
  };
  return dispersionPickInsolutoLevelPayment(base,tolerance,totalPeriods,lastFor);
}
// v72.5.27.4: la última cuota Insoluto puede quedar hasta «below» abajo y nunca más de «above» arriba de la cuota regular.
// Sin regla vigente (créditos existentes) devuelve null y se conserva el cálculo de siempre.
function dispersionInsolutoLastTolerance(p,date){
  try{
    if(typeof configResolveRules==='function'){
      const rules=typeof configValidDate==='function'&&configValidDate(date)?configResolveRules(p||null,date):configResolveRules(p||null);
      const below=rules.insolutoLastCuotaBelow,above=rules.insolutoLastCuotaAbove;
      if(Number.isFinite(below)&&Number.isFinite(above)&&below>=0&&above>=0)return {below,above};
    }
  }catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  return null;
}
// Créditos existentes: se conserva la regla de siempre (la última no pasa de $0.05 arriba). Créditos nuevos: el tope de arriba es el de Configuración.
function dispersionLastCuotaAccepted(p,regular,last){
  const tolerance=dispersionInsolutoLastTolerance(p,p&&p.offer&&p.offer.contractedSchedule&&p.offer.contractedSchedule.startDate);
  if(!tolerance)return !(last>regular+0.05);
  return Math.round(roundToCents(last-regular)*100)<=Math.round(tolerance.above*100);
}
function dispersionLastCuotaInTolerance(regular,last,tolerance){
  const diff=Math.round(roundToCents(last-regular)*100);
  return diff<=Math.round(tolerance.above*100)&&-diff<=Math.round(tolerance.below*100);
}
function dispersionPickInsolutoLevelPayment(base,tolerance,totalPeriods,lastFor){
  const aboveCents=Math.round(tolerance.above*100),belowCents=Math.round(tolerance.below*100);
  const baseLast=lastFor(base);
  if(dispersionLastCuotaInTolerance(base,baseLast,tolerance))return base;
  let best=null,fallback=null;
  for(let cents=-5;cents<=5;cents++){
    const payment=roundToCents(base+cents/100);
    if(!(payment>0))continue;
    const last=cents?lastFor(payment):baseLast;
    const diff=Math.round(roundToCents(last-payment)*100);
    // Nunca más arriba que la tolerancia: el paciente no paga de más en la última cuota.
    if(diff>aboveCents)continue;
    if(-diff<=belowCents){
      // Entre las cuotas válidas gana la que deja la última más cerca de la regular; si empatan, la menor.
      if(!best||Math.abs(diff)<best.gap||(Math.abs(diff)===best.gap&&payment<best.payment))best={payment,gap:Math.abs(diff)};
    }else if(!fallback||-diff<fallback.short||(-diff===fallback.short&&payment<fallback.payment))fallback={payment,short:-diff};
  }
  // Con cuotas parejas al centavo a veces ninguna cuota deja la última dentro de la tolerancia: se usa la que queda más cerca sin pasar arriba.
  return best?best.payment:fallback?fallback.payment:base;
}
function dispersionApplyFixedPeriodMath(row,terms,isLastPeriod){
  const updated={...row};
  const fixedPeriodPayment=roundToCents(dispersionNumber(updated.fixedPeriodPayment||updated.paymentAmountPerPeriod||terms.fixedPeriodPayment||terms.paymentAmountPerPeriod,0));
  const interest=roundToCents(dispersionNumber(updated.interest,0));
  const interestIva=roundToCents(dispersionNumber(updated.interestIva,0));
  const moratory=roundToCents(dispersionNumber(updated.moratory||updated.interesMora,0));
  const moratoryIva=roundToCents(dispersionNumber(updated.moratoryIva||updated.ivaMora,0));
  const commission=roundToCents(dispersionNumber(updated.commission,0));
  updated.moratory=moratory;
  updated.moratoryIva=moratoryIva;
  updated.interesMora=moratory;
  updated.ivaMora=moratoryIva;
  updated.commission=commission;
  if(isLastPeriod){
    updated.capital=roundToCents(Math.max(dispersionNumber(updated.balanceStart,0),0));
    updated.payment=roundToCents(updated.capital+interest+interestIva);
    updated.totalPayment=roundToCents(updated.payment+moratory+moratoryIva+commission);
  }else{
    updated.totalPayment=fixedPeriodPayment;
    updated.payment=roundToCents(Math.max(updated.totalPayment-moratory-moratoryIva-commission,0));
    updated.capital=roundToCents(updated.payment-interest-interestIva);
    updated.capital=roundToCents(Math.min(Math.max(updated.capital,0),dispersionNumber(updated.balanceStart,0)));
    updated.payment=roundToCents(updated.capital+interest+interestIva);
    updated.totalPayment=roundToCents(updated.payment+moratory+moratoryIva+commission);
  }
  updated.balanceEnd=roundToCents(Math.max(dispersionNumber(updated.balanceStart,0)-dispersionNumber(updated.capital,0),0));
  updated.fixedPeriodPayment=fixedPeriodPayment;
  updated.paymentAmountPerPeriod=fixedPeriodPayment;
  return updated;
}
// Receipts and financial mutations are committed together in the authoritative state key.
var dispersionLedgerStorageVersion=localStorage.getItem(DEMO_STORAGE_KEY);
const dispersionReceiptTransactions=new WeakMap();
const dispersionRollbackSnapshots=new WeakMap();
function dispersionCaptureRollback(p,capability){
  if(!['registerPayments','reversePayments','authorizeExtensions','authorizeDisbursement'].includes(capability)||!can(capability)||!(db.patients||[]).includes(p))return null;
  const token={};
  dispersionRollbackSnapshots.set(token,{patient:p,before:JSON.parse(JSON.stringify(p)),dbBefore:JSON.stringify(db),storageBefore:dispersionLedgerStorageVersion,capability,actorId:session.id,sessionId:session.sessionId});
  return token;
}
function dispersionReceiptEvent(p,action,comment){
  if(!staffCurrentSession())return false;
  const event={...staffActor(),at:now(),createdAt:new Date().toISOString(),user:session?.email||'sistema-demo',role:session?.label||'Sistema',action,entity:p.id,entityKind:'patient',comment};
  (p.timeline||(p.timeline=[])).unshift({...event});(db.audit||(db.audit=[])).unshift({...event});
}
function dispersionReceiptId(){return 'RCPT-'+(typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2));}
function getPortfolioLedgerRows(patient){
  const patients=patient?[patient]:(db.patients||[]);
  return patients.flatMap(p=>(p.payments||[]).map((m,index)=>{
    const received=roundToCents(dispersionNumber(m.amountReceived??m.amount,0)+(m.paymentType==='commission_upfront'&&m.amountReceived===undefined?dispersionNumber(m.unappliedAmount,0):0));
    const unapplied=roundToCents(dispersionNumber(m.unappliedAmount??m.excessAmount,0));
    const copy=JSON.parse(JSON.stringify(m)); delete copy.undoChanges;
    return {...copy,patientId:p.id,receiptId:m.receiptId||'legacy-'+p.id+'-'+index,amountReceived:received,totalApplied:roundToCents(dispersionNumber(m.totalApplied,received-unapplied)),unappliedAmount:unapplied,actor:m.actor||m.appliedBy||'No registrado',allocations:copy.allocations||[],integrityStatus:m.receiptId?'recorded':'legacy_unverified'};
  }));
}
// Financial demo cut only. Real timestamps and session/permission expiry always use Date.
function dispersionDemoCut(){
  try{const cut=JSON.parse(sessionStorage.getItem('pulzzo.financialDemoCut.v1')||'null');return cut&&session&&cut.sessionId===session.sessionId&&can('settings')&&/^\d{4}-\d{2}-\d{2}$/.test(cut.date)?cut.date:'';}catch(error){return '';}
}
function dispersionSetDemoCut(date){
  servicingOfficeRequire('settings');servicingOfficeAssertCurrent();
  const real=dispersionBusinessDateMX(new Date());
  if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date+'T12:00:00Z').toISOString().slice(0,10)!==date||date<real))throw Error('El corte demo debe ser una fecha válida desde hoy.');
  sessionStorage.setItem('pulzzo.financialDemoCut.v1',JSON.stringify({date,sessionId:session.sessionId}));
  return date||real;
}
function dispersionBusinessDateMX(value){
  if(arguments.length===0){const cut=dispersionDemoCut();if(cut)return cut;value=new Date();}

  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(value);
  const get=type=>parts.find(part=>part.type===type)?.value||'';
  return `${get('year')}-${get('month')}-${get('day')}`;
}
function dispersionBeginReceipt(p,amount,date,reference,method,options={}){
  if(!requireCapability(options.reversal?'reversePayments':'registerPayments'))return null;
  if(options.preview&&(options.extension||(db.patients||[]).includes(p)))return null;
  if(!options.preview&&!(db.patients||[]).includes(p))return null;
  if(options.extension){const authorization=dispersionCurrentExtensionAuthorization(p,options.extensionRowId,options.extensionDays);if(!authorization||authorization.id!==options.extensionAuthorizationId){toast('No hay una autorización vigente de Admin para este pago de prórroga.');return null;}}
  const notify=message=>{if(typeof options.onError==='function')options.onError(message);if(!options.preview&&!options.quiet)toast(message);};
  if(!options.reversal&&normalizeFinancialBreakdown(p).financialTermsReviewPending){notify(openingFeeTaxNotice(p));return null;}
  if(!Number.isFinite(Number(amount))||!Number.isSafeInteger(Math.round(Number(amount)*100))||Number(amount)<=0||Math.abs(Number(amount)-roundToCents(amount))>0.0000001||!/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))||dispersionDateOnly(date)!==date||!String(reference||'').trim()||!String(method||'').trim()){notify('Captura monto recibido con máximo dos decimales, fecha válida, método y referencia real del pago.');return null;}
  const businessDate=dispersionBusinessDateMX();
  const retrospectiveReason=String(options.retrospectiveReason||'').trim();
  if(date>businessDate){notify('No es posible registrar pagos con fecha futura. Usa la fecha real de recepción en Ciudad de México.');return null;}
  if(date<businessDate&&!can('settings')){notify('El registro retroactivo requiere autorización de administrador.');return null;}
  if(date<businessDate&&!retrospectiveReason){notify('Captura el motivo del registro retroactivo.');return null;}
  const ledger=p.payments||[];
  const laterReceipt=ledger.find(m=>m.paymentType!=='reversal'&&!ledger.some(r=>r.reversalOf&&r.reversalOf===m.receiptId)&&String(m.effectiveDate||m.date||'')>date);
  if(laterReceipt){notify('Existe una operación posterior ya registrada. No se puede insertar este pago sin reconstruir la secuencia: revisa o revierte las operaciones posteriores antes de capturarlo.');return null;}
  if((db.patients||[]).some(credit=>(credit.payments||[]).some(m=>String(m.reference||'').trim().toLowerCase()===String(reference).trim().toLowerCase()&&m.paymentType!=='reversal'&&!(credit.payments||[]).some(r=>r.reversalOf&&r.reversalOf===m.receiptId)))){notify('Esta referencia ya tiene un recibo registrado. Revisa el historial antes de aplicar otro pago.');return null;}
  try{if(localStorage.getItem(DEMO_STORAGE_KEY)!==dispersionLedgerStorageVersion){notify('Los datos cambiaron en otra pestaña. Recarga antes de registrar el pago.');return null;}}
  catch(error){notify('No se pudo verificar el almacenamiento. El pago no se aplicó.');return null;}
  const transaction={extensionAuthorizationId:options.extension?options.extensionAuthorizationId:null,actorId:staffActor().actorId,actorName:session.name,sessionId:session.sessionId,preview:!!options.preview,quiet:!!options.quiet,onError:options.onError,patient:p,before:JSON.parse(JSON.stringify(p)),dbBefore:JSON.stringify(db),storageBefore:dispersionLedgerStorageVersion,receiptId:dispersionReceiptId(),amount:roundToCents(amount),date,reference:String(reference).trim(),method,recordedAt:new Date().toISOString(),retrospective:date<businessDate,retrospectiveReason:date<businessDate?retrospectiveReason:''};
  const rollbackToken=options.preview?null:dispersionCaptureRollback(p,options.reversal?'reversePayments':'registerPayments');if(!options.preview&&!rollbackToken)return null;
  const fields={...transaction};delete fields.patient;delete fields.onError;dispersionReceiptTransactions.set(transaction,{patient:p,fields:JSON.parse(JSON.stringify(fields)),onError:transaction.onError,rollbackToken});return transaction;
}
function dispersionRollbackReceipt(token){
  const transaction=token&&dispersionReceiptTransactions.get(token);
  if(transaction){dispersionReceiptTransactions.delete(token);token=transaction.rollbackToken;}
  const snapshot=token&&dispersionRollbackSnapshots.get(token);
  if(!snapshot)return false;
  dispersionRollbackSnapshots.delete(token);
  // Never adopt caller-owned snapshots or roll an older ticket over a later commit.
  if(snapshot.storageBefore!==dispersionLedgerStorageVersion)return false;
  const restored=JSON.parse(snapshot.dbBefore),patient=snapshot.patient;
  Object.keys(patient).forEach(key=>delete patient[key]);Object.assign(patient,JSON.parse(JSON.stringify(snapshot.before)));
  restored.patients=restored.patients.map(item=>item.id===patient.id?patient:item);db=restored;return true;
}
function dispersionReceiptRecordChangesAllowed(tx,m){
  const p=tx.patient,before=tx.before;
  if(!['ordinary','advance_installment','capital_prepay','commission_upfront','early_settlement'].includes(m.paymentType))return false;
  if(!staffChangesOnly(before,p,['paymentSchedule','payments','timeline','application','offer','paymentCalendarSignature']))return false;
  const appFields=['paymentCalendarSignature'],offerFields=['paymentCalendarSignature'];
  if(m.paymentType==='commission_upfront'){appFields.push('openingFeeUpfrontPaid','openingFeeUpfrontPaidAmount');offerFields.push('openingFeeUpfrontPaid','openingFeeUpfrontPaidAmount');}
  if(m.paymentType==='early_settlement')appFields.push('financialStatus','creditStatus','earlySettlementApplied','earlySettlementAppliedAt','earlySettlementSummary');
  if(!staffChangesOnly(before.application||{},p.application||{},appFields)||!staffChangesOnly(before.offer||{},p.offer||{},offerFields))return false;
  const signature=dispersionTerms(before).paymentCalendarSignature;
  if([[before,p],[before.application,p.application],[before.offer,p.offer]].some(([old,current])=>old?.paymentCalendarSignature!==current?.paymentCalendarSignature&&current?.paymentCalendarSignature!==signature))return false;
  if(dispersionExtensionCanonical((p.payments||[]).slice(0,-1))!==dispersionExtensionCanonical(before.payments||[]))return false;
  const oldDb=JSON.parse(tx.dbBefore);
  if(tx.preview)return dispersionExtensionCanonical(p.timeline||[])===dispersionExtensionCanonical(before.timeline||[])&&dispersionExtensionCanonical(db)===dispersionExtensionCanonical(oldDb);
  if((p.timeline||[]).length!==(before.timeline||[]).length+1||p.timeline[0].actorId!==tx.actorId||dispersionExtensionCanonical(p.timeline.slice(1))!==dispersionExtensionCanonical(before.timeline||[]))return false;
  if(!staffChangesOnly(oldDb,db,['patients','audit'])||db.patients.length!==oldDb.patients.length||db.patients.some((patient,index)=>patient.id!==oldDb.patients[index].id||patient.id!==p.id&&dispersionExtensionCanonical(patient)!==dispersionExtensionCanonical(oldDb.patients[index])))return false;
  return (db.audit||[]).length===(oldDb.audit||[]).length+1&&dispersionExtensionCanonical(db.audit.slice(1))===dispersionExtensionCanonical(oldDb.audit||[])&&dispersionExtensionCanonical(db.audit[0])===dispersionExtensionCanonical(p.timeline[0]);
}
function dispersionCommitReceipt(tx){
  const ticket=tx&&dispersionReceiptTransactions.get(tx);
  if(!ticket){toast('El recibo no tiene una transacción vigente emitida por el servicio.');return false;}
  dispersionReceiptTransactions.delete(tx);
  const supplied={...tx};delete supplied.patient;delete supplied.onError;
  const intact=tx.patient===ticket.patient&&dispersionExtensionCanonical(supplied)===dispersionExtensionCanonical(ticket.fields);
  tx={...JSON.parse(JSON.stringify(ticket.fields)),patient:ticket.patient,onError:ticket.onError};
  const p=tx.patient,m=p.payments?.[p.payments.length-1];
  try{
    if(!intact)throw new Error('Receipt transaction changed');
    if(!can('registerPayments')||staffActor().actorId!==tx.actorId||session?.sessionId!==tx.sessionId)throw new Error('Staff authorization changed');
    if(!m||p.payments.length!==(tx.before.payments||[]).length+1)throw new Error('Missing receipt');
    if(!!tx.extensionAuthorizationId!==(m.paymentType==='extension'))throw new Error('Receipt extension binding changed');
    if(dispersionExtensionCanonical(p.extensionAuthorizations||[])!==dispersionExtensionCanonical(tx.before.extensionAuthorizations||[])||dispersionExtensionCanonical(p.extensionAuthorizationUses||[])!==dispersionExtensionCanonical(tx.before.extensionAuthorizationUses||[]))throw new Error('Extension approval history changed');
    if(m.paymentType!=='extension'){
      if(!dispersionReceiptRecordChangesAllowed(tx,m))throw new Error('Receipt changed unrelated records or terms');
      const priorRows=dispersionBuildSchedule(JSON.parse(JSON.stringify(tx.before)));
      if((p.paymentSchedule||[]).some(row=>{const old=priorRows.find(item=>item.id===row.id);if(!old)return true;const date=item=>dispersionDateOnly(item.currentDueDate||item.dueDate||item.scheduledDate);return date(row)!==date(old)||['dueDate','currentDueDate','scheduledDate'].some(key=>row[key]&&dispersionDateOnly(row[key])!==dispersionDateOnly(old[key]||old.dueDate||old.scheduledDate||old.currentDueDate))||['extensionStatus','extensionDays','extensionAppliedAt','extensionOriginalDueDate','shiftedByExtension','shiftedByExtensionSource'].some(key=>dispersionExtensionCanonical(row[key])!==dispersionExtensionCanonical(old[key]));}))throw new Error('An ordinary receipt cannot change payment dates or apply extension terms');
    }
    if(localStorage.getItem(DEMO_STORAGE_KEY)!==tx.storageBefore)throw new Error('Concurrent state change');
    const extensionAuthorization=m.paymentType==='extension'?dispersionValidateExtensionReceipt(tx,m):null;
    if(m.paymentType==='extension'&&!extensionAuthorization)throw new Error('Extension authorization is missing or stale');
    const unapplied=roundToCents(dispersionNumber(m.unappliedAmount??m.excessAmount,0));
    const applied=roundToCents(dispersionNumber(m.totalApplied,tx.amount-unapplied));
    if(applied<=0||unapplied<0||Math.abs(tx.amount-applied-unapplied)>0.011)throw new Error('Receipt does not reconcile');
    Object.assign(m,{receiptId:tx.receiptId,amountReceived:tx.amount,totalApplied:applied,unappliedAmount:unapplied,reference:tx.reference,...staffActor(),actor:session?.email||session?.name,effectiveDate:tx.date,recordedAt:tx.recordedAt,retrospective:tx.retrospective,retrospectiveReason:tx.retrospectiveReason,retrospectiveAuthorizedBy:tx.retrospective?(session?.email||session?.name):'',reconciliationStatus:m.reconciliationStatus||'Registrado',allocations:[]});
    for(const row of p.paymentSchedule||[]){
      const old=(tx.before.paymentSchedule||[]).find(x=>x.id===row.id)||{};
      for(const d of dispersionConceptDefs()){
        const amount=roundToCents(dispersionNumber(row[d.paid],0)-dispersionNumber(old[d.paid],0));
        if(amount>0)m.allocations.push({rowId:row.id,concept:d.key,amount});
      }
    }
    if(m.paymentType==='extension')m.allocations=[['interes',m.interestCovered],['ivaInteres',m.ivaInterestCovered],['moratorio',m.moratoryCovered],['ivaMoratorio',m.ivaMoratoryCovered],['extensionFee',m.extensionFee],['extensionFeeVat',m.extensionFeeVat]].filter(x=>x[1]>0).map(([concept,amount])=>({rowId:m.rowId,concept,amount}));
    if(m.paymentType==='capital_prepay'&&m.appliedToCapital>0)m.allocations.push({concept:'capital_prepay',amount:roundToCents(m.appliedToCapital)});
    if(m.paymentType==='commission_upfront'){
      // Reconcile cumulative tax against actual active receipts, including older
      // independently-rounded partials. Earlier allocations are never rewritten.
      const allocation=dispersionUpfrontTaxAllocation(tx.before,applied,dispersionTerms(p));
      if(allocation.error)throw new Error(allocation.error);
      const tax=allocation.tax;
      m.openingFeeTaxRoundingAdjustment=allocation.roundingAdjustment;
      m.allocations=[{concept:'commission_upfront',amount:roundToCents(applied-tax)},...(tax>0?[{concept:'commission_upfront_iva',amount:tax}]:[])];
    }
    if(m.paymentType==='early_settlement')m.allocations=[['capital',m.capitalSettled],['interes',m.interestSettled],['ivaInteres',m.ivaInterestSettled],['moratorio',m.moratorySettled],['ivaMoratorio',m.ivaMoratorySettled],['commission',m.commissionsSettled],['moratorioSinInteres',m.moratoryNonInterestSettled],['ordinarioSinInteres',m.ordinaryNonInterestSettled]].filter(x=>x[1]>0).map(([concept,amount])=>({concept,amount:roundToCents(amount)}));
    if(Math.abs(roundToCents(m.allocations.reduce((sum,a)=>sum+a.amount,0))-applied)>0.001)throw new Error('Allocations do not reconcile');
    if(tx.preview)return true; // A cloned-credit quote uses the same allocation checks, never storage or audit.
    if(extensionAuthorization)p.extensionAuthorizationUses=[...(p.extensionAuthorizationUses||[]),{authorizationId:extensionAuthorization.id,receiptId:tx.receiptId,actorId:staffActor().actorId,actorName:session.name,at:tx.recordedAt}];
    if(p.application)delete p.application.earlySettlementSimulation; delete p.earlySettlementSimulation;
    m.undoChanges=['paymentSchedule','application','offer','paymentCalendarSignature'].filter(k=>JSON.stringify(tx.before[k])!==JSON.stringify(p[k])).map(key=>({key,before:tx.before[key],after:JSON.parse(JSON.stringify(p[key]??null))}));
    db.__version=DEMO_VERSION;
    const serialized=JSON.stringify(db);
    localStorage.setItem(DEMO_STORAGE_KEY,serialized);
    dispersionLedgerStorageVersion=serialized;dispersionRollbackSnapshots.delete(ticket.rollbackToken);
    return true;
  }catch(error){
    const message='No se guardó el pago. No se modificaron saldos; revisa almacenamiento o recarga si otra pestaña cambió los datos.';
    if(typeof tx.onError==='function')tx.onError(message);
    if(tx.preview)return false;
    dispersionRollbackReceipt(ticket.rollbackToken);if(!tx.quiet)toast(message);return false;
  }
}
function dispersionOpenReceiptReversal(patientId,receiptId){
  if(!requireCapability('reversePayments'))return false;
  const p=db.patients.find(x=>x.id===patientId),receipt=p?.payments?.find(x=>x.receiptId===receiptId);
  if(!receipt)return false;
  modal(`<div class="modal-head"><div><h3>Reversa contable de recibo</h3><p>${escapeHtml(receiptId)} · ${escapeHtml(receipt.reference)} · ${fmtMoney(receipt.amountReceived)}</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body"><p>La reversa conserva el recibo original y registra un movimiento vinculado. No devuelve dinero. Solo está disponible para el último recibo vigente sin cambios posteriores en el crédito.</p><label class="field"><label>Motivo obligatorio</label><textarea id="receiptReversalReason" maxlength="1000" placeholder="Explica la corrección contable"></textarea></label></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" onclick="if(dispersionReverseReceipt('${escapeAttr(patientId)}','${escapeAttr(receiptId)}',document.getElementById('receiptReversalReason').value))closeModal()">Confirmar reversa contable</button></div>`);
  return true;
}
function dispersionReceiptStateEquivalent(key,current,recorded){
  // Aging a schedule is a read-time projection, not a financial mutation. Keep
  // every amount, allocation, due date and closed/adjusted state in the guard.
  const comparable=value=>{
    if(value===undefined||value===null)return null;
    if(Array.isArray(value))return value.map(comparable);
    if(typeof value!=='object')return value;
    return Object.fromEntries(Object.keys(value).sort().map(k=>[k,comparable(value[k])]));
  };
  const schedule=value=>Array.isArray(value)?value.map(row=>{
    const copy={...row};delete copy.dpd;
    if(['Pendiente','Parcial','Parcial anticipado','Prórroga activa','Programado','Vencido'].includes(copy.status))copy.status='open';
    return copy;
  }):value;
  return JSON.stringify(comparable(key==='paymentSchedule'?schedule(current):current))===JSON.stringify(comparable(key==='paymentSchedule'?schedule(recorded):recorded));
}
function dispersionReverseReceipt(patientId,receiptId,reason){
  if(!requireCapability('reversePayments'))return false;
  const p=db.patients.find(x=>x.id===patientId),m=p?.payments?.find(x=>x.receiptId===receiptId);
  if(!m||!m.undoChanges||m.paymentType==='reversal'||!String(reason||'').trim()){toast('Selecciona un recibo verificable e indica el motivo de reversa.');return false;}
  const active=(p.payments||[]).filter(x=>x.paymentType!=='reversal'&&!p.payments.some(r=>r.reversalOf===x.receiptId));
  if(active[active.length-1]!==m||p.payments.some(x=>x.reversalOf===receiptId)){toast('Solo puede revertirse el último recibo vigente, una vez.');return false;}
  if(m.undoChanges.some(c=>!dispersionReceiptStateEquivalent(c.key,p[c.key],c.after))){toast('El crédito cambió después del recibo. Requiere conciliación antes de revertir.');return false;}
  if(typeof confirm!=='function'||!confirm('¿Confirmas la reversa contable? Conserva el recibo original y no realiza devolución de dinero.'))return false;
  const tx=dispersionBeginReceipt(p,m.amountReceived,dispersionDateOnly(new Date()),'REV-'+receiptId,'Reversa contable',{reversal:true}); if(!tx)return false;
  for(const c of m.undoChanges){if(c.before===undefined)delete p[c.key];else p[c.key]=JSON.parse(JSON.stringify(c.before));}
  p.payments.push({...staffActor(),receiptId:tx.receiptId,paymentType:'reversal',reversalOf:receiptId,reason:String(reason).trim(),date:tx.date,reference:tx.reference,method:tx.method,amountReceived:-m.amountReceived,totalApplied:-m.totalApplied,unappliedAmount:-m.unappliedAmount,actor:session.email,createdAt:new Date().toISOString(),allocations:(m.allocations||[]).map(a=>({...a,amount:-a.amount}))});
  dispersionReceiptEvent(p,'Reversa contable de recibo',receiptId+' · '+String(reason).trim()+' · Sin devolución de dinero');
  try{if(localStorage.getItem(DEMO_STORAGE_KEY)!==tx.storageBefore)throw new Error('Concurrent state change');const serialized=JSON.stringify(db);localStorage.setItem(DEMO_STORAGE_KEY,serialized);dispersionLedgerStorageVersion=serialized;}
  catch(error){dispersionRollbackReceipt(tx);toast('No se guardó la reversa. No se modificaron saldos.');return false;}
  const completed=dispersionReceiptTransactions.get(tx);if(completed)dispersionRollbackSnapshots.delete(completed.rollbackToken);dispersionReceiptTransactions.delete(tx);
  patientTab='dispersion';renderPatientDetail();toast('Reversa contable registrada. No se devolvió dinero.');return true;
}

function dispersionConceptDefs(){
  return [
    {key:'interes',total:'interest',paid:'interestPaid',pending:'interestPending',label:'Interés ordinario'},
    {key:'ivaInteres',total:'interestIva',paid:'ivaInteresPaid',pending:'ivaInteresPending',label:'IVA interés'},
    {key:'moratorio',total:'moratory',paid:'moratoryPaid',pending:'moratoryPending',label:'Interés Mora'},
    {key:'ivaMoratorio',total:'moratoryIva',paid:'ivaMoratorioPaid',pending:'ivaMoratorioPending',label:'IVA Mora'},
    {key:'commission',total:'commission',paid:'commissionPaid',pending:'commissionPending',label:'Comisiones'},
    {key:'moratorioSinInteres',total:'moratoryNonInterest',paid:'moratoryNonInterestPaid',pending:'moratoryNonInterestPending',label:'Moratorios sin intereses'},
    {key:'ordinarioSinInteres',total:'ordinaryNonInterest',paid:'ordinaryNonInterestPaid',pending:'ordinaryNonInterestPending',label:'Ordinarios sin intereses'},
    {key:'capital',total:'capital',paid:'capitalPaid',pending:'capitalPending',label:'Capital'}
  ];
}
function dispersionHydrateConcepts(row,old={}){
  const defs=dispersionConceptDefs();
  let legacyPaid=0;
  const hasConceptPaid=defs.some(d=>dispersionNumber(old[d.paid],0)>0);
  if(!hasConceptPaid)legacyPaid=dispersionNumber(old.paidAmount,0);
  defs.forEach(d=>{
    const total=dispersionNumber(row[d.total],0);
    let paid=dispersionNumber(old[d.paid],0);
    if(legacyPaid>0){const applied=Math.min(legacyPaid,total);paid+=applied;legacyPaid-=applied;}
    row[d.paid]=Math.min(paid,total);
    row[d.pending]=Math.max(total-row[d.paid],0);
  });
  row.paidAmount=defs.reduce((sum,d)=>sum+dispersionNumber(row[d.paid],0),0);
  row.pendingAmount=defs.reduce((sum,d)=>sum+dispersionNumber(row[d.pending],0),0);
  return row;
}
function dispersionApplyAmountToConcepts(row,amount,date,reference,method){
  let remaining=amount, appliedTotal=0;
  dispersionConceptDefs().forEach(d=>{
    if(remaining<=0)return;
    const total=dispersionNumber(row[d.total],0);
    const paid=dispersionNumber(row[d.paid],0);
    const pending=roundToCents(Math.max(total-paid,0));
    if(pending<=0)return;
    const applied=roundToCents(Math.min(remaining,pending));
    row[d.paid]=roundToCents(paid+applied);
    row[d.pending]=roundToCents(Math.max(total-row[d.paid],0));
    remaining=roundToCents(remaining-applied);
    appliedTotal=roundToCents(appliedTotal+applied);
  });
  row.paidAmount=roundToCents(dispersionConceptDefs().reduce((sum,d)=>sum+dispersionNumber(row[d.paid],0),0));
  row.pendingAmount=roundToCents(dispersionConceptDefs().reduce((sum,d)=>sum+dispersionNumber(row[d.pending],0),0));
  if(appliedTotal>0){row.paymentDate=date;row.reference=reference;row.method=method;}
  row.status=row.pendingAmount<=0?'Pagado':dispersionDaysPastDue(row.currentDueDate||row.dueDate)>0?'Vencido':(row.paidAmount>0?'Parcial':row.status);
  return {applied:appliedTotal,remaining};
}
function dispersionConceptDetailHtml(row){
  return dispersionConceptDefs().map(d=>`<div class="concept-row"><span>${d.label}</span><b>${fmtMoney(row[d.total]||0)}</b><b>${fmtMoney(row[d.paid]||0)}</b><b>${fmtMoney(row[d.pending]||0)}</b></div>`).join('');
}
function applyFinancialBreakdownToPatient(p){
  if(!p)return p;
  const a=p.application||(p.application={});
  const o=p.offer||(p.offer={});
  const b=normalizeFinancialBreakdown(p);
  o.procedureAmount=b.procedureAmount;
  a.procedureAmount=b.procedureAmount;
  o.patientProcedureAmount=b.patientProcedureAmount;
  a.patientProcedureAmount=b.patientProcedureAmount;
  o.providerBaseAmount=b.providerBaseAmount;
  a.providerBaseAmount=b.providerBaseAmount;
  o.providerExtraAmount=b.providerExtraAmount;
  a.providerExtraAmount=b.providerExtraAmount;
  o.commercialSpread=b.commercialSpread;
  a.commercialSpread=b.commercialSpread;
  o.pulzzoCommercialFee=b.pulzzoCommercialFee;
  a.pulzzoCommercialFee=b.pulzzoCommercialFee;
  for(const key of ['openingFeeBaseAmount','openingFeeIvaAmount','openingFeeTaxVersion','openingFeeTaxReviewPending']){o[key]=b[key];a[key]=b[key];}
  o.openingFeeRate=b.openingFeeRate;
  a.openingFeeRate=b.openingFeeRate;
  o.openingFee=Number((b.openingFeeRate*100).toFixed(2));
  o.openingFeeAmount=roundToCents(b.openingFeeAmount);
  a.openingFeeAmount=roundToCents(b.openingFeeAmount);
  o.openingFeeMode=b.openingFeeMode;
  a.openingFeeMode=b.openingFeeMode;
  o.upfrontOpeningFeeDue=roundToCents(b.upfrontOpeningFeeDue||0);
  a.upfrontOpeningFeeDue=roundToCents(b.upfrontOpeningFeeDue||0);
  if(b.openingFeeMode!=='upfront'){o.openingFeeUpfrontPaid=false; a.openingFeeUpfrontPaid=false;}
  o.totalFinancedAmount=roundToCents(b.totalFinancedAmount);
  a.totalFinancedAmount=roundToCents(b.totalFinancedAmount);
  o.approvedAmount=roundToCents(b.totalFinancedAmount);
  a.approvedAmount=roundToCents(b.totalFinancedAmount);
  o.amountToDisperse=roundToCents(b.amountToDisperse);
  a.amountToDisperse=roundToCents(b.amountToDisperse);
  a.requestedAmount=roundToCents(b.patientProcedureAmount);
  a.procedureCost=roundToCents(b.patientProcedureAmount);
  if(Array.isArray(a.providerDispersions)&&a.providerDispersions.length===1)a.providerDispersions[0].amount=roundToCents(b.amountToDisperse);
  if(Array.isArray(o.providerDispersions)&&o.providerDispersions.length===1)o.providerDispersions[0].amount=roundToCents(b.amountToDisperse);
  const interestBase=normalizeInterestCalculationBase(p);
  o.interestCalculationBase=interestBase;
  a.interestCalculationBase=interestBase;
  const annual=normalizeOrdinaryAnnualRate(p);
  o.ordinaryAnnualRate=annual;
  a.ordinaryAnnualRate=annual;
  if(typeof configStampProductRules==='function')configStampProductRules(p);
  if(!o.annualInterestRate)o.annualInterestRate=Number((annual*100).toFixed(2));
  if(!a.annualInterestRate)a.annualInterestRate=Number((annual*100).toFixed(2));
  const payCfg=dispersionNormalizePaymentConfig(p);
  const termMonths=Math.max(1,Math.round(dispersionNumber(pickFirst(o.termMonths,a.termMonths,o.term,a.term),24)));
  const totalPeriods=payCfg.paymentFrequency==='biweekly'?termMonths*2:termMonths;
  if(b.totalFinancedAmount&&totalPeriods&&interestBase==='global'){
    const periodInterest=roundToCents(b.totalFinancedAmount*dispersionPeriodRate(annual,dispersionPeriodsPerYearForFrequency({paymentFrequency:payCfg.paymentFrequency}),dispersionInterestRateType(p)));
    const periodIva=roundToCents(periodInterest*dispersionInterestIvaRate('',p));
    const periodCapital=roundToCents(b.totalFinancedAmount/totalPeriods);
    const periodPayment=roundToCents(periodCapital+periodInterest+periodIva);
    const monthlyEquivalent=roundToCents(payCfg.paymentFrequency==='biweekly'?periodPayment*2:periodPayment);
    o.monthlyPayment=monthlyEquivalent;
    a.monthlyPayment=monthlyEquivalent;
    o.paymentAmountPerPeriod=payCfg.paymentFrequency==='biweekly'?periodPayment:monthlyEquivalent;
    a.paymentAmountPerPeriod=o.paymentAmountPerPeriod;
  }
  return p;
}
function seedFinancedCommissionDemos(){
  const configs={
    'APP-PUL-1004':{procedureAmount:110000,providerBaseAmount:100000,providerExtraAmount:0,monthlyPayment:11550,providerDispersions:[{id:'prov-1',provider:'Dr. Roberto Salinas',concept:'Blefaroplastia',amount:100000,status:'Bloqueada'}]},
    'APP-PUL-1012':{procedureAmount:115000,monthlyPayment:7284,providerDispersions:[{id:'prov-1',provider:'Dra. Laura Méndez',concept:'Rinoplastia',amount:80000,status:'Lista para liberar'},{id:'prov-2',provider:'Dra. Laura Méndez',concept:'Blefaroplastia',amount:35000,status:'Lista para liberar'}]},
    'APP-PUL-1013':{procedureAmount:123000,monthlyPayment:7791,providerDispersions:[{id:'prov-1',provider:'Dr. Mateo Ríos Demo',concept:'Abdominoplastia',amount:80000,status:'Lista para liberar'},{id:'prov-2',provider:'Clínica Pulzzo Reforma',concept:'Quirófano / clínica',amount:25000,status:'Lista para liberar'},{id:'prov-3',provider:'Hospital Pulzzo Satélite',concept:'Anestesia y hospitalización',amount:18000,status:'Lista para liberar'}]},
    'APP-PUL-1014':{procedureAmount:82000,monthlyPayment:5194,providerDispersions:[{id:'prov-1',provider:'Dr. Roberto Salinas',concept:'Lipoescultura',amount:70000,status:'Lista para liberar'},{id:'prov-2',provider:'Clínica Pulzzo Reforma',concept:'Postoperatorio',amount:12000,status:'Lista para liberar'}]},
    'APP-PUL-1015':{procedureAmount:84000,monthlyPayment:5949,providerDispersions:[{id:'prov-1',provider:'Dra. Laura Méndez',concept:'Rinoplastia',amount:84000,status:'Lista para liberar'}]}
  };
  (db?.patients||[]).forEach(p=>{
    const cfg=configs[p.id];
    if(cfg){
      const a=p.application||(p.application={});
      const o=p.offer||(p.offer={});
      if(p.id==='APP-PUL-1004'){a.procedureCosts={'Blefaroplastia':cfg.procedureAmount};a.procedureProviders=[{procedure:'Blefaroplastia',provider:'Dr. Roberto Salinas',phone:a.doctorWhatsApp,cost:cfg.procedureAmount,useMainProvider:true}];a.amount=cfg.procedureAmount;}
      a.procedureAmount=cfg.procedureAmount; a.patientProcedureAmount=cfg.procedureAmount; a.procedureCost=cfg.procedureAmount; a.requestedAmount=cfg.procedureAmount;
      o.procedureAmount=cfg.procedureAmount; o.patientProcedureAmount=cfg.procedureAmount; o.procedureCost=cfg.procedureAmount;
      a.providerBaseAmount=cfg.providerBaseAmount||cfg.procedureAmount; o.providerBaseAmount=a.providerBaseAmount;
      a.providerExtraAmount=cfg.providerExtraAmount||0; o.providerExtraAmount=a.providerExtraAmount;
      a.openingFeeRate=0.05; o.openingFeeRate=0.05; o.openingFee=5;
      a.openingFeeAmount=Math.round(cfg.procedureAmount*0.05); o.openingFeeAmount=Math.round(cfg.procedureAmount*0.05);
      a.openingFeeMode=a.openingFeeMode||o.openingFeeMode||'upfront'; o.openingFeeMode=a.openingFeeMode;
      const seededTotal=a.openingFeeMode==='financed'?Math.round(cfg.procedureAmount*1.05):Math.round(cfg.procedureAmount);
      a.totalFinancedAmount=seededTotal; o.totalFinancedAmount=seededTotal; o.approvedAmount=seededTotal; a.approvedAmount=seededTotal;
      a.amountToDisperse=(cfg.providerBaseAmount||cfg.procedureAmount)+(cfg.providerExtraAmount||0); o.amountToDisperse=a.amountToDisperse;
      a.interestCalculationBase='global'; o.interestCalculationBase='global';
      a.ordinaryAnnualRate=0.60; o.ordinaryAnnualRate=0.60;
      a.annualInterestRate=60; o.annualInterestRate=60;
      o.monthlyPayment=cfg.monthlyPayment; a.monthlyPayment=cfg.monthlyPayment;
      const payDemo={
        'APP-PUL-1004':{paymentFrequency:'monthly',paymentDayOption:'12',paymentDays:[12]},
        'APP-PUL-1012':{paymentFrequency:'monthly',paymentDayOption:'last_day',paymentDays:['last_day']},
        'APP-PUL-1013':{paymentFrequency:'biweekly',paymentDayOption:'5_20',paymentDays:[5,20]},
        'APP-PUL-1014':{paymentFrequency:'biweekly',paymentDayOption:'15_last_day',paymentDays:[15,'last_day']},
        'APP-PUL-1015':{paymentFrequency:'biweekly',paymentDayOption:'15_last_day',paymentDays:[15,'last_day']}
      }[p.id]||{paymentFrequency:'monthly',paymentDayOption:'15',paymentDays:[15]};
      a.paymentFrequency=payDemo.paymentFrequency; o.paymentFrequency=payDemo.paymentFrequency;
      a.paymentDayOption=payDemo.paymentDayOption; o.paymentDayOption=payDemo.paymentDayOption;
      a.paymentDays=payDemo.paymentDays; o.paymentDays=payDemo.paymentDays;
      a.paymentCalendarType=paymentCalendarTypeFromConfig(payDemo.paymentFrequency,payDemo.paymentDayOption); o.paymentCalendarType=a.paymentCalendarType;
      a.providerDispersions=cfg.providerDispersions.map(x=>({...x}));
      o.providerDispersions=cfg.providerDispersions.map(({status,...x})=>({...x}));
    }
    applyFinancialBreakdownToPatient(p);
  });
}
function dispersionDateOnly(date){
  return toLocalISODate(date);
}
function dispersionAddMonths(date,months){
  const d=parseLocalDate(date);
  if(!d)return getTodayLocalMX();
  const day=d.getDate();
  d.setMonth(d.getMonth()+months);
  if(d.getDate()!==day)d.setDate(0);
  return d;
}
function dispersionNextPreferredDate(baseDate,preferredDay,offset=0){
  const base=parseLocalDate(baseDate)||getTodayLocalMX();
  const day=Math.min(Math.max(Number(preferredDay)||base.getDate()||15,1),28);
  let d=new Date(base.getFullYear(),base.getMonth(),day);
  if(d<=base)d=new Date(base.getFullYear(),base.getMonth()+1,day);
  if(offset)d=dispersionAddMonths(d,offset);
  return dispersionDateOnly(d);
}
function dispersionDaysPastDue(dateStr){
  const due=parseLocalDate(dateStr);
  if(!due)return 0;
  const today=getTodayLocalMX();
  const diff=Math.floor((today-due)/86400000);
  return diff>0?diff:0;
}
function dispersionStatusClass(status){
  const s=String(status||'').toLowerCase();
  if(s.includes('liquidado anticipadamente')||s.includes('pagado')||s.includes('cubierto')||s.includes('activa')||s.includes('dispersada')||s.includes('reducida por prepago'))return 'pill-green';
  if(s.includes('vencido')||s.includes('error'))return 'pill-red';
  if(s.includes('parcial')||s.includes('pendiente')||s.includes('lista')||s.includes('preliminar')||s.includes('ajustada por prepago'))return 'pill-amber';
  if(s.includes('cancelada por liquidación')||s.includes('bloqueado')||s.includes('programado'))return 'pill-gray';
  return 'pill-aqua';
}
function dispersionPill(status){return `<span class="pill ${dispersionStatusClass(status)}">${escapeHtml(String(status||'Pendiente'))}</span>`;}

function dispersionToggleAmortizationDetail(rowId){
  const key=String(rowId||'');
  if(!key)return;
  dispersionExpandedRows[key]=!dispersionExpandedRows[key];
  renderPatientDetail();
}
function dispersionDetailValue(value,emptyLabel='No registrado'){
  if(value===0)return '0';
  if(value===false)return 'No';
  if(value===true)return 'Sí';
  if(value===null||value===undefined)return emptyLabel;
  const text=String(value).trim();
  return text?text:emptyLabel;
}

function dispersionFinancedCommissionDetailHtml(row){
  const financedAmount=dispersionNumber(row.financedAmount||row.totalFinancedAmount||row.interestBase,0);
  const procedureAmount=dispersionNumber(row.procedureAmount,0);
  const feeAmount=dispersionNumber(row.openingFeeAmount,0);
  const mode=row.openingFeeMode||'upfront';
  if(mode==='financed'&&financedAmount>0&&feeAmount>0){
    const capital=dispersionNumber(row.capital,0);
    const procedureShare=roundToCents(capital*(procedureAmount/financedAmount));
    const feeShare=roundToCents(capital-procedureShare);
    return `<div class="amortization-expanded-note">Comisión financiada incluida en el saldo: capital procedimiento ${fmtMoney(procedureShare)} · comisión financiada amortizada ${fmtMoney(feeShare)} · capital total ${fmtMoney(capital)}</div>`;
  }
  if(mode==='upfront')return `<div class="amortization-expanded-note">Comisión por apertura upfront: no forma parte del saldo financiado ni reduce capital al pagarse.</div>`;
  return '';
}

function dispersionAmortizationExpandedRowHtml(row,isInitial){
  const paid=dispersionNumber(row.paidAmount,0);
  const pending=dispersionNumber(row.pendingAmount,Math.max(dispersionNumber(row.totalPayment,0)-paid,0));
  const dpd=dispersionNumber(row.dpd,dispersionDaysPastDue(row.currentDueDate||row.dueDate));
  const detailItem=(label,value)=>`<div class="amortization-expanded-item"><small>${escapeHtml(label)}</small><strong>${escapeHtml(String(value))}</strong></div>`;
  const paymentDate=row.paymentDate||row.realPaymentDate||row.paidAt||'';
  const reference=row.reference||row.paymentReference||row.transactionId||'';
  const method=row.method||row.paymentMethod||'';
  const appliedBy=row.appliedBy||row.appliedUser||row.userApplied||row.updatedBy||'';
  const appliedAt=row.paymentAppliedAt||row.appliedAt||row.applicationDate||'';
  const note=row.note||row.comment||row.paymentNote||row.notes||'';
  return `<tr class="amortization-expanded-row"><td colspan="14"><div class="amortization-expanded-panel">
    ${isInitial?`<div class="amortization-expanded-note">Este pago forma parte de la tabla de amortización y es requerido para liberar la dispersión al proveedor.</div>`:''}
    ${dispersionFinancedCommissionDetailHtml(row)}
    <div class="amortization-expanded-grid">
      ${row.extensionStatus==='active'||row.paymentType==='extension'?`<div class="extension-applied-block"><div class="extension-applied-title">Prórroga aplicada</div><div class="amortization-expanded-grid">
        ${detailItem('Fecha original',row.extensionOriginalDueDate?formatMaybeDate(row.extensionOriginalDueDate):'No registrado')}
        ${detailItem('Nueva fecha',row.currentDueDate?formatMaybeDate(row.currentDueDate):'No registrado')}
        ${detailItem('Tipo de prórroga',row.extensionType||'No registrado')}
        ${detailItem('Interés cubierto',fmtMoney(row.extensionInterestCovered||0))}
        ${detailItem('IVA interés cubierto',fmtMoney(row.extensionIvaInterestCovered||0))}
        ${detailItem('Moratorio cubierto',fmtMoney(row.extensionMoratoryCovered||0))}
        ${detailItem('IVA moratorio cubierto',fmtMoney(row.extensionIvaMoratoryCovered||0))}
        ${detailItem('Comisión prórroga',fmtMoney(row.extensionFee||0))}
        ${detailItem('IVA comisión',fmtMoney(row.extensionFeeVat||0))}
        ${detailItem('Total pagado prórroga',fmtMoney(row.extensionPaidAmount||0))}
        ${detailItem('Capital diferido',fmtMoney(row.deferredCapital||0))}
        ${detailItem('Pago pendiente actual',fmtMoney(row.extensionCurrentPending ?? row.pendingAmount ?? row.deferredCapital ?? 0))}
        ${detailItem('Calendario recorrido',row.calendarShifted?'Sí':'No')}
        ${detailItem('Filas recorridas',Array.isArray(row.shiftedRows)&&row.shiftedRows.length?row.shiftedRows.map(x=>`#${x.number}: ${formatMaybeDate(x.from)} → ${formatMaybeDate(x.to)}`).join(' · '):'No aplica')}
        ${detailItem('Usuario que aplicó',dispersionDetailValue(row.extensionAppliedBy))}
        ${detailItem('Fecha de aplicación',row.extensionAppliedAt?formatMaybeDate(row.extensionAppliedAt):'No registrado')}
        ${detailItem('Método',dispersionDetailValue(row.extensionMethod))}
        ${detailItem('Referencia',dispersionDetailValue(row.extensionReference))}
        ${detailItem('Nota',dispersionDetailValue(row.extensionNote,'Sin nota'))}
      </div></div>`:''}
      ${detailItem('Pagado',fmtMoney(paid))}
      ${detailItem('Saldo pendiente',fmtMoney(pending))}
      ${dispersionPrepaymentReviewNoticeHtml([row])}
      ${detailItem('DPD',dpd>0?String(dpd):'0')}
      ${detailItem('Fecha real de pago',paymentDate?formatMaybeDate(paymentDate):'No registrado')}
      ${detailItem('Referencia',dispersionDetailValue(reference))}
      ${detailItem('Método de pago',dispersionDetailValue(method))}
      ${detailItem('Usuario que aplicó',dispersionDetailValue(appliedBy))}
      ${detailItem('Fecha de aplicación',appliedAt?formatMaybeDate(appliedAt):'No registrado')}
      ${detailItem('Nota / comentario',dispersionDetailValue(note,'Sin nota'))}
    </div>
  </div></td></tr>`;
}

function dispersionIsExtensionActiveRow(row){
  return !!row&&(row.extensionStatus==='active'||row.status==='Prórroga activa'||row.paymentType==='extension');
}
function dispersionNormalizeExtensionActiveRow(row,source={}){
  if(!dispersionIsExtensionActiveRow({...row,...source}))return row;
  if(dispersionIsClosedPaymentStatus(source.status||row.status))return Object.assign(row,source);
  const saved={...row,...source};
  const deferred=roundToCents(dispersionNumber(saved.deferredCapital??saved.capital,0));
  const capitalPaid=Math.min(deferred,Math.max(dispersionNumber(saved.capitalPaid,0),0));
  row.extensionStatus='active'; row.deferredCapital=deferred;
  row.currentDueDate=saved.currentDueDate||saved.dueDate;row.dueDate=row.currentDueDate;row.scheduledDate=row.currentDueDate;
  for(const d of dispersionConceptDefs()){
    if(d.key==='capital'){row[d.total]=deferred;row[d.paid]=capitalPaid;}
    else if(d.key==='moratorio'||d.key==='ivaMoratorio'){row[d.total]=Math.max(dispersionNumber(saved[d.total],0),0);row[d.paid]=Math.min(row[d.total],Math.max(dispersionNumber(saved[d.paid],0),0));}
    else {row[d.total]=0;row[d.paid]=0;}
    row[d.pending]=roundToCents(Math.max(row[d.total]-row[d.paid],0));
  }
  row.currentCapital=deferred;row.balanceEnd=roundToCents(Math.max(dispersionNumber(row.balanceStart,0)-deferred,0));
  row.payment=deferred;row.totalPayment=roundToCents(deferred+row.moratory+row.moratoryIva);
  row.paidAmount=roundToCents(capitalPaid+row.moratoryPaid+row.ivaMoratorioPaid);
  row.pendingAmount=roundToCents(row.totalPayment-row.paidAmount);row.extensionCurrentPending=row.pendingAmount;
  row.dpd=row.pendingAmount>0?dispersionDaysPastDue(row.currentDueDate):0;
  row.status=row.pendingAmount<=0?'Pagado':row.dpd>0?'Vencido':row.paidAmount>0?'Parcial':'Prórroga activa';
  return row;
}

function dispersionExtensionIsClosedRow(row){
  const status=String(row?.status||'');
  return ['Pagado','Pagado anticipado','Liquidado anticipadamente','Cancelada por liquidación','Cancelado','Condonado','Reducida por prepago'].includes(status);
}
function dispersionExtensionEligibility(row,p){
  if(!row)return {ok:false,message:'No se encontró la fila.'};
  const rules=dispersionFinancialRules(p);
  if(rules.blocked)return {ok:false,message:rules.error};
  if(!dispersionExtensionAvailableDays(dispersionTerms(p),p).length)return {ok:false,message:'Las prórrogas están deshabilitadas por la configuración vigente.'};
  if(dispersionIsCreditLiquidated(p))return {ok:false,message:'Este crédito ya fue liquidado anticipadamente.'};
  if(row.type==='Pago inicial requerido')return {ok:false,message:'Los pagos iniciales requeridos no pueden prorrogarse.'};
  if(dispersionExtensionIsClosedRow(row))return {ok:false,message:'Esta fila ya está cerrada y no puede prorrogarse.'};
  if(row.extensionStatus==='active'||row.status==='Prórroga activa')return {ok:false,message:'Esta fila ya tiene una prórroga activa.'};
  if(['Programado'].includes(String(row.status||'')))return {ok:false,message:'Solo se puede prorrogar una fila pendiente, vencida o parcial.'};
  // The documented extension collects interest, mora and its own fee only.
  // Do not erase or silently defer unrelated recorded charges.
  if(dispersionConceptDefs().filter(d=>['commission','moratorioSinInteres','ordinarioSinInteres'].includes(d.key)).some(d=>dispersionPendingConceptValue(row,[d.total],[d.paid],[d.pending])>0))return {ok:false,message:'Revisión contable requerida: existen comisiones o conceptos sin interés pendientes. Deben conciliarse antes de prorrogar; no se condonan ni se difieren automáticamente.'};
  return {ok:true,message:'Disponible para prórroga.'};
}
function dispersionFinancialRules(p){
  const base={extensionMonthlyDays:[15,30],extensionBiweeklyDays:[15],extension15Rate:.03,extension15Minimum:300,extension30Rate:.05,extension30Minimum:500,prepayWaitMonths:3,versionId:'config-base'};
  try{return typeof configResolveRules==='function'?configResolveRules(p):base;}
  catch(error){return {...base,extensionMonthlyDays:[],extensionBiweeklyDays:[],blocked:true,error:'Configuración no disponible. Revisa el almacenamiento o recarga antes de operar.'};}
}
function dispersionExtensionAvailableDays(terms,p){
  const rules=dispersionFinancialRules(p);return terms.paymentFrequency==='biweekly'?rules.extensionBiweeklyDays:rules.extensionMonthlyDays;
}
function dispersionAddDaysToDateString(date,days){
  const d=parseLocalDate(date); if(!d)return '';
  d.setDate(d.getDate()+Number(days||0));
  return dispersionDateOnly(d);
}
function dispersionNextBiweeklyPatternDate(date,terms){
  const base=parseLocalDate(date); if(!base)return '';
  const option=normalizePaymentDayOption(terms.paymentDayOption||'15_last_day','biweekly');
  const days=paymentDaysFromOption(option,'biweekly');
  for(let monthOffset=0;monthOffset<18;monthOffset++){
    const monthAnchor=new Date(base.getFullYear(),base.getMonth()+monthOffset,1);
    const candidates=days.map(day=>dateForPaymentDay(monthAnchor.getFullYear(),monthAnchor.getMonth(),day)).sort((a,b)=>a-b);
    for(const candidate of candidates){
      if(candidate>base)return dispersionDateOnly(candidate);
    }
  }
  return dispersionAddDaysToDateString(date,15);
}
function dispersionNextMonthlyPatternDate(date,terms){
  const d=parseLocalDate(date); if(!d)return '';
  const option=normalizePaymentDayOption(terms.paymentDayOption||terms.preferredDay||'15','monthly');
  const nextMonth=new Date(d.getFullYear(),d.getMonth()+1,1);
  return dispersionDateOnly(dateForPaymentDay(nextMonth.getFullYear(),nextMonth.getMonth(),option));
}
function dispersionNextPeriodDateFrom(date,terms){
  return terms.paymentFrequency==='biweekly'?dispersionNextBiweeklyPatternDate(date,terms):dispersionNextMonthlyPatternDate(date,terms);
}
function dispersionExtensionNewDueDate(row,terms,days){
  const current=dispersionDateOnly(row.currentDueDate||row.dueDate);
  if(terms.paymentFrequency==='biweekly')return dispersionNextBiweeklyPatternDate(current,terms);
  return Number(days)===30?dispersionNextMonthlyPatternDate(current,terms):dispersionAddDaysToDateString(current,15);
}
function dispersionExtensionPending(row,totalKey,paidKey,pendingKey){
  if(Object.prototype.hasOwnProperty.call(row,pendingKey))return Math.max(dispersionNumber(row[pendingKey],0),0);
  return Math.max(dispersionNumber(row[totalKey],0)-dispersionNumber(row[paidKey],0),0);
}
function dispersionExtensionPreview(row,p,days){
  p=JSON.parse(JSON.stringify(p));row=JSON.parse(JSON.stringify(row));
  const terms=dispersionTerms(p);
  const selectedDays=Number(days)||dispersionExtensionAvailableDays(terms,p)[0];
  const capitalDeferred=roundToCents(dispersionExtensionPending(row,'capital','capitalPaid','capitalPending'));
  const interestPending=roundToCents(dispersionExtensionPending(row,'interest','interestPaid','interestPending'));
  const ivaInterestPending=roundToCents(dispersionExtensionPending(row,'interestIva','ivaInteresPaid','ivaInteresPending'));
  const moratoryPending=roundToCents(dispersionExtensionPending(row,'moratory','moratoryPaid','moratoryPending'));
  const ivaMoratoryPending=roundToCents(dispersionExtensionPending(row,'moratoryIva','ivaMoratorioPaid','ivaMoratorioPending'));
  const rules=dispersionFinancialRules(p);
  const valid=dispersionExtensionAvailableDays(terms,p).includes(selectedDays)&&!rules.blocked;
  const pct=selectedDays===30?rules.extension30Rate:rules.extension15Rate;
  const minFee=selectedDays===30?rules.extension30Minimum:rules.extension15Minimum;
  const extensionFee=roundToCents(Math.max(minFee,capitalDeferred*pct));
  const extensionIvaRules=(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.pulzzoApplyIvaSnapshotToRules)?PulzzoMoney.pulzzoApplyIvaSnapshotToRules(p,rules):rules;
  const extensionFeeVat=roundToCents(extensionFee*(extensionIvaRules&&extensionIvaRules.__pulzzoIva527&&typeof PulzzoMoney!=='undefined'&&PulzzoMoney.ivaRateFromConfig?PulzzoMoney.ivaRateFromConfig(extensionIvaRules,{concept:'commission',ignoreGlobalSwitch:true}):dispersionIvaRateOf(rules)));
  const totalRequired=valid?roundToCents(interestPending+ivaInterestPending+moratoryPending+ivaMoratoryPending+extensionFee+extensionFeeVat):0;
  const originalDueDate=dispersionDateOnly(row.currentDueDate||row.dueDate);
  const newDueDate=dispersionExtensionNewDueDate(row,terms,selectedDays);
  const rows=dispersionBuildSchedule(p);
  const idx=rows.findIndex(r=>r.id===row.id);
  const shifted=[];
  if(idx>=0){
    const occupied=new Set(rows.slice(0,idx).filter(r=>!dispersionExtensionIsClosedRow(r)).map(r=>dispersionDateOnly(r.currentDueDate||r.dueDate)).filter(Boolean));
    let lastDate=newDueDate;
    occupied.add(lastDate);
    for(let i=idx+1;i<rows.length;i++){
      const r=rows[i];
      if(dispersionExtensionIsClosedRow(r))continue;
      const current=dispersionDateOnly(r.currentDueDate||r.dueDate);
      let next=current;
      if(!next||next<=lastDate||occupied.has(next))next=dispersionNextPeriodDateFrom(lastDate,terms);
      if(next!==current)shifted.push({id:r.id,number:r.number,from:current,to:next});
      occupied.add(next); lastDate=next;
    }
  }
  return {valid,ruleVersionId:rules.versionId,days:selectedDays,capitalDeferred,interestPending,ivaInterestPending,moratoryPending,ivaMoratoryPending,extensionFee,extensionFeeVat,totalRequired,originalDueDate,newDueDate,calendarShifted:shifted.length>0,shiftedRows:shifted,terms};
}
// Extension quotes and approvals never materialize schedule caches on the credit.
function dispersionExtensionCanonical(value){
  if(Array.isArray(value))return '['+value.map(dispersionExtensionCanonical).join(',')+']';
  if(value&&typeof value==='object')return '{'+Object.keys(value).filter(key=>value[key]!==undefined).sort().map(key=>JSON.stringify(key)+':'+dispersionExtensionCanonical(value[key])).join(',')+'}';
  return JSON.stringify(value??null);
}
function dispersionExtensionQuote(p,rowId,days){
  if(!p)return {ok:false,message:'No se encontró el crédito.'};
  const copy=JSON.parse(JSON.stringify(p)),rows=dispersionBuildSchedule(copy),row=rows.find(item=>item.id===rowId);
  const eligibility=dispersionExtensionEligibility(row,copy);if(!eligibility.ok)return eligibility;
  const preview=dispersionExtensionPreview(row,copy,days),businessDate=dispersionBusinessDateMX();
  if(!preview.valid||preview.totalRequired<=0)return {ok:false,message:'El plazo solicitado no está habilitado o no hay conceptos pendientes para activar prórroga.'};
  const payments=(copy.payments||[]).map(item=>{const out={...item};delete out.undoChanges;return out;});
  const fingerprint=dispersionExtensionCanonical({patientId:copy.id,businessDate,terms:dispersionTerms(copy),rows,payments,quote:preview,financialStatus:copy.application?.financialStatus||'',creditStatus:copy.application?.creditStatus||'',loanStatus:copy.application?.loanStatus||'',earlySettlementApplied:!!copy.application?.earlySettlementApplied});
  return {ok:true,patientId:copy.id,rowId,days:preview.days,businessDate,preview,fingerprint,rows};
}
function dispersionCurrentExtensionAuthorization(p,rowId,days,quote=dispersionExtensionQuote(p,rowId,days)){
  if(!quote.ok)return null;
  const used=new Set((p.extensionAuthorizationUses||[]).map(use=>use.authorizationId));
  const authorization=(p.extensionAuthorizations||[]).slice().reverse().find(item=>item&&item.version===1&&item.patientId===p.id&&item.rowId===rowId&&item.days===quote.days&&item.businessDate===quote.businessDate&&item.fingerprint===quote.fingerprint&&dispersionExtensionCanonical(item.quote)===dispersionExtensionCanonical(quote.preview)&&item.actorId&&!used.has(item.id));
  if(!authorization)return null;
  // A caller-owned object is not approval evidence; the exact record must already
  // exist in the authoritative ledger and must not have a recorded use there.
  try{const stored=JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY)||'null')?.patients?.find(item=>item.id===p.id),issued=stored?.extensionAuthorizations?.find(item=>item.id===authorization.id);if(!issued||dispersionExtensionCanonical(issued)!==dispersionExtensionCanonical(authorization)||(stored.extensionAuthorizationUses||[]).some(use=>use.authorizationId===authorization.id))return null;}catch(error){return null;}
  return JSON.parse(JSON.stringify(authorization));
}
function dispersionAuthorizeExtension(rowId,days=Number(document.getElementById('extensionDays')?.value||15),reason=''){
  // v72.5.0 (PZ-046 / A-10): la prórroga vieja ya no se autoriza ni se aplica; solo queda la extensión.
  const _prorrogaRetirada='La prórroga de 15 o 30 días ya no se ofrece. Usa la extensión (Al final o Corta). Las prórrogas ya aplicadas no se modifican.';
  if(typeof toast==='function')toast(_prorrogaRetirada);return false;
  if(!requireCapability('authorizeExtensions'))return false;
  const p=contractSelectedPatient();if(!p)return false;
  const quote=dispersionExtensionQuote(p,rowId,days);if(!quote.ok){toast(quote.message);return false;}
  const existing=dispersionCurrentExtensionAuthorization(p,rowId,days,quote);if(existing){toast('Estos términos ya tienen una autorización vigente.');return existing;}
  const rollbackToken=dispersionCaptureRollback(p,'authorizeExtensions'),version=dispersionLedgerStorageVersion;if(!rollbackToken)return false;
  try{
    if(localStorage.getItem(DEMO_STORAGE_KEY)!==version)throw Error('Los datos cambiaron en otra pestaña. Recarga antes de autorizar.');
    const actor=staffCurrentSession();if(!actor||!can('authorizeExtensions'))throw Error('La sesión ya no puede autorizar prórrogas.');
    const authorization={version:1,id:'EXT-AUTH-'+dispersionReceiptId(),patientId:p.id,rowId,days:quote.days,businessDate:quote.businessDate,quote:quote.preview,fingerprint:quote.fingerprint,actorId:actor.id,actorName:actor.name,actorEmail:actor.email,actorRoles:[...actor.roles],createdAt:new Date().toISOString(),reason:String(reason||'').trim().slice(0,1000)};
    p.extensionAuthorizations=[...(p.extensionAuthorizations||[]),authorization];
    dispersionReceiptEvent(p,'Prórroga autorizada por Admin',authorization.id+' · Pago #'+(quote.rows.find(row=>row.id===rowId)?.number||rowId)+' · '+quote.days+' días · '+fmtMoney(quote.preview.totalRequired)+' · El crédito no se modifica hasta registrar el pago');
    const serialized=JSON.stringify(db);if(localStorage.getItem(DEMO_STORAGE_KEY)!==version)throw Error('Los datos cambiaron antes de guardar la autorización.');
    localStorage.setItem(DEMO_STORAGE_KEY,serialized);dispersionLedgerStorageVersion=serialized;dispersionRollbackSnapshots.delete(rollbackToken);
    dispersionExtensionPreviewUpdate(rowId);toast('Prórroga autorizada. Admin o Cartera debe registrar el pago exacto para aplicarla.');return JSON.parse(JSON.stringify(authorization));
  }catch(error){dispersionRollbackReceipt(rollbackToken);toast(error.message||'No se guardó la autorización.');return false;}
}
function dispersionExtensionAuthorizationStatus(p,rowId,days,quote){
  const authorization=dispersionCurrentExtensionAuthorization(p,rowId,days,quote);
  return authorization?{authorization,text:'Autorizada por '+authorization.actorName+' · '+authorization.id+'. Falta registrar el pago exacto.'}:{authorization:null,text:'Pendiente de autorización de Admin para estos términos y la fecha de hoy.'};
}
function dispersionValidateExtensionReceipt(tx,m){
  if(!tx.extensionAuthorizationId||m.extensionAuthorizationId!==tx.extensionAuthorizationId)return false;
  const quote=dispersionExtensionQuote(tx.before,m.rowId,m.extensionDays),authorization=dispersionCurrentExtensionAuthorization(tx.before,m.rowId,m.extensionDays,quote);
  if(!authorization||authorization.id!==tx.extensionAuthorizationId||tx.date!==quote.businessDate||Math.abs(tx.amount-quote.preview.totalRequired)>0.001)return false;
  if(dispersionExtensionCanonical(tx.patient.extensionAuthorizations||[])!==dispersionExtensionCanonical(tx.before.extensionAuthorizations||[])||dispersionExtensionCanonical(tx.patient.extensionAuthorizationUses||[])!==dispersionExtensionCanonical(tx.before.extensionAuthorizationUses||[]))return false;
  const exact={ruleVersionId:'ruleVersionId',originalDueDate:'originalDueDate',newDueDate:'newDueDate',extensionDays:'days',deferredCapital:'capitalDeferred',interestCovered:'interestPending',ivaInterestCovered:'ivaInterestPending',moratoryCovered:'moratoryPending',ivaMoratoryCovered:'ivaMoratoryPending',extensionFee:'extensionFee',extensionFeeVat:'extensionFeeVat',calendarShifted:'calendarShifted',shiftedRows:'shiftedRows'};
  if(Object.entries(exact).some(([field,key])=>dispersionExtensionCanonical(m[field])!==dispersionExtensionCanonical(quote.preview[key])))return false;
  if(m.appliedAt!==tx.recordedAt||m.reference!==tx.reference||m.method!==tx.method||m.date!==tx.date)return false;
  const expectedRows=dispersionApplyExtensionRows(quote.rows,quote.rows.findIndex(row=>row.id===m.rowId),quote.preview,{appliedAt:tx.recordedAt,appliedBy:tx.actorName,reference:tx.reference,method:tx.method,note:m.note||'',date:tx.date});
  if(dispersionExtensionCanonical(expectedRows)!==dispersionExtensionCanonical(tx.patient.paymentSchedule))return false;
  if(!staffChangesOnly(tx.before,tx.patient,['paymentSchedule','payments','timeline']))return false;
  if(dispersionExtensionCanonical((tx.patient.payments||[]).slice(0,-1))!==dispersionExtensionCanonical(tx.before.payments||[]))return false;
  if((tx.patient.timeline||[]).length!==(tx.before.timeline||[]).length+1||tx.patient.timeline[0].actorId!==tx.actorId||tx.patient.timeline[0].action!=='Prórroga / extensión aplicada'||dispersionExtensionCanonical(tx.patient.timeline.slice(1))!==dispersionExtensionCanonical(tx.before.timeline||[]))return false;
  const beforeDb=JSON.parse(tx.dbBefore);
  if(!staffChangesOnly(beforeDb,db,['patients','audit'])||db.patients.length!==beforeDb.patients.length||db.patients.some((patient,index)=>patient.id!==beforeDb.patients[index].id||patient.id!==tx.patient.id&&dispersionExtensionCanonical(patient)!==dispersionExtensionCanonical(beforeDb.patients[index])))return false;
  if((db.audit||[]).length!==(beforeDb.audit||[]).length+1||dispersionExtensionCanonical(db.audit.slice(1))!==dispersionExtensionCanonical(beforeDb.audit||[])||dispersionExtensionCanonical(db.audit[0])!==dispersionExtensionCanonical(tx.patient.timeline[0]))return false;
  m.extensionAuthorizedById=authorization.actorId;m.extensionAuthorizedBy=authorization.actorName;m.extensionAuthorizedAt=authorization.createdAt;
  return authorization;
}
function dispersionExtensionPreviewUpdate(rowId){
  const source=contractSelectedPatient();if(!source)return;const p=JSON.parse(JSON.stringify(source));
  const rows=dispersionBuildSchedule(p);
  const row=rows.find(r=>r.id===rowId); if(!row)return;
  const days=Number(document.getElementById('extensionDays')?.value||15);
  const preview=dispersionExtensionPreview(row,p,days);
  const set=(id,value)=>{const el=document.getElementById(id); if(el)el.textContent=value;};
  set('extensionNewDatePreview',formatMaybeDate(preview.newDueDate)||'—');
  set('extensionCapitalPreview',fmtMoney(preview.capitalDeferred));
  set('extensionInterestPreview',fmtMoney(preview.interestPending));
  set('extensionIvaInterestPreview',fmtMoney(preview.ivaInterestPending));
  set('extensionMoratoryPreview',fmtMoney(preview.moratoryPending));
  set('extensionIvaMoratoryPreview',fmtMoney(preview.ivaMoratoryPending));
  set('extensionFeePreview',fmtMoney(preview.extensionFee));
  set('extensionFeeVatPreview',fmtMoney(preview.extensionFeeVat));
  set('extensionTotalPreview',fmtMoney(preview.totalRequired));
  set('extensionShiftPreview',preview.calendarShifted?`Sí · ${preview.shiftedRows.length} fila${preview.shiftedRows.length===1?'':'s'}`:'No');
  const quote=dispersionExtensionQuote(source,rowId,days),status=dispersionExtensionAuthorizationStatus(source,rowId,days,quote);
  set('extensionAuthorizationStatus',quote.ok?status.text:quote.message);
  const approve=document.getElementById('extensionAuthorizeButton'),apply=document.getElementById('extensionApplyButton');
  if(approve)approve.disabled=!can('authorizeExtensions')||!quote.ok||!!status.authorization;
  if(apply)apply.disabled=!can('registerPayments')||!quote.ok||!status.authorization;

}
function dispersionExtensionSectionHtml(p,row){
  p=JSON.parse(JSON.stringify(p));row=JSON.parse(JSON.stringify(row));
  const terms=dispersionTerms(p);
  if(dispersionIsExtensionActiveRow(row)){
    const shiftedText=Array.isArray(row.shiftedRows)&&row.shiftedRows.length?row.shiftedRows.map(x=>`#${x.number}: ${formatMaybeDate(x.from)} → ${formatMaybeDate(x.to)}`).join(' · '):'No aplica';
    return `<section class="amortization-manage-section"><h4>Prórroga aplicada</h4>
      <div class="extension-manage-card"><div class="extension-manage-note">El interés ordinario y el IVA interés de esta fila ya fueron cubiertos al aplicar la prórroga. El saldo pendiente corresponde al capital diferido. Si no se paga en la nueva fecha, la cuota queda vencida. El devengo automático de nueva mora está pendiente; se conservan los moratorios e IVA ya registrados.</div>
      <div class="extension-manage-grid">
        ${dispersionManageField('Fecha original',row.extensionOriginalDueDate?formatMaybeDate(row.extensionOriginalDueDate):'—')}
        ${dispersionManageField('Nueva fecha',formatMaybeDate(row.currentDueDate||row.dueDate)||'—')}
        ${dispersionManageField('Tipo de prórroga',row.extensionType||'—')}
        ${dispersionManageField('Capital diferido pendiente',fmtMoney(row.deferredCapital||row.capitalPending||0))}
        ${dispersionManageField('Pago pendiente actual',fmtMoney(row.extensionCurrentPending ?? row.pendingAmount ?? row.deferredCapital ?? 0))}
        ${dispersionManageField('Total pagado para prórroga',fmtMoney(row.extensionPaidAmount||0))}
        ${dispersionManageField('Interés cubierto',fmtMoney(row.extensionInterestCovered||0))}
        ${dispersionManageField('IVA interés cubierto',fmtMoney(row.extensionIvaInterestCovered||0))}
        ${dispersionManageField('Moratorio cubierto',fmtMoney(row.extensionMoratoryCovered||0))}
        ${dispersionManageField('IVA moratorio cubierto',fmtMoney(row.extensionIvaMoratoryCovered||0))}
        ${dispersionManageField('Comisión prórroga',fmtMoney(row.extensionFee||0))}
        ${dispersionManageField('IVA comisión',fmtMoney(row.extensionFeeVat||0))}
        ${dispersionManageField('Calendario recorrido',row.calendarShifted?'Sí':'No')}
        ${dispersionManageField('Filas recorridas',shiftedText)}
        ${dispersionManageField('Método',row.extensionMethod||'—')}
        ${dispersionManageField('Referencia',row.extensionReference||'—')}
        ${dispersionManageField('Nota',row.extensionNote||'Sin nota')}
      </div><div class="extension-manage-warning">Esta fila ya tiene una prórroga activa.</div></div></section>`;
  }
  // v72.5.0 (PZ-046 / A-10): el flujo viejo (Admin, 15/30 días) se retiró de la UI.
  // Las prórrogas ya aplicadas siguen en el ramal de arriba, con el dinero intacto.
  return `<section class="amortization-manage-section"><h4>Prórroga / extensión</h4>
    <div class="extension-manage-card">
      <div class="extension-manage-note">La prórroga por cuota se retiró. Usa la extensión: «Corta» o «Al final». Las prórrogas anteriores siguen visibles en su cuota.</div>
    </div></section>`;
}
function dispersionRecalculateRowTotals(row){
  dispersionConceptDefs().forEach(d=>{
    const total=dispersionNumber(row[d.total],0);
    const paid=Math.min(dispersionNumber(row[d.paid],0),total);
    row[d.paid]=paid;
    row[d.pending]=Math.max(total-paid,0);
  });
  row.paidAmount=dispersionConceptDefs().reduce((sum,d)=>sum+dispersionNumber(row[d.paid],0),0);
  row.pendingAmount=dispersionConceptDefs().reduce((sum,d)=>sum+dispersionNumber(row[d.pending],0),0);
  return row;
}
function dispersionApplyExtensionRows(rows,idx,preview,context){
  const row=rows[idx],{appliedAt,appliedBy,reference,method,note,date}=context;
  row.extensionOriginalDueDate=preview.originalDueDate;
  row.originalDueDate=row.originalDueDate||preview.originalDueDate;
  row.currentDueDate=preview.newDueDate;
  row.dueDate=preview.newDueDate;
  row.scheduledDate=preview.newDueDate;
  row.extensionRuleVersionId=preview.ruleVersionId;
  row.extensionDays=preview.days;
  row.extensionType=`${preview.days} días`;
  row.deferredCapital=preview.capitalDeferred;
  row.extensionInterestCovered=preview.interestPending;
  row.extensionIvaInterestCovered=preview.ivaInterestPending;
  row.extensionMoratoryCovered=preview.moratoryPending;
  row.extensionIvaMoratoryCovered=preview.ivaMoratoryPending;
  row.extensionFee=preview.extensionFee;
  row.extensionFeeVat=preview.extensionFeeVat;
  row.extensionTotal=roundToCents(preview.extensionFee+preview.extensionFeeVat);
  row.extensionPaidAmount=preview.totalRequired;
  row.extensionAppliedAt=appliedAt;
  row.extensionAppliedBy=appliedBy;
  row.extensionMethod=method;
  row.extensionReference=reference;
  row.extensionNote=note;
  row.extensionStatus='active';
  row.calendarShifted=preview.calendarShifted;
  row.shiftedRows=preview.shiftedRows;
  row.paymentDate=date;
  row.reference=reference;
  row.method=method;
  row.paymentType='extension';
  row.status='Prórroga activa';
  row.capitalPaid=0;row.moratory=0;row.moratoryIva=0;row.moratoryPaid=0;row.ivaMoratorioPaid=0;
  dispersionNormalizeExtensionActiveRow(row,row);
  const occupied=new Set(rows.slice(0,idx+1).filter(r=>!dispersionExtensionIsClosedRow(r)).map(r=>dispersionDateOnly(r.currentDueDate||r.dueDate)).filter(Boolean));
  let lastDate=row.currentDueDate;
  for(let i=idx+1;i<rows.length;i++){
    const r=rows[i];
    if(dispersionExtensionIsClosedRow(r))continue;
    const current=dispersionDateOnly(r.currentDueDate||r.dueDate);
    let next=current;
    if(!next||next<=lastDate||occupied.has(next))next=dispersionNextPeriodDateFrom(lastDate,preview.terms);
    if(next!==current){
      r.originalDueDate=r.originalDueDate||current;
      r.currentDueDate=next; r.dueDate=next; r.scheduledDate=next;
      r.shiftedByExtension=true; r.shiftedByExtensionFrom=current; r.shiftedByExtensionSource=row.id;
    }
    occupied.add(next); lastDate=next;
  }
  return rows;
}
function dispersionApplyExtension(rowId){
  const _prorrogaRetirada='La prórroga de 15 o 30 días ya no se ofrece. Usa la extensión (Al final o Corta). Las prórrogas ya aplicadas no se modifican.';
  if(typeof toast==='function')toast(_prorrogaRetirada);return false;
  if(!requireCapability('registerPayments'))return false;
  const p=contractSelectedPatient(); if(!p)return;
  const days=Number(document.getElementById('extensionDays')?.value||15);
  const quote=dispersionExtensionQuote(p,rowId,days);if(!quote.ok){toast(quote.message);return false;}
  const authorization=dispersionCurrentExtensionAuthorization(p,rowId,days,quote);if(!authorization){toast('Admin debe autorizar estos términos vigentes antes de registrar el pago de prórroga.');return false;}
  const rows=quote.rows;
  const idx=rows.findIndex(r=>r.id===rowId);
  if(idx<0){toast('No se encontró la fila para prorrogar.');return;}
  const row=rows[idx];
  const eligibility=dispersionExtensionEligibility(row,p);
  if(!eligibility.ok){toast(eligibility.message);return;}
  const method=document.getElementById('extensionMethod')?.value||'SPEI';
  const reference=(document.getElementById('extensionReference')?.value||'').trim();
  const amount=Number(document.getElementById('extensionAmountReceived')?.value);
  const note=document.getElementById('extensionNote')?.value||'';
  const preview=quote.preview;
  if(!preview.valid||preview.totalRequired<=0){toast('El plazo solicitado no está habilitado o no hay conceptos pendientes para activar prórroga.');return false;}
  if(!Number.isFinite(amount)||Math.abs(roundToCents(amount)-preview.totalRequired)>0.001||!reference){toast('Registra el monto realmente recibido y la referencia. Debe cubrir exactamente el total de prórroga; registra cualquier excedente por separado.');return false;}
  if(typeof confirm!=='function'||!confirm('¿Confirmas haber recibido '+fmtMoney(amount)+' con referencia '+reference+' para esta prórroga?'))return false;
  const tx=dispersionBeginReceipt(p,amount,dispersionBusinessDateMX(),reference,method,{extension:true,extensionAuthorizationId:authorization.id,extensionRowId:rowId,extensionDays:days});if(!tx)return false;
  const appliedAt=tx.recordedAt;
  const appliedBy=tx.actorName;
  dispersionApplyExtensionRows(rows,idx,preview,{appliedAt,appliedBy,reference,method,note,date:quote.businessDate});
  p.paymentSchedule=rows;
  if(!Array.isArray(p.payments))p.payments=[];
  p.payments.push({extensionAuthorizationId:authorization.id,ruleVersionId:preview.ruleVersionId,paymentType:'extension',movementLabel:'Prórroga / extensión',date:row.paymentDate,appliedAt,amountReceived:preview.totalRequired,totalApplied:preview.totalRequired,rowId:row.id,rowLabel:`Pago #${row.number}`,originalDueDate:preview.originalDueDate,newDueDate:preview.newDueDate,extensionDays:preview.days,deferredCapital:preview.capitalDeferred,interestCovered:preview.interestPending,ivaInterestCovered:preview.ivaInterestPending,moratoryCovered:preview.moratoryPending,ivaMoratoryCovered:preview.ivaMoratoryPending,extensionFee:preview.extensionFee,extensionFeeVat:preview.extensionFeeVat,calendarShifted:preview.calendarShifted,shiftedRows:preview.shiftedRows,reference,method,note,status:'Prórroga activa',createdAt:appliedAt});
  dispersionReceiptEvent(p,'Prórroga / extensión aplicada',`Pago #${row.number} · ${formatMaybeDate(preview.originalDueDate)} → ${formatMaybeDate(preview.newDueDate)} · Total ${fmtMoney(preview.totalRequired)}`);
  if(!dispersionCommitReceipt(tx))return false; patientTab='dispersion'; dispersionInnerTab='pagos'; closeModal(); renderPatientDetail(); toast('Prórroga aplicada');return true;
}

function dispersionContractSigned(p){
  const a=p.application||{},c=p.contract||{};
  const status=String(pickFirst(c.signatureStatus,a.signatureStatus,'')).toLowerCase();
  return !!(a.contractSigned||c.signedAt||a.signedAt||a.contractSignedAt||c.signedContractUrl||a.signedContractUrl||contractSignatureIsSigned(status));
}

function paymentFrequencyValue(value){
  const s=String(value||'').trim().toLowerCase();
  if(s.includes('quinc')||s==='biweekly')return 'biweekly';
  return 'monthly';
}
function normalizePaymentDayOption(value,frequency){
  const s=String(value??'').trim().toLowerCase().replace(/\s+/g,'_');
  if(frequency==='biweekly'){
    if(s.includes('5')&&s.includes('20'))return '5_20';
    if(s.includes('15')&&(s.includes('fin')||s.includes('last')))return '15_last_day';
    if(s.includes('1')&&s.includes('16'))return '1_16';
    return '15_last_day';
  }
  if(s.includes('last')||s.includes('fin')||s.includes('último')||s.includes('ultimo'))return 'last_day';
  const n=Math.round(Number(s.replace(/[^0-9]/g,''))||0);
  return n>=1&&n<=28?String(n):'15';
}
function paymentDaysFromOption(option,frequency){
  if(frequency==='biweekly'){
    if(option==='1_16')return [1,16];
    if(option==='5_20')return [5,20];
    return [15,'last_day'];
  }
  return option==='last_day'?['last_day']:[Math.min(Math.max(Number(option)||15,1),28)];
}
function paymentCalendarTypeFromConfig(frequency,option){
  if(frequency==='biweekly')return option==='15_last_day'?'biweekly_last_day':'biweekly_fixed_days';
  return option==='last_day'?'monthly_last_day':'monthly_fixed_day';
}
function paymentFrequencyLabel(value){return paymentFrequencyValue(value)==='biweekly'?'Quincenal':'Mensual';}
function paymentDayOptionLabel(option,frequency){
  const f=paymentFrequencyValue(frequency);
  const opt=normalizePaymentDayOption(option,f);
  if(f==='biweekly')return ({'1_16':'1 y 16','5_20':'5 y 20','15_last_day':'15 y fin de mes'})[opt]||'15 y fin de mes';
  return opt==='last_day'?'Último día del mes':`Día ${opt}`;
}
function dispersionNormalizePaymentConfig(p){
  const a=p?.application||{}, o=p?.offer||{};
  const selected=pickFirst(o.paymentFrequency,a.paymentFrequency,o.frequency,a.frequency);
  const frequency=paymentFrequencyValue(selected||(typeof configResolveRules==='function'?configResolveRules(p).defaultPaymentFrequency:'monthly'));
  const rawOption=pickFirst(o.paymentDayOption,a.paymentDayOption,o.paymentDaysOption,a.paymentDaysOption,o.preferredPaymentDay,a.preferredPaymentDay,o.firstPaymentDay,a.firstPaymentDay,frequency==='biweekly'?'15_last_day':'15');
  const paymentDayOption=normalizePaymentDayOption(rawOption,frequency);
  const paymentDays=paymentDaysFromOption(paymentDayOption,frequency);
  return {paymentFrequency:frequency,paymentDayOption,paymentDays,paymentCalendarType:paymentCalendarTypeFromConfig(frequency,paymentDayOption),paymentFrequencyLabel:paymentFrequencyLabel(frequency),paymentDaysLabel:paymentDayOptionLabel(paymentDayOption,frequency)};
}
// v72.4.4 (PZ-033, F-7): x*100 se normaliza a 15 cifras significativas antes de redondear, para quitar el ruido binario
// (p. ej. 2272.10*0.6/360*... o 1.005*100=100.49999999999999). Así el redondeo es mitad hacia arriba exacto, como el cálculo a mano.
function roundToCents(value){const cents=(Number(value)||0)*100;return Math.round(Number.isFinite(cents)?Number(cents.toPrecision(15)):cents)/100;}
// v72.4.4 (PZ-032, F-3): IVA según la configuración vigente del crédito en la fecha del periodo (interruptor y tasa).
// Sin configuración disponible se usa el 16% base, así que con la configuración base nada cambia.
function dispersionIvaRules(p,date){
  const day=String(date||'').slice(0,10);
  let rules=null;
  try{if(typeof configResolveRules==='function')rules=typeof configValidDate==='function'&&configValidDate(day)?configResolveRules(p||null,day):configResolveRules(p||null);}catch(error){try{console.error('Pulzzo',error);}catch(_log){}}
  if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.pulzzoApplyIvaSnapshotToRules)return PulzzoMoney.pulzzoApplyIvaSnapshotToRules(p,rules);
  return rules;
}
function dispersionIvaRateOf(rules){const rate=Number(rules&&rules.ivaRate);return Number.isFinite(rate)&&rate>=0?rate:.16;}
function dispersionInterestIvaRate(date,p){const rules=dispersionIvaRules(p,date);if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.ivaRateFromConfig)return PulzzoMoney.ivaRateFromConfig(rules,{nullFallback:.16,concept:'interest',requireNonNegative:true});if(!rules)return .16;return rules.ivaEnabled===false||rules.ivaInterestEnabled===false?0:dispersionIvaRateOf(rules);}
function dispersionMoratoryIvaRate(date,p){const rules=dispersionIvaRules(p,date);if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.ivaRateFromConfig)return PulzzoMoney.ivaRateFromConfig(rules,{nullFallback:.16,concept:'moratory',requireNonNegative:true});if(!rules)return .16;return rules.ivaEnabled===false||rules.ivaMoratoryEnabled===false?0:dispersionIvaRateOf(rules);}
function floorToCents(value){if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.floorToCents)return PulzzoMoney.floorToCents(value);const cents=(Number(value)||0)*100;return Math.floor(Number.isFinite(cents)?Number(cents.toPrecision(15)):cents)/100;}
function splitMonthlyPaymentIntoBiweeklyAmounts(monthlyPayment){
  const total=roundToCents(monthlyPayment||0);
  const first=floorToCents(total/2);
  const second=roundToCents(total-first);
  return {firstAmount:first,secondAmount:second};
}
function dispersionPeriodPaymentAmount(terms,periodIndex){
  if(terms.paymentFrequency!=='biweekly')return roundToCents(terms.monthlyPayment||0);
  const split=terms.biweeklyPaymentAmounts||splitMonthlyPaymentIntoBiweeklyAmounts(terms.monthlyPayment||0);
  return (periodIndex%2===1)?split.firstAmount:split.secondAmount;
}
function sumInitialRequiredAmount(terms,count){
  let total=0;
  for(let i=1;i<=count;i++)total+=dispersionPeriodPaymentAmount(terms,i);
  return roundToCents(total);
}
function calculateInitialRequiredAmountFromPeriods(terms,count){
  return sumInitialRequiredAmount(terms,count);
}
function paymentPeriodDisplayLabel(frequency,monthlyPayment,formatter=fmtMoney){
  const f=paymentFrequencyValue(frequency);
  const monthly=roundToCents(monthlyPayment||0);
  if(f!=='biweekly')return monthly?formatter(monthly):'No especificado';
  const split=splitMonthlyPaymentIntoBiweeklyAmounts(monthly);
  return `Primera quincena ${formatter(split.firstAmount)} / Segunda quincena ${formatter(split.secondAmount)}`;
}
function paymentPeriodPrimaryAmount(frequency,monthlyPayment){
  const f=paymentFrequencyValue(frequency);
  if(f!=='biweekly')return roundToCents(monthlyPayment||0);
  return splitMonthlyPaymentIntoBiweeklyAmounts(monthlyPayment||0).firstAmount;
}
function getPaymentCalendarSignature(config){
  const frequency=paymentFrequencyValue(config.paymentFrequency||'monthly');
  const option=normalizePaymentDayOption(config.paymentDayOption||config.preferredDay||'15',frequency);
  const days=paymentDaysFromOption(option,frequency).join(',');
  const type=paymentCalendarTypeFromConfig(frequency,option);
  const termMonths=Math.max(1,Math.round(Number(config.termMonths)||1));
  const periodsPerMonth=frequency==='biweekly'?2:1;
  const numberOfPeriods=Math.max(1,Math.round(Number(config.numberOfPeriods)||termMonths*periodsPerMonth));
  const startDate=dispersionDateOnly(config.startDate||config.dispersionDate||config.signedAt||new Date());
  return [frequency,option,days,type,termMonths,periodsPerMonth,numberOfPeriods,startDate].join('|');
}
function normalizeStatusForActivity(status){
  return String(status||'')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/[_-]+/g,' ')
    .replace(/\s+/g,' ');
}
function dispersionHasRealPaymentActivity(row){
  if(!row)return false;
  const positiveAmountFields=[
    'paidAmount',
    'amountPaid',
    'totalPaid',
    'appliedAmount',
    'paymentAppliedAmount',
    'paidCapital',
    'paidInterest',
    'paidIvaInterest',
    'paidMoratory',
    'paidIvaMoratory'
  ];
  const hasPaidAmount=positiveAmountFields.some((field)=>dispersionNumber(row[field],0)>0);
  const traceFields=[
    'paymentDate',
    'paidAt',
    'appliedAt',
    'paymentType',
    'paymentReference',
    'reference',
    'method',
    'transactionId',
    'receipt',
    'comprobante',
    'receiptName',
    'receiptUrl',
    'proofUrl',
    'paymentProof',
    'movementId',
    'paymentId'
  ];
  const hasPaymentTrace=traceFields.some((field)=>{
    const value=row[field];
    if(Array.isArray(value))return value.length>0;
    if(value&&typeof value==='object')return Object.keys(value).length>0;
    return value!==undefined&&value!==null&&String(value).trim()!=='';
  });
  if(hasPaidAmount||hasPaymentTrace)return true;
  const status=normalizeStatusForActivity(row.status);
  const protectedStatuses=new Set([
    'pagado',
    'paid',
    'parcial',
    'partial',
    'vencido',
    'overdue',
    'pagado anticipado',
    'prepaid',
    'parcial anticipado',
    'partially prepaid',
    'liquidado anticipadamente',
    'liquidated early',
    'cancelada por liquidacion',
    'cancelled by settlement',
    'reducida por prepago',
    'reduced by prepayment',
    'ajustada por prepago',
    'adjusted by prepayment',
    'cancelado',
    'cancelled',
    'condonado',
    'forgiven',
    'extendido',
    'extended',
    'prorroga activa',
    'prórroga activa'
  ]);
  if(protectedStatuses.has(status))return true;
  if(status.includes('liquid')||status.includes('prepago')||status.includes('prepayment')||status.includes('condon')||status.includes('forgiven')||status.includes('cancelad')||status.includes('cancelled')||status.includes('extendid')||status.includes('extended')||status.includes('prorroga')||status.includes('prórroga'))return true;
  return false;
}
function offerPaymentDayOptionsHtml(frequency,selected){
  const f=paymentFrequencyValue(frequency);
  const opts=f==='biweekly'?[['1_16','1 y 16'],['5_20','5 y 20'],['15_last_day','15 y fin de mes']]:Array.from({length:28},(_,i)=>[String(i+1),`Día ${i+1}`]).concat([['last_day','Último día del mes']]);
  const selectedNorm=normalizePaymentDayOption(selected,f);
  return opts.map(([v,l])=>`<option value="${v}" ${v===selectedNorm?'selected':''}>${l}</option>`).join('');
}
function updateOfferPaymentDayOptions(){
  const freq=document.getElementById('offerPaymentFrequency')?.value||'monthly';
  const day=document.getElementById('offerPaymentDayOption');
  if(day){const current=day.value;day.innerHTML=offerPaymentDayOptionsHtml(freq,current);}
}
function daysInMonth(year,monthIndex){return new Date(year,monthIndex+1,0).getDate();}
function dateForPaymentDay(year,monthIndex,dayToken){
  const day=dayToken==='last_day'?daysInMonth(year,monthIndex):Math.min(Number(dayToken)||15,daysInMonth(year,monthIndex));
  return new Date(year,monthIndex,day);
}
function dispersionGeneratePaymentDates(baseDate,terms,count){
  const result=[];
  if(count<=0)return result;
  const cfg={paymentFrequency:terms.paymentFrequency||'monthly',paymentDays:terms.paymentDays&&terms.paymentDays.length?terms.paymentDays:[terms.preferredDay||15]};
  const safeBase=parseLocalDate(baseDate)||getTodayLocalMX();
  let monthOffset=0;
  while(result.length<count&&monthOffset<count+36){
    const monthAnchor=new Date(safeBase.getFullYear(),safeBase.getMonth()+monthOffset,1);
    const y=monthAnchor.getFullYear();
    const m=monthAnchor.getMonth();
    const candidates=cfg.paymentDays.map(day=>dateForPaymentDay(y,m,day)).sort((a,b)=>a-b);
    candidates.forEach(d=>{if(result.length<count&&d>safeBase)result.push(dispersionDateOnly(d));});
    monthOffset++;
  }
  return result;
}
function dispersionTerms(p){
  const a=p.application||{},o=p.offer||{},c=p.contract||{};
  const selected=(Array.isArray(o.financedProcedures)?o.financedProcedures:[]).filter(x=>x.selected!==false);
  const provider=selected[0]?.providerName||o.providerName||a.providerName||a.doctorName||'No especificado';
  const procedure=selected[0]?.procedure||selected[0]?.procedureName||o.procedureName||a.procedure||a.procedureName||'No especificado';
  const b=normalizeFinancialBreakdown(p);
  const approvedAmount=dispersionNumber(b.totalFinancedAmount,0);
  let monthlyPayment=dispersionNumber(pickFirst(o.monthlyPayment,a.monthlyPayment,o.paymentAmount,a.paymentAmount),0);
  const termMonths=Math.max(1,Math.round(dispersionNumber(pickFirst(o.termMonths,a.termMonths,o.term,a.term),24)));
  const paymentConfig=dispersionNormalizePaymentConfig(p);
  const periodsPerMonth=paymentConfig.paymentFrequency==='biweekly'?2:1;
  const numberOfPeriods=termMonths*periodsPerMonth;
  const ordinaryAnnualRatePreview=normalizeOrdinaryAnnualRate(p);
  const interestCalculationBasePreview=normalizeInterestCalculationBase(p);
  if((b.totalFinancedAmount||approvedAmount)&&numberOfPeriods&&interestCalculationBasePreview==='global'){
    const principalForEstimate=b.totalFinancedAmount||approvedAmount;
    const periodInterest=roundToCents(principalForEstimate*dispersionPeriodRate(ordinaryAnnualRatePreview,paymentConfig.paymentFrequency==='biweekly'?24:12,dispersionInterestRateType(p)));
    const periodIva=roundToCents(periodInterest*dispersionInterestIvaRate('',p));
    const periodCapital=roundToCents(principalForEstimate/numberOfPeriods);
    const periodEstimate=roundToCents(periodCapital+periodInterest+periodIva);
    monthlyPayment=roundToCents(paymentConfig.paymentFrequency==='biweekly'?periodEstimate*2:periodEstimate);
  }
  const biweeklyPaymentAmounts=splitMonthlyPaymentIntoBiweeklyAmounts(monthlyPayment);
  const paymentAmountPerPeriod=paymentConfig.paymentFrequency==='biweekly'?biweeklyPaymentAmounts.firstAmount:roundToCents(monthlyPayment);
  const initialCount=Math.max(0,Math.round(dispersionNumber(pickFirst(o.initialRequiredPeriods,a.initialRequiredPeriods,o.initialPaymentsRequired,o.initialInstallments,o.initialPaymentMonths,a.initialPaymentsRequired,a.initialInstallments,a.initialPaymentMonths),0)));
  const initialEach=paymentAmountPerPeriod||monthlyPayment||0;
  const initialTotal=initialCount>0?calculateInitialRequiredAmountFromPeriods({paymentFrequency:paymentConfig.paymentFrequency,monthlyPayment,biweeklyPaymentAmounts},initialCount):0;
  const preferredDay=Math.min(Math.max(Math.round(dispersionNumber(pickFirst(a.preferredPaymentDay,o.preferredPaymentDay,a.firstPaymentDay,o.firstPaymentDay),15)),1),28);
  const signedAt=pickFirst(c.signedAt,a.signedAt,a.contractSignedAt,c.contractSignedAt,new Date().toISOString());
  const dispersionDate=pickFirst(a.dispersionDate,a.disbursedAt,a.dispersedAt,o.dispersionDate,o.disbursedAt,p.dispersionDate,p.disbursedAt);
  const amountToDisperse=dispersionNumber(b.amountToDisperse,b.procedureAmount);
  const annualRate=dispersionNumber(pickFirst(o.annualInterestRate,a.annualInterestRate,o.rate,a.rate),0);
  const ordinaryAnnualRate=normalizeOrdinaryAnnualRate(p);
  const interestCalculationBase=normalizeInterestCalculationBase(p);
  const paymentCalendarSignature=getPaymentCalendarSignature({paymentFrequency:paymentConfig.paymentFrequency,paymentDayOption:paymentConfig.paymentDayOption,paymentDays:paymentConfig.paymentDays,termMonths,periodsPerMonth,numberOfPeriods,startDate:dispersionDate||signedAt,signedAt,dispersionDate});
  return {approvedAmount,monthlyPayment,termMonths,interestRateType:dispersionInterestRateType(p),initialCount,initialEach,initialTotal,preferredDay,signedAt,dispersionDate,amountToDisperse,provider,procedure,annualRate,ordinaryAnnualRate,interestCalculationBase,procedureAmount:b.procedureAmount,patientProcedureAmount:b.patientProcedureAmount,providerBaseAmount:b.providerBaseAmount,providerExtraAmount:b.providerExtraAmount,commercialSpread:b.commercialSpread,pulzzoCommercialFee:b.pulzzoCommercialFee,openingFeeRate:b.openingFeeRate,openingFeeAmount:b.openingFeeAmount,openingFeeBaseAmount:b.openingFeeBaseAmount,openingFeeIvaAmount:b.openingFeeIvaAmount,openingFeeTaxVersion:b.openingFeeTaxVersion,openingFeeTaxReviewPending:b.openingFeeTaxReviewPending,financialTermsReviewPending:b.financialTermsReviewPending,openingFeeMode:b.openingFeeMode,upfrontOpeningFeeDue:b.upfrontOpeningFeeDue,totalFinancedAmount:b.totalFinancedAmount,...paymentConfig,periodsPerMonth,numberOfPeriods,paymentAmountPerPeriod,biweeklyPaymentAmounts,paymentCalendarSignature};
}

function dispersionApplicationCode(p){
  const a=p.application||{};
  const value=pickFirst(p.code,a.applicationId,p.id,a.loanId,a.requestId,a.folio,'No especificado');
  return String(value).startsWith('APP-CRM-')?'Folio pendiente de asignación':value;
}
function dispersionProviderIsDispersed(row){
  const date=String(row?.dispersionDate||row?.dispersedAt||'').slice(0,10);
  const actualDate=/^\d{4}-\d{2}-\d{2}$/.test(date)&&dispersionDateOnly(date)===date;
  return actualDate||['dispersada','dispersado','dispersed','paid','pagado','pagada'].includes(String(row?.status||'').trim().toLowerCase());
}
function dispersionGeneratedProviderPayments(p,terms){
  const a=p.application||{}, o=p.offer||{};
  const fromStored=Array.isArray(a.providerDispersions)&&a.providerDispersions.length?a.providerDispersions:(Array.isArray(o.providerDispersions)&&o.providerDispersions.length?o.providerDispersions:[]);
  const sourceKind=Array.isArray(a.providerDispersions)&&a.providerDispersions.length?'application':fromStored.length?'offer':'generated';
  const normalize=(row,i)=>{
    const raw=pickFirst(row.amount,row.cost,row.monto,row.amountToDisperse);
    const missing=raw===undefined||raw===null||String(raw).trim()==='';
    const text=typeof raw==='string'?raw.replace(/(?:MXN|\$|\s|,)/gi,''):String(raw);
    const parsed=!missing&&/^-?\d+(?:\.\d+)?$/.test(text)?Number(text):NaN;
    const valid=Number.isFinite(parsed)&&parsed>=0&&Math.abs(parsed-roundToCents(parsed))<0.0000001;
    const normalized={
      id:row.id||`provider-${i+1}`,
      payoutId:row.payoutId||row.id||'',
      procedureId:row.procedureId||'',
      providerId:row.providerId||row.doctorId||'',
      phaseAllocationId:row.phaseAllocationId||'',
      phaseLabel:row.phaseLabel||'',
      reference:row.reference||row.dispersionReference||'',
      provider:pickFirst(row.provider,row.providerName,row.doctorName,row.clinicName,terms.provider,'No especificado'),
      concept:pickFirst(row.concept,row.procedure,row.procedureName,row.description,terms.procedure,'No especificado'),
      amount:valid?roundToCents(parsed):null,
      amountValidation:valid?'valid':missing?'missing':'invalid',
      status:dispersionProviderIsDispersed(row)?'Dispersada':(row.status||''),
      dispersionDate:pickFirst(row.dispersionDate,row.dispersedAt,''),
      receiptName:pickFirst(row.receiptName,row.dispersionReceiptName,row.fileName,''),
      receiptUrl:pickFirst(row.receiptUrl,row.dispersionReceiptUrl,row.fileUrl,'')
    };
    const signature=servicingPayoutSourceSignature(normalized);
    const mapped=(Array.isArray(p.demoServicingIdentity?.payouts)?p.demoServicingIdentity.payouts:[]).find(item=>item.sourceKind===sourceKind&&item.sourceIndex===i&&item.sourceSignature===signature);
    if(mapped){normalized.payoutId=normalized.payoutId||mapped.payoutId;normalized.procedureId=normalized.procedureId||mapped.procedureId;normalized.providerId=normalized.providerId||mapped.providerId;}
    return normalized;
  };
  // Stored allocations are evidence. Neither a zero nor a missing row means the full payout.
  if(fromStored.length)return fromStored.map(normalize);
  const rows=[];
  if(Array.isArray(a.procedureProviders)&&a.procedureProviders.length){
    a.procedureProviders.forEach((x,i)=>rows.push(normalize({id:x.payoutId||undefined,payoutId:x.payoutId||((x.procedureId||x.id)?`${p.id}:payout:${x.procedureId||x.id}`:''),procedureId:x.procedureId||x.id||'',providerId:x.providerId||x.doctorId||'',provider:x.provider,concept:x.procedure,amount:x.cost},i)));
  }else if(a.procedureCosts&&typeof a.procedureCosts==='object'){
    Object.entries(a.procedureCosts).forEach(([procedure,cost],i)=>rows.push(normalize({providerId:a.procedureProviderIds?.[procedure]||'',provider:a.procedureProviderAssignments?.[procedure]||a.doctorName||o.providerName,concept:procedure,amount:cost},i)));
  }else if(Array.isArray(o.financedProcedures)&&o.financedProcedures.length){
    o.financedProcedures.filter(x=>x.selected!==false).forEach((x,i)=>rows.push(normalize({id:x.payoutId||undefined,payoutId:x.payoutId||((x.procedureId||x.id)?`${p.id}:payout:${x.procedureId||x.id}`:''),procedureId:x.procedureId||x.id||'',providerId:x.providerId||x.doctorId||'',provider:x.providerName,concept:x.procedure||x.procedureName,amount:pickFirst(x.cost,x.amount)},i)));
  }
  if(!rows.length)rows.push(normalize({provider:terms.provider,concept:terms.procedure,amount:terms.amountToDisperse},0));
  return rows;
}
function dispersionProviderPayments(p,terms,canDisperse){
  const rows=dispersionGeneratedProviderPayments(p,terms);
  return rows.map((row,i)=>{
    const isDispersed=dispersionProviderIsDispersed(row);
    const status=isDispersed?'Dispersada':row.amountValidation!=='valid'?'Requiere revisión':row.amount===0?'Sin importe por dispersar':(canDisperse?'Lista para liberar':'Bloqueada');
    return {...row,index:i,status};
  });
}

function dispersionEnsureProviderDispersions(p){
  const a=p.application||(p.application={});
  const terms=dispersionTerms(p);
  if(!Array.isArray(a.providerDispersions)||!a.providerDispersions.length){
    a.providerDispersions=dispersionGeneratedProviderPayments(p,terms).map((row,i)=>({
      id:row.id||`provider-${i+1}`,
      payoutId:row.payoutId||row.id||'',
      procedureId:row.procedureId||'',
      providerId:row.providerId||'',
      reference:row.reference||'',
      provider:row.provider,
      concept:row.concept,
      amount:row.amount,
      amountValidation:row.amountValidation,
      status:row.status||'',
      dispersionDate:row.dispersionDate||'',
      receiptName:row.receiptName||'',
      receiptUrl:row.receiptUrl||''
    }));
  }
  return a.providerDispersions;
}
function dispersionUpdateProviderReceiptName(input,index){
  const label=document.getElementById(`providerReceiptName-${index}`);
  const file=input?.files&&input.files[0];
  if(label)label.textContent=file?file.name:'Sin archivo seleccionado';
}
function dispersionReadyForRelease(p){
  const terms=dispersionTerms(p),rows=dispersionBuildSchedule(p);
  return dispersionContractSigned(p)&&dispersionInitialCovered(rows)>=terms.initialCount&&dispersionUpfrontOpeningFeePending(p,terms)<=0;
}
// Internal payout assignments preserve the accepted offer and its financial terms.
function dispersionExactCents(value){
  if(value===null||value===undefined||String(value).trim()==='')return null;
  const n=Number(value),c=Math.round(n*100);
  return Number.isFinite(n)&&n>=0&&Number.isSafeInteger(c)&&Math.abs(n*100-c)<1e-7?c:null;
}
function dispersionExactTotal(rows,total){
  const expected=dispersionExactCents(total),values=rows.map(r=>dispersionExactCents(r.amount)),sum=values.reduce((a,b)=>a+b,0);
  return expected!==null&&values.every(c=>c!==null)&&Number.isSafeInteger(sum)&&sum===expected;
}
function dispersionBeneficiarySource(p,procedureId){
  const matches=(p.offer?.financedProcedures||[]).filter(x=>x.selected!==false&&String(x.procedureId||x.id)===String(procedureId));
  if(matches.length!==1)return null;
  const procedure=matches[0],original=(p.offer?.providerDispersions||[]).filter(x=>x.procedureId===procedureId);
  if(original.some(x=>dispersionExactCents(x.amount)===null))return null;
  const amount=original.length?original.reduce((sum,x)=>sum+dispersionExactCents(x.amount),0)/100:procedure.providerPayout??procedure.approvedCost;
  const cents=dispersionExactCents(amount);if(cents===null||cents<=0)return null;
  return {procedure,cents,signature:JSON.stringify([servicingProcedureSourceSignature(procedure),cents])};
}
function dispersionBeneficiaryPlan(p,procedureId){
  const plan=p.application?.beneficiaryPlans?.[procedureId],source=dispersionBeneficiarySource(p,procedureId);
  if(!plan||!source||plan.version!==1||plan.sourceSignature!==source.signature||plan.totalCents!==source.cents||!Array.isArray(plan.beneficiaries)||!plan.beneficiaries.length)return null;
  const ids=new Set();let total=0;
  for(const item of plan.beneficiaries){
    if(!item.providerId||ids.has(item.providerId)||db.providers.filter(x=>x.id===item.providerId).length!==1||!Number.isSafeInteger(item.cents)||item.cents<=0)return null;
    ids.add(item.providerId);total+=item.cents;
  }
  if(total!==source.cents)return null;
  const rows=(p.application?.providerDispersions||[]).filter(x=>x.procedureId===procedureId);
  if(!rows.length||rows.some(x=>!x.payoutId||!ids.has(x.providerId)||dispersionExactCents(x.amount)===null)||new Set(rows.map(x=>x.payoutId)).size!==rows.length)return null;
  if(plan.beneficiaries.some(item=>rows.filter(x=>x.providerId===item.providerId).reduce((sum,x)=>sum+dispersionExactCents(x.amount),0)!==item.cents))return null;
  return plan;
}
function dispersionProcedureHasBeneficiary(p,procedure,providerId){
  if(Object.prototype.hasOwnProperty.call(p.application?.beneficiaryPlans||{},procedure.procedureId))return !!dispersionBeneficiaryPlan(p,procedure.procedureId)?.beneficiaries.some(x=>x.providerId===providerId);
  return procedure.providerId===providerId;
}
function dispersionSaveBeneficiaries(patientId,procedureId,items){
  if(!requireCapability('authorizeDisbursement'))return {ok:false,error:'Tu sesión no permite autorizar dispersiones.'};
  const matches=db.patients.filter(x=>x.id===patientId),p=matches.length===1?matches[0]:null,source=p&&dispersionBeneficiarySource(p,procedureId);
  if(!source||!dispersionContractSigned(p))return {ok:false,error:'Revisa el procedimiento único y su contrato firmado.'};
  const current=dispersionGeneratedProviderPayments(p,dispersionTerms(p)),owned=current.filter(x=>x.procedureId===procedureId);
  if(!owned.length||owned.some(x=>dispersionProviderIsDispersed(x))||!dispersionExactTotal(owned,source.cents/100))return {ok:false,error:'El reparto cambió, requiere conciliación o ya tiene una liberación.'};
  if(!Array.isArray(items)||!items.length)return {ok:false,error:'Agrega al menos un beneficiario.'};
  const beneficiaries=[],ids=new Set();
  for(const item of items){const providers=db.providers.filter(x=>x.id===item.providerId),cents=dispersionExactCents(item.amount);
    if(providers.length!==1||ids.has(item.providerId)||cents===null||cents<=0)return {ok:false,error:'Cada beneficiario requiere un ID único y un importe positivo con dos decimales.'};
    ids.add(item.providerId);beneficiaries.push({providerId:item.providerId,cents});
  }
  if(beneficiaries.reduce((sum,x)=>sum+x.cents,0)!==source.cents)return {ok:false,error:'La suma debe coincidir exactamente con el total autorizado, sin excederlo ni un centavo.'};
  const plan={version:1,sourceSignature:source.signature,totalCents:source.cents,beneficiaries};
  if(JSON.stringify(dispersionBeneficiaryPlan(p,procedureId))===JSON.stringify(plan))return {ok:true,alreadySaved:true};
  const replacements=beneficiaries.map(item=>{const provider=db.providers.find(x=>x.id===item.providerId),id=`${patientId}:beneficiary:${procedureId}:${item.providerId}`;return {id,payoutId:id,procedureId,providerId:item.providerId,provider:providerDisplayName(provider),concept:source.procedure.procedureName||source.procedure.procedure,amount:item.cents/100,status:'Lista para liberar'};});
  const next=current.filter(x=>x.procedureId!==procedureId).concat(replacements);
  if(!dispersionExactTotal(next,dispersionTerms(p).amountToDisperse)||new Set(next.map(x=>x.payoutId)).size!==next.length)return {ok:false,error:'Revisa el total agregado autorizado y los IDs de pago.'};
  const token=dispersionCaptureRollback(p,'authorizeDisbursement');if(!token)return {ok:false,error:'La sesión o los datos cambiaron. Recarga antes de guardar.'};
  const raw=p.application.providerDispersions?.length?p.application.providerDispersions:p.offer.providerDispersions||[];
  p.application.providerDispersions=raw.filter(x=>x.procedureId!==procedureId).concat(replacements);
  p.application.beneficiaryPlans={...(p.application.beneficiaryPlans||{}),[procedureId]:plan};
  dispersionReceiptEvent(p,'Reparto por beneficiario registrado',`${procedureId} · ${beneficiaries.length} beneficiarios · ${fmtMoney(source.cents/100)} · una misma fecha`);
  if(!dispersionCommitActivation(p,token))return {ok:false,error:'No se guardó el reparto. Recarga y revisa el almacenamiento.'};
  return {ok:true};
}
function dispersionBeneficiaryRowHtml(item={}){
  return `<div class="beneficiary-edit-row" data-beneficiary-row><label>Beneficiario<select data-beneficiary-provider><option value="">Selecciona un beneficiario</option>${db.providers.map(x=>`<option value="${escapeAttr(x.id)}" ${x.id===item.providerId?'selected':''}>${escapeHtml(providerDisplayName(x))}</option>`).join('')}</select></label><label>Importe<input data-beneficiary-amount inputmode="decimal" value="${escapeAttr(item.amount==null?'':fmtMoney(item.amount))}" onblur="if(/^[0-9]+(?:[.][0-9]{1,2})?$/.test(this.value))this.value=fmtMoney(Number(this.value))"></label><button type="button" class="btn btn-secondary beneficiary-remove" aria-label="Quitar beneficiario" title="Quitar beneficiario" onclick="this.closest('[data-beneficiary-row]').remove()">×</button></div>`;
}
function dispersionBeneficiaryTableHtml(p){
  const plans=p.application?.beneficiaryPlans||{};
  const rows=dispersionGeneratedProviderPayments(p,dispersionTerms(p)).filter(row=>plans[row.procedureId]&&dispersionBeneficiaryPlan(p,row.procedureId));
  if(!rows.length)return '';
  return `<section class="beneficiary-allocation-summary"><h4>Asignación por beneficiario</h4><p>Distribución del mismo total autorizado. No son importes adicionales.</p><table class="patient-procedure-table"><thead><tr><th>Procedimiento</th><th>Beneficiario</th><th>Importe asignado</th></tr></thead><tbody>${rows.map(row=>`<tr><td>${escapeHtml(row.concept)}</td><td>${escapeHtml(providerDisplayName(db.providers.find(x=>x.id===row.providerId)||{id:row.providerId}))}</td><td class="money">${fmtMoney(row.amount)}</td></tr>`).join('')}</tbody></table></section>`;
}

function dispersionBeneficiaryEditorHtml(p){
  return (p.offer?.financedProcedures||[]).filter(x=>x.selected!==false).map((proc,index)=>{
    const id=String(proc.procedureId||proc.id),source=dispersionBeneficiarySource(p,id);if(!source)return '';
    const rows=dispersionGeneratedProviderPayments(p,dispersionTerms(p)).filter(x=>x.procedureId===id);if(!rows.length)return '';
    const locked=rows.some(x=>dispersionProviderIsDispersed(x))||!can('authorizeDisbursement')||!dispersionContractSigned(p);
    return `<section class="dispersion-card"><h4>Reparto de ${escapeHtml(proc.procedureName||'procedimiento')}</h4><p>Total autorizado: ${fmtMoney(source.cents/100)}. Los beneficiarios comparten una misma fecha de entrega. El total del paciente no cambia.</p>${locked?'<p>Reparto bloqueado: requiere contrato, permiso vigente y ninguna liberación previa.</p>':`<div id="beneficiaryRows-${index}">${rows.map(dispersionBeneficiaryRowHtml).join('')}</div><button class="btn btn-secondary btn-sm" type="button" onclick="document.getElementById('beneficiaryRows-${index}').insertAdjacentHTML('beforeend',dispersionBeneficiaryRowHtml())">Agregar beneficiario</button><button class="btn btn-primary btn-sm" type="button" onclick="dispersionSaveBeneficiariesFromDom(${escapeAttr(JSON.stringify(p.id))},${escapeAttr(JSON.stringify(id))},${index})">Guardar reparto de este procedimiento</button><p role="status" id="beneficiaryStatus-${index}"></p>`}</section>`;
  }).join('');
}
function dispersionSaveBeneficiariesFromDom(patientId,procedureId,index){
  const rows=[...document.querySelectorAll(`#beneficiaryRows-${index} [data-beneficiary-row]`)].map(row=>({providerId:row.querySelector('[data-beneficiary-provider]').value,amount:row.querySelector('[data-beneficiary-amount]').value.replace(/[$,]/g,'')}));
  const result=dispersionSaveBeneficiaries(patientId,procedureId,rows),status=document.getElementById(`beneficiaryStatus-${index}`);
  if(!result.ok){
    let message=result.error;const p=db.patients.find(x=>x.id===patientId),source=p&&dispersionBeneficiarySource(p,procedureId),cents=rows.map(x=>dispersionExactCents(x.amount));
    if(source&&cents.every(x=>x!==null)){const sum=cents.reduce((a,b)=>a+b,0);if(sum>source.cents)message=`La suma (${fmtMoney(sum/100)}) excede el total autorizado (${fmtMoney(source.cents/100)}) por ${fmtMoney((sum-source.cents)/100)}.`;}
    if(status){status.textContent=message;status.className='beneficiary-error';status.setAttribute('role','alert');status.setAttribute('aria-live','assertive');}
    document.getElementById('toast')?.classList.remove('show');return result;
  }
  renderPatientDetail();toast('Reparto guardado; total del paciente conservado.');return result;
}

// Phase allocations partition existing payouts; they never add principal or another provider total.
function dispersionPhaseTargets(patientId){
  const matches=db.patients.filter(p=>p.id===patientId);if(matches.length!==1)return [];
  const p=matches[0],sources=servicingIdentitySources(p),raw=p.application?.providerDispersions||p.offer?.providerDispersions||[],groups=new Map();
  sources.payouts.forEach((row,index)=>{
    if(!row.resolved||row.amountValidation!=='valid'||sources.payouts.filter(x=>x.payoutId===row.payoutId).length!==1)return;
    if(db.providers.filter(x=>x.id===row.providerId).length!==1||sources.procedures.filter(x=>x.resolved&&x.procedureId===row.procedureId&&dispersionProcedureHasBeneficiary(p,x,row.providerId)).length!==1)return;
    const entry=raw[index]||{},key=entry.phaseAllocationId||row.payoutId;
    if(!groups.has(key))groups.set(key,{allocationId:key,providerId:row.providerId,procedureId:row.procedureId,provider:raw[index]?.provider||row.providerId,concept:row.concept,total:0,phases:[],rows:[]});
    const group=groups.get(key);group.total=roundToCents(group.total+row.amount);group.rows.push(row);
    if(entry.phaseAllocationId)group.phases.push({id:entry.phaseId,label:entry.phaseLabel,percent:entry.phasePercent,amount:row.amount,status:dispersionProviderIsDispersed(raw[index])?'liberada':'pendiente',evidence:entry.phaseEvidence||'',kamValidated:entry.phaseKamValidated===true,releasedAt:entry.dispersionDate||'',releasedBy:entry.phaseReleasedBy||''});
  });
  return [...groups.values()].map(group=>({...group,locked:group.rows.some(r=>dispersionProviderIsDispersed({status:r.status,dispersionDate:r.paidAt})),valid:group.rows.every(r=>r.providerId===group.providerId&&r.procedureId===group.procedureId)}));
}
function dispersionSavePhaseAllocation(patientId,allocationId,phases,total){
  if(!requireCapability('authorizeDisbursement'))return {ok:false,error:'Tu sesión no permite autorizar dispersiones.'};
  const p=db.patients.find(p=>p.id===patientId),target=dispersionPhaseTargets(patientId).find(g=>g.allocationId===allocationId);
  if(!p||!target||!target.valid||target.locked||!(target.total>0)||Number(total)!==target.total)return {ok:false,error:'La asignación cambió, no tiene IDs únicos o ya tiene una liberación. No se guardó.'};
  try{const legacy=JSON.parse(localStorage.getItem('pulzzo_v1_ops_v1')||'null');if(legacy?.phases?.[patientId]?.phases?.some(r=>r.status==='liberada'))return {ok:false,error:'Las fases históricas requieren conciliación antes de configurar nuevas liberaciones.'};}catch(error){return {ok:false,error:'No se pudo revisar el historial de fases.'};}
  const checked=window.PulzzoV1.validatePhases(phases);if(!checked.ok)return checked;
  if(new Set(checked.phases.map(x=>x.id)).size!==checked.phases.length)return {ok:false,error:'Cada fase requiere un ID único.'};
  const calculated=window.PulzzoV1.phaseAmounts(target.total,checked.phases);
  if(calculated.some(x=>x.amount<0)||roundToCents(calculated.reduce((s,x)=>s+x.amount,0))!==target.total)return {ok:false,error:'Las fases exceden el total autorizado.'};
  const rows=dispersionGeneratedProviderPayments(p,dispersionTerms(p)),terms=dispersionTerms(p);
  if(rows.some(x=>x.amountValidation!=='valid')||!dispersionExactTotal(rows,terms.amountToDisperse))return {ok:false,error:'Las asignaciones no coinciden con el total autorizado.'};
  const ids=new Set(target.rows.map(x=>x.payoutId)),original=p.application?.providerDispersions?.length?p.application.providerDispersions:p.offer.providerDispersions;
  const next=[];let inserted=false;
  rows.forEach((row,index)=>{
    if(!ids.has(row.payoutId)){next.push({...original[index],...row});return;}
    if(inserted)return;inserted=true;
    calculated.forEach(phase=>{const id=allocationId+':phase:'+phase.id;next.push({...row,id,payoutId:id,providerId:target.providerId,procedureId:target.procedureId,amount:phase.amount,status:'Lista para liberar',dispersionDate:'',receiptName:'',receiptUrl:'',phaseAllocationId:allocationId,phaseAllocationTotal:target.total,phaseId:phase.id,phaseLabel:phase.label,phasePercent:phase.percent,phaseEvidence:'',phaseKamValidated:false});});
  });
  if(new Set(next.map(x=>x.payoutId)).size!==next.length)return {ok:false,error:'Los IDs de las fases están duplicados.'};
  const token=dispersionCaptureRollback(p,'authorizeDisbursement');if(!token)return {ok:false,error:'No se pudo iniciar el guardado.'};
  p.application.providerDispersions=next;
  dispersionReceiptEvent(p,'Plantilla de fases registrada',`${target.providerId} · ${target.procedureId} · total ${fmtMoney(target.total)}`);
  if(!dispersionCommitActivation(p,token))return {ok:false,error:'No se guardaron las fases. Recarga y revisa el almacenamiento.'};
  return {ok:true,book:dispersionPhaseTargets(patientId).find(g=>g.allocationId===allocationId)};
}
function dispersionReleaseAllocatedPhase(patientId,allocationId,phaseId,input){
  const target=dispersionPhaseTargets(patientId).find(g=>g.allocationId===allocationId),p=db.patients.find(p=>p.id===patientId);
  if(!p||!target||!target.valid||Number(input.total)!==target.total)return {ok:false,error:'Revisa la asignación por ID y su total autorizado.'};
  const rows=p.application?.providerDispersions||[],index=rows.findIndex(r=>r.phaseAllocationId===allocationId&&r.phaseId===phaseId);
  if(index<0)return {ok:false,error:'Guarda los porcentajes para esta asignación antes de liberar.'};
  if(selectedPatientId!==patientId)return {ok:false,error:'El expediente seleccionado cambió.'};
  const ok=dispersionMarkProviderDispersed(index,{phaseId,evidence:input.evidence,kamValidated:input.kamValidated,date:input.date,reference:String(input.reference||input.evidence||'').trim()});
  return ok?{ok:true,book:dispersionPhaseTargets(patientId).find(g=>g.allocationId===allocationId),demo:true}:{ok:false,error:'No se liberó. Revisa fecha, evidencia, validación, permisos y condiciones de dispersión indicadas.'};
}
window.PulzzoPhaseLedger={targets:dispersionPhaseTargets,save:dispersionSavePhaseAllocation,release:dispersionReleaseAllocatedPhase};

function dispersionMarkProviderDispersed(index,phaseInput=null){
  if(!requireCapability('authorizeDisbursement'))return false;
  const p=contractSelectedPatient(); if(!p)return;
  if(!dispersionReadyForRelease(p)){toast('Completa contrato, pagos iniciales y comisión upfront antes de dispersar.');return false;}
  const a=p.application||(p.application={});
  const rows=JSON.parse(JSON.stringify(Array.isArray(a.providerDispersions)&&a.providerDispersions.length?a.providerDispersions:dispersionGeneratedProviderPayments(p,dispersionTerms(p))));
  const row=rows[index];
  if(!row)return;
  if(row.phaseAllocationId){
    const group=rows.filter(r=>r.phaseAllocationId===row.phaseAllocationId),position=group.findIndex(r=>r.id===row.id);
    if(!phaseInput||phaseInput.phaseId!==row.phaseId||!String(phaseInput.evidence||'').trim()||phaseInput.kamValidated!==true||group.slice(0,position).some(r=>Number(r.amount)>0&&!dispersionProviderIsDispersed(r))||group.some(r=>r.providerId!==row.providerId||r.procedureId!==row.procedureId||r.phaseAllocationTotal!==row.phaseAllocationTotal)||roundToCents(group.reduce((sum,r)=>sum+Number(r.amount),0))!==row.phaseAllocationTotal){toast('Revisa evidencia, validación, orden de fases y total autorizado. Usa la sección de fases.');return false;}
  }
  if(dispersionProviderIsDispersed(row)){toast('Este pago al proveedor ya fue dispersado.');return false;}
  const terms=dispersionTerms(p);
  const checked=dispersionGeneratedProviderPayments(p,terms);
  if(checked.some(item=>item.amountValidation!=='valid')||!(checked[index]?.amount>0)){toast('Revisa los importes asignados. No se puede dispersar un monto faltante, inválido o igual a cero.');return false;}
  const total=roundToCents(checked.reduce((sum,item)=>sum+item.amount,0));
  if(!dispersionExactTotal(checked,terms.amountToDisperse)){toast('Revisa la asignación: las dispersiones no coinciden con el total autorizado.');return false;}
  const date=phaseInput?.date||document.getElementById(`providerDispersionDate-${index}`)?.value;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))||dispersionDateOnly(date)!==date||date>dispersionBusinessDateMX()){toast('Captura una fecha real de dispersión válida, sin fechas futuras.');return false;}
  const reference=String(phaseInput?.reference||phaseInput?.evidence||document.getElementById(`providerDispersionReference-${index}`)?.value||'').trim();
  if(!reference){toast('Captura la referencia del registro de dispersión. El sistema solo anota el movimiento; no dispara un SPEI.');return false;}
  if(Object.keys(a.beneficiaryPlans||{}).length){
    if(Object.keys(a.beneficiaryPlans).some(id=>!dispersionBeneficiaryPlan(p,id))){toast('El reparto autorizado cambió. Revisa la conciliación antes de liberar.');return false;}
    if(rows.some(r=>dispersionProviderIsDispersed(r)&&String(r.dispersionDate||r.dispersedAt||'').slice(0,10)!==date)){toast('Este reparto sólo permite entregas en la misma fecha.');return false;}
  }
  const activation=dispersionPrepareActivation(p,date);
  if(activation.error){toast(activation.error);return false;}
  const rollbackToken=dispersionCaptureRollback(p,'authorizeDisbursement');if(!rollbackToken)return false;
  const file=document.getElementById(`providerReceiptInput-${index}`)?.files?.[0];
  a.providerDispersions=rows;
  row.dispersionDate=date;
  row.dispersedAt=date;
  row.status='Dispersada';
  row.reference=reference;
  row.dispersionReference=reference;
  if(row.phaseAllocationId){row.phaseEvidence=String(phaseInput.evidence).trim();row.phaseKamValidated=true;row.phaseReleasedBy=session.id;}
  if(file){row.receiptName=file.name;row.receiptUrl=`#comprobante-proveedor-${encodeURIComponent(row.id||index)}-${encodeURIComponent(file.name)}`;}
  const allDispersed=rows.length&&rows.every((r,i)=>checked[i].amount===0||dispersionProviderIsDispersed(r));
  if(allDispersed){
    const completedDate=rows.map(r=>String(r.dispersionDate||r.dispersedAt||'').slice(0,10)).filter(Boolean).sort().pop()||date;
    a.dispersionDate=completedDate;
    a.disbursedAt=completedDate;
    a.dispersionStatus='dispersed';
    a.disbursementStatus='Dispersada';
    a.dispersionReceiptName=rows.map(r=>r.receiptName).filter(Boolean).join(', ');
    a.dispersionReference=rows.map(r=>r.reference||r.dispersionReference).filter(Boolean).join(', ')||reference;
    a.dispersionMethod=a.dispersionMethod||'Registro manual';
    if(activation.rows)p.paymentSchedule=activation.rows;
    dispersionEnsureSchedule(p);
  }
  dispersionReceiptEvent(p,'Dispersión a proveedor registrada',`${row.provider} · ${row.concept} · ${fmtMoney(row.amount)} · ${formatMaybeDate(date)} · Ref. ${reference}`);
  if(!dispersionCommitActivation(p,rollbackToken))return false; patientTab='dispersion'; renderPatientDetail(); toast('Dispersión a proveedor guardada');return true;
}

// Version 1 applies only to newly quoted offers. Historical contracts are never enrolled by reading.
function dispersionCommitActivation(p,rollbackToken){
  const snapshot=rollbackToken&&dispersionRollbackSnapshots.get(rollbackToken);
  if(!snapshot||snapshot.patient!==p||snapshot.capability!=='authorizeDisbursement')return false;
  try{
    if(!can('authorizeDisbursement')||snapshot.actorId!==session.id||snapshot.sessionId!==session.sessionId)throw new Error('Staff authorization changed');
    if(snapshot.storageBefore!==dispersionLedgerStorageVersion||localStorage.getItem(DEMO_STORAGE_KEY)!==dispersionLedgerStorageVersion)throw new Error('Concurrent state change');
    persist();dispersionRollbackSnapshots.delete(rollbackToken);return true;
  }catch(error){
    dispersionRollbackReceipt(rollbackToken);
    toast('No se guardó la dispersión. Revisa almacenamiento o recarga si otra pestaña cambió los datos.');return false;
  }
}
function dispersionCreateContractedSchedule(p,startDate){
  const t=dispersionTerms(p);
  return {version:1,startDate,principal:t.totalFinancedAmount,ordinaryAnnualRate:t.ordinaryAnnualRate,
    interestCalculationBase:t.interestCalculationBase,paymentFrequency:t.paymentFrequency,paymentDayOption:t.paymentDayOption,
    numberOfPeriods:t.numberOfPeriods,initialCount:t.initialCount,regularPayment:t.paymentAmountPerPeriod,
    dueDates:dispersionGeneratePaymentDates(startDate,t,t.numberOfPeriods)};
}
function dispersionContractedScheduleIssue(p,actualDate){
  const t=dispersionTerms(p),q=p.offer?.contractedSchedule;
  if(t.financialTermsReviewPending)return openingFeeTaxNotice(p);
  if(p.offer?.disbursementSchedulePolicyVersion!==1||!q||q.version!==1)return 'El contrato histórico requiere revisión antes de ajustar el devengo por dispersión; no se modificaron sus condiciones.';
  const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&dispersionDateOnly(d)===d;
  if(!validDate(q.startDate)||!Array.isArray(q.dueDates)||q.dueDates.length!==q.numberOfPeriods||q.dueDates.some((d,i)=>!validDate(d)||d<=(i?q.dueDates[i-1]:q.startDate)))return 'Revisión requerida: el calendario contractual contiene fechas inválidas.';
  if(actualDate&&(!validDate(actualDate)||actualDate<q.startDate||actualDate>=q.dueDates[0]))return 'Revisión requerida: la dispersión debe estar entre la fecha de cotización y el primer vencimiento contractual.';
  if(!(q.principal>0)||!Number.isFinite(q.principal)||!Number.isFinite(q.ordinaryAnnualRate)||q.ordinaryAnnualRate<0)return 'Revisión requerida: el capital o la tasa contractual no son válidos.';
  if(!(q.regularPayment>0)||!Number.isFinite(q.regularPayment))return 'Revisión requerida: la cuota aceptada no es válida.';
  if(q.principal!==t.totalFinancedAmount||q.ordinaryAnnualRate!==t.ordinaryAnnualRate||q.interestCalculationBase!==t.interestCalculationBase||q.paymentFrequency!==t.paymentFrequency||q.paymentDayOption!==t.paymentDayOption||q.numberOfPeriods!==t.numberOfPeriods||q.initialCount!==t.initialCount||q.regularPayment!==t.paymentAmountPerPeriod)return 'Revisión requerida: las condiciones actuales no coinciden con la cotización contractual.';
  return '';
}
function dispersionPrepareActivation(p,date){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))||dispersionDateOnly(date)!==date||date>dispersionBusinessDateMX())return {error:'Captura una fecha real de dispersión válida, sin fechas futuras.'};
  const t=dispersionTerms(p);
  if(t.financialTermsReviewPending)return {error:openingFeeTaxNotice(p)};
  if(t.dispersionDate)return {error:'La dispersión ya está registrada. Cualquier corrección requiere revisión; no se reescribe el contrato.'};
  if(t.interestCalculationBase!=='outstanding_balance')return {rows:null};
  const error=dispersionContractedScheduleIssue(p,date);if(error)return {error};
  if((p.application?.providerDispersions||[]).some(r=>dispersionProviderIsDispersed(r)&&String(r.dispersionDate||r.dispersedAt||'').slice(0,10)!==date))return {error:'Revisión requerida: las dispersiones parciales en fechas diferentes necesitan un devengo por tramos autorizado.'};
  // A separately collected opening fee is not principal or interest and needs no reallocation.
  const movements=(p.payments||[]).filter(m=>m.paymentType!=='commission_upfront'&&m.paymentType!=='reversal');
  if(movements.length||(p.paymentSchedule||[]).some(r=>dispersionHasRealPaymentActivity(r)||dispersionConceptDefs().some(d=>Number(r[d.paid])>0)))return {error:'Revisión contable requerida: existen pagos de capital o interés que necesitan conciliación antes de cambiar el devengo.'};
  return dispersionValidateContractedQuote(p,date);
}
function dispersionValidateContractedQuote(p,date){
  const error=dispersionContractedScheduleIssue(p,date);if(error)return {error};
  const candidate=JSON.parse(JSON.stringify(p));candidate.application={...candidate.application,dispersionDate:date,disbursedAt:date};candidate.contract={...candidate.contract,signedAt:p.offer.contractedSchedule.startDate};candidate.paymentSchedule=[];
  const rows=dispersionBuildSchedule(candidate),q=p.offer.contractedSchedule;
  if(rows.length!==q.numberOfPeriods||rows.some((r,i)=>r.capital<=0||(i<rows.length-1&&Math.abs(r.payment-q.regularPayment)>0.005))||!dispersionLastCuotaAccepted(p,q.regularPayment,rows.at(-1).payment))return {error:'Revisión requerida: la cuota aceptada no amortiza el crédito en el calendario contratado. No se modificó cuota ni plazo.'};
  return {rows};
}

function dispersionContractedScheduleNoticeHtml(p,rows){
  if(p.offer?.disbursementSchedulePolicyVersion!==1)return '';
  const issue=dispersionContractedScheduleIssue(p,dispersionTerms(p).dispersionDate);
  if(issue)return `<div class="payment-prepay-note">${escapeHtml(issue)}</div>`;
  const last=rows.at(-1),q=p.offer.contractedSchedule;
  return `<div class="payment-prepay-note">Cuota regular contratada: ${fmtMoney(q.regularPayment)}. Se conservan ${q.numberOfPeriods} vencimientos. Última cuota de ajuste: ${fmtMoney(last?.payment||0)}. El interés sobre saldo insoluto inicia en la fecha real de dispersión; antes de dispersar, los importes son una proyección.</div>`;
}
function dispersionRetainContractedRows(existing){
  return existing.map(old=>{
    const row={...old};
    if(dispersionIsClosedPaymentStatus(row.status))return {...row,dpd:0};
    if(dispersionIsExtensionActiveRow(row))dispersionNormalizeExtensionActiveRow(row,old);
    row.dpd=row.pendingAmount>0?dispersionDaysPastDue(row.currentDueDate||row.dueDate):0;
    if(row.dpd>0&&row.pendingAmount>0&&row.status!=='Ajustada por prepago')row.status='Vencido';
    else if(row.pendingAmount>0&&String(row.currentDueDate||row.dueDate)<=dispersionBusinessDateMX()&&['Programado','Parcial anticipado'].includes(row.status))row.status=row.paidAmount>0?'Parcial':'Pendiente';
    return row;
  });
}
function dispersionBuildSchedule(p){
  const terms=dispersionTerms(p);
  const signed=dispersionContractSigned(p);
  const existing=Array.isArray(p.paymentSchedule)?p.paymentSchedule:[];
  const contracted=p.offer?.disbursementSchedulePolicyVersion===1?p.offer.contractedSchedule:null;
  if(contracted&&dispersionContractedScheduleIssue(p,terms.dispersionDate))return dispersionRetainContractedRows(existing);
  if(contracted&&existing.length)return dispersionRetainContractedRows(existing);
  const byId=new Map(existing.map(r=>[r.id,r]));
  const oldSignature=pickFirst(existing.find(r=>r.paymentCalendarSignature)?.paymentCalendarSignature,p.paymentCalendarSignature,p.application?.previousPaymentCalendarSignature,p.offer?.previousPaymentCalendarSignature,'');
  const calendarChanged=!!(oldSignature&&oldSignature!==terms.paymentCalendarSignature);
  if(calendarChanged&&existing.length&&financialOfferLocked(p))return dispersionRetainContractedRows(existing);
  const shouldPreserveOldRow=(old)=>!!old&&(!calendarChanged||dispersionHasRealPaymentActivity(old));
  const rows=[];
  if(!signed)return rows;
  const approved=roundToCents(terms.totalFinancedAmount||terms.approvedAmount||0);
  const totalPeriods=Math.max(1,Math.round(terms.numberOfPeriods||terms.termMonths||1));
  const initialCount=Math.min(Math.max(0,Math.round(terms.initialCount||0)),totalPeriods);
  const scheduleBase=terms.dispersionDate||contracted?.startDate||terms.signedAt||dispersionDateOnly(new Date());
  const dueDates=contracted?contracted.dueDates:dispersionGeneratePaymentDates(scheduleBase,terms,totalPeriods);
  let fixedPeriodPayment=contracted?contracted.regularPayment:calculateFixedPeriodPayment({principal:approved,totalPeriods,dueDates,startDate:scheduleBase,terms,interestCalculationBase:terms.interestCalculationBase,ivaCredit:p});
  let fixedTerms={...terms,fixedPeriodPayment,paymentAmountPerPeriod:fixedPeriodPayment};
  let balance=approved;
  let previousDate=scheduleBase||dueDates[0]||dispersionDateOnly(new Date());
  const isGlobalBase=terms.interestCalculationBase!=='outstanding_balance';
  const amortizablePeriods=Math.max(1,totalPeriods);
  const globalInterest=roundToCents((terms.totalFinancedAmount||approved||0)*dispersionPeriodRate(terms.ordinaryAnnualRate||0,dispersionPeriodsPerYearForFrequency(terms),dispersionRateTypeOf(terms)));
  const globalInterestIvaFor=date=>roundToCents(globalInterest*dispersionInterestIvaRate(date,p));
  const globalInterestIva=globalInterestIvaFor(dueDates[Math.min(initialCount,dueDates.length-1)]||'');
  const baseCapitalPerOrdinary=roundToCents(approved/amortizablePeriods);
  if(isGlobalBase){
    fixedPeriodPayment=roundToCents(baseCapitalPerOrdinary+globalInterest+globalInterestIva);
    fixedTerms={...terms,fixedPeriodPayment,paymentAmountPerPeriod:fixedPeriodPayment};
  }
  for(let period=1;period<=totalPeriods;period++){
    const isInitial=period<=initialCount;
    const ordinaryIndex=period-initialCount;
    const dueDate=dueDates[period-1]||dispersionNextPreferredDate(scheduleBase,terms.preferredDay,period-1);
    const balanceStart=roundToCents(balance);
    const type=isInitial?'Pago inicial requerido':(terms.paymentFrequency==='biweekly'?'Pago quincenal ordinario':'Mensualidad ordinaria');
    const id=isInitial?`initial-${period}`:`ordinary-${ordinaryIndex}`;
    let row;
    if(isGlobalBase){
      const calc={
        interestBase:terms.totalFinancedAmount||approved,
        periodDays:dispersionPeriodDays(previousDate,dueDate),
        periodOrdinaryRate:dispersionPeriodRate(terms.ordinaryAnnualRate||0,dispersionPeriodsPerYearForFrequency(terms),dispersionRateTypeOf(terms)),
        dailyOrdinaryRate:dispersionDaysRate(terms.ordinaryAnnualRate||0,1,dispersionRateTypeOf(terms)),
        interestCalculationBase:'global'
      };
      let interest=globalInterest;
      if(dispersionGlobalFirstShortApplies(p,terms,period,calc.periodDays)||dispersionGlobalFirstLongApplies(p,terms,period,calc.periodDays))interest=roundToCents((terms.totalFinancedAmount||approved)*dispersionDaysRate(terms.ordinaryAnnualRate||0,calc.periodDays,dispersionRateTypeOf(terms)));
      let interestIva=roundToCents(interest*dispersionInterestIvaRate(dueDate,p));
      let capital=0;
      let totalPayment=0;
      let payment=0;
      capital=period===totalPeriods?roundToCents(balanceStart):Math.min(baseCapitalPerOrdinary,balanceStart);
      payment=roundToCents(capital+interest+interestIva);
      totalPayment=payment;
      row={
        id,
        number:period,
        installmentNumber:period,
        periodNumber:period,
        type,
        frequency:terms.paymentFrequency,
        paymentFrequency:terms.paymentFrequency,
        paymentDayOption:terms.paymentDayOption,
        paymentDays:terms.paymentDays,
        originalDueDate:dueDate,
        currentDueDate:dueDate,
        dueDate,
        scheduledDate:dueDate,
        paymentAmountPerPeriod:totalPayment,
        fixedPeriodPayment:totalPayment,
        monthlyPaymentReference:terms.monthlyPayment,
        paymentCalendarSignature:terms.paymentCalendarSignature,
        balanceStart,
        interestBase:calc.interestBase,
        periodDays:calc.periodDays,
        periodOrdinaryRate:calc.periodOrdinaryRate,
        dailyOrdinaryRate:calc.dailyOrdinaryRate,
        interestCalculationBase:calc.interestCalculationBase,
        interest,
        interestIva,
        capital,
        commission:0,
        payment,
        moratory:0,
        moratoryIva:0,
        interesMora:0,
        ivaMora:0,
        totalPayment,
        balanceEnd:roundToCents(Math.max(balanceStart-capital,0))
      };
    }else{
      const calc=dispersionInterestForPeriod(fixedTerms,balanceStart,dueDate,previousDate);
      const interest=roundToCents(calc.interest);
      const interestIva=roundToCents(interest*dispersionInterestIvaRate(dueDate,p));
      row=dispersionApplyFixedPeriodMath({
        id,
        number:period,
        installmentNumber:period,
        periodNumber:period,
        type,
        frequency:terms.paymentFrequency,
        paymentFrequency:terms.paymentFrequency,
        paymentDayOption:terms.paymentDayOption,
        paymentDays:terms.paymentDays,
        originalDueDate:dueDate,
        currentDueDate:dueDate,
        dueDate,
        scheduledDate:dueDate,
        paymentAmountPerPeriod:fixedPeriodPayment,
        fixedPeriodPayment,
        monthlyPaymentReference:terms.monthlyPayment,
        paymentCalendarSignature:terms.paymentCalendarSignature,
        balanceStart,
        interestBase:calc.interestBase,
        periodDays:calc.periodDays,
        dailyOrdinaryRate:calc.dailyOrdinaryRate,
        interestCalculationBase:calc.interestCalculationBase,
        interest,
        interestIva,
        capital:0,
        commission:0,
        payment:0,
        moratory:0,
        moratoryIva:0,
        interesMora:0,
        ivaMora:0,
        totalPayment:0,
        balanceEnd:balanceStart
      },fixedTerms,period===totalPeriods);
    }
    if(contracted){row.disbursementSchedulePolicyVersion=1;row.accrualStartDate=previousDate;row.finalInstallmentAdjustment=period===totalPeriods?roundToCents(row.payment-contracted.regularPayment):0;}
    row.procedureAmount=terms.procedureAmount||0;
    row.openingFeeAmount=terms.openingFeeAmount||0;
    row.openingFeeMode=terms.openingFeeMode||'upfront';
    row.financedAmount=terms.totalFinancedAmount||approved;
    if(period===totalPeriods&&!isGlobalBase)row.balanceEnd=0;
    rows.push(row);
    balance=row.balanceEnd;
    previousDate=dueDate;
  }
  const nextUnpaidIndex=rows.findIndex(r=>!dispersionIsClosedPaymentStatus((byId.get(r.id)||{}).status||''));
  const hasCommittedSchedule=(p.payments||[]).some(m=>m.receiptId&&!['commission_upfront','reversal'].includes(m.paymentType)&&!(p.payments||[]).some(r=>r.reversalOf===m.receiptId));
  // Accepted, unchanged schedules are contractual snapshots, even without a modern receipt.
  const hasFinancialSnapshot=hasCommittedSchedule||(financialOfferLocked(p)&&existing.length>0&&!calendarChanged);
  const builtRows=rows.map((baseRow,index)=>{
    let row={...baseRow};
    let old=byId.get(row.id)||{};
    const preserveOld=shouldPreserveOldRow(old);
    if(!preserveOld)old={};
    // A closed receipt-backed installment is historical evidence, not a new quote.
    if(dispersionIsClosedPaymentStatus(old.status))return {...row,...old,dpd:0};
    if(hasFinancialSnapshot&&old.id&&Number.isFinite(Number(old.capital))){
      const retained={...row,...old};
      if(dispersionIsExtensionActiveRow(retained))dispersionNormalizeExtensionActiveRow(retained,old);
      retained.dpd=retained.pendingAmount>0?dispersionDaysPastDue(retained.currentDueDate||retained.dueDate):0;
      if(retained.dpd>0&&retained.pendingAmount>0&&retained.status!=='Ajustada por prepago')retained.status='Vencido';
      else if(retained.pendingAmount>0&&String(retained.currentDueDate||retained.dueDate)<=dispersionBusinessDateMX()&&['Programado','Parcial anticipado'].includes(retained.status))retained.status=retained.paidAmount>0?'Parcial':'Pendiente';
      return retained;
    }
    row.originalDueDate=preserveOld?(old.originalDueDate||row.originalDueDate||row.dueDate):(row.originalDueDate||row.dueDate);
    row.currentDueDate=preserveOld?(old.currentDueDate||old.dueDate||row.currentDueDate||row.dueDate):(row.currentDueDate||row.dueDate);
    row.dueDate=row.currentDueDate;
    row.scheduledDate=row.currentDueDate;
    row.paymentFrequency=terms.paymentFrequency;
    row.frequency=terms.paymentFrequency;
    row.paymentDayOption=terms.paymentDayOption;
    row.paymentDays=terms.paymentDays;
    row.fixedPeriodPayment=fixedPeriodPayment;
    row.paymentAmountPerPeriod=fixedPeriodPayment;
    row.paymentCalendarSignature=terms.paymentCalendarSignature;
    row.monthlyPaymentReference=terms.monthlyPayment;
    row.procedureAmount=terms.procedureAmount||row.procedureAmount||0;
    row.openingFeeAmount=terms.openingFeeAmount||row.openingFeeAmount||0;
    row.openingFeeMode=terms.openingFeeMode||row.openingFeeMode||'upfront';
    row.financedAmount=terms.totalFinancedAmount||row.financedAmount||0;
    row.moratory=dispersionNumber(pickFirst(old.moratory,old.moratorio,old.interesMoratorio),row.moratory||0);
    row.moratoryIva=dispersionNumber(pickFirst(old.moratoryIva,old.ivaMoratorio,old.ivaMora),row.moratoryIva||0);
    row.interesMora=row.moratory;
    row.ivaMora=row.moratoryIva;
    row.commission=dispersionNumber(old.commission,row.commission||0);
    if(terms.interestCalculationBase==='outstanding_balance'){
      row=dispersionApplyFixedPeriodMath(row,fixedTerms,index===rows.length-1);
      if(index===rows.length-1)row.balanceEnd=0;
    }else{
      row.interestCalculationBase='global';
      row.interestBase=terms.totalFinancedAmount||approved;
      row.payment=roundToCents(dispersionNumber(row.capital,0)+dispersionNumber(row.interest,0)+dispersionNumber(row.interestIva,0));
      row.totalPayment=roundToCents(row.payment+dispersionNumber(row.moratory,0)+dispersionNumber(row.moratoryIva,0)+dispersionNumber(row.commission,0));
      row.balanceEnd=roundToCents(Math.max(dispersionNumber(row.balanceStart,0)-dispersionNumber(row.capital,0),0));
      if(index===rows.length-1)row.balanceEnd=0;
    }
    const prepayReduction=dispersionNumber(old.capitalPrepayReduction||old.prepaymentReductionAmount,0);
    if(prepayReduction>0){
      row.originalCapital=dispersionNumber(old.originalCapital,row.capital);
      row.originalPayment=dispersionNumber(old.originalPayment,row.payment);
      row.capitalPrepayReduction=Math.min(prepayReduction,row.capital);
      row.capital=roundToCents(Math.max(row.capital-row.capitalPrepayReduction,0));
      row.payment=roundToCents(row.capital+row.interest+row.interestIva);
      row.totalPayment=roundToCents(row.payment+row.moratory+row.moratoryIva+row.commission);
      row.balanceEnd=roundToCents(Math.max(row.balanceStart-row.capital,0));
      row.prepaymentReference=old.prepaymentReference||old.reference||'';
      row.prepaymentDate=old.prepaymentDate||old.paymentDate||'';
      row.prepaymentMethod=old.prepaymentMethod||old.method||'';
    }
    if(old.prepaymentFullyReduced){
      row.originalCapital=dispersionNumber(old.originalCapital,row.originalCapital||row.capital);
      row.capitalPrepayReduction=dispersionNumber(old.capitalPrepayReduction||old.prepaymentReductionAmount,row.originalCapital||row.capital);
      row.interest=0; row.interestIva=0; row.capital=0; row.payment=0; row.totalPayment=0; row.balanceEnd=row.balanceStart;
    }
    if(old.status==='Cancelada por liquidación'){
      row.interest=0; row.interestIva=0; row.capital=0; row.commission=0; row.moratory=0; row.moratoryIva=0; row.interesMora=0; row.ivaMora=0; row.payment=0; row.totalPayment=0; row.balanceEnd=row.balanceStart;
    }
    dispersionHydrateConcepts(row,old);
    if(old.status==='Cancelada por liquidación'){
      row.paidAmount=0; row.pendingAmount=0; row.capitalPending=0; row.interestPending=0; row.ivaInteresPending=0; row.moratoryPending=0; row.ivaMoratorioPending=0; row.commissionPending=0; row.isClosed=true; row.settlementApplied=true;
    }
    if(old.status==='Liquidado anticipadamente'){
      row.pendingAmount=0; row.capitalPending=0; row.interestPending=0; row.ivaInteresPending=0; row.moratoryPending=0; row.ivaMoratorioPending=0; row.commissionPending=0; row.isClosed=true; row.settlementApplied=true;
    }

    const extensionFields=['extensionRuleVersionId','extensionOriginalDueDate','extendedDueDate','extensionDays','extensionType','extensionFee','extensionFeeVat','extensionTotal','deferredCapital','extensionInterestCovered','extensionIvaInterestCovered','extensionMoratoryCovered','extensionIvaMoratoryCovered','extensionPaidAmount','extensionAppliedAt','extensionAppliedBy','extensionMethod','extensionReference','extensionNote','extensionStatus','calendarShifted','shiftedRows','shiftedByExtension','shiftedByExtensionFrom','shiftedByExtensionSource'];
    extensionFields.forEach(field=>{if(old[field]!==undefined)row[field]=old[field];});
    if(old.extensionStatus==='active'){
      dispersionNormalizeExtensionActiveRow(row,old);
    }
    const dpd=row.pendingAmount>0?dispersionDaysPastDue(row.dueDate):0;
    let status=old.status||'';
    const wasAdvancePayment=old.status==='Pagado anticipado'||old.status==='Parcial anticipado'||old.paymentType==='advance_installment';
    const wasCapitalPrepay=old.status==='Reducida por prepago'||old.status==='Ajustada por prepago'||old.paymentType==='capital_prepay';
    if(old.prepaymentFullyReduced)status='Reducida por prepago';
    else if(['Liquidado anticipadamente','Cancelada por liquidación'].includes(status))status=status;
    else if(wasCapitalPrepay&&dispersionNumber(old.capitalPrepayReduction||old.prepaymentReductionAmount,0)>0)status='Ajustada por prepago';
    else if(dpd>0&&row.pendingAmount>0)status='Vencido';
    else if(status==='Prórroga activa'&&row.pendingAmount>0)status='Prórroga activa';
    else if(row.pendingAmount<=0&&row.totalPayment>0)status=wasAdvancePayment?'Pagado anticipado':'Pagado';
    else if(row.paidAmount>0)status=wasAdvancePayment?'Parcial anticipado':'Parcial';
    else if(dpd>0)status='Vencido';
    else if(index===nextUnpaidIndex)status='Pendiente';
    else status='Programado';
    return {...row,dpd,status,paymentDate:old.paymentDate||'',reference:old.reference||'',method:old.method||'',paymentType:old.paymentType||'',capitalPrepayReduction:row.capitalPrepayReduction||old.capitalPrepayReduction||0,originalCapital:row.originalCapital||old.originalCapital||0,prepaymentDate:row.prepaymentDate||old.prepaymentDate||'',prepaymentReference:row.prepaymentReference||old.prepaymentReference||'',prepaymentMethod:row.prepaymentMethod||old.prepaymentMethod||'',prepaymentFullyReduced:!!(old.prepaymentFullyReduced)};
  });
  if(contracted)return builtRows; // Validated contractual dates and quote origin must not be inferred from signature date.
  return dispersionNormalizeSequentialDueDates(hasFinancialSnapshot?builtRows:dispersionNormalizePrepayFutureBalances(builtRows,fixedTerms,undefined,undefined,p),fixedTerms);
}

function dispersionDateNeedsSequentialCorrection(currentDate,previousDate){
  if(!currentDate||!previousDate)return false;
  return String(currentDate)<=String(previousDate);
}
function dispersionNextSequentialDueDate(previousDate,terms){
  const prev=parseLocalDate(previousDate);
  if(!prev)return '';
  if(paymentFrequencyValue(terms?.paymentFrequency)==='biweekly'){
    const next=dispersionGeneratePaymentDates(previousDate,terms,1);
    return next[0]||'';
  }
  const dayToken=(Array.isArray(terms?.paymentDays)&&terms.paymentDays.length)?terms.paymentDays[0]:(terms?.preferredDay||15);
  const nextMonth=new Date(prev.getFullYear(),prev.getMonth()+1,1);
  return dispersionDateOnly(dateForPaymentDay(nextMonth.getFullYear(),nextMonth.getMonth(),dayToken));
}
function dispersionNormalizeSequentialDueDates(rows,terms){
  if(!Array.isArray(rows)||!rows.length)return rows;
  let previousDate='';
  return rows.map((row)=>{
    const updated={...row};
    const current=dispersionDateOnly(updated.currentDueDate||updated.dueDate||updated.scheduledDate||updated.originalDueDate);
    const hasDateProtection=dispersionIsExtensionActiveRow(updated)||updated.extensionStatus==='active'||updated.calendarShifted||updated.shiftedByExtension||updated.prepaymentFullyReduced||['Pagado','Pagado anticipado','Liquidado anticipadamente','Cancelada por liquidación','Cancelado','Condonado','Prórroga activa'].includes(String(updated.status||''));
    if(previousDate&&current&&dispersionDateNeedsSequentialCorrection(current,previousDate)&&!hasDateProtection){
      const nextDate=dispersionNextSequentialDueDate(previousDate,terms);
      if(nextDate){
        updated.originalDueDate=nextDate;
        updated.currentDueDate=nextDate;
        updated.dueDate=nextDate;
        updated.scheduledDate=nextDate;
      }
    }
    previousDate=dispersionDateOnly(updated.currentDueDate||updated.dueDate||updated.scheduledDate||previousDate);
    return updated;
  });
}

function dispersionNormalizePrepayFutureBalances(rows,terms,effectiveDate=null,beforeRows=[],ivaCredit=null){
  const hasCapitalPrepay=rows.some(r=>['Reducida por prepago','Ajustada por prepago'].includes(String(r.status||''))||dispersionNumber(r.capitalPrepayReduction,0)>0||r.paymentType==='capital_prepay');
  if(!hasCapitalPrepay){
    let runningBalance=roundToCents(terms.totalFinancedAmount||terms.approvedAmount||0);
    let previousDate=terms.dispersionDate||terms.signedAt||'';
    const isGlobalBase=terms.interestCalculationBase!=='outstanding_balance';
    return rows.map((row,index)=>{
      let updated={...row};
      const isClosedByRealPayment=['Pagado','Pagado anticipado','Liquidado anticipadamente','Cancelada por liquidación','Cancelado','Condonado'].includes(updated.status);
      if(isClosedByRealPayment){runningBalance=dispersionNumber(updated.balanceEnd,runningBalance);previousDate=updated.dueDate||previousDate;return updated;}
      updated.balanceStart=runningBalance;
      updated.moratory=dispersionNumber(updated.moratory,0);
      updated.moratoryIva=dispersionNumber(updated.moratoryIva,0);
      updated.interesMora=updated.moratory;
      updated.ivaMora=updated.moratoryIva;
      if(isGlobalBase){
        updated.interestCalculationBase='global';
        updated.interestBase=terms.totalFinancedAmount||terms.approvedAmount||runningBalance;
        updated.periodOrdinaryRate=dispersionPeriodRate(terms.ordinaryAnnualRate||0,dispersionPeriodsPerYearForFrequency(terms),dispersionRateTypeOf(terms));
        if(dispersionIsExtensionActiveRow(updated)){
          dispersionNormalizeExtensionActiveRow(updated,updated);
        }else if(!['Cancelada por liquidación','Cancelado','Condonado'].includes(updated.status)){
          updated.capital=roundToCents(Math.min(dispersionNumber(updated.capital,0),runningBalance));
          updated.payment=roundToCents(dispersionNumber(updated.capital,0)+dispersionNumber(updated.interest,0)+dispersionNumber(updated.interestIva,0));
          updated.totalPayment=roundToCents(updated.payment+updated.moratory+updated.moratoryIva+dispersionNumber(updated.commission,0));
          updated.balanceEnd=roundToCents(Math.max(runningBalance-dispersionNumber(updated.capital,0),0));
        }
        if(index===rows.length-1&&!dispersionIsExtensionActiveRow(updated))updated.balanceEnd=0;
      }else{
        const calc=dispersionInterestForPeriod(terms,updated.balanceStart,updated.dueDate,previousDate||updated.dueDate);
        updated.interestBase=calc.interestBase;
        updated.periodDays=calc.periodDays;
        updated.dailyOrdinaryRate=calc.dailyOrdinaryRate;
        updated.interestCalculationBase=calc.interestCalculationBase;
        if(!['Cancelada por liquidación','Cancelado','Condonado'].includes(updated.status)){
          updated.interest=roundToCents(calc.interest);
          updated.interestIva=roundToCents(updated.interest*dispersionInterestIvaRate(updated.currentDueDate||updated.dueDate,ivaCredit));
        }
        updated.fixedPeriodPayment=roundToCents(dispersionNumber(updated.fixedPeriodPayment||updated.paymentAmountPerPeriod||terms.fixedPeriodPayment||terms.paymentAmountPerPeriod,0));
        updated.paymentAmountPerPeriod=updated.fixedPeriodPayment;
        updated=dispersionApplyFixedPeriodMath(updated,terms,index===rows.length-1);
        if(dispersionIsExtensionActiveRow(updated)){
          dispersionNormalizeExtensionActiveRow(updated,updated);
        }
        if(index===rows.length-1&&!dispersionIsExtensionActiveRow(updated))updated.balanceEnd=0;
      }
      if(isClosedByRealPayment&&updated.status==='Liquidado anticipadamente'){
        updated.balanceEnd=0;
      }
      runningBalance=updated.balanceEnd;
      dispersionHydrateConcepts(updated,updated);
      previousDate=updated.dueDate||previousDate;
      return updated;
    });
  }

  // Rebuilding a saved table must never rerun an old prepayment or reprice history.
  if(!effectiveDate)return rows.map(row=>({...row}));
  const normalized=rows.map(row=>({...row}));
  const future=normalized.filter(row=>row.type!=='Pago inicial requerido'&&String(row.currentDueDate||row.dueDate||'')>effectiveDate).sort((a,b)=>String(a.currentDueDate||a.dueDate).localeCompare(String(b.currentDueDate||b.dueDate)));
  const beforeById=new Map(beforeRows.map(row=>[row.id,row]));
  const active=row=>!dispersionIsClosedPaymentStatus((beforeById.get(row.id)||row).status);
  let balance=roundToCents(future.filter(active).reduce((sum,row)=>sum+dispersionCapitalPendingForSettlement(row),0));
  let reservedExtensionCapital=roundToCents(future.filter(row=>active(row)&&dispersionIsExtensionActiveRow(row)).reduce((sum,row)=>sum+dispersionCapitalPendingForSettlement(row),0));
  const ordinary=future.filter(row=>active(row)&&!dispersionIsExtensionActiveRow(row));
  const lastOrdinary=ordinary[ordinary.length-1];
  const priorDates=normalized.map(row=>row.currentDueDate||row.dueDate||'').filter(d=>d&&d<=effectiveDate).sort();
  let previousDate=priorDates[priorDates.length-1]||terms.dispersionDate||terms.signedAt||'';
  future.forEach(row=>{
    const dueDate=row.currentDueDate||row.dueDate;
    if(!active(row)){previousDate=dueDate||previousDate;return;}
    const paidCapital=roundToCents(dispersionNumber(row.capitalPaid,0));
    let pendingCapital=roundToCents(dispersionCapitalPendingForSettlement(row));
    row.balanceStart=balance;
    if(dispersionIsExtensionActiveRow(row)){
      // A paid extension's deferred amount is a separate contractual obligation.
      reservedExtensionCapital=roundToCents(Math.max(reservedExtensionCapital-pendingCapital,0));
    }else if(terms.interestCalculationBase==='outstanding_balance'){
      const availableCapital=roundToCents(Math.max(balance-reservedExtensionCapital,0));
      const source=beforeById.get(row.id)||row;
      const accrual=dispersionPrepaymentAccrual(source,terms,balance,previousDate||dueDate,dueDate,effectiveDate);
      row.interestBase=balance;
      row.periodDays=dispersionDateDiffDays(previousDate||dueDate,dueDate);
      row.dailyOrdinaryRate=dispersionDaysRate(terms.ordinaryAnnualRate||0,1,dispersionRateTypeOf(terms));
      row.interestCalculationBase='outstanding_balance';
      row.interestAccrualSegments=accrual.segments;
      row.interestAccrualCalculated=accrual.interest;
      row.prepaymentAccruedInterest=accrual.accruedInterest;
      // Previously booked receipts are evidence. An excess already paid is retained for review, never silently refunded.
      row.interest=Math.max(accrual.interest,roundToCents(dispersionNumber(row.interestPaid,0)));
      row.interestIva=Math.max(roundToCents(accrual.interest*dispersionInterestIvaRate(dueDate,ivaCredit)),roundToCents(dispersionNumber(row.ivaInteresPaid,0)));
      row.prepaymentInterestCreditPendingReview=roundToCents(Math.max(dispersionNumber(row.interestPaid,0)-accrual.interest,0));
      row.prepaymentInterestIvaCreditPendingReview=roundToCents(Math.max(dispersionNumber(row.ivaInteresPaid,0)-roundToCents(accrual.interest*dispersionInterestIvaRate(dueDate,ivaCredit)),0));
      const fixed=roundToCents(dispersionNumber(row.fixedPeriodPayment||row.paymentAmountPerPeriod||terms.fixedPeriodPayment||terms.paymentAmountPerPeriod,0));
      const charges=dispersionConceptDefs().filter(d=>d.key!=='capital').reduce((sum,d)=>sum+dispersionNumber(row[d.total],0),0);
      pendingCapital=roundToCents(Math.min(availableCapital,Math.max(fixed-charges-paidCapital,0)));
      if(row===lastOrdinary)pendingCapital=availableCapital; // Only the final installment absorbs cent rounding.
      row.fixedPeriodPayment=fixed;
      row.paymentAmountPerPeriod=fixed;
      row.capital=roundToCents(paidCapital+pendingCapital);
      row.currentCapital=row.capital;
      row.prepaymentEffect='term_reduction';
      row.paymentType='capital_prepay';
    }
    row.balanceEnd=roundToCents(Math.max(balance-pendingCapital,0));
    balance=row.balanceEnd;
    dispersionFinalizePrepaymentRow(row,terms.interestCalculationBase==='outstanding_balance');
    previousDate=dueDate||previousDate;
  });
  return normalized;
}
function dispersionPrepaymentAccrual(source,terms,balance,startDate,dueDate,effectiveDate){
  const annualRate=terms.ordinaryAnnualRate||0;
  const saved=Array.isArray(source.interestAccrualSegments)?source.interestAccrualSegments:[];
  const original=saved.length?saved:[{startDate,endDate:dueDate,principal:dispersionNumber(source.interestBase,source.balanceStart),annualRate}];
  const segments=[];
  for(const segment of original){
    const endDate=String(segment.endDate)<effectiveDate?segment.endDate:effectiveDate;
    if(segment.startDate<endDate)segments.push({...segment,endDate});
  }
  const newStart=startDate>effectiveDate?startDate:effectiveDate;
  if(newStart<dueDate)segments.push({startDate:newStart,endDate:dueDate,principal:roundToCents(balance),annualRate});
  const calculated=segments.map(segment=>({...segment,days:dispersionDateDiffDays(segment.startDate,segment.endDate)})).map(segment=>({...segment,interest:segment.principal*dispersionDaysRate(segment.annualRate,segment.days,dispersionRateTypeOf(terms))}));
  return {segments:calculated,interest:roundToCents(calculated.reduce((sum,segment)=>sum+segment.interest,0)),accruedInterest:roundToCents(calculated.filter(segment=>segment.endDate<=effectiveDate).reduce((sum,segment)=>sum+segment.interest,0))};
}
function dispersionFinalizePrepaymentRow(row,preserveAccruedInterest=false){
  const pendingCapital=roundToCents(Math.max(dispersionNumber(row.capital,0)-dispersionNumber(row.capitalPaid,0),0));
  if(pendingCapital<=0&&!preserveAccruedInterest){
    row.interest=roundToCents(dispersionNumber(row.interestPaid,0));
    row.interestIva=roundToCents(dispersionNumber(row.ivaInteresPaid,0));
  }
  row.payment=roundToCents(dispersionNumber(row.capital,0)+dispersionNumber(row.interest,0)+dispersionNumber(row.interestIva,0));
  row.totalPayment=roundToCents(dispersionConceptDefs().reduce((sum,d)=>sum+dispersionNumber(row[d.total],0),0));
  dispersionRecalculateRowTotals(row);
  row.prepaymentFullyReduced=row.pendingAmount<=0.005;
  row.isClosed=row.prepaymentFullyReduced;
  row.status=row.prepaymentFullyReduced?'Reducida por prepago':'Ajustada por prepago';
  return row;
}

function dispersionEnsureSchedule(p){
  const rows=dispersionBuildSchedule(p);
  if(!can('patientActions'))return rows;
  p.paymentSchedule=rows;
  const terms=dispersionTerms(p);
  p.paymentCalendarSignature=terms.paymentCalendarSignature;
  if(p.application)p.application.paymentCalendarSignature=terms.paymentCalendarSignature;
  if(p.offer&&!financialOfferLocked(p)&&p.offer.disbursementSchedulePolicyVersion!==1)p.offer.paymentCalendarSignature=terms.paymentCalendarSignature;
  return rows;
}
function dispersionInitialCovered(rows){return rows.filter(r=>r.type==='Pago inicial requerido'&&r.status==='Pagado').length;}

function dispersionAddMonthsToDateString(date,months){
  const d=parseLocalDate(date); if(!d)return '';
  const day=d.getDate();
  d.setMonth(d.getMonth()+months);
  if(d.getDate()!==day)d.setDate(0);
  return dispersionDateOnly(d);
}
function dispersionPrepayAllowedDate(p){
  const d=p?dispersionTerms(p).dispersionDate:'';
  return d?dispersionAddMonthsToDateString(d,dispersionFinancialRules(p).prepayWaitMonths):'';
}
function dispersionCanPrepayOrLiquidate(p,effectiveDate=dispersionBusinessDateMX()){
  if(!p||dispersionFinancialRules(p).blocked)return false;
  const allowed=dispersionPrepayAllowedDate(p); if(!allowed)return false;
  const date=String(effectiveDate||'');
  return /^\d{4}-\d{2}-\d{2}$/.test(date)&&dispersionDateOnly(date)===date&&date>=allowed;
}
function dispersionPaymentTypeLabel(type){
  return ({ordinary:'Pago ordinario',advance_installment:'Pago anticipado de mensualidad',capital_prepay:'Prepago a capital',early_liquidation:'Liquidación anticipada',preventive_extension:'Extensión preventiva'})[type]||'Pago ordinario';
}
function dispersionPaymentTypeCopy(type,p){
  const allowed=dispersionPrepayAllowedDate(p);
  if(type==='advance_installment')return 'Cubre una mensualidad futura ya programada o completa una mensualidad parcialmente anticipada. No recalcula intereses ni modifica el plazo.';
  if(type==='capital_prepay')return dispersionCanPrepayOrLiquidate(p)?'El pago primero cubrirá adeudos pendientes por prelación. El excedente se aplicará a capital y reducirá el plazo del crédito.':'El prepago a capital estará disponible a partir de la fecha habilitada por la configuración vigente.';
  if(type==='early_liquidation')return dispersionCanPrepayOrLiquidate(p)?'Calcula el monto estimado para liquidar el crédito al día de hoy. Esta simulación no cierra el crédito ni modifica la tabla.':'La liquidación anticipada estará disponible a partir de la fecha habilitada por la configuración vigente.';
  return 'Se aplica por prelación al pago pendiente, parcial o vencido más antiguo.';
}

function dispersionIsClosedPaymentStatus(status){
  return ['Pagado','Pagado anticipado','Reducida por prepago','Liquidado anticipadamente','Cancelada por liquidación','Cancelado','Condonado'].includes(String(status||''));
}
function dispersionIsAdjustedPrepayFuture(row,today=dispersionBusinessDateMX()){
  return row&&row.status==='Ajustada por prepago'&&String(row.dueDate||'')>String(today||dispersionBusinessDateMX());
}
function dispersionIsAdjustedPrepayPayable(row,today=dispersionBusinessDateMX()){
  return row&&row.status==='Ajustada por prepago'&&String(row.dueDate||'')<=String(today||dispersionBusinessDateMX());
}
function dispersionIsOrdinaryPayableRow(row,effectiveDate=null){
  if(effectiveDate)return !!row&&!dispersionIsClosedPaymentStatus(row.status)&&String(row.currentDueDate||row.dueDate||'')<=effectiveDate;
  return !!row&&(['Pendiente','Parcial','Vencido','Prórroga activa'].includes(row.status)||dispersionIsAdjustedPrepayPayable(row));
}
function dispersionIsAdvancePayableRow(row,effectiveDate=null){
  if(effectiveDate)return !!row&&!dispersionIsClosedPaymentStatus(row.status)&&String(row.currentDueDate||row.dueDate||'')>effectiveDate;
  return !!row&&(['Programado','Parcial anticipado'].includes(row.status)||dispersionIsAdjustedPrepayFuture(row));
}
function dispersionIsCapitalPrepayStatus(status){
  return ['Reducida por prepago','Ajustada por prepago'].includes(String(status||''));
}
function dispersionCapitalPrepayAllowedText(p){
  const allowed=dispersionPrepayAllowedDate(p);
  if(!allowed)return 'Disponible cuando el crédito esté dispersado y cumpla la espera de la configuración vigente.';
  return `Disponible a partir de ${formatMaybeDate(allowed)}.`;
}
function dispersionPrepaymentReviewNoticeHtml(rows){
  const interest=roundToCents((rows||[]).reduce((sum,row)=>sum+dispersionNumber(row.prepaymentInterestCreditPendingReview,0),0));
  const iva=roundToCents((rows||[]).reduce((sum,row)=>sum+dispersionNumber(row.prepaymentInterestIvaCreditPendingReview,0),0));
  return interest+iva>0?`<div class="financial-note" role="status"><strong>Revisión contable requerida</strong>: existen ${fmtMoney(interest)} de interés y ${fmtMoney(iva)} de IVA ya pagados por encima del cálculo ajustado. Los recibos se conservaron; no se aplicó devolución ni reasignación automática.</div>`:'';
}
function dispersionPrepaymentSummary(p){
  const moves=Array.isArray(p?.payments)?p.payments.filter(x=>x.paymentType==='capital_prepay'):[];
  return moves.length?moves[moves.length-1]:null;
}
function dispersionPrepayMovementLabel(move){
  const dues=dispersionNumber(move?.appliedToDues,0);
  const capital=dispersionNumber(move?.appliedToCapital ?? move?.capitalAppliedToPrepayment,0);
  if(dues>0&&capital>0)return 'Pago mixto: adeudos + prepago a capital';
  if(dues>0&&capital<=0)return 'Pago aplicado a adeudos pendientes';
  if(dues<=0&&capital>0)return 'Prepago a capital aplicado';
  return 'Pago no aplicado';
}
function dispersionPrepayMovementCopy(move){
  const dues=dispersionNumber(move?.appliedToDues,0);
  const capital=dispersionNumber(move?.appliedToCapital ?? move?.capitalAppliedToPrepayment,0);
  if(dues>0&&capital>0)return 'El pago cubrió adeudos pendientes por prelación y el excedente se aplicó a capital. El pago mensual se mantiene y el plazo se reduce.';
  if(dues>0&&capital<=0)return 'El pago se aplicó a adeudos pendientes por prelación. No hubo excedente para reducir capital.';
  if(dues<=0&&capital>0)return 'El pago se aplicó directamente a capital. El pago mensual se mantiene y el plazo se reduce.';
  return 'No fue posible aplicar el pago. Revisa el monto, estatus del crédito o reglas de disponibilidad.';
}

function dispersionDateDiffDays(fromDate,toDate){
  const from=parseLocalDate(fromDate)||getTodayLocalMX();
  const to=parseLocalDate(toDate)||getTodayLocalMX();
  return Math.max(Math.round((to-from)/86400000),0);
}
function dispersionDeepCloneSchedule(schedule){
  try{return JSON.parse(JSON.stringify(schedule||[]));}catch(e){return Array.isArray(schedule)?schedule.map(r=>({...r})):[];}
}
function dispersionCanSimulateEarlySettlement(p,effectiveDate=dispersionBusinessDateMX()){
  if(!dispersionCanPrepayOrLiquidate(p,effectiveDate)||effectiveDate>dispersionBusinessDateMX())return false;
  const ledger=p.payments||[];
  return !ledger.some(m=>m.paymentType!=='reversal'&&!ledger.some(r=>r.reversalOf&&r.reversalOf===m.receiptId)&&String(m.effectiveDate||m.date||'')>effectiveDate);
}
function dispersionEarlySettlementAvailableText(p){
  const allowed=dispersionPrepayAllowedDate(p);
  if(!allowed)return 'Disponible cuando el crédito esté dispersado y cumpla la espera de la configuración vigente.';
  if(!dispersionCanSimulateEarlySettlement(p))return `Disponible a partir de ${formatMaybeDate(allowed)}.`;
  return 'Disponible para simulación.';
}
function dispersionActiveCapitalRowsForSettlement(rows){
  const excluded=['Pagado','Pagado anticipado','Reducida por prepago','Cancelado','Condonado'];
  return (rows||[]).filter(r=>r.type!=='Pago inicial requerido'&&!excluded.includes(String(r.status||'')));
}
function dispersionPendingConceptValue(row,totalKeys=[],paidKeys=[],pendingKeys=[]){
  for(const k of pendingKeys){
    if(Object.prototype.hasOwnProperty.call(row,k))return Math.max(dispersionNumber(row[k],0),0);
  }
  let total=0, paid=0;
  for(const k of totalKeys){
    if(Object.prototype.hasOwnProperty.call(row,k)){total=dispersionNumber(row[k],0);break;}
  }
  for(const k of paidKeys){
    if(Object.prototype.hasOwnProperty.call(row,k)){paid=dispersionNumber(row[k],0);break;}
  }
  return Math.max(total-paid,0);
}
function dispersionCapitalPendingForSettlement(row){
  const conceptPending=dispersionPendingConceptValue(row,
    ['currentCapital','capital'],
    ['capitalPaid'],
    ['capitalPending']
  );
  return Math.max(conceptPending,0);
}
function dispersionInterestPendingForSettlement(row){
  return dispersionPendingConceptValue(row,
    ['interest','ordinaryInterest','interes','interesOrdinario'],
    ['interestPaid','ordinaryInterestPaid','interesPaid','interesPagado'],
    ['interestPending','ordinaryInterestPending','interesPending','interesPendiente']
  );
}
function dispersionInterestIvaPendingForSettlement(row){
  return dispersionPendingConceptValue(row,
    ['interestIva','ivaInteres','ivaInterest','interestVat'],
    ['ivaInteresPaid','ivaInterestPaid','interestVatPaid'],
    ['ivaInteresPending','ivaInterestPending','interestVatPending']
  );
}
function dispersionMoratoryPendingForSettlement(row){
  return dispersionPendingConceptValue(row,
    ['moratory','moratorio','interesMoratorio'],
    ['moratoryPaid','moratorioPaid','interesMoratorioPaid'],
    ['moratoryPending','moratorioPending','interesMoratorioPending']
  );
}
function dispersionMoratoryIvaPendingForSettlement(row){
  return dispersionPendingConceptValue(row,
    ['moratoryIva','ivaMoratorio','ivaMoratory'],
    ['ivaMoratorioPaid','ivaMoratoryPaid','moratoryIvaPaid'],
    ['ivaMoratorioPending','ivaMoratoryPending','moratoryIvaPending']
  );
}
function dispersionCommissionPendingForSettlement(row){
  return dispersionPendingConceptValue(row,
    ['commission','comision','fee'],
    ['commissionPaid','comisionPaid','feePaid'],
    ['commissionPending','comisionPending','feePending']
  );
}
function dispersionSettlementRowDate(row){
  return pickFirst(row?.periodEndDate,row?.endDate,row?.dueDate,row?.fecha,row?.scheduledDate,row?.date);
}
function dispersionSettlementIsClosedStatus(status){
  return ['Pagado','Pagado anticipado','Reducida por prepago','Liquidado anticipadamente','Cancelada por liquidación','Cancelado','Condonado'].includes(String(status||''));
}
function dispersionSettlementPaidSignal(row,keys=[]){
  for(const k of keys){
    if(Object.prototype.hasOwnProperty.call(row,k)&&dispersionNumber(row[k],0)>0)return true;
  }
  return false;
}
function dispersionSettlementHasOperationalBoundarySignal(row){
  return (dispersionNumber(row?.pendingAmount,0)>0)
    ||(dispersionCapitalPendingForSettlement(row)>0)
    ||(dispersionNumber(row?.paidAmount,0)>0)
    ||dispersionSettlementPaidSignal(row,['interestPaid','ordinaryInterestPaid','interesPaid','interesPagado'])
    ||dispersionSettlementPaidSignal(row,['ivaInteresPaid','ivaInterestPaid','interestVatPaid'])
    ||(dispersionInterestPendingForSettlement(row)>0)
    ||(dispersionInterestIvaPendingForSettlement(row)>0)
    ||(dispersionMoratoryPendingForSettlement(row)>0)
    ||(dispersionMoratoryIvaPendingForSettlement(row)>0)
    ||(dispersionCommissionPendingForSettlement(row)>0);
}
function dispersionSettlementIsAccrualBoundaryRow(row,calculationDate){
  const status=String(row?.status||'');
  if(dispersionSettlementIsClosedStatus(status))return false;
  const rowDate=String(dispersionSettlementRowDate(row)||row?.dueDate||'');
  const calc=String(calculationDate||'');
  const isDueByDate=!!(rowDate&&calc&&rowDate<=calc);
  const isDueStatus=['Vencido','Pendiente','Parcial'].includes(status);
  const adjustedDue=status==='Ajustada por prepago'&&isDueByDate;
  const hasOperationalSignal=dispersionSettlementHasOperationalBoundarySignal(row);
  return isDueByDate&&hasOperationalSignal;
}
function dispersionSettlementDueRowsAlreadyAccrued(rows,calculationDate){
  return dispersionActiveCapitalRowsForSettlement(rows)
    .filter(row=>dispersionSettlementIsAccrualBoundaryRow(row,calculationDate))
    .sort((a,b)=>String(dispersionSettlementRowDate(a)||'').localeCompare(String(dispersionSettlementRowDate(b)||'')));
}
function dispersionSettlementLatestConsideredDate(rows,calculationDate){
  const considered=dispersionSettlementDueRowsAlreadyAccrued(rows,calculationDate);
  if(!considered.length)return null;
  return considered.reduce((latest,row)=>{
    const d=dispersionDateOnly(dispersionSettlementRowDate(row));
    if(!d)return latest;
    if(!latest||String(d)>String(latest))return d;
    return latest;
  },null);
}
function dispersionSettlementFallbackAccrualStartDate(rows,terms,calculationDate){
  const sorted=(rows||[]).slice().sort((a,b)=>String(dispersionSettlementRowDate(a)||'').localeCompare(String(dispersionSettlementRowDate(b)||'')));
  const beforeOrAt=sorted.filter(r=>String(dispersionSettlementRowDate(r)||'')<=String(calculationDate||''));
  const lastCovered=beforeOrAt.filter(r=>dispersionSettlementIsClosedStatus(r.status)).pop();
  const lastCoveredDate=dispersionDateOnly(dispersionSettlementRowDate(lastCovered));
  return pickFirst(lastCoveredDate,terms.dispersionDate,terms.signedAt,calculationDate,dispersionBusinessDateMX());
}
function dispersionSettlementAccrualStartDate(rows,terms,calculationDate){
  const latestAlreadyConsidered=dispersionSettlementLatestConsideredDate(rows,calculationDate);
  const fallback=dispersionSettlementFallbackAccrualStartDate(rows,terms,calculationDate);
  return pickFirst(latestAlreadyConsidered,fallback,calculationDate,dispersionBusinessDateMX());
}
function dispersionSettlementCurrentAccrualRow(rows,calculationDate,accrualStartDate){
  const calc=String(calculationDate||'');
  const start=String(accrualStartDate||'');
  return dispersionActiveCapitalRowsForSettlement(rows)
    .filter(r=>{
      const d=String(dispersionSettlementRowDate(r)||r.dueDate||'');
      return d&&d>start&&d>=calc&&!dispersionSettlementIsClosedStatus(r.status);
    })
    .sort((a,b)=>String(dispersionSettlementRowDate(a)||'').localeCompare(String(dispersionSettlementRowDate(b)||'')))[0]||null;
}
function dispersionSettlementCurrentFutureRow(rows,calculationDate){
  return dispersionActiveCapitalRowsForSettlement(rows)
    .filter(r=>String(dispersionSettlementRowDate(r)||r.dueDate||'')>String(calculationDate||''))
    .sort((a,b)=>String(dispersionSettlementRowDate(a)||'').localeCompare(String(dispersionSettlementRowDate(b)||'')))[0]||null;
}
function dispersionSettlementAlreadyPaidForCurrentPeriod(row){
  if(!row)return {interestPaid:0,ivaPaid:0};
  return {
    interestPaid:dispersionNumber(row.interestPaid||row.ordinaryInterestPaid||row.interesPaid||row.interesPagado,0),
    ivaPaid:dispersionNumber(row.ivaInteresPaid||row.ivaInterestPaid||row.interestVatPaid,0)
  };
}
function dispersionSettlementFingerprint(p){const a={...(p.application||{})};delete a.earlySettlementSimulation;return JSON.stringify({schedule:p.paymentSchedule||[],payments:p.payments||[],application:a,offer:p.offer||{}});}
function dispersionCalculateEarlySettlement(p,calculationDate=dispersionBusinessDateMX()){
  const terms=dispersionTerms(p);
  const calcDate=dispersionDateOnly(calculationDate)||dispersionBusinessDateMX();
  const builtRows=dispersionBuildSchedule(p); // build only; never assign to p.paymentSchedule in a simulation
  const rows=dispersionDeepCloneSchedule(builtRows);
  const activeRows=dispersionActiveCapitalRowsForSettlement(rows);
  const capitalPending=roundToCents(activeRows.reduce((sum,row)=>sum+dispersionCapitalPendingForSettlement(row),0));

  const alreadyAccruedRows=dispersionSettlementDueRowsAlreadyAccrued(rows,calcDate);
  const interestPendingAlreadyAccrued=alreadyAccruedRows.reduce((sum,row)=>sum+dispersionInterestPendingForSettlement(row),0);
  const ivaInterestPendingAlreadyAccrued=alreadyAccruedRows.reduce((sum,row)=>sum+dispersionInterestIvaPendingForSettlement(row),0);
  const moratoryPending=roundToCents(activeRows.filter(r=>['Vencido','Parcial','Pendiente'].includes(String(r.status||''))||dispersionMoratoryPendingForSettlement(r)>0).reduce((sum,row)=>sum+dispersionMoratoryPendingForSettlement(row),0));
  const moratoryIvaPending=roundToCents(activeRows.filter(r=>['Vencido','Parcial','Pendiente'].includes(String(r.status||''))||dispersionMoratoryIvaPendingForSettlement(r)>0).reduce((sum,row)=>sum+dispersionMoratoryIvaPendingForSettlement(row),0));
  const commissionsPending=roundToCents(activeRows.reduce((sum,row)=>sum+dispersionCommissionPendingForSettlement(row),0));
  const moratoryNonInterestPending=roundToCents(activeRows.reduce((sum,row)=>sum+dispersionPendingConceptValue(row,['moratoryNonInterest'],['moratoryNonInterestPaid'],['moratoryNonInterestPending']),0));
  const ordinaryNonInterestPending=roundToCents(activeRows.reduce((sum,row)=>sum+dispersionPendingConceptValue(row,['ordinaryNonInterest'],['ordinaryNonInterestPaid'],['ordinaryNonInterestPending']),0));
  const dailyOrdinaryRate=dispersionDaysRate(terms.ordinaryAnnualRate||0,1,dispersionRateTypeOf(terms));
  const accrualStartDate=dispersionSettlementAccrualStartDate(rows,terms,calcDate);
  const accruedDays=dispersionDateDiffDays(accrualStartDate,calcDate);
  const currentAccrualRow=dispersionSettlementCurrentAccrualRow(rows,calcDate,accrualStartDate)||dispersionSettlementCurrentFutureRow(rows,calcDate);
  const interestBase=dispersionGlobalSettlementUsesOutstanding(p,terms)?capitalPending:(terms.totalFinancedAmount||terms.approvedAmount||capitalPending||0);
  const segments=Array.isArray(currentAccrualRow?.interestAccrualSegments)?currentAccrualRow.interestAccrualSegments:null;
  const grossAccruedNew=roundToCents(segments?segments.reduce((sum,segment)=>{
    const endDate=String(segment.endDate)<calcDate?segment.endDate:calcDate;
    return sum+(segment.startDate<endDate?segment.principal*dispersionDaysRate(segment.annualRate,dispersionDateDiffDays(segment.startDate,endDate),dispersionRateTypeOf(terms)):0);
  },0):interestBase*dispersionDaysRate(terms.ordinaryAnnualRate||0,accruedDays,dispersionRateTypeOf(terms)));
  const currentPaid=dispersionSettlementAlreadyPaidForCurrentPeriod(currentAccrualRow);
  const accruedNewInterestPending=Math.max(grossAccruedNew-currentPaid.interestPaid,0);
  const ivaGrossAccruedNew=roundToCents(grossAccruedNew*dispersionInterestIvaRate(calcDate,p));
  const ivaNewPending=Math.max(ivaGrossAccruedNew-currentPaid.ivaPaid,0);
  const interestAccrued=roundToCents(interestPendingAlreadyAccrued+accruedNewInterestPending);
  const interestIvaAccrued=roundToCents(ivaInterestPendingAlreadyAccrued+ivaNewPending);
  const total=roundToCents(capitalPending+interestAccrued+interestIvaAccrued+moratoryPending+moratoryIvaPending+commissionsPending+moratoryNonInterestPending+ordinaryNonInterestPending);
  return {
    calculationDate:calcDate,
    balanceFingerprint:dispersionSettlementFingerprint(p),
    capitalPending,
    interestAccrued,
    accruedOrdinaryInterest:interestAccrued,
    accruedOrdinaryInterestPending:interestAccrued,
    accruedOrdinaryInterestPaid:currentPaid.interestPaid,
    interestPendingFromRows:interestPendingAlreadyAccrued,
    interestPendingAlreadyAccrued,
    accruedNewInterestPending,
    interestIvaAccrued,
    ivaInterestPending:interestIvaAccrued,
    ivaInterestPaid:currentPaid.ivaPaid,
    ivaInterestPendingFromRows:ivaInterestPendingAlreadyAccrued,
    ivaInterestPendingAlreadyAccrued,
    ivaNewPending,
    moratoryPending,
    moratoryIvaPending,
    commissionsPending,
    moratoryNonInterestPending,
    ordinaryNonInterestPending,
    total,
    totalToSettle:total,
    interestBase,
    accruedDays,
    dailyOrdinaryRate,
    interestCalculationBase:terms.interestCalculationBase,
    interestCalculationBaseLabel:interestCalculationBaseLabel(terms.interestCalculationBase),
    accrualStartDate,
    rowsConsideredForAccruedInterest:alreadyAccruedRows.length,
    simulationIsNonMutating:true,
    createdAt:new Date().toISOString()
  };
}
function dispersionEarlySettlementSimulation(p){const sim=p?.application?.earlySettlementSimulation||p?.earlySettlementSimulation||null;return sim&&sim.balanceFingerprint===dispersionSettlementFingerprint(p)?sim:null;}
function dispersionInvalidateSettlementQuote(){const p=contractSelectedPatient();if(!p||!staffCanSimulateSettlement())return;if(p.application)delete p.application.earlySettlementSimulation;delete p.earlySettlementSimulation;const box=document.getElementById('dispersionEarlySettlementBox');const summary=box?.querySelector('.provider-financial-summary');if(summary)summary.style.display='none';dispersionUpdatePaymentTypeUI();toast('Fecha modificada. Recalcula la liquidación antes de aplicarla.');}
function dispersionEarlySettlementHtml(p){
  const allowed=dispersionCanSimulateEarlySettlement(p);
  const allowedText=dispersionEarlySettlementAvailableText(p);
  const sim=dispersionEarlySettlementSimulation(p);
  return `<div class="prepay-effect-box early-settlement-box" id="dispersionEarlySettlementBox" style="display:none;">
    <strong>Simulación de liquidación anticipada</strong>
    <span>${allowed?'Calcula el monto estimado para liquidar el crédito al día de hoy. Esta simulación no cierra el crédito ni modifica la tabla.':'La liquidación anticipada estará disponible a partir de la fecha habilitada por la configuración vigente.'}</span>
    <div class="payment-prepay-note">${escapeHtml(allowedText)}</div>
    <div class="payment-apply-row first"><label class="field">Fecha de cálculo<input id="earlySettlementCalculationDate" onchange="dispersionInvalidateSettlementQuote()" type="date" value="${escapeAttr(sim?.calculationDate||dispersionBusinessDateMX())}" ${!allowed?'disabled':''}></label><button class="btn btn-secondary" type="button" onclick="dispersionSimulateEarlySettlement()" ${!allowed?'disabled':''}>Calcular liquidación</button><button class="btn btn-primary" id="earlySettlementApplyButton" type="button" onclick="dispersionApplyPayment()" disabled>Aplicar liquidación</button></div>
    ${sim?`<div class="provider-financial-summary"><div class="provider-financial-item"><small>Fecha de cálculo</small><strong>${formatMaybeDate(sim.calculationDate)}</strong></div><div class="provider-financial-item"><small>Capital pendiente vigente</small><strong>${fmtMoney(sim.capitalPending||0)}</strong></div><div class="provider-financial-item"><small>Interés ordinario devengado pendiente</small><strong>${fmtMoney(sim.interestAccrued||0)}</strong></div><div class="provider-financial-item"><small>IVA interés pendiente</small><strong>${fmtMoney(sim.interestIvaAccrued||0)}</strong></div><div class="provider-financial-item"><small>Moratorios pendientes</small><strong>${fmtMoney(sim.moratoryPending||0)}</strong></div><div class="provider-financial-item"><small>IVA moratorio pendiente</small><strong>${fmtMoney(sim.moratoryIvaPending||0)}</strong></div><div class="provider-financial-item"><small>Comisiones pendientes</small><strong>${fmtMoney(sim.commissionsPending||0)}</strong></div><div class="provider-financial-item"><small>Moratorios sin interés pendientes</small><strong>${fmtMoney(sim.moratoryNonInterestPending||0)}</strong></div><div class="provider-financial-item"><small>Ordinarios sin interés pendientes</small><strong>${fmtMoney(sim.ordinaryNonInterestPending||0)}</strong></div><div class="provider-financial-item"><small>Total para liquidar</small><strong>${fmtMoney(sim.total||0)}</strong></div><div class="provider-financial-item"><small>Días devengados</small><strong>${sim.accruedDays||0}</strong></div><div class="provider-financial-item"><small>Base interés</small><strong>${fmtMoney(sim.interestBase||0)}</strong></div><div class="provider-financial-item"><small>Base de cálculo</small><strong>${escapeHtml(sim.interestCalculationBaseLabel||interestCalculationBaseLabel(sim.interestCalculationBase))}</strong></div><div class="provider-financial-item"><small>Interés pendiente ya causado</small><strong>${fmtMoney(sim.interestPendingAlreadyAccrued||0)}</strong></div><div class="provider-financial-item"><small>Interés nuevo devengado</small><strong>${fmtMoney(sim.accruedNewInterestPending||0)}</strong></div></div><div class="payment-type-note">Este cálculo es informativo. No modifica el crédito ni la tabla de amortización. Solo se cobran intereses devengados al día de cálculo; no se cobran intereses futuros no devengados. El cálculo considera periodos ya causados o parcialmente cubiertos para evitar duplicar intereses. Separa intereses ya causados de intereses nuevos devengados al día. Los intereses e IVA ya pagados se descuentan del monto estimado.</div>`:''}
  </div>`;
}
function dispersionSimulateEarlySettlement(){
  if(!staffCanSimulateSettlement()){toast('Tu rol no permite calcular esta simulación.');return false;}
  const p=contractSelectedPatient(); if(!p)return;
  const date=dispersionReadPaymentDate(null,'earlySettlementCalculationDate');
  const dateError=dispersionInvalidDateMessage(date);if(dateError){toast(dateError);return false;}
  if(!dispersionCanSimulateEarlySettlement(p,date)){toast('La liquidación anticipada estará disponible a partir de la fecha habilitada por la configuración vigente.');return;}
  const originalScheduleSignature=JSON.stringify(p.paymentSchedule||[]);
  const simulation=dispersionCalculateEarlySettlement(p,date);
  if(JSON.stringify(p.paymentSchedule||[])!==originalScheduleSignature){
    console.warn('La simulación intentó modificar paymentSchedule; se restauró la tabla original.');
    p.paymentSchedule=JSON.parse(originalScheduleSignature||'[]');
  }
  p.application=p.application||{};
  p.application.earlySettlementSimulation=simulation;
  persist(); patientTab='dispersion'; renderPatientDetail();
  setTimeout(()=>{const typeEl=document.getElementById('dispersionPaymentType'); if(typeEl){typeEl.value='early_liquidation'; dispersionUpdatePaymentTypeUI();}},0);
  toast('Simulación de liquidación calculada. No se modificó el crédito.');
}

function dispersionPaymentEligibleStatuses(type){
  if(type==='advance_installment')return ['Programado','Parcial anticipado','Ajustada por prepago futura'];
  if(type==='ordinary')return ['Pendiente','Parcial','Vencido','Ajustada por prepago exigible'];
  return [];
}
function dispersionCompactPaymentTargetType(type){
  const raw=String(type||'').trim();
  const normalized=raw.toLowerCase();
  if(normalized.includes('pago inicial'))return 'Inicial';
  if(normalized.includes('inicial'))return 'Inicial';
  if(normalized.includes('mensualidad'))return 'Mensualidad';
  return raw||'Periodo';
}
function dispersionPaymentTargetOptions(rows,type,effectiveDate=dispersionBusinessDateMX()){
  if(type==='capital_prepay')return '<option value="auto">Automático: adeudos pendientes y excedente a capital</option>';
  if(type==='early_liquidation')return '<option value="auto">Liquidación anticipada: usa simulación vigente</option>';
  if(type==='commission_upfront')return '<option value="commission_upfront">Comisión por apertura upfront</option>';
  const autoLabel=type==='advance_installment'?'Automático: primera mensualidad futura':'Automático: pago pendiente más antiguo';
  const isEligible=type==='advance_installment'?dispersionIsAdvancePayableRow:dispersionIsOrdinaryPayableRow;
  const options=rows.filter(r=>isEligible(r,effectiveDate)&&(type!=='advance_installment'||r.type!=='Pago inicial requerido')).map(r=>{
    const compactType=dispersionCompactPaymentTargetType(r.type);
    const amount=fmtMoney(r.pendingAmount||r.totalPayment||r.payment);
    const compactLabel=`#${r.number} · ${compactType} · ${formatMaybeDate(r.dueDate)} · ${amount} · ${r.status}`;
    const fullLabel=`#${r.number} · ${r.type} · ${formatMaybeDate(r.dueDate)} · ${amount} · ${r.status}`;
    return `<option value="${escapeAttr(r.id)}" title="${escapeAttr(fullLabel)}">${escapeHtml(compactLabel)}</option>`;
  }).join('');
  return `<option value="auto">${autoLabel}</option>${options}`;
}

function dispersionSetPaymentTargetOptions(type){
  const p=contractSelectedPatient();
  const target=document.getElementById('dispersionPaymentTarget');
  if(!target||!p)return;
  const rows=dispersionEnsureSchedule(p);
  const targetDate=dispersionReadPaymentDate(null);target.innerHTML=dispersionPaymentTargetOptions(rows,type,/^\d{4}-\d{2}-\d{2}$/.test(targetDate)?targetDate:dispersionBusinessDateMX());
  target.disabled=target.disabled||type==='early_liquidation';
}
function dispersionSelectPaymentRow(rowId){
  if(!requireCapability('registerPayments'))return false;
  const p=contractSelectedPatient(); if(!p)return;
  const rows=dispersionEnsureSchedule(p);
  const row=rows.find(r=>r.id===rowId);
  if(!row){toast('No se encontró la amortización.');return;}
  if(dispersionIsClosedPaymentStatus(row.status)){toast('Esta amortización ya está cerrada y no puede recibir pagos.');return;}
  const typeEl=document.getElementById('dispersionPaymentType');
  const target=document.getElementById('dispersionPaymentTarget');
  if(dispersionIsAdvancePayableRow(row)){
    if(typeEl)typeEl.value='advance_installment';
    dispersionUpdatePaymentTypeUI();
    if(target)target.value=rowId;
    const msg=row.status==='Ajustada por prepago'?'Esta mensualidad fue ajustada por prepago y aún no es exigible. Se seleccionó Pago anticipado de mensualidad.':'Se seleccionó Pago anticipado de mensualidad porque esta fila aún no vence o fue cubierta parcialmente de forma anticipada.';
    toast(msg);
  }else if(dispersionIsOrdinaryPayableRow(row)){
    if(typeEl)typeEl.value='ordinary';
    dispersionUpdatePaymentTypeUI();
    if(target)target.value=rowId;
    const msg=row.status==='Ajustada por prepago'?'Esta mensualidad fue ajustada por un prepago a capital. Ya es exigible y puede recibir pago ordinario.':'Fila seleccionada para pago ordinario.';
    toast(msg);
  }else{
    toast('Esta amortización no puede recibir pagos con el tipo de pago actual.');
    return;
  }
  document.getElementById('dispersionPaymentAmount')?.focus();
}
function dispersionUpdatePaymentTypeUI(){
  const p=contractSelectedPatient();
  const type=document.getElementById('dispersionPaymentType')?.value||'ordinary';
  const copy=document.getElementById('dispersionPaymentTypeCopy');
  const btn=document.querySelector('.payment-apply-submit');
  const applyLiquidationBtn=document.getElementById('earlySettlementApplyButton');
  const target=document.getElementById('dispersionPaymentTarget');
  const liquidated=dispersionIsCreditLiquidated(p);
  const paymentDateRaw=dispersionReadPaymentDate(null);
  const paymentDateValid=!dispersionInvalidDateMessage(paymentDateRaw);
  const paymentDate=paymentDateValid?paymentDateRaw:dispersionBusinessDateMX();
  if(copy)copy.textContent=liquidated?'Este crédito ya fue liquidado anticipadamente. No se pueden aplicar nuevos pagos.':dispersionPaymentTypeCopy(type,p);
  const prepayBox=document.getElementById('dispersionPrepayEffectBox');
  if(prepayBox)prepayBox.style.display=type==='capital_prepay'?'block':'none';
  const earlyBox=document.getElementById('dispersionEarlySettlementBox');
  if(earlyBox)earlyBox.style.display=type==='early_liquidation'?'block':'none';
  if(target){
    const baseDisabled=target.dataset.baseDisabled==='1';
    const previousTarget=target.value;
    target.innerHTML=dispersionPaymentTargetOptions(dispersionEnsureSchedule(p),type,paymentDate);
    if([...target.options||[]].some(option=>option.value===previousTarget))target.value=previousTarget;
    target.disabled=baseDisabled||type==='early_liquidation'||liquidated;
  }
  const amount=dispersionNumber(document.getElementById('dispersionPaymentAmount')?.value,0);
  const retrospective=paymentDate<dispersionBusinessDateMX();
  const reasonField=document.getElementById('dispersionRetrospectiveReasonField');
  if(reasonField)reasonField.style.display=retrospective?'':'none';
  const dateBlocked=!paymentDateValid||paymentDate>dispersionBusinessDateMX()||(retrospective&&(!can('settings')||!String(document.getElementById('dispersionRetrospectiveReason')?.value||'').trim()));
  const earlyValidation=type==='early_liquidation'?dispersionCanApplyEarlySettlement(p,amount,paymentDate):{ok:false};
  if(btn){
    const blocked=liquidated||dateBlocked||(type==='capital_prepay'&&!dispersionCanPrepayOrLiquidate(p,paymentDate))||(type==='early_liquidation'&&!earlyValidation.ok);
    btn.disabled=!can('registerPayments')||btn.dataset.baseDisabled==='1'||blocked;
    btn.textContent=type==='early_liquidation'?'Aplicar liquidación':'Aplicar pago';
  }
  if(applyLiquidationBtn){
    applyLiquidationBtn.disabled=!can('registerPayments')||liquidated||dateBlocked||!dispersionCanApplyEarlySettlement(p,amount,paymentDate).ok;
  }
}


function dispersionIsCreditLiquidated(p){
  const a=p?.application||{};
  const status=String(a.financialStatus||a.creditStatus||a.loanStatus||'').toLowerCase();
  return !!(a.earlySettlementApplied||status==='liquidated_early'||status.includes('liquidado anticipadamente'));
}
function dispersionLatestEarlySettlementSimulation(p){
  return dispersionEarlySettlementSimulation(p);
}
function dispersionCanApplyEarlySettlement(p,amount,date=dispersionBusinessDateMX(),quote=null){
  if(!p||dispersionIsCreditLiquidated(p))return {ok:false,message:'Este crédito ya fue liquidado anticipadamente. No se pueden aplicar nuevos pagos.'};
  if(!dispersionCanSimulateEarlySettlement(p,date))return {ok:false,message:'La liquidación anticipada requiere cumplir la fecha habilitada por la configuración vigente.'};
  const sim=quote||dispersionLatestEarlySettlementSimulation(p);
  if(!sim||!(dispersionNumber(sim.totalToSettle??sim.total,0)>0))return {ok:false,message:'Primero calcula la simulación de liquidación.'};
  if(sim.calculationDate!==date||sim.balanceFingerprint!==dispersionSettlementFingerprint(p))return {ok:false,message:'La simulación cambió o venció. Recalcula con la fecha del pago y los saldos actuales.'};
  // A matching state fingerprint detects stale quotes, not edited quote amounts.
  // Recalculate every component against the current contractual schedule before closing.
  const current=dispersionCalculateEarlySettlement(p,date);
  const quoteFields=['capitalPending','interestAccrued','interestIvaAccrued','moratoryPending','moratoryIvaPending','commissionsPending','moratoryNonInterestPending','ordinaryNonInterestPending','total','totalToSettle'];
  if(quoteFields.some(key=>roundToCents(dispersionNumber(sim[key],0))!==roundToCents(dispersionNumber(current[key],0))))return {ok:false,message:'Los importes de la simulación no coinciden con los saldos actuales. Recalcula la liquidación antes de aplicarla.'};
  const total=current.total;
  if(dispersionNumber(amount,0)<total)return {ok:false,message:'El monto recibido es menor al total para liquidar. No es posible cerrar el crédito.'};
  return {ok:true,total,sim:current,excess:Math.max(dispersionNumber(amount,0)-total,0)};
}
function dispersionSetConceptsSettled(row,mode){
  if(mode==='cancelled'){
    // Cancel only the unpaid forecast. Earlier advance receipts and their concept totals remain evidence.
    dispersionConceptDefs().forEach(d=>{row[d.total]=dispersionNumber(row[d.paid],0);});
    row.currentCapital=dispersionNumber(row.capitalPaid,0);
    row.payment=roundToCents(dispersionNumber(row.capital,0)+dispersionNumber(row.interest,0)+dispersionNumber(row.interestIva,0));
    row.totalPayment=roundToCents(dispersionConceptDefs().reduce((sum,d)=>sum+dispersionNumber(row[d.total],0),0));
  }
  dispersionConceptDefs().forEach(d=>{
    const total=dispersionNumber(row[d.total],0);
    if(mode==='covered')row[d.paid]=total;
    else row[d.paid]=dispersionNumber(row[d.paid],0);
    row[d.pending]=0;
  });
  row.paidAmount=roundToCents(dispersionConceptDefs().reduce((sum,d)=>sum+dispersionNumber(row[d.paid],0),0));
  row.pendingAmount=0;
  row.capitalPending=0;
  row.interestPending=0;
  row.ivaInteresPending=0;
  row.ivaInterestPending=0;
  row.moratoryPending=0;
  row.ivaMoratorioPending=0;
  row.moratoryIvaPending=0;
  row.commissionPending=0;
  return row;
}
function dispersionApplyEarlySettlement(p,amount,date,reference,method,options={}){
  const notify=message=>{if(typeof options.onError==='function')options.onError(message);if(!options.preview&&!options.quiet)toast(message);};
  if(!requireCapability('registerPayments'))return false;
  const validation=dispersionCanApplyEarlySettlement(p,amount,date,options.settlementQuote);
  if(!validation.ok){notify(validation.message);return false;}
  const sim=validation.sim;
  const total=validation.total;
  const excess=validation.excess;
  const msg='¿Confirmas aplicar la liquidación anticipada y cerrar el crédito?';
  if(typeof confirm!=='function'||!confirm(msg))return false;
  const tx=dispersionBeginReceipt(p,amount,date,reference,method,options);if(!tx)return false;
  const rows=dispersionEnsureSchedule(p);
  rows.forEach(row=>{
    const status=String(row.status||'');
    if(['Pagado','Pagado anticipado','Reducida por prepago','Cancelado','Condonado'].includes(status))return;
    row.settlementApplied=true;
    row.settlementDate=date;
    row.reference=reference;
    row.method=method;
    const isFuture=String(row.currentDueDate||row.dueDate||'')>date;
    if(isFuture){
      row.status='Cancelada por liquidación';
      row.paymentType='early_settlement_cancellation';
      dispersionSetConceptsSettled(row,'cancelled');
    }else{
      row.status='Liquidado anticipadamente';
      row.paymentType='early_settlement';
      dispersionSetConceptsSettled(row,'covered');
      row.paymentDate=date;
    }
  });
  p.paymentSchedule=rows;
  p.application=p.application||{};
  p.application.financialStatus='liquidated_early';
  p.application.creditStatus='liquidated_early';
  p.application.earlySettlementApplied=true;
  p.application.earlySettlementAppliedAt=new Date().toISOString();
  p.application.earlySettlementSummary={
    date,
    amountReceived:amount,
    totalApplied:total,
    excessAmount:excess,
    capitalSettled:dispersionNumber(sim.capitalPending,0),
    interestSettled:dispersionNumber(sim.interestAccrued||sim.accruedOrdinaryInterest||0,0),
    ivaInterestSettled:dispersionNumber(sim.interestIvaAccrued||sim.ivaInterestPending||0,0),
    moratorySettled:dispersionNumber(sim.moratoryPending,0),
    ivaMoratorySettled:dispersionNumber(sim.moratoryIvaPending,0),
    commissionsSettled:dispersionNumber(sim.commissionsPending,0),
    moratoryNonInterestSettled:dispersionNumber(sim.moratoryNonInterestPending,0),
    ordinaryNonInterestSettled:dispersionNumber(sim.ordinaryNonInterestPending,0),
    reference,
    method,
    status:'Liquidado anticipadamente',
    simulation:sim
  };
  if(!Array.isArray(p.payments))p.payments=[];
  p.payments.push({paymentType:'early_settlement',movementLabel:'Liquidación anticipada aplicada',date,amountReceived:amount,totalApplied:total,excessAmount:excess,capitalSettled:p.application.earlySettlementSummary.capitalSettled,interestSettled:p.application.earlySettlementSummary.interestSettled,ivaInterestSettled:p.application.earlySettlementSummary.ivaInterestSettled,moratorySettled:p.application.earlySettlementSummary.moratorySettled,ivaMoratorySettled:p.application.earlySettlementSummary.ivaMoratorySettled,commissionsSettled:p.application.earlySettlementSummary.commissionsSettled,moratoryNonInterestSettled:p.application.earlySettlementSummary.moratoryNonInterestSettled,ordinaryNonInterestSettled:p.application.earlySettlementSummary.ordinaryNonInterestSettled,reference,method,createdAt:new Date().toISOString()});
  if(!options.preview)dispersionReceiptEvent(p,'Liquidación anticipada aplicada',`Total liquidado ${fmtMoney(total)} · Recibido ${fmtMoney(amount)}${excess>0?` · Excedente no aplicado ${fmtMoney(excess)}`:''}`);
  if(!dispersionCommitReceipt(tx))return false; if(options.preview)return p.payments.at(-1); if(options.quiet)return true; patientTab='dispersion'; renderPatientDetail(); notify('Liquidación anticipada aplicada. Crédito cerrado.');
  return true;
}
function dispersionEarlySettlementSummaryHtml(p){
  const s=p?.application?.earlySettlementSummary;
  if(!s)return '';
  return `<div class="dispersion-card prepay-summary-card early-settlement-summary-card"><div><h5>Resumen de liquidación anticipada</h5><p>El crédito fue liquidado anticipadamente. Las amortizaciones futuras fueron canceladas por liquidación y no se generarán intereses futuros.</p></div><div class="provider-financial-summary"><div class="provider-financial-item"><small>Fecha de liquidación</small><strong>${formatMaybeDate(s.date)}</strong></div><div class="provider-financial-item"><small>Monto recibido</small><strong>${fmtMoney(s.amountReceived||0)}</strong></div><div class="provider-financial-item"><small>Total aplicado</small><strong>${fmtMoney(s.totalApplied||0)}</strong></div><div class="provider-financial-item"><small>Excedente no aplicado</small><strong>${fmtMoney(s.excessAmount||0)}</strong></div><div class="provider-financial-item"><small>Capital liquidado</small><strong>${fmtMoney(s.capitalSettled||0)}</strong></div><div class="provider-financial-item"><small>Interés liquidado</small><strong>${fmtMoney(s.interestSettled||0)}</strong></div><div class="provider-financial-item"><small>IVA interés liquidado</small><strong>${fmtMoney(s.ivaInterestSettled||0)}</strong></div><div class="provider-financial-item"><small>Moratorios liquidados</small><strong>${fmtMoney(s.moratorySettled||0)}</strong></div><div class="provider-financial-item"><small>IVA moratorio liquidado</small><strong>${fmtMoney(s.ivaMoratorySettled||0)}</strong></div><div class="provider-financial-item"><small>Comisiones liquidadas</small><strong>${fmtMoney(s.commissionsSettled||0)}</strong></div><div class="provider-financial-item"><small>Moratorios sin interés liquidados</small><strong>${fmtMoney(s.moratoryNonInterestSettled||0)}</strong></div><div class="provider-financial-item"><small>Ordinarios sin interés liquidados</small><strong>${fmtMoney(s.ordinaryNonInterestSettled||0)}</strong></div><div class="provider-financial-item"><small>Estatus</small><strong>Liquidado anticipadamente</strong></div><div class="provider-financial-item"><small>Referencia</small><strong>${escapeHtml(s.reference||'—')}</strong></div><div class="provider-financial-item"><small>Método</small><strong>${escapeHtml(s.method||'—')}</strong></div></div></div>`;
}

function dispersionApplyCapitalPrepayment(p,amount,date,reference,method,options={}){
  const notify=message=>{if(typeof options.onError==='function')options.onError(message);if(!options.preview&&!options.quiet)toast(message);};
  if(!requireCapability('registerPayments'))return false;
  if(!dispersionCanPrepayOrLiquidate(p,date)){
    notify('No es posible aplicar prepago a capital antes de la fecha habilitada por la configuración vigente.');
    return false;
  }
  const tx=dispersionBeginReceipt(p,amount,date,reference,method,options);if(!tx)return false;
  const terms=dispersionTerms(p);
  const rows=dispersionEnsureSchedule(p);
  let remaining=amount;
  let appliedToDues=0;
  let appliedToCapital=0;
  const dueRows=rows.filter(r=>dispersionIsOrdinaryPayableRow(r,date)).sort((a,b)=>String(a.dueDate||'').localeCompare(String(b.dueDate||'')));
  dueRows.forEach(row=>{
    if(remaining<=0)return;
    const before=remaining;
    const result=dispersionApplyAmountToConcepts(row,remaining,date,reference,method);
    const applied=before-result.remaining;
    if(applied>0){
      row.paymentType='capital_prepay';
      row.status=row.pendingAmount<=0?'Pagado':dispersionDaysPastDue(row.currentDueDate||row.dueDate)>0?'Vencido':'Parcial';
      appliedToDues+=applied;
      remaining=result.remaining;
    }
  });

  const futureRowsForBalance=rows.filter(r=>r.type!=='Pago inicial requerido'&&!['Pagado','Pagado anticipado','Reducida por prepago','Liquidado anticipadamente','Cancelada por liquidación','Cancelado','Condonado'].includes(String(r.status||'')));
  const capitalBalanceBeforePrepayment=futureRowsForBalance.reduce((sum,row)=>sum+dispersionCapitalPendingForSettlement(row),0);
  const prepaymentFutureBefore=rows.filter(r=>r.type!=='Pago inicial requerido'&&dispersionIsAdvancePayableRow(r,date)).map(row=>JSON.parse(JSON.stringify(row)));
  const capitalPrepaymentAmount=Math.max(remaining,0);
  let capitalBalanceAfterPrepayment=capitalBalanceBeforePrepayment;

  if(capitalPrepaymentAmount>0){
    const futureRows=rows.filter(r=>r.type!=='Pago inicial requerido'&&dispersionIsAdvancePayableRow(r,date)).sort((a,b)=>String(b.dueDate||'').localeCompare(String(a.dueDate||'')));
    for(const row of futureRows){
      if(remaining<=0)break;
      if(row.status==='Reducida por prepago')continue;
      const currentCapital=roundToCents(dispersionCapitalPendingForSettlement(row));
      if(currentCapital<=0)continue;
      const applied=roundToCents(Math.min(remaining,currentCapital));
      row.originalCapital=dispersionNumber(row.originalCapital,row.capital);
      row.originalPayment=dispersionNumber(row.originalPayment,row.payment);
      row.capitalPrepayReduction=roundToCents(dispersionNumber(row.capitalPrepayReduction,0)+applied);
      row.totalCapitalReducedByPrepayment=row.capitalPrepayReduction;
      row.prepaymentDate=date;
      row.prepaymentReference=reference;
      row.prepaymentMethod=method;
      row.paymentType='capital_prepay';
      row.prepaymentEffect='term_reduction';
      // capital is the contractual row total; already-paid capital is never subtracted twice.
      row.capital=roundToCents(dispersionNumber(row.capitalPaid,0)+currentCapital-applied);
      row.currentCapital=row.capital;
      row.capitalPending=roundToCents(currentCapital-applied);
      if(dispersionIsExtensionActiveRow(row))row.deferredCapital=row.capital;
      dispersionFinalizePrepaymentRow(row);
      remaining=roundToCents(remaining-applied);
      appliedToCapital=roundToCents(appliedToCapital+applied);
    }
    capitalBalanceAfterPrepayment=Math.max(capitalBalanceBeforePrepayment-appliedToCapital,0);
  }

  p.paymentSchedule=appliedToCapital>0?dispersionNormalizePrepayFutureBalances(rows,terms,date,prepaymentFutureBefore,p):rows;
  if(!Array.isArray(p.payments))p.payments=[];
  const reducedRows=p.paymentSchedule.filter(r=>r.status==='Reducida por prepago').length;
  const adjustedRows=p.paymentSchedule.filter(r=>r.status==='Ajustada por prepago').length;
  const prepayMove={amount,date,reference,method,target:'auto',paymentType:'capital_prepay',createdAt:new Date().toISOString(),appliedToDues,appliedToCapital,effect:'reduce_term',reducedRows,adjustedRows,unappliedAmount:remaining,capitalBalanceBeforePrepayment,capitalAppliedToPrepayment:appliedToCapital,capitalBalanceAfterPrepayment};
  prepayMove.movementLabel=dispersionPrepayMovementLabel(prepayMove);
  prepayMove.movementCopy=dispersionPrepayMovementCopy(prepayMove);
  p.payments.push(prepayMove);
  if(!options.preview)dispersionReceiptEvent(p,prepayMove.movementLabel,`Recibido ${fmtMoney(amount)} · Adeudos ${fmtMoney(appliedToDues)} · Capital ${fmtMoney(appliedToCapital)} · Saldo capital después ${fmtMoney(capitalBalanceAfterPrepayment)} · Efecto: reducción de plazo${remaining>0?` · Sobrante no aplicado ${fmtMoney(remaining)}`:''}`);
  if(!dispersionCommitReceipt(tx))return false; if(options.preview)return p.payments.at(-1); if(options.quiet)return true; patientTab='dispersion'; renderPatientDetail();
  if(appliedToDues>0&&appliedToCapital>0)notify('Pago aplicado. Se cubrieron adeudos pendientes y el excedente se aplicó a capital para reducir plazo.');
  else if(appliedToDues>0&&appliedToCapital<=0)notify('Pago aplicado a adeudos pendientes. No hubo excedente para prepago a capital.');
  else if(appliedToDues<=0&&appliedToCapital>0)notify('Prepago a capital aplicado. El pago mensual se mantiene y el plazo se reduce.');
  else notify('No fue posible aplicar el pago.');
  return true;
}


function dispersionApplyUpfrontOpeningFeePayment(p,amount,date,reference,method,options={}){
  const notify=message=>{if(typeof options.onError==='function')options.onError(message);if(!options.preview&&!options.quiet)toast(message);};
  if(!requireCapability('registerPayments'))return false;
  const terms=dispersionTerms(p);
  if(terms.financialTermsReviewPending){notify(openingFeeTaxNotice(p));return false;}
  if((terms.openingFeeMode||'upfront')!=='upfront'){
    notify('La comisión de este crédito está financiada; no se cobra upfront.');
    return false;
  }
  const pending=dispersionUpfrontOpeningFeePending(p,terms);
  if(pending<=0){notify('La comisión por apertura upfront ya está pagada.');return false;}
  if(!Number.isFinite(Number(amount))||Number(amount)<=0){notify('Captura un monto válido para aplicar el pago.');return false;}
  const taxAllocation=dispersionUpfrontTaxAllocation(p,Math.min(roundToCents(amount),pending),terms);
  if(taxAllocation.error){notify(taxAllocation.error);return false;}
  const tx=dispersionBeginReceipt(p,amount,date,reference,method,options);if(!tx)return false;
  const previouslyPaid=dispersionUpfrontOpeningFeePaidAmount(p,terms.openingFeeAmount);
  const applied=Math.min(roundToCents(amount),pending);
  const remaining=roundToCents(Math.max(amount-applied,0));
  p.application=p.application||{};
  p.offer=p.offer||{};
  p.application.openingFeeUpfrontPaid=applied>=pending;
  p.offer.openingFeeUpfrontPaid=p.application.openingFeeUpfrontPaid;
  p.application.openingFeeUpfrontPaidAmount=roundToCents(previouslyPaid+applied);
  p.offer.openingFeeUpfrontPaidAmount=p.application.openingFeeUpfrontPaidAmount;
  if(!Array.isArray(p.payments))p.payments=[];
  const movement={amount:applied,date,reference,method,target:'commission_upfront',paymentType:'commission_upfront',type:'commission_upfront',movementLabel:'Comisión por apertura upfront',movementCopy:`Comisión pagada ${fmtMoney(applied)}${remaining>0?` · Sobrante no aplicado ${fmtMoney(remaining)}`:''}`,createdAt:new Date().toISOString(),unappliedAmount:remaining};
  p.payments.push(movement);
  if(!options.preview)dispersionReceiptEvent(p,'Comisión por apertura upfront pagada',`${fmtMoney(applied)} · ${method} · ${reference}${remaining>0?` · Sobrante ${fmtMoney(remaining)}`:''}`);
  if(!dispersionCommitReceipt(tx))return false; if(options.preview)return p.payments.at(-1); if(options.quiet)return true; patientTab='dispersion'; renderPatientDetail(); notify('Comisión por apertura upfront registrada');
  return true;
}

function dispersionReadPaymentDate(input,fieldId){
  const id=fieldId||'dispersionPaymentDate';
  if(input){
    if(Object.prototype.hasOwnProperty.call(input,'date'))return String(input.date==null?'':input.date).trim();
    return dispersionBusinessDateMX();
  }
  return String(document.getElementById(id)?.value||'').trim();
}
function dispersionInvalidDateMessage(date){
  if(typeof carteraDateInputError==='function'){
    const err=carteraDateInputError(date);
    if(err)return err;
  }
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||'')))return 'La fecha no es válida. Escríbela como DD/MM/AAAA, por ejemplo 15/11/2026.';
  return '';
}

function dispersionApplyPayment(input=null,options={}){
  const notify=message=>{if(typeof options.onError==='function')options.onError(message);if(!options.preview&&!options.quiet)toast(message);};
  if(!requireCapability('registerPayments'))return false;
  const source=input?db.patients.find(item=>item.id===input.creditId):contractSelectedPatient(); if(!source)return false;
  const p=options.preview?JSON.parse(JSON.stringify(source)):source;
  if(input&&!dispersionContractSigned(p)){if(!options.preview)notify('El crédito no está habilitado para registrar pagos.');return false;}
  if(input?.settlementQuote)options={...options,settlementQuote:input.settlementQuote};
  options={...options,retrospectiveReason:input?.retrospectiveReason??options.retrospectiveReason??document.getElementById('dispersionRetrospectiveReason')?.value??''};
  if(dispersionIsCreditLiquidated(p)){notify('Este crédito ya fue liquidado anticipadamente. No se pueden aplicar nuevos pagos.');return;}
  const amountRaw=input?input.amount:document.getElementById('dispersionPaymentAmount')?.value;
  const amountError=typeof carteraAmountInputError==='function'?carteraAmountInputError(amountRaw):'';
  if(amountError){notify(amountError);return;}
  const amount=dispersionNumber(amountRaw,0);
  if(!amount||amount<=0){notify('Captura un monto válido para aplicar el pago.');return;}
  const paymentType=((input?input.type:document.getElementById('dispersionPaymentType')?.value)||'ordinary').trim();
  const date=dispersionReadPaymentDate(input);
  const dateError=dispersionInvalidDateMessage(date);if(dateError){notify(dateError);return;}
  if(paymentType==='commission_upfront'){const reference=(((input?input.reference:document.getElementById('dispersionPaymentReference')?.value)||'').trim()||''); const method=((input?input.method:document.getElementById('dispersionPaymentMethod')?.value)||'SPEI').trim(); return dispersionApplyUpfrontOpeningFeePayment(p,amount,date,reference,method,options);}
  if(paymentType==='capital_prepay'){const reference=(((input?input.reference:document.getElementById('dispersionPaymentReference')?.value)||'').trim()||''); const method=((input?input.method:document.getElementById('dispersionPaymentMethod')?.value)||'SPEI').trim(); return dispersionApplyCapitalPrepayment(p,amount,date,reference,method,options);}
  if(paymentType==='early_liquidation'){const reference=(((input?input.reference:document.getElementById('dispersionPaymentReference')?.value)||'').trim()||''); const method=((input?input.method:document.getElementById('dispersionPaymentMethod')?.value)||'SPEI').trim(); return dispersionApplyEarlySettlement(p,amount,date,reference,method,options);}
  const reference=(((input?input.reference:document.getElementById('dispersionPaymentReference')?.value)||'').trim()||'');
  const method=((input?input.method:document.getElementById('dispersionPaymentMethod')?.value)||'SPEI').trim();
  const target=((input?input.target:document.getElementById('dispersionPaymentTarget')?.value)||'auto').trim();
  const rows=dispersionBuildSchedule(p);
  let remaining=amount;
  let candidates=[];
  if(paymentType==='advance_installment'){
    const a=p.application||{};
    if(!(a.dispersionDate||a.disbursedAt||a.dispersedAt||a.amortizationStatus==='active')){notify('El pago anticipado solo está disponible cuando la tabla esté activa.');return;}
    if(target==='auto')candidates=rows.filter(r=>dispersionIsAdvancePayableRow(r,date)&&r.type!=='Pago inicial requerido');
    else candidates=rows.filter(r=>r.id===target&&dispersionIsAdvancePayableRow(r,date)&&r.type!=='Pago inicial requerido');
    if(!candidates.length){notify('No hay cuotas futuras programadas disponibles para pago anticipado.');return;}
  }else{
    if(target==='auto'){
      candidates=rows.filter(r=>dispersionIsOrdinaryPayableRow(r,date));
    }else{
      const selected=rows.find(r=>r.id===target);
      if(selected&&dispersionIsAdvancePayableRow(selected,date)){notify('Para cubrir cuotas futuras selecciona Pago anticipado de mensualidad.');return;}
      if(selected&&selected.status==='Ajustada por prepago'&&!dispersionIsAdjustedPrepayPayable(selected,date)){notify('Esta mensualidad fue ajustada por prepago, pero aún no es exigible. Para cubrirla antes de su fecha, selecciona Pago anticipado de mensualidad.');return;}
      if(selected&&!dispersionIsOrdinaryPayableRow(selected,date)){notify('Esta amortización no puede recibir pago ordinario.');return;}
      candidates=selected?[selected]:[];
    }
    if(!candidates.length){notify('No hay amortizaciones pendientes, parciales, vencidas o ajustadas exigibles para aplicar pago ordinario.');return;}
  }
  const tx=dispersionBeginReceipt(p,amount,date,reference,method,options);if(!tx)return false;
  for(const row of candidates){
    if(remaining<=0)break;
    if(dispersionIsClosedPaymentStatus(row.status))continue;
    if(paymentType==='ordinary'&&!dispersionIsOrdinaryPayableRow(row,date))continue;
    if(paymentType==='advance_installment'&&!dispersionIsAdvancePayableRow(row,date))continue;
    const pending=Math.max(dispersionNumber(row.pendingAmount,row.totalPayment),0);
    if(pending<=0)continue;
    const result=dispersionApplyAmountToConcepts(row,remaining,date,reference,method);
    row.paymentType=paymentType;
    if(paymentType==='advance_installment')row.status=row.pendingAmount<=0?'Pagado anticipado':'Parcial anticipado';
    remaining=result.remaining;
    if(target!=='auto')break;
  }
  p.paymentSchedule=rows;
  if(!Array.isArray(p.payments))p.payments=[];
  p.payments.push({amount,date,reference,method,target,paymentType,createdAt:new Date().toISOString(),unappliedAmount:remaining});
  if(!options.preview)dispersionReceiptEvent(p,paymentType==='advance_installment'?'Pago anticipado aplicado':'Pago aplicado',`${dispersionPaymentTypeLabel(paymentType)} · ${fmtMoney(amount)}${remaining>0?` · Sobrante no aplicado ${fmtMoney(remaining)}`:''}`);
  if(!dispersionCommitReceipt(tx))return false; if(options.preview)return p.payments.at(-1); if(options.quiet)return true; patientTab='dispersion'; renderPatientDetail(); notify(paymentType==='advance_installment'?'Pago anticipado aplicado':'Pago aplicado');
}
function dispersionMarkDispersed(){
  if(!requireCapability('authorizeDisbursement'))return false;
  const p=contractSelectedPatient(); if(!p)return;
  if(!dispersionReadyForRelease(p)){toast('Completa contrato, pagos iniciales y comisión upfront antes de dispersar.');return false;}
  const a=p.application||(p.application={});
  if(Object.keys(a.beneficiaryPlans||{}).length){toast('Registra cada entrega del reparto por beneficiario; no se puede marcar el crédito completo por separado.');return false;}
  if((a.providerDispersions||[]).some(r=>r.phaseAllocationId)){toast('Libera las fases desde su asignación; no se puede marcar todo el crédito de nuevo.');return false;}
  const terms=dispersionTerms(p);
  const date=document.getElementById('dispersionDateInput')?.value;
  const activation=dispersionPrepareActivation(p,date);
  if(activation.error){toast(activation.error);return false;}
  const rollbackToken=dispersionCaptureRollback(p,'authorizeDisbursement');if(!rollbackToken)return false;
  const file=document.getElementById('dispersionReceiptInput')?.files?.[0];
  a.dispersionDate=date;
  a.disbursedAt=date;
  a.dispersionStatus='dispersed';
  a.disbursementStatus='Dispersada';
  if(file){a.dispersionReceiptName=file.name; a.dispersionReceiptUrl=`#comprobante-dispersion-${encodeURIComponent(file.name)}`;}
  if(activation.rows)p.paymentSchedule=activation.rows;
  dispersionEnsureSchedule(p);
  dispersionReceiptEvent(p,'Dispersión marcada como realizada',`${terms.provider} · ${fmtMoney(terms.amountToDisperse)} · ${formatMaybeDate(date)}`);
  if(!dispersionCommitActivation(p,rollbackToken))return false; patientTab='dispersion'; renderPatientDetail(); toast('Dispersión guardada');return true;
}

function dispersionSwitchDemo(kind){
  const target=db.patients.find(p=>{
    const demo=String(p.application?.dispersionDemoScenario||'').toLowerCase();
    const initial=dispersionNumber(p.offer?.initialPaymentsRequired??p.application?.initialPaymentsRequired??p.application?.initialInstallments,0);
    return kind==='with_initial' ? (demo.includes('con pagos')||initial>0) : (demo.includes('sin pagos')||initial===0&&dispersionContractSigned(p));
  });
  if(target){
    selectedPatientId=target.id;
    patientTab='dispersion';
    dispersionTableView='todos';
    renderPatientDetail();
    toast(kind==='with_initial'?'Demo con pagos iniciales':'Demo sin pagos iniciales');
  }
}
function dispersionToggleDisperseButton(){
  const date=document.getElementById('dispersionDateInput')?.value;
  const btn=document.getElementById('dispersionMarkBtn');
  if(btn && !btn.dataset.locked){btn.disabled=!can('authorizeDisbursement')||!date;}
}
function dispersionUpdateReceiptName(input){
  const label=document.getElementById('dispersionReceiptName');
  const file=input?.files&&input.files[0];
  if(label){label.textContent=file?file.name:'Sin archivo seleccionado';}
}

function setDispersionInnerTab(tab){
  const normalizedTab=tab==='dispersion'?'resumen':tab;
  const allowed=['resumen','pagos','movimientos'];
  const nextTab=allowed.includes(normalizedTab)?normalizedTab:'resumen';
  dispersionInnerTab=nextTab;
  document.querySelectorAll('[data-dispersion-inner-tab]').forEach(btn=>{
    const isActive=btn.dataset.dispersionInnerTab===nextTab;
    btn.classList.toggle('active',isActive);
    btn.setAttribute('aria-selected',isActive?'true':'false');
  });
  document.querySelectorAll('[data-dispersion-panel]').forEach(panel=>{
    const isActive=panel.dataset.dispersionPanel===nextTab;
    panel.classList.toggle('active',isActive);
    panel.hidden=!isActive;
  });
}
function dispersionCloseAmortizationDetail(button,event){
  if(event){event.preventDefault();event.stopPropagation();}
  const detail=button?.closest?.('details.amortization-detail');
  if(detail){detail.open=false;}
}

function dispersionRowDisplayType(row){
  if(!row)return '—';
  if(row.type==='Pago inicial requerido')return 'Pago inicial requerido';
  return row.paymentFrequency==='biweekly'?'Pago quincenal':'Mensualidad';
}
function dispersionSafeDisplay(value){
  return value===undefined||value===null||value===''?'—':String(value);
}
function dispersionConceptRowsForModal(row){
  return dispersionConceptDefs().map(d=>`<tr><td>${escapeHtml(d.label)}</td><td>${fmtMoney(row[d.total]||0)}</td><td>${fmtMoney(row[d.paid]||0)}</td><td>${fmtMoney(row[d.pending]||0)}</td></tr>`).join('');
}
function dispersionManageField(label,value){
  return `<div class="amortization-manage-field"><small>${escapeHtml(label)}</small><strong>${escapeHtml(dispersionSafeDisplay(value))}</strong></div>`;
}
function dispersionManageActionApply(rowId){
  if(!requireCapability('registerPayments'))return false;
  dispersionSelectPaymentRow(rowId);
  closeModal();
  setTimeout(()=>document.getElementById('dispersionPaymentAmount')?.focus(),0);
}
function dispersionOpenManagePaymentModal(rowId){
  if(!requireCapability('viewPortfolio'))return false;
  const source=contractSelectedPatient();if(!source)return;const p=JSON.parse(JSON.stringify(source));
  const rows=dispersionBuildSchedule(p);
  const row=rows.find(r=>r.id===rowId);
  if(!row){toast('No se encontró la amortización.');return;}
  const rowType=dispersionRowDisplayType(row);
  const statusHtml=dispersionPill(row.status);
  const notices=[
    row.status==='Pagado anticipado'?'Esta mensualidad fue cubierta antes de su fecha programada. No recalcula intereses ni modifica plazo.':'',
    row.status==='Parcial anticipado'?'Esta mensualidad fue cubierta parcialmente antes de su fecha programada. Para completarla, aplica otro Pago anticipado de mensualidad. No se recalculan intereses ni plazo.':'',
    row.status==='Reducida por prepago'?'Esta mensualidad fue reducida por un prepago a capital. No corresponde a pago anticipado de mensualidad.':'',
    row.status==='Ajustada por prepago'?'Esta mensualidad sigue activa, pero su capital pendiente fue reducido por un prepago a capital. El pago mensual se mantiene, salvo que esta sea la última mensualidad activa ajustada por cierre de plazo.':'',
    row.status==='Liquidado anticipadamente'?'Esta amortización fue cubierta con la liquidación anticipada del crédito.':'',
    row.status==='Cancelada por liquidación'?'Esta amortización futura fue cancelada porque el crédito fue liquidado anticipadamente.':''
  ].filter(Boolean).map(x=>`<span class="amortization-manage-note">${escapeHtml(x)}</span>`).join('');
  const capitalReduction=dispersionNumber(row.capitalPrepayReduction,0)>0?`${dispersionManageField('Capital reducido por prepago',fmtMoney(row.capitalPrepayReduction))}${dispersionManageField('Efecto','Reducción de plazo')}`:'';
  const paymentReceived=roundToCents(dispersionNumber(row.paidAmount,0));
  const periodPending=roundToCents(Math.max(dispersionNumber(row.pendingAmount,dispersionNumber(row.totalPayment,0)-paymentReceived),0));
  const programmedCapital=roundToCents(dispersionNumber(row.capital,0));
  const appliedCapital=roundToCents(Math.min(dispersionNumber(row.capitalPaid,0),programmedCapital));
  const balanceStart=roundToCents(dispersionNumber(row.balanceStart,0));
  const programmedBalanceEnd=roundToCents(dispersionNumber(row.balanceEnd,0));
  const currentBalanceAfterPayment=roundToCents(Math.max(balanceStart-appliedCapital,0));
  const hasRealPayment=paymentReceived>0||!!row.paymentDate||!!row.reference||!!row.method;
  const isPartialStatus=String(row.status||'').toLowerCase().includes('parcial');
  const paymentDateLabel=isPartialStatus?'Fecha de último pago parcial':'Fecha real de pago';
  const paymentTypeDisplay=hasRealPayment?dispersionPaymentTypeLabel(row.paymentType||'ordinary'):'—';
  const html=`<div class="modal-head"><div><h3>Gestionar pago</h3><p>Pago #${escapeHtml(String(row.number||'—'))} · ${escapeHtml(rowType)}</p><div class="amortization-manage-headerline"><span>Fecha: ${escapeHtml(formatMaybeDate(row.currentDueDate||row.dueDate)||'—')}</span>${statusHtml}</div></div><button class="x" onclick="closeModal()">×</button></div>
  <div class="modal-body">
    <section class="amortization-manage-section"><h4>Base de cálculo</h4><div class="amortization-manage-grid">
      ${dispersionManageField('Tipo de base',interestCalculationBaseLabel(row.interestCalculationBase))}
      ${dispersionManageField('Base interés',fmtMoney(row.interestBase||0))}
      ${dispersionManageField('Días',row.periodDays||0)}
      ${dispersionManageField('Tasa diaria',`${((row.dailyOrdinaryRate||0)*100).toFixed(4)}%`)}
    </div></section>
    <section class="amortization-manage-section"><h4>Desglose del periodo</h4><div class="amortization-manage-table-wrap"><table class="amortization-manage-table"><thead><tr><th>Concepto</th><th>Total</th><th>Pagado</th><th>Pendiente</th></tr></thead><tbody>${dispersionConceptRowsForModal(row)}</tbody></table></div></section>
    <section class="amortization-manage-section"><h4>Pago</h4><div class="amortization-manage-pay-grid">
      ${dispersionManageField('Pago total programado',fmtMoney(row.totalPayment||0))}
      ${dispersionManageField('Pago recibido',fmtMoney(paymentReceived))}
      ${dispersionManageField('Pendiente del periodo',fmtMoney(periodPending))}
      ${dispersionManageField('Capital programado',fmtMoney(programmedCapital))}
      ${dispersionManageField('Capital aplicado',fmtMoney(appliedCapital))}
      ${dispersionManageField('Saldo inicial',fmtMoney(balanceStart))}
      ${dispersionManageField('Saldo final programado',fmtMoney(programmedBalanceEnd))}
      ${dispersionManageField('Saldo actual después del pago',fmtMoney(currentBalanceAfterPayment))}
      ${dispersionManageField('Tipo de pago aplicado',paymentTypeDisplay)}
      ${dispersionManageField('Fecha original',row.originalDueDate?formatMaybeDate(row.originalDueDate):formatMaybeDate(row.dueDate))}
      ${dispersionManageField('Fecha vigente',formatMaybeDate(row.currentDueDate||row.dueDate))}
      ${dispersionManageField(paymentDateLabel,row.paymentDate?formatMaybeDate(row.paymentDate):'—')}
      ${dispersionManageField('Referencia',hasRealPayment?(row.reference||'—'):'—')}
      ${dispersionManageField('Método',hasRealPayment?(row.method||'—'):'—')}
      ${capitalReduction}
    </div>${notices}</section>
    ${dispersionExtensionSectionHtml(p,row)}
  </div>
  <div class="modal-actions"><button class="btn btn-secondary" type="button" onclick="closeModal()">Cerrar</button><button class="btn btn-primary" type="button" onclick="dispersionManageActionApply('${escapeAttr(row.id)}')">Aplicar pago</button></div>`;
  modal(html);
  $('#modal').className='modal amortization-manage-modal';
}
function dispersionPdfCell(value){
  return value===undefined||value===null||value===''?'—':String(value);
}
function dispersionDownloadAmortizationPdf(){
  const p=contractSelectedPatient(); if(!p)return;
  const terms=dispersionTerms(p);
  const rows=dispersionEnsureSchedule(p);
  if(!rows.length){toast('No hay tabla de amortización para descargar.');return;}
  const generatedAt=new Date().toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'});
  const patientName=p?.patient?.fullName||p?.application?.patientName||p?.application?.borrowerName||p?.name||'No especificado';
  const applicationId=dispersionApplicationCode(p);
  const tableRows=rows.map(r=>[dispersionPdfCell(r.number),dispersionPdfCell(dispersionRowDisplayType(r)),dispersionPdfCell(formatMaybeDate(r.currentDueDate||r.dueDate)),dispersionPdfCell(fmtMoney(r.balanceStart||0)),dispersionPdfCell(fmtMoney(r.interest||0)),dispersionPdfCell(fmtMoney(r.interestIva||0)),dispersionPdfCell(fmtMoney(r.moratory||r.interesMora||0)),dispersionPdfCell(fmtMoney(r.moratoryIva||r.ivaMora||0)),dispersionPdfCell(fmtMoney(r.capital||0)),dispersionPdfCell(fmtMoney(r.totalPayment||0)),dispersionPdfCell(fmtMoney(r.balanceEnd||0)),dispersionPdfCell(r.status||'—')]);
  const labels=['#','Tipo','Fecha','Saldo inicial','Interés','IVA interés','Interés Mora','IVA Mora','Capital','Pago total','Saldo final','Estatus'];
  const cols=labels.map((label,i)=>({label,num:i>=3&&i<=10}));
  // Totales: suma de lo que ya muestra cada columna (mismos importes de las filas), sin recalcular nada.
  const foot=[{text:'Totales',head:true,span:4},...[4,5,6,7,8,9].map(i=>({text:fmtMoney(PulzzoDoc.sumColumn(tableRows,i)/100),num:true})),{text:'',span:2}];
  const html=PulzzoDoc.build({kind:'amortizacion',tabTitle:`Tabla de amortización · ${applicationId} · Pulzzo`,title:'Tabla de amortización',stamp:`Generado: ${generatedAt}`,printLabel:'Descargar PDF',
    meta:[['Paciente / acreditado',patientName],['Número de crédito',applicationId],['Monto al paciente',fmtMoney(terms.procedureAmount||0)],['Monto real proveedor',fmtMoney(terms.providerBaseAmount||0)],['Fee Pulzzo interno',fmtMoney(terms.pulzzoCommercialFee||0)],['Comisión apertura',`${fmtMoney(terms.openingFeeAmount||0)} · ${openingFeeModeLabel(terms.openingFeeMode)}`],['Monto a financiar',fmtMoney(terms.totalFinancedAmount||0)],['Monto a dispersar',fmtMoney(terms.amountToDisperse||0)],['Plazo / periodos',`${terms.numberOfPeriods||rows.length} periodos`],['Frecuencia',terms.paymentFrequencyLabel||'—'],['Tasa ordinaria anual',`${((terms.ordinaryAnnualRate||0)*100).toFixed(2)}%`]],
    blocks:[{table:{cols,rows:tableRows,foot,wide:true}}]},'window');
  const win=window.open('','_blank');
  if(!win){toast('Permite ventanas emergentes para descargar el PDF.');return;}
  win.document.open();
  win.document.write(html);
  win.document.close();
}
function dispersionMovementRowsHtml(p,providerPayments){
  const a=p.application||{};
  const payments=Array.isArray(p.payments)?p.payments:[];
  const items=[];
  const activeReceipts=payments.filter(m=>m.receiptId&&m.paymentType!=='reversal'&&!payments.some(r=>r.reversalOf===m.receiptId));
  const lastActive=activeReceipts[activeReceipts.length-1];
  (providerPayments||[]).forEach((row,index)=>{
    const dispersed=dispersionProviderIsDispersed(row);
    if(!dispersed)return;
    items.push({
      type:'Dispersión al proveedor',
      date:row.dispersionDate||a.dispersionDate||a.disbursedAt||'',
      amount:row.amount,
      reference:row.reference||a.dispersionReference||'Sin referencia registrada',
      method:row.method||a.dispersionMethod||'No registrado',
      file:row.receiptName||row.fileName||a.dispersionReceiptName||'',
      target:row.provider||'Proveedor médico',
      result:row.status||'Dispersado'
    });
  });
  payments.forEach((pay,index)=>{
    items.push({
      receiptId:pay.receiptId,actor:pay.actor,amountReceived:pay.amountReceived,totalApplied:pay.totalApplied,unappliedAmount:pay.unappliedAmount,reversalOf:pay.reversalOf,reason:pay.reason,
      reversed:payments.some(r=>r.reversalOf===pay.receiptId&&pay.receiptId),
      reversible:can('reversePayments')&&pay===lastActive&&!!pay.undoChanges,
      type:pay.paymentType==='reversal'?'Reversa contable':pay.movementLabel||dispersionPaymentTypeLabel(pay.paymentType||pay.type||'ordinary'),
      date:pay.date||pay.paymentDate||pay.createdAt||pay.appliedAt||'',
      amount:pickFirst(pay.totalApplied,pay.amountApplied,pay.amountReceived,pay.amount,pay.paymentAmount,0),
      reference:pay.reference||pay.paymentReference||pay.transactionId||`MOV-${index+1}`,
      method:pay.method||pay.paymentMethod||'No especificado',
      file:pay.receiptName||pay.fileName||pay.comprobante||pay.receipt||pay.paymentProof||'',
      target:pay.rowLabel||pay.installmentId||pay.target||'Calendario de pagos',
      result:pay.result||pay.status||pay.movementCopy||'Aplicado',
      paymentType:pay.paymentType,
      reconciliationStatus:typeof paymentReconciliationStatus==='function'?paymentReconciliationStatus(pay):'',
      reconciliationBankReference:pay.reconciliationBankReference||'',
      reconciliationDate:pay.reconciliationDate||'',
      breakdown:typeof carteraExtensionMovementHtml==='function'?carteraExtensionMovementHtml(pay):''
    });
  });
  const bulkFiles=Array.isArray(a.bulkPaymentFiles)?a.bulkPaymentFiles:[];
  bulkFiles.forEach((file,index)=>{
    items.push({
      type:'Carga masiva de pagos',
      date:file.date||file.createdAt||file.uploadedAt||'',
      amount:file.totalAmount||0,
      reference:file.reference||`Carga ${index+1}`,
      method:'Archivo de conciliación',
      file:file.fileName||file.name||'Archivo de carga masiva',
      target:`${file.totalRecords||0} registros`,
      result:`Aplicados ${file.appliedRecords||0} · Error ${file.errorRecords||0}`
    });
  });
  if(!items.length){
    return `<div class="dispersion-empty">Aún no hay movimientos financieros registrados. Aquí quedarán pagos aplicados, dispersión, comprobantes, referencias y futuras cargas masivas.</div>
      <div class="dispersion-card"><div><h5>Carga masiva de pagos</h5><p>Cuando exista carga masiva, aquí se mostrará el archivo, registros aplicados, errores y usuario que cargó. Esta vista es solo trazabilidad; la funcionalidad real se implementará después.</p></div></div>`;
  }
  return `<div class="dispersion-movement-list">${items.map(item=>`<div class="dispersion-movement-row">
    <div><strong>${escapeHtml(item.type)}</strong><span>${escapeHtml(formatMaybeDate(item.date)||'Sin fecha')} · ${escapeHtml(item.target||'Sin fila asociada')}</span><div class="dispersion-movement-meta"><span>Referencia: ${escapeHtml(item.reference||'—')}</span><span>Método: ${escapeHtml(item.method||'—')}</span>${item.receiptId?`<span>Recibo: ${escapeHtml(item.receiptId)}</span><span>Usuario: ${escapeHtml(item.actor||'No registrado')}</span><span>Recibido: ${fmtMoney(item.amountReceived||0)} · Aplicado: ${fmtMoney(item.totalApplied||0)} · Sin aplicar: ${fmtMoney(item.unappliedAmount||0)}</span>${item.breakdown?`<span>${escapeHtml(item.breakdown)}</span>`:''}${item.reversed?'<span>Revertido contablemente; original conservado</span>':''}${item.reversalOf?`<span>Reversa de ${escapeHtml(item.reversalOf)} · ${escapeHtml(item.reason||'')} · Sin devolución</span>`:''}${item.reversible?`<button class="btn btn-secondary btn-sm" type="button" onclick="dispersionOpenReceiptReversal('${escapeAttr(p.id)}','${escapeAttr(item.receiptId)}')">Revertir recibo</button>`:''}${item.reconciliationStatus?`<span>Estatus de conciliación: ${escapeHtml(item.reconciliationStatus)}${item.reconciliationStatus==='Conciliado'?` · Ref. bancaria ${escapeHtml(item.reconciliationBankReference||'—')} · ${escapeHtml(formatMaybeDate(item.reconciliationDate)||'Sin fecha')}`:''}</span>`:''}${item.reconciliationStatus==='Registrado'&&can('registerPayments')?`<button class="btn btn-secondary btn-sm" type="button" id="conciliarPago-${escapeAttr(item.receiptId)}" onclick="carteraOpenReconcilePayment('${escapeAttr(p.id)}','${escapeAttr(item.receiptId)}')">Marcar conciliado</button>`:''}`:''}${item.file?`<span class="dispersion-movement-file">Archivo: ${escapeHtml(item.file)}</span>`:''}</div></div>
    <small>${dispersionNumber(item.amount,0)?fmtMoney(item.amount):escapeHtml(String(item.result||'Registrado'))}</small>
  </div>`).join('')}</div>`;
}


function paymentReconciliationStatus(m){
  if(!m||m.reversalOf||m.paymentType==='reversal'||m.paymentType==='restructure')return '';
  return m.reconciliationStatus==='Conciliado'?'Conciliado':'Registrado';
}
function carteraReconcilePayment(patientId,receiptId,input={}){
  if(typeof can==='function'&&!can('registerPayments')){toast('Sin permiso para registrar o conciliar pagos.');return {ok:false,error:'Sin permiso para registrar o conciliar pagos.'};}
  const p=(db.patients||[]).find(x=>x.id===patientId);if(!p)return {ok:false,error:'No se encontró el crédito.'};
  const pay=(p.payments||[]).find(m=>m&&m.receiptId===receiptId);if(!pay)return {ok:false,error:'No se encontró el pago.'};
  if(pay.reversalOf||pay.paymentType==='reversal')return {ok:false,error:'Un reverso no se concilia.'};
  if(pay.reconciliationStatus==='Conciliado')return {ok:true,already:true,payment:pay};
  const bankReference=String(input.bankReference||input.reference||'').trim();
  const date=String(input.date||'').slice(0,10);
  if(!bankReference){toast('Captura la referencia bancaria de la conciliación.');return {ok:false,error:'Captura la referencia bancaria de la conciliación.'};}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||(typeof dispersionDateOnly==='function'&&dispersionDateOnly(date)!==date)){toast('Captura la fecha de conciliación en formato válido.');return {ok:false,error:'Captura la fecha de conciliación en formato válido.'};}
  const beforeMoney=JSON.stringify({amount:pay.amount,amountReceived:pay.amountReceived,totalApplied:pay.totalApplied,allocations:pay.allocations||null,unappliedAmount:pay.unappliedAmount});
  pay.reconciliationStatus='Conciliado';
  pay.reconciliationBankReference=bankReference;
  pay.reconciliationDate=date;
  pay.reconciledAt=new Date().toISOString();
  pay.reconciledBy=(typeof session!=='undefined'&&session&&(session.email||session.name))||'';
  const afterMoney=JSON.stringify({amount:pay.amount,amountReceived:pay.amountReceived,totalApplied:pay.totalApplied,allocations:pay.allocations||null,unappliedAmount:pay.unappliedAmount});
  if(beforeMoney!==afterMoney){toast('La conciliación no debe cambiar el dinero del pago.');return {ok:false,error:'La conciliación no debe cambiar el dinero del pago.'};}
  if(typeof dispersionReceiptEvent==='function')dispersionReceiptEvent(p,'Pago conciliado',`Recibo ${receiptId} · Ref. bancaria ${bankReference} · ${typeof formatMaybeDate==='function'?formatMaybeDate(date):date}`);
  if(typeof persist==='function')persist();
  if(typeof render==='function')try{render();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  if(typeof renderPatientDetail==='function')try{renderPatientDetail();}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  toast('Pago marcado como Conciliado. El dinero no cambió.');
  return {ok:true,payment:pay};
}
function carteraOpenReconcilePayment(patientId,receiptId){
  if(typeof can==='function'&&!can('registerPayments')){toast('Sin permiso para registrar o conciliar pagos.');return false;}
  const today=typeof dispersionBusinessDateMX==='function'?dispersionBusinessDateMX():new Date().toISOString().slice(0,10);
  modal(`<div class="modal-head"><div><h3>Conciliar pago</h3><p>El pago permanece registrado hasta que se marque conciliado contra una referencia bancaria. Esto no cambia el dinero.</p></div><button class="x" type="button" onclick="closeModal()">×</button></div><div class="modal-body"><label class="field">Referencia bancaria<input id="reconcileBankReference" type="text" maxlength="80" autocomplete="off"></label><label class="field">Fecha de conciliación<input id="reconcileBankDate" type="date" value="${escapeAttr(today)}"></label></div><div class="modal-actions"><button class="btn btn-secondary" type="button" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" type="button" onclick="const r=carteraReconcilePayment('${escapeAttr(patientId)}','${escapeAttr(receiptId)}',{bankReference:document.getElementById('reconcileBankReference')?.value,date:document.getElementById('reconcileBankDate')?.value});if(r&&r.ok)closeModal();">Marcar conciliado</button></div>`);
  return true;
}

function renderDispersionTab(p){
  const a=p.application||(p.application={});
  const terms=dispersionTerms(p);
  const contractSigned=dispersionContractSigned(p);
  const rows=dispersionEnsureSchedule(p);
  const initialRequired=terms.initialCount;
  const initialCovered=dispersionInitialCovered(rows);
  const hasDispersionDate=!!terms.dispersionDate;
  const tableStatus=!contractSigned?'Bloqueada':hasDispersionDate?'Activa':'Preliminar';
  const upfrontFeePending=dispersionUpfrontOpeningFeePending(p,terms);
  const upfrontFeeCovered=upfrontFeePending<=0;
  const canDisperse=contractSigned&&(initialRequired===0||initialCovered>=initialRequired)&&upfrontFeeCovered;
  const dispersionStatus=hasDispersionDate?'Dispersada':canDisperse?'Lista para liberar':'Bloqueada';
  const dispersionLocked=!canDisperse||hasDispersionDate;
  const providerPayments=dispersionProviderPayments(p,terms,canDisperse);
  const providerTotal=providerPayments.reduce((sum,row)=>sum+dispersionNumber(row.amount,0),0);
  const providerAmountsComplete=providerPayments.every(row=>row.amountValidation==='valid');
  const initialTotal=initialRequired>0?(terms.initialTotal||terms.initialEach*initialRequired):0;
  const scheduleMessage=!contractSigned?'La tabla se generará cuando el contrato esté firmado.':(initialRequired===0&&!hasDispersionDate?'Captura la fecha de dispersión para activar la tabla de amortización.':'');
  const chipTone=(label)=>{const s=String(label||'').toLowerCase(); if(s.includes('dispersada')||s.includes('activa')||s.includes('cubierto')||s==='sí'||s.includes('cumplido')||s.includes('pagado'))return 'green'; if(s.includes('lista')||s.includes('preliminar')||s.includes('pendiente')||s.includes('parcial'))return 'amber'; if(s.includes('bloqueada')||s.includes('bloqueado')||s.includes('programado')||s.includes('no requerido')||s==='no')return 'gray'; if(s.includes('vencido')||s.includes('error'))return 'red'; return 'aqua';};
  const mini=(label,value)=>`<div class="dispersion-mini-card"><small>${escapeHtml(label)}</small><strong>${escapeHtml(String(value??'No especificado'))}</strong></div>`;
  const baseLabel=(terms.interestCalculationBase||'global')==='outstanding_balance'?interestCalculationBaseLabel(terms.interestCalculationBase):amortizationTypeDisplayLabel('global');
  const providerField=(label,value)=>`<div class="dispersion-provider-field"><span class="dispersion-provider-label">${escapeHtml(label)}</span><strong class="dispersion-provider-value">${escapeHtml(String(value??'No especificado'))}</strong></div>`;
  const dispersionCleanPill=(value)=>`<span class="dispersion-status-pill ${chipTone(value)}">${escapeHtml(String(value||'Pendiente'))}</span>`;
  const providerPaymentRows=providerPayments.map((row,index)=>{
    const rowDispersed=dispersionProviderIsDispersed(row);
    const rowDisabled=!!row.phaseAllocationId||!canDisperse||rowDispersed||row.amountValidation!=='valid'||!(row.amount>0);
    const dateValue=dispersionDateOnly(row.dispersionDate)||'';
    const receiptText=row.receiptName||'Sin archivo seleccionado';
    const actionText=rowDispersed?'Dispersión registrada':row.phaseAllocationId?'Liberar desde fases':'Marcar como dispersado';
    return `<div class="provider-payment-row ${rowDisabled?'is-blocked':''}">
      <div class="provider-main-row">
        <div class="provider-payment-field"><span class="provider-payment-label">Proveedor receptor</span><strong class="provider-payment-value">${escapeHtml(row.provider)}</strong></div>
        <div class="provider-payment-field"><span class="provider-payment-label">Concepto / procedimiento</span><strong class="provider-payment-value">${escapeHtml(row.concept)}${row.phaseLabel?' · '+escapeHtml(row.phaseLabel):''}</strong></div>
        <div class="provider-payment-field"><span class="provider-payment-label">Monto</span><strong class="provider-payment-value">${row.amountValidation==='valid'?fmtMoney(row.amount):'Importe por confirmar'}</strong></div>
        <div class="provider-payment-field"><span class="provider-payment-label">Estatus</span>${dispersionCleanPill(row.status)}</div>
      </div>
      <div class="provider-action-row">
        <label><span class="provider-payment-label">Fecha de dispersión</span><input id="providerDispersionDate-${index}" type="date" value="${escapeAttr(dateValue)}" ${rowDisabled?'disabled':''}></label>
        <label><span class="provider-payment-label">Monto a registrar</span><strong class="provider-payment-value">${row.amountValidation==='valid'?fmtMoney(row.amount):'Importe por confirmar'}</strong></label>
        <label><span class="provider-payment-label">Referencia</span><input id="providerDispersionReference-${index}" type="text" maxlength="80" placeholder="Referencia del registro (no dispara SPEI)" value="${escapeAttr(row.reference||row.dispersionReference||'')}" ${rowDisabled?'disabled':''}></label>
        <p class="provider-payment-help">El sistema solo registra fecha, monto y referencia. No dispara un SPEI.</p>
        <div class="provider-payout-file"><span class="provider-payment-label">Comprobante</span><button class="provider-payout-file-button" type="button" onclick="document.getElementById('providerReceiptInput-${index}')?.click()" ${rowDisabled?'disabled':''}>${rowDispersed&&row.receiptName?'Ver comprobante':'Adjuntar comprobante'}</button><span class="provider-payout-file-name" id="providerReceiptName-${index}">${escapeHtml(receiptText)}</span><input id="providerReceiptInput-${index}" type="file" accept="application/pdf,image/*" onchange="dispersionUpdateProviderReceiptName(this,${index})" hidden ${rowDisabled?'disabled':''}></div>
        <div class="provider-action-field"><span class="provider-payment-label">Acción</span><button class="btn btn-primary provider-payout-action" type="button" onclick="dispersionMarkProviderDispersed(${index})" ${rowDisabled||!can('authorizeDisbursement')?'disabled':''}>${escapeHtml(actionText)}</button></div>
      </div>
    </div>`;
  }).join('');
  const check=(label,value)=>`<div class="dispersion-condition-row"><span class="dispersion-condition-label">${escapeHtml(label)}</span>${dispersionCleanPill(value)}</div>`;
  const initialText=initialRequired>0?`${initialCovered}/${initialRequired}`:'No requerido';
  const readyMessage=hasDispersionDate?'La dispersión ya fue registrada.':canDisperse?'La dispersión está lista para liberarse.':'Aún no se puede liberar la dispersión.';
  const dispersionControlsDisabled=!canDisperse||hasDispersionDate;
  const receiptName=a.dispersionReceiptName||a.dispersionReceiptFileName||'';
  const view=dispersionTableView||'todos';
  const unpaid=rows.filter(r=>!dispersionIsClosedPaymentStatus(r.status));
  const viewRows=(()=>{
    if(view==='iniciales')return rows.filter(r=>r.type==='Pago inicial requerido');
    if(view==='proximos')return unpaid.slice(0,6);
    if(view==='pendientes')return rows.filter(r=>['Pendiente','Parcial','Vencido'].includes(r.status));
    if(view==='vencidos')return rows.filter(r=>r.status==='Vencido');
    return rows;
  })();
  const viewButtons=[['todos','Todos'],['iniciales','Pagos iniciales'],['proximos','Próximos 6'],['pendientes','Pendientes'],['vencidos','Vencidos']].map(([id,label])=>`<button type="button" class="${view===id?'active':''}" onclick="dispersionTableView='${id}';dispersionExpandedRows={};renderPatientDetail();">${label}</button>`).join('');
  const paymentTypeDefault='ordinary';
  const prepayAllowedDate=dispersionPrepayAllowedDate(p);
  const targetOptions=dispersionPaymentTargetOptions(rows,paymentTypeDefault);
  const tableRows=viewRows.length?viewRows.map(r=>{
    const isInitial=r.type==='Pago inicial requerido';
    const isExpanded=!!dispersionExpandedRows[String(r.id||'')];
    const mainRow=`<tr>
      <td>${r.number}</td>
      <td><span class="dispersion-type ${isInitial?'initial':''}">${escapeHtml(isInitial?'Pago inicial requerido':(r.paymentFrequency==='biweekly'?'Pago quincenal':'Mensualidad'))}</span></td>
      <td>${formatMaybeDate(r.currentDueDate||r.dueDate)}${r.originalDueDate&&r.currentDueDate&&r.originalDueDate!==r.currentDueDate?`<br><small class="muted">Original: ${formatMaybeDate(r.originalDueDate)}</small>`:''}</td>
      <td class="money">${fmtMoney(r.balanceStart)}</td>
      <td class="money">${fmtMoney(r.interest)}</td>
      <td class="money">${fmtMoney(r.interestIva)}</td>
      <td class="money">${fmtMoney(r.moratory||r.interesMora||0)}</td>
      <td class="money">${fmtMoney(r.moratoryIva||r.ivaMora||0)}</td>
      <td class="money">${fmtMoney(r.capital)}</td>
      <td class="money">${fmtMoney(r.totalPayment)}</td>
      <td class="money muted-money">${fmtMoney(r.balanceEnd)}</td>
      <td>${dispersionPill(r.status)}</td>
      <td><button class="amortization-manage-button" type="button" onclick="dispersionOpenManagePaymentModal('${escapeAttr(r.id)}')">Gestionar</button></td>
      <td><button class="amortization-row-detail-toggle" type="button" aria-expanded="${isExpanded?'true':'false'}" aria-label="${escapeAttr(isExpanded?'Cerrar detalle':'Abrir detalle')}" onclick="dispersionToggleAmortizationDetail('${escapeAttr(r.id)}')">${isExpanded?'−':'+'}</button></td>
    </tr>`;
    return mainRow+(typeof carteraExtensionChargeRowsHtml==='function'?carteraExtensionChargeRowsHtml(p,r,'dispersion'):'')+(isExpanded?dispersionAmortizationExpandedRowHtml(r,isInitial):'');
  }).join(''):`<tr><td colspan="14"><div class="dispersion-empty">${escapeHtml(scheduleMessage||'No hay filas para esta vista.')}</div></td></tr>`;
  const movementRowsHtml=dispersionMovementRowsHtml(p,providerPayments);
  const activeInnerTab=(()=>{
    const current=dispersionInnerTab==='dispersion'?'resumen':dispersionInnerTab;
    return ['resumen','pagos','movimientos'].includes(current)?current:'resumen';
  })();
  return `<div class="dispersion-payments-section">
    <div class="financial-breakdown-note" role="note">${escapeHtml(openingFeeTaxNotice(p))}</div>
    <div class="dispersion-hero">
      <div><h3>Dispersión y pagos</h3><p>Control financiero-operativo del crédito: condiciones, dispersión al proveedor, pagos, amortización y movimientos.</p></div>
      <span class="dispersion-chip ${chipTone(dispersionStatus)}">${escapeHtml(dispersionStatus)}</span>
    </div>

    <div class="dispersion-inner-tabs" role="tablist" aria-label="Secciones internas de Dispersión y pagos">
      <button type="button" class="dispersion-inner-tab ${activeInnerTab==='resumen'?'active':''}" data-dispersion-inner-tab="resumen" role="tab" aria-selected="${activeInnerTab==='resumen'?'true':'false'}" onclick="setDispersionInnerTab('resumen')">Resumen y dispersión</button>
      <button type="button" class="dispersion-inner-tab ${activeInnerTab==='pagos'?'active':''}" data-dispersion-inner-tab="pagos" role="tab" aria-selected="${activeInnerTab==='pagos'?'true':'false'}" onclick="setDispersionInnerTab('pagos')">Pagos y amortización</button>
      <button type="button" class="dispersion-inner-tab ${activeInnerTab==='movimientos'?'active':''}" data-dispersion-inner-tab="movimientos" role="tab" aria-selected="${activeInnerTab==='movimientos'?'true':'false'}" onclick="setDispersionInnerTab('movimientos')">Movimientos</button>
    </div>

    <div class="dispersion-subtab-panel ${activeInnerTab==='resumen'?'active':''}" data-dispersion-panel="resumen" role="tabpanel" ${activeInnerTab!=='resumen'?'hidden':''}>
    <section class="dispersion-block summary-dispersion-block">
      <div class="dispersion-block-head"><div><h4>Resumen financiero</h4><p>Condiciones principales del crédito y monto a dispersar.</p></div></div>

      <div class="summary-single-card">
        <div class="summary-category">
        <h5 class="summary-category-title">Crédito</h5>
        <div class="summary-category-grid summary-category-grid-credit">
          ${mini('Crédito / Solicitud',pickFirst(a.applicationId,p.id,a.loanId,a.requestId,a.folio,'No especificado'))}
          ${mini('Contrato firmado',contractSigned?'Sí':'No')}
          ${mini('Monto al paciente',fmtMoney(terms.procedureAmount))}
          ${mini('Comisión por apertura',fmtMoney(terms.openingFeeAmount))}
          ${mini('Modalidad comisión',openingFeeModeLabel(terms.openingFeeMode))}
        </div>
      </div>

      <div class="summary-category">
        <h5 class="summary-category-title">Condiciones del crédito</h5>
        <div class="summary-category-grid summary-category-grid-conditions">
          ${mini('Monto a financiar',fmtMoney(terms.totalFinancedAmount))}
          ${mini('Plazo',terms.numberOfPeriods?`${terms.numberOfPeriods} periodos`:'—')}
          ${mini('Tasa anual',dispersionFormatAnnualRate(pickFirst(terms.ordinaryAnnualRate,terms.annualRate,p?.offer?.ordinaryAnnualRate,p?.application?.ordinaryAnnualRate,p?.offer?.annualInterestRate,p?.application?.annualInterestRate,p?.offer?.annualRate,p?.application?.annualRate,p?.offer?.rate,p?.application?.rate)))}
          ${mini('Base de cálculo',baseLabel)}
          ${mini('Frecuencia',terms.paymentFrequencyLabel)}
          ${mini('Día(s) de pago',terms.paymentDaysLabel)}
          ${mini('Pago por periodo',terms.paymentFrequency==='biweekly'?`Primera ${fmtMoney(terms.biweeklyPaymentAmounts?.firstAmount||terms.paymentAmountPerPeriod)} / Segunda ${fmtMoney(terms.biweeklyPaymentAmounts?.secondAmount||terms.paymentAmountPerPeriod)}`:(terms.paymentAmountPerPeriod?fmtMoney(terms.paymentAmountPerPeriod):'No especificado'))}
          ${mini('Pagos iniciales',initialText)}
          ${mini('Comisión upfront pendiente',terms.openingFeeMode==='upfront'?fmtMoney(upfrontFeePending):'No requerida')}
          ${mini('Total requerido antes de dispersión',fmtMoney((initialRequired>initialCovered?Math.max(0,initialRequired-initialCovered)*(terms.initialEach||0):0)+upfrontFeePending))}
        </div>
      </div>

      <div class="summary-category">
        <h5 class="summary-category-title">Dispersión</h5>
        <div class="summary-category-grid summary-category-grid-dispersion">
          ${mini('Monto a dispersar',terms.amountToDisperse?fmtMoney(terms.amountToDisperse):'No especificado')}
          ${mini('Proveedor',Object.keys(p.application?.beneficiaryPlans||{}).length?'Reparto entre beneficiarios':terms.provider)}
          ${mini('Dispersión',dispersionStatus)}
        </div>
      </div>
      </div>

      <div class="dispersion-demo-switch">
        <div><strong>Escenario demo</strong><span>Valida la lógica con o sin pagos iniciales requeridos.</span></div>
        <div class="dispersion-demo-actions"><button type="button" class="${initialRequired>0?'active':''}" onclick="dispersionSwitchDemo('with_initial')">Con pagos iniciales</button><button type="button" class="${initialRequired===0?'active':''}" onclick="dispersionSwitchDemo('without_initial')">Sin pagos iniciales</button></div>
      </div>
    </section>

    <section class="dispersion-block provider-dispersion-block">
      <div class="dispersion-block-head"><div><h4>Dispersión al proveedor</h4><p>Controla la liberación del pago al doctor, clínica u hospital.</p></div></div>
      <div class="dispersion-stack">
        <div class="dispersion-card dispersion-slim-card">
          <div><h5>Condiciones para liberar dispersión</h5><p>Valida los requisitos antes de liberar el pago al proveedor.</p></div>
          <div class="dispersion-condition-table">
            ${check('Contrato firmado',contractSigned?'Cumplido':'Pendiente')}
            ${check('Pagos iniciales cubiertos',initialRequired===0?'No requerido':`${initialCovered}/${initialRequired} ${initialCovered>=initialRequired?'cubierto':'pendiente'}`)}
            ${check('Comisión por apertura',terms.openingFeeMode==='upfront'?(upfrontFeeCovered?'Cumplido':`Requerida · Pendiente ${fmtMoney(upfrontFeePending)}`):'Financiada / No requerida')}
            ${check('Fecha de dispersión',hasDispersionDate?'Cumplido':'Pendiente')}
            ${check('Comprobante de dispersión',a.dispersionReceiptName||a.dispersionReceiptUrl?'Adjuntado':'Opcional')}
          </div>
          <div class="dispersion-condition-note">${escapeHtml(readyMessage)}</div>
        </div>

        <div class="dispersion-card provider-payments-card">
          <div><h5>Pago al doctor, clínica u hospital</h5><p>Registra dispersión, fecha y comprobante por cada proveedor o concepto.</p></div>
          <div class="provider-credit-meta"><span>Crédito / Solicitud</span><strong>${escapeHtml(dispersionApplicationCode(p))}</strong></div>
          <div class="provider-financial-summary provider-financial-summary-seven">
            <div class="provider-financial-item"><small>Monto al paciente</small><strong>${fmtMoney(terms.procedureAmount)}</strong></div>
            <div class="provider-financial-item"><small>Monto real proveedor</small><strong>${fmtMoney(terms.providerBaseAmount||terms.amountToDisperse)}</strong></div>
            <div class="provider-financial-item"><small>Extra doctor</small><strong>${fmtMoney(terms.providerExtraAmount||0)}</strong></div>
            <div class="provider-financial-item"><small>Fee Pulzzo interno</small><strong>${fmtMoney(terms.pulzzoCommercialFee||0)}</strong></div>
            <div class="provider-financial-item"><small>Comisión apertura</small><strong>${fmtMoney(terms.openingFeeAmount)}</strong></div>
            <div class="provider-financial-item"><small>Monto a financiar</small><strong>${fmtMoney(terms.totalFinancedAmount)}</strong></div>
            <div class="provider-financial-item"><small>Monto a dispersar</small><strong>${providerAmountsComplete?fmtMoney(providerTotal):'Asignación incompleta'}</strong></div>
          </div>
          <div class="provider-internal-note">Desglose interno Pulzzo: el paciente solo ve el monto al paciente y, si aplica, la comisión por apertura. El monto real proveedor, el extra doctor y el fee Pulzzo no son visibles para el paciente.</div>
          <div class="dispersion-empty">${terms.openingFeeMode==='financed'?'La comisión por apertura está financiada e incluida en el monto a financiar.':'La comisión por apertura es upfront: debe pagarse antes de liberar dispersión y no forma parte del saldo financiado.'}</div>
          <div class="provider-payments-title"><h6>Pagos a proveedor</h6><span>${providerPayments.length} concepto${providerPayments.length===1?'':'s'}</span></div>
          ${!providerAmountsComplete?'<div class="financial-note" role="status">Hay importes faltantes o inválidos. Confirma la asignación por proveedor antes de registrar dispersiones.</div>':''}
          <div class="provider-payments-list">${dispersionBeneficiaryEditorHtml(p)}${providerPaymentRows}${dispersionBeneficiaryTableHtml(p)}</div>
          <div class="provider-payments-total"><span>Monto total a dispersar</span><b>${providerAmountsComplete?fmtMoney(providerTotal):'Asignación incompleta'}</b></div>
          ${!canDisperse?`<div class="dispersion-disabled-note">Cubre las condiciones pendientes antes de registrar la dispersión.</div>`:''}
        </div>
      </div>
    </section>
    </div>

    <div class="dispersion-subtab-panel ${activeInnerTab==='pagos'?'active':''}" data-dispersion-panel="pagos" role="tabpanel" ${activeInnerTab!=='pagos'?'hidden':''}>
    <section class="dispersion-block">
      <div class="dispersion-block-head"><div><h4>Pagos y amortización</h4><p>Aplica pagos del cliente y consulta el calendario completo del crédito.</p></div></div>
      ${dispersionIsCreditLiquidated(p)?`<div class="dispersion-empty">Este crédito ya fue liquidado anticipadamente. No se pueden aplicar nuevos pagos.</div>`:''}
      <div class="dispersion-card payment-calendar-config-card">
        <div><h5>Configuración de pagos</h5><p>La tabla se genera con la frecuencia y días aceptados por el paciente.</p></div>
        <div class="provider-financial-summary payment-config-grid">
          <div class="provider-financial-item"><small>Frecuencia</small><strong>${escapeHtml(terms.paymentFrequencyLabel)}</strong></div>
          <div class="provider-financial-item"><small>Día(s)</small><strong>${escapeHtml(terms.paymentDaysLabel)}</strong></div>
          <div class="provider-financial-item"><small>Monto a financiar</small><strong>${fmtMoney(terms.totalFinancedAmount)}</strong></div>
          <div class="provider-financial-item"><small>Tipo de amortización</small><strong>${escapeHtml(amortizationTypeDisplayLabel(terms.interestCalculationBase))}</strong></div>
          <div class="provider-financial-item"><small>Periodos ordinarios</small><strong>${terms.numberOfPeriods}</strong></div>
          <div class="provider-financial-item"><small>Tasa de interés anual</small><strong>${escapeHtml(dispersionFormatAnnualRate(pickFirst(terms.ordinaryAnnualRate,terms.annualRate,p?.offer?.ordinaryAnnualRate,p?.application?.ordinaryAnnualRate,p?.offer?.annualInterestRate,p?.application?.annualInterestRate,p?.offer?.annualRate,p?.application?.annualRate,p?.offer?.rate,p?.application?.rate)))}</strong></div>
        </div>
      </div>
      <div class="dispersion-card payment-apply-card">
        <div><h5>Aplicar pago</h5><p>Selecciona el tipo de pago antes de aplicarlo al calendario del crédito.</p></div>
        <div class="payment-apply-grid">
          <div class="payment-apply-row first">
            <label class="field">Tipo de pago<select id="dispersionPaymentType" onchange="dispersionUpdatePaymentTypeUI()" ${(!contractSigned||dispersionIsCreditLiquidated(p))?'disabled':''}><option value="ordinary">Pago ordinario</option>${upfrontFeePending>0?'<option value="commission_upfront">Comisión por apertura upfront</option>':''}<option value="advance_installment">Pago anticipado de mensualidad</option><option value="capital_prepay">Prepago a capital</option><option value="early_liquidation">Liquidación anticipada</option></select></label>
            <label class="field">Monto recibido<input id="dispersionPaymentAmount" type="number" min="0" step="0.01" placeholder="0.00" oninput="dispersionUpdatePaymentTypeUI()" ${(!contractSigned||dispersionIsCreditLiquidated(p))?'disabled':''}></label>
            <label class="field">Fecha de pago<input id="dispersionPaymentDate" onchange="dispersionUpdatePaymentTypeUI()" type="date" max="${dispersionBusinessDateMX()}" value="${dispersionBusinessDateMX()}" ${(!contractSigned||dispersionIsCreditLiquidated(p))?'disabled':''}></label>
          </div>
          <div class="payment-apply-row second">
            <label class="field">Método<select id="dispersionPaymentMethod" ${(!contractSigned||dispersionIsCreditLiquidated(p))?'disabled':''}><option>SPEI</option><option>Transferencia</option><option>Tarjeta</option><option>Efectivo</option><option>Otro</option></select></label>
            <label class="field">Referencia<input id="dispersionPaymentReference" type="text" value="" placeholder="Referencia real del pago" ${(!contractSigned||dispersionIsCreditLiquidated(p))?'disabled':''}></label>
            <label class="field" id="dispersionRetrospectiveReasonField" style="display:none">Motivo del registro retroactivo<input id="dispersionRetrospectiveReason" type="text" placeholder="Obligatorio para fechas anteriores" oninput="dispersionUpdatePaymentTypeUI()"></label>
            <label class="field apply-target">Aplicar a<select id="dispersionPaymentTarget" data-base-disabled="${!contractSigned?'1':'0'}" ${(!contractSigned||dispersionIsCreditLiquidated(p))?'disabled':''}>${targetOptions}</select></label>
            <button class="btn btn-primary payment-apply-submit" type="button" data-base-disabled="${!contractSigned?'1':'0'}" onclick="dispersionApplyPayment()" ${!contractSigned||!can('registerPayments')?'disabled':''}>Aplicar pago</button>
          </div>
          ${dispersionPrepaymentReviewNoticeHtml(rows)}
          ${dispersionContractedScheduleNoticeHtml(p,rows)}
          <div class="payment-apply-notes">
            <div class="payment-type-note" id="dispersionPaymentTypeCopy">${escapeHtml(dispersionPaymentTypeCopy(paymentTypeDefault,p))}</div>
            ${prepayAllowedDate?`<div class="payment-prepay-note">Prepago y liquidación anticipada disponibles a partir de ${formatMaybeDate(prepayAllowedDate)}.</div>`:`<div class="payment-prepay-note">Registra la fecha de dispersión para calcular la habilitación de prepago y liquidación según la configuración vigente.</div>`}
          </div>
          <div class="prepay-effect-box" id="dispersionPrepayEffectBox" style="display:none;">
            <strong>Prepago a capital</strong><span>El pago primero cubre adeudos pendientes o vencidos por prelación. El excedente se aplica a capital y reduce el plazo del crédito.</span><div class="prepay-effect-options"><span class="dispersion-chip pill-aqua">Efecto: Reducir plazo</span><span class="dispersion-chip pill-gray">Reducir mensualidad · Próximamente</span></div>
          </div>
          ${dispersionEarlySettlementHtml(p)}
        </div>
      </div>

      ${(()=>{const prepaySummary=dispersionPrepaymentSummary(p);return prepaySummary?`<div class="dispersion-card prepay-summary-card"><div><h5>${escapeHtml(prepaySummary.movementLabel||dispersionPrepayMovementLabel(prepaySummary))}</h5><p>${escapeHtml(prepaySummary.movementCopy||dispersionPrepayMovementCopy(prepaySummary))}</p></div><div class="provider-financial-summary"><div class="provider-financial-item"><small>Monto recibido</small><strong>${fmtMoney(prepaySummary.amount||0)}</strong></div><div class="provider-financial-item"><small>Aplicado a adeudos</small><strong>${fmtMoney(prepaySummary.appliedToDues||0)}</strong></div><div class="provider-financial-item"><small>Aplicado a capital</small><strong>${fmtMoney(prepaySummary.appliedToCapital||0)}</strong></div><div class="provider-financial-item"><small>Saldo capital antes de aplicar excedente a capital</small><strong>${fmtMoney(prepaySummary.capitalBalanceBeforePrepayment||0)}</strong></div><div class="provider-financial-item"><small>Saldo capital después</small><strong>${fmtMoney(prepaySummary.capitalBalanceAfterPrepayment||0)}</strong></div><div class="provider-financial-item"><small>Cuotas reducidas</small><strong>${prepaySummary.reducedRows||0}</strong></div><div class="provider-financial-item"><small>Última ajustada</small><strong>${prepaySummary.adjustedRows?'Sí':'No'}</strong></div><div class="provider-financial-item"><small>Efecto</small><strong>Reducir plazo</strong></div></div></div>`:''})()}
      ${dispersionEarlySettlementSummaryHtml(p)}
      <div class="dispersion-card amortization-card">
        <div class="amortization-card-head"><div><h5>Tabla de amortización</h5><p>Incluye saldo inicial, interés, IVA, capital, pago total y saldo final.</p><div class="amortization-head-meta"><span class="amortization-base-chip">Tipo de amortización: ${escapeHtml(baseLabel)}</span><span class="amortization-base-copy">${terms.interestCalculationBase==='outstanding_balance'?'El interés ordinario se calcula sobre el saldo de capital vigente en cada periodo.':'El interés ordinario se calcula sobre el monto total del crédito durante todo el plazo.'}</span></div></div><span class="dispersion-chip ${chipTone(tableStatus)}">${escapeHtml(tableStatus)}</span></div>
        <div class="amortization-toolbar"><div class="amortization-view-tabs">${viewButtons}</div><div class="amortization-toolbar-actions"><button class="amortization-pdf-button" type="button" onclick="dispersionDownloadAmortizationPdf()">Descargar PDF</button><span class="amortization-count">Mostrando ${viewRows.length} de ${rows.length} filas</span></div></div>
        ${scheduleMessage?`<div style="padding:12px 18px 0;"><div class="dispersion-empty">${escapeHtml(scheduleMessage)}</div></div>`:''}
        <div class="amortization-table-shell"><div class="amortization-table-wrap"><table class="amortization-table"><thead><tr><th>#</th><th>Tipo</th><th>Fecha</th><th><span class="th-stack"><span>Saldo</span><span>inicial</span></span></th><th>Interés</th><th><span class="th-stack"><span>IVA</span><span>interés</span></span></th><th><span class="th-stack"><span>Interés</span><span>Mora</span></span></th><th><span class="th-stack"><span>IVA</span><span>Mora</span></span></th><th>Capital</th><th><span class="th-stack"><span>Pago</span><span>total</span></span></th><th><span class="th-stack"><span>Saldo</span><span>final</span></span></th><th>Estatus</th><th>Acción</th><th>+</th></tr></thead><tbody>${tableRows}</tbody></table></div></div>
      </div>
    </section>
    </div>

    <div class="dispersion-subtab-panel ${activeInnerTab==='movimientos'?'active':''}" data-dispersion-panel="movimientos" role="tabpanel" ${activeInnerTab!=='movimientos'?'hidden':''}>
      <section class="dispersion-block">
        <div class="dispersion-block-head"><div><h4>Movimientos</h4><p>Bitácora financiera-operativa de pagos, dispersión, referencias, comprobantes y futuras cargas masivas.</p></div></div>
        <div class="dispersion-card">
          <div><h5>Evidencia y trazabilidad</h5><p>Donde se opera: Pagos y amortización / Dispersión al proveedor. Donde queda la evidencia: Movimientos.</p></div>
          ${movementRowsHtml}
        </div>
      </section>
    </div>
  </div>`;
}

function renderNewApplicationTab(p){
  const a=p.application||{};
  return `<div class="info-grid">
    ${info('Reaplicación',a.reapplyBlocked?'Bloqueada':a.reapplyAllowed?'Permitida':'Sin reaplicación activa')}
    ${info('Motivo de bloqueo',pickFirst(a.reapplyBlockReason,a.blockReason,'Sin bloqueo'))}
    ${info('Rechazo Pulzzo con reaplicar',a.pulzzoRejectReapply?'Sí':'No')}
    ${info('Rechazo Pulzzo bloqueado',a.pulzzoRejectBlocked?'Sí':'No')}
    ${info('Oferta rechazada por cliente',a.clientRejectedOffer?'Sí':'No')}
    ${info('Buró vigente reutilizado',a.bureauReusable?'Sí':'No')}
    ${info('Buró vencido / requiere NIP',a.requiresBureauNip?'Sí':'No')}
  </div>`;
}
function renderPayloadTab(p){
  if(!can('payload'))return `<div class="patient-procedure-ok">No tienes permiso para ver el payload operativo.</div>`;
  return `<pre class="payload-pre">${escapeHtml(JSON.stringify(p,null,2))}</pre>`;
}
function entityHistoryEvents(entity){
  const seen=new Set();
  return ['timeline','events','history'].flatMap(key=>Array.isArray(entity?.[key])?entity[key]:[])
    .filter(e=>e&&typeof e==='object')
    .filter(e=>{const key=JSON.stringify([e.id||'',e.createdAt||e.at||e.date||'',e.action||e.title||e.type||'',e.comment||e.text||e.description||'',e.user||'']);if(seen.has(key))return false;seen.add(key);return true;})
    .sort((a,b)=>operationalEventTime(b)-operationalEventTime(a));
}
function operationalEventTime(event){
  for(const value of [event?.createdAt,event?.at,event?.date]){
    const date=dashboardDate(value);
    if(date)return date.getTime();
  }
  return 0;
}
function renderHistoryTab(p){
  const events=entityHistoryEvents(p);
  if(!events.length)return `<div class="patient-procedure-ok">Sin historial operativo.</div>`;
  return `<div class="activity-list">${events.map(e=>`<div class="activity-item"><b>${escapeHtml((typeof carteraMailDisplayLabel==='function'?carteraMailDisplayLabel(e.action||e.title||e.type||'Evento'):(e.action||e.title||e.type||'Evento')))}</b><span>${escapeHtml(e.comment||e.text||e.description||'')}</span><small>${escapeHtml(formatMaybeDate(e.createdAt||e.at||e.date))}</small></div>`).join('')}</div>`;
}
function patientProgressStatus(p,key){
  const a=p.application||{};
  const docs=Array.isArray(p.documents)?p.documents:[];
  if(key==='created')return 'approved';
  if(key==='procedure')return a.procedure||a.procedures||a.procedureCost?'approved':'pending';
  if(key==='identity')return a.identityDone?'approved':docs.some(d=>['rejected','correction_required'].includes(d.status))?'correction_required':'review';
  if(key==='income')return a.incomeDone?'approved':'review';
  if(key==='documents'){
    if(docs.some(d=>d.status==='rejected'||d.status==='correction_required'))return 'correction_required';
    return a.documentsDone?'approved':'review';
  }
  if(key==='offer')return a.offerReady||p.offer?'approved':'locked';
  return 'pending';
}
function patientProgressLabel(status){
  return ({approved:'Aprobado',review:'En revisión',correction_required:'Corrección requerida',locked:'Bloqueado',rejected:'Rechazado',pending:'Pendiente'})[status]||labelStatus(status);
}
function patientProgressClass(status){
  return status==='approved'?'done':status==='locked'?'locked':'';
}
function patientProgressPill(status){
  if(status==='approved')return 'pill-green';
  if(status==='review')return 'pill-aqua';
  if(status==='correction_required'||status==='rejected')return 'pill-red';
  if(status==='locked')return 'pill-gray';
  return 'pill-gray';
}
function renderPatientProgress(p){
  const steps=[
    ['created','Solicitud creada','Registro capturado'],
    ['procedure','Procedimiento médico','Estimación preliminar guardada'],
    ['identity','Identidad y domicilio','Datos y evidencia en validación'],
    ['income','Ingresos','Perfil de ingresos capturado'],
    ['documents','Documentos','Documentos enviados a revisión'],
    ['offer','Oferta final','Disponible después de validación']
  ];
  return `<div class="patient-profile-progress">${steps.map((step,i)=>{const st=patientProgressStatus(p,step[0]);return `<div class="patient-profile-step ${patientProgressClass(st)}"><div class="patient-profile-step-num">${st==='approved'?'✓':i+1}</div><div><b>${step[1]}</b><span>${step[2]}</span></div><span class="pill ${patientProgressPill(st)}">${patientProgressLabel(st)}</span></div>`;}).join('')}</div>`;
}
function renderPatientNotifications(p){
  const a=p.application||{};
  const notes=[];
  if(a.requiresBureauNip)notes.push(['Autorización de Buró pendiente','El cliente requiere NIP actualizado para continuar.']);
  if(Array.isArray(p.documents)&&p.documents.some(d=>d.status==='correction_required'))notes.push(['Corrección documental requerida','Hay documentos que deben corregirse antes de avanzar.']);
  if(a.reapplyBlocked)notes.push(['Nueva solicitud bloqueada','El cliente no puede reaplicar por política actual.']);
  if(!notes.length)notes.push(['Sin alertas críticas','No hay correcciones o bloqueos relevantes en este momento.']);
  return `<div class="document-op-list">${notes.map(n=>`<div class="alert"><div class="alert-dot"></div><div><strong>${n[0]}</strong><p>${n[1]}</p></div></div>`).join('')}</div>`;
}
function renderSummaryProfileTab(p){
  const a=p.application||{};
  const d=patientProcedureData(p);
  const status=a.applicationStatus||currentPatientStage(p)||'created';
  const docApproved=Array.isArray(p.documents)?p.documents.filter(x=>x.status==='approved').length:0;
  const docTotal=Array.isArray(p.documents)?p.documents.length:0;
  const rows=d.rows&&d.rows.length?d.rows:[{procedure:d.procedures?.[0]||a.procedure||'Procedimiento no especificado',provider:d.doctorName||a.doctorName||'Proveedor no asignado',contact:d.doctorContact||a.doctorWhatsApp||'Sin teléfono',cost:d.totalCost||a.procedureCost||a.requestedAmount}];
  return `<div class="patient-profile-shell">
    <div class="patient-profile-main-grid">
      <section class="patient-profile-card soft">
        <div class="patient-profile-status-line"><span class="patient-profile-dot"></span><strong>Solicitud actual</strong><span class="pill ${statusPillClass(status)}">${patientStatusLabel(status)}</span></div>
        <p class="patient-profile-copy">Vista operativa del perfil del paciente para seguimiento interno.</p>
        <div class="patient-profile-metrics">
          <div class="patient-profile-metric"><small>Monto solicitado</small><strong>${fmtMoney(d.requestedAmount||a.requestedAmount||0)}</strong></div>
          <div class="patient-profile-metric"><small>Procedimiento</small><strong>${d.procedures?.length?`${d.procedures.length} procedimiento${d.procedures.length>1?'s':''}`:pzEsc(a.procedure||'No especificado')}</strong><span>${pzEsc(d.specialty||a.specialties?.[0]||'')}</span></div>
          <div class="patient-profile-metric"><small>Doctores o clínicas</small><strong>${rows.length} proveedor${rows.length===1?'':'es'}</strong><span>Detalle por procedimiento abajo</span></div>
          <div class="patient-profile-metric"><small>Fecha deseada</small><strong>${d.when||a.when||'No especificado'}</strong></div>
          <div class="patient-profile-metric"><small>Plazo</small><strong>${pickFirst(a.termMonths,a.term,a.selectedTerm,'No especificado')}</strong></div>
          <div class="patient-profile-metric"><small>Documentos</small><strong>${docApproved}/${docTotal} aprobados</strong></div>
        </div>
      </section>
    </div>
    <section class="patient-profile-card">
      <h3>Detalle de atención médica</h3>${providerLinkNotice(p)}
      <p class="patient-profile-copy">Doctor, clínica u hospital asignado por procedimiento.</p>
      <div class="patient-provider-grid">${rows.map(row=>`<div class="patient-provider-card"><small>${pzEsc(row.procedure||'Procedimiento')}</small><strong>${pzEsc(row.provider||'Proveedor no asignado')}</strong><span>${pzEsc(row.contact||'Sin teléfono')}${Number(row.cost)?` · ${fmtMoney(row.cost)}`:''}</span></div>`).join('')}</div>
    </section>
    ${renderInternalNotes(p)}
  </div>`;
}

function patientTabContent(p,tab=patientTab){
  const active=normalizePatientDetailTab(tab);
  if(active==='resumen')return renderSummaryProfileTab(p);
  if(active==='datos')return renderPersonalDataTab(p);
  if(active==='documentos')return renderDocumentsTab(p);
  if(active==='buro')return renderBureauTab(p);
  if(active==='oferta')return renderOfferTab(p);
  if(active==='referencias')return renderReferencesTab(p);
  if(active==='contrato'){const html=renderContractTab(p);return can('patientActions')?html:readonlyFinancialHtml(html);}
  if(active==='dispersion')return staffFinancialHtml(renderDispersionTab(p));
  if(active==='historial')return renderHistoryTab(p);
  if(active==='payload')return renderPayloadTab(p);
  return renderSummaryProfileTab(p);
}
// v72.4.3 (PZ-026): escape para datos capturados (nombres, procedimientos, notas, etc.) que se pintan con innerHTML. Conserva 0 y false como texto.
function pzEsc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function info(k,v,full=false){return `<div class="info ${full?'info-full':''}"><small>${escapeHtml(String(k))}</small><span>${escapeHtml(String(v??'—'))}</span></div>`}
function escapeHtml(s){if(typeof PulzzoMoney!=='undefined'&&PulzzoMoney.escapeHtml)return PulzzoMoney.escapeHtml(s);return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function escapeAttr(s){return String(s||'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]))}
function docHtml(kind,ownerId){return d=>`<div class="doc-card" data-queue-doc-id="${escapeAttr(d.id||'')}"><div><h4>${escapeHtml(d.type||'Documento')} ${docStatusPill(d.status)}</h4>${d.fileName?`<p>${escapeHtml(d.fileName)}</p>`:''}${d.uploadedBy?`<p>Cargado por ${escapeHtml(d.uploadedBy)} · ${escapeHtml(d.uploadedAt||'Fecha no disponible')}</p>`:''}${d.rejectionReason?`<div class="preview">Motivo: ${escapeHtml(d.rejectionReason)}</div>`:''}</div><div class="doc-actions"><button class="btn btn-sm btn-secondary" onclick="openDocumentReview('${kind}','${escapeProcedureValue(ownerId)}','${escapeProcedureValue(d.id)}')">Revisar</button></div></div>`}
function eventHtml(e){const label=v=>typeof carteraMailDisplayLabel==='function'?carteraMailDisplayLabel(v):v;return `<div class="event"><div></div><div class="event-card"><small>${pzEsc(e.at)} · ${pzEsc(e.user)} · ${pzEsc(e.role)}</small><br><strong>${pzEsc(label(e.action))}</strong><p>${pzEsc(e.entity||'')}${e.comment?' · '+pzEsc(label(e.comment)):''}</p></div></div>`}

function patientImmutableIdentity(p){
  const pt=p?.patient||{},a=p?.application||{};
  const id=pt.patientId||pt.id||p?.patientId||a.patientId||p?.patientProfileId||pt.profileId;
  if(id!==undefined&&id!==null&&String(id).trim())return 'patient:'+String(id).trim();
  const account=pt.accountId||p?.patientAccountId||a.patientAccountId;
  return account!==undefined&&account!==null&&String(account).trim()?'account:'+String(account).trim():'';
}
function patientProfileKeyFromRequest(p){
  return patientImmutableIdentity(p)||'legacy-request:'+String(p?.id||p?.application?.applicationId||'unidentified-'+(db.patients||[]).indexOf(p));
}
function patientProfileDateValue(p){
  const a=p.application||{};
  return a.applicationSubmittedAt||a.submittedAt||a.applicationCreatedAt||a.createdAt||p.applicationDate||'';
}
function buildPatientProfiles(){
  const grouped=Object.create(null);
  db.patients.forEach(req=>{
    const key=patientProfileKeyFromRequest(req);
    if(!grouped[key])grouped[key]={key,identityResolved:!!patientImmutableIdentity(req),patient:req.patient||{},requests:[]};
    grouped[key].requests.push(req);
  });
  return Object.values(grouped).map(profile=>{
    const requests=profile.requests.slice().sort((a,b)=>String(patientProfileDateValue(b)).localeCompare(String(patientProfileDateValue(a))));
    const latest=requests[0]||{};
    const latestApp=latest.application||{};
    const totalRequested=requests.reduce((sum,r)=>sum+Number(r.application?.requestedAmount||r.application?.amount||0),0);
    const totalApproved=requests.reduce((sum,r)=>sum+Number(r.offer?.approvedAmount||0),0);
    const latestPatient=latest.patient||profile.patient||{};
    return {...profile,patient:latestPatient,requests,latest,totalRequested,totalApproved,status:patientHasContract(latest)?'Contrato firmado':latestApp.applicationStatus||latestApp.stage||'No especificado'};
  }).sort((a,b)=>String(patientProfileDateValue(b.latest)).localeCompare(String(patientProfileDateValue(a.latest))));
}
function patientProfileMatches(profile){
  const rawQuery=patientProfileFilters.query||'';
  const q=normalizeSearchText(rawQuery);
  const phoneQuery=phoneSearchKey(rawQuery);
  const st=normalizeSearchText(patientProfileFilters.status||'');
  const pt=profile.patient||{};
  const searchableText=normalizeSearchText([
    pt.fullName, pt.phone, pt.email, pt.curp, pt.rfc,
    profile.latest?.id, profile.latest?.application?.applicationId, profile.latest?.application?.procedure,
    ...profile.requests.flatMap(req=>[
      req.id, req.patient?.phone, req.patient?.email, req.patient?.curp, req.patient?.rfc,
      req.application?.procedure, req.application?.doctorName, req.application?.doctorWhatsApp,
      req.application?.providerPhone, req.application?.providerWhatsApp
    ])
  ].flat(Infinity).filter(Boolean).join(' '));
  const searchablePhones=[
    pt.phone, pt.mobile, pt.whatsapp,
    ...profile.requests.flatMap(req=>[
      req.patient?.phone, req.patient?.mobile, req.patient?.whatsapp,
      req.application?.phone, req.application?.mobile, req.application?.whatsapp,
      req.application?.doctorWhatsApp, req.application?.doctorPhone,
      req.application?.providerPhone, req.application?.providerWhatsApp,
      ...Object.values(req.application?.procedureProviderContacts||{})
    ])
  ].map(phoneSearchKey).filter(Boolean).join(' ');
  const statusText=normalizeSearchText(profile.status||'');
  const matchesSearch=!q||searchableText.includes(q)||(phoneQuery&&searchablePhones.includes(phoneQuery));
  return matchesSearch&&(!st||(st==='acept'&&profile.latest?patientIsAdvancedStage(profile.latest):statusText.includes(st)));
}
function patientProfileStatusOptions(){
  return [['','Estatus del paciente'],['evaluacion','En evaluación'],['correccion','Corrección'],['oferta','Oferta'],['rechaz','Rechazado'],['acept','Aceptado']];
}
function filteredPatientProfiles(){
  return buildPatientProfiles().filter(patientProfileMatches);
}
function refreshPatientProfilesList(){
  const profiles=filteredPatientProfiles();
  const count=$('#patientProfilesCount');
  const list=$('#patientDirectoryList');
  if(count) count.textContent=`${profiles.length} pacientes`;
  if(list) list.innerHTML=renderPatientProfileRows(profiles);
}
function setPatientProfilesSearch(value){
  patientProfileFilters.query=String(value||'');
  patientProfileMode='list';
  selectedPatientProfileKey='';
  refreshPatientProfilesList();
}
function setPatientProfilesStatus(value){
  patientProfileFilters.status=String(value||'');
  patientProfileMode='list';
  selectedPatientProfileKey='';
  refreshPatientProfilesList();
}
function renderPatientProfiles(){
  if(!requireCapability('viewPatients'))return false;
  const el=$('#patientProfiles');
  if(!el)return;
  if(patientProfileMode==='detail'){
    const profiles=buildPatientProfiles();
    const profile=profiles.find(x=>String(x.key||'')===String(selectedPatientProfileKey||''));
    renderPatientProfileDetail(profile);
    return;
  }
  const profiles=filteredPatientProfiles();
  el.innerHTML=`<div class="patient-request-list-view">
    <div class="patient-profiles-card">
      <div class="patient-profiles-head">
        <div><h2>Directorio de pacientes</h2><p>Busca por nombre, celular, correo, CURP o RFC.</p></div>
        <div class="patient-request-count" id="patientProfilesCount">${profiles.length} pacientes</div>
      </div>
      <div class="patient-profiles-filters">
        <h3>Filtros</h3>
        <p>Busca por nombre, celular, correo, CURP, RFC o última solicitud.</p>
        <div class="patient-profiles-filter-row">
          <input id="ppSearch" class="patient-filter-search" placeholder="Buscar paciente, celular, correo, CURP o RFC" value="${escapeAttr(patientProfileFilters.query)}" oninput="setPatientProfilesSearch(this.value)">
          <select id="ppStatus" aria-label="Estatus del paciente" onchange="setPatientProfilesStatus(this.value)">${patientProfileStatusOptions().map(([v,l])=>`<option value="${v}" ${patientProfileFilters.status===v?'selected':''}>${l}</option>`).join('')}</select>
        </div>
      </div>
      <div class="patient-directory-list" id="patientDirectoryList">${renderPatientProfileRows(profiles)}</div>
    </div>
  </div>`;
  const search=$('#ppSearch'), list=$('#patientDirectoryList');
  if(search){
    const len=String(search.value||'').length;
    try{search.focus({preventScroll:true});search.setSelectionRange(len,len);}catch(e){try{console.error('Pulzzo',e);}catch(_log){}}
  }
  if(list)list.onclick=(e)=>{
    const btn=e.target.closest('button[data-patient-key]');
    if(!btn)return;
    e.preventDefault();
    openPatientProfileFromButton(btn);
  };
}
function renderPatientProfileRows(profiles){
  return profiles.length?pzTable('patients',['Paciente','Contacto','Estado',''],profiles.map(renderPatientProfileRow)):'<div class="empty">Sin pacientes encontrados<br><small>Ajusta los filtros o busca con otro dato del paciente.</small></div>';
}
function renderPatientProfileRow(profile){
  const pt=profile.patient||{};
  return `<div class="patient-profile-row pz-dt-row" role="row">
    <div class="pz-dt-cell pz-dt-main patient-profile-identity" role="cell">
      <div class="patient-profile-name pz-dt-name">${escapeHtml(pt.fullName||'Paciente sin nombre')}</div>
      <div class="patient-profile-ids pz-dt-sub">CURP: ${escapeHtml(pt.curp||'No especificado')} · RFC: ${escapeHtml(pt.rfc||'No especificado')}</div>
      ${!profile.identityResolved?'<div class="patient-profile-ids pz-dt-sub">Identidad pendiente de conciliar: solicitud conservada por separado.</div>':''}
    </div>
    <div class="pz-dt-cell" role="cell" data-label="Contacto">${pzContactCell(pt.phone,pt.email,'Sin celular','Sin correo')}</div>
    <div class="pz-dt-cell pz-dt-status" role="cell" data-label="Estado">${statusPill(profile.status).replace('class="pill ', 'class="pill patient-profile-status-inline ')}</div>
    <div class="pz-dt-cell pz-dt-action patient-profile-actions" role="cell">
      <button class="btn btn-secondary patient-profile-view-btn" type="button" data-patient-key="${escapeAttr(profile.key)}" onclick="window.openPatientProfile('${escapeAttr(profile.key)}'); return false;">Ver paciente</button>
    </div>
  </div>`;
}
function openPatientProfile(key){
  if(!requireCapability('viewPatients'))return false;
  const normalizedKey=String(key||'').trim();
  const profiles=buildPatientProfiles();
  const profile=profiles.find(x=>String(x.key||'').trim()===normalizedKey);
  if(!profile){toast('No se encontró el paciente seleccionado');return;}
  currentView='patientProfiles';
  selectedPatientProfileKey=profile.key;
  patientProfileMode='detail';
  patientProfileTab='perfil';
  $$('.view').forEach(v=>v.classList.toggle('active',v.id==='patientProfiles'));
  $$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.id==='patientProfiles'));
  const title=$('#pageTitle'), sub=$('#pageSub');
  if(title)title.textContent='Pacientes';
  if(sub)sub.textContent='Consulta el historial y las solicitudes asociadas a cada paciente.';
  renderPatientProfiles();
  const view=$('#patientProfiles');
  if(view) view.scrollIntoView({behavior:'smooth',block:'start'});
}
function openPatientProfileFromButton(btn){
  if(!requireCapability('viewPatients'))return false;
  if(!btn)return;
  const key=btn.dataset.patientKey||btn.getAttribute('data-patient-key')||'';
  openPatientProfile(key);
}
function backToPatientProfiles(){
  currentView='patientProfiles';
  selectedPatientProfileKey='';
  patientProfileMode='list';
  patientProfileTab='perfil';
  $$('.view').forEach(v=>v.classList.toggle('active',v.id==='patientProfiles'));
  $$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.id==='patientProfiles'));
  renderPatientProfiles();
}
function setPatientProfileTab(tab){
  patientProfileTab=tab;
  patientProfileMode='detail';
  renderPatientProfiles();
}
function openPatientProfileRequest(id){
  if(!requireCapability('viewPatients'))return false;
  selectedPatientId=id;
  patientRequestMode='detail';
  patientTab='resumen';
  setView('patients');
  if(typeof openPatientRequestDetail==='function')openPatientRequestDetail(id);
}

window.PulzzoBackofficeDemoBridge=staffBridgeFacade();
window.openPatientProfile=openPatientProfile;
window.openPatientProfileFromButton=openPatientProfileFromButton;
window.backToPatientProfiles=backToPatientProfiles;
window.setPatientProfileTab=setPatientProfileTab;
window.openPatientProfileRequest=openPatientProfileRequest;
window.setPatientProfilesSearch=setPatientProfilesSearch;
window.setPatientProfilesStatus=setPatientProfilesStatus;

function renderPatientProfileDetail(profile){
  if(!requireCapability('viewPatients'))return false;
  const el=$('#patientProfiles');
  if(!profile){el.innerHTML='<div class="patient-request-detail-view"><button class="patient-back-link" type="button" onclick="backToPatientProfiles()">← Volver a pacientes</button><div class="empty">No se encontró el paciente.</div></div>';return;}
  const tabs=['perfil','solicitudes','historial',...(can('payload')?['payload']:[])];
  if(!tabs.includes(patientProfileTab)) patientProfileTab='perfil';
  el.innerHTML=`<div class="patient-request-detail-view">
    <button class="patient-back-link" type="button" onclick="backToPatientProfiles()">← Volver a pacientes</button>
    <div class="patient-detail-panel">
      <div class="patient-profile-detail-header">
        <div class="patient-profile-detail-title"><div><h2>Perfil del paciente</h2><p>${profile.identityResolved?'Vista consolidada por ID de paciente.':'Registro legado sin ID de paciente: no se combina automáticamente con otras solicitudes.'}</p></div></div>
        <div class="patient-profile-hero">
          <div class="patient-profile-hero-top"><div><span class="pill pill-aqua mono">PACIENTE</span><h2>${escapeHtml(profile.patient.fullName||'Paciente sin nombre')}</h2></div><div><span class="pill pill-aqua">Estatus última solicitud: ${escapeHtml(labelStatus(profile.status))}</span></div></div>
          <div class="patient-profile-kpis"><div class="mini"><small>Solicitudes</small><strong>${profile.requests.length}</strong></div><div class="mini"><small>Última solicitud</small><strong title="${escapeAttr(profile.latest?.application?.procedure||'No especificada')}">${escapeHtml(profile.latest?.application?.procedure||'No especificada')}</strong></div><div class="mini"><small>Monto solicitado total</small><strong>${fmtMoney(profile.totalRequested)}</strong></div><div class="mini"><small>Monto aprobado total</small><strong>${fmtMoney(profile.totalApproved)}</strong></div></div>
        </div>
        <div class="patient-profile-tabbar">${tabs.map(t=>`<button type="button" class="tab ${patientProfileTab===t?'active':''}" onclick="setPatientProfileTab('${t}')">${patientProfileTabLabel(t)}</button>`).join('')}</div>
        <div class="tab-body">${patientProfileTabContent(profile,patientProfileTab)}</div>
      </div>
    </div>
  </div>`;
}
function patientProfileTabLabel(t){return ({perfil:'Perfil',solicitudes:'Solicitudes',historial:'Historial',payload:'Payload paciente'})[t]||t;}
function patientProfileTabContent(profile,tab){
  if(tab==='perfil')return renderPatientProfilePerfil(profile);
  if(tab==='solicitudes')return renderPatientProfileSolicitudes(profile);
  if(tab==='historial')return renderPatientProfileHistorial(profile);
  if(tab==='payload'&&!can('payload'))return '<div class="patient-procedure-ok">No tienes permiso para ver el payload operativo.</div>';
  if(tab==='payload')return `<div class="patient-section-card"><h3>Payload paciente</h3><div class="payload-box">${escapeHtml(JSON.stringify({patient:profile.patient,latestRequestId:profile.latest?.id,latestRequest:profile.latest?.application,requests:profile.requests.map(r=>({id:r.id,application:r.application,offer:r.offer})),requestCount:profile.requests.length,totalRequested:profile.totalRequested,totalApproved:profile.totalApproved,statusLatestRequest:labelStatus(profile.status)},null,2))}</div></div>`;
  return renderPatientProfilePerfil(profile);
}
function patientProfileValue(value){
  return hasSpecifiedValue(value)?value:'No especificado';
}
function patientProfileBeneficiaryLabel(d){
  const relationship=String(d.relationship||'').trim();
  const borrower=String(d.creditHolder||'').trim().toLowerCase();
  const beneficiary=String(d.beneficiary||'').trim().toLowerCase();
  if(!beneficiary||beneficiary===borrower||['titular','para mi','para mí','si','sí'].includes(relationship.toLowerCase())){
    return 'El acreditado también es el paciente';
  }
  return d.beneficiary||'No especificado';
}
function patientProfileRelationshipLabel(d){
  const relationship=String(d.relationship||'').trim();
  const borrower=String(d.creditHolder||'').trim().toLowerCase();
  const beneficiary=String(d.beneficiary||'').trim().toLowerCase();
  if(!relationship||!beneficiary||beneficiary===borrower)return 'Titular';
  if(relationship.toLowerCase()==='otro'&&d.relationshipDetail)return d.relationshipDetail;
  return d.relationshipDetail?`${relationship} · ${d.relationshipDetail}`:relationship;
}
function renderPatientProfilePerfil(profile){
  const latest=profile.latest||{};
  const d=patientPersonalData(latest);
  return `<div class="patient-profile-tab">
    <section class="patient-detail-section">
      <h3>Datos personales</h3>
      <p class="patient-profile-copy">Información del acreditado y, cuando aplique, de la persona que recibirá el procedimiento.</p>
      <div class="info-grid">
        ${patientPersonalInfo('Acreditado',patientProfileValue(d.creditHolder||d.fullName))}
        ${patientPersonalInfo('Paciente',patientProfileBeneficiaryLabel(d))}
        ${patientPersonalInfo('Relación',patientProfileRelationshipLabel(d))}
        ${patientPersonalInfo('Correo',patientProfileValue(d.email))}
        ${patientPersonalInfo('Celular',patientProfileValue(pzPhone(d.phone)))}
        ${patientPersonalInfo('CURP',patientProfileValue(d.curp))}
        ${patientPersonalInfo('RFC',patientProfileValue(d.rfc))}
        ${patientPersonalInfo('Fecha de nacimiento',formatMaybeDate(d.birthDate))}
        ${patientPersonalInfo('Edad',d.age||'No especificado')}
      </div>
    </section>
    <section class="patient-detail-section">
      <h3>Dirección</h3>
      <p class="patient-profile-copy">Domicilio capturado para validación y contacto operativo.</p>
      <div class="info-grid">
        ${patientPersonalInfo('Calle',patientProfileValue(d.street))}
        ${patientPersonalInfo('Número exterior',patientProfileValue(d.exteriorNumber))}
        ${patientPersonalInfo('Número interior',patientProfileValue(d.interiorNumber))}
        ${patientPersonalInfo('Colonia',patientProfileValue(d.neighborhood))}
        ${patientPersonalInfo('Alcaldía o municipio',patientProfileValue(d.municipality))}
        ${patientPersonalInfo('Estado',patientProfileValue(d.state))}
        ${patientPersonalInfo('Código postal',patientProfileValue(d.zip))}
        ${patientPersonalInfo('Situación de vivienda',d.housingStatus||'No especificado')}
        ${patientPersonalInfo('¿Cuánto pagas al mes?',patientHousingMonthlyLabel(d))}
      </div>
    </section>
    <section class="patient-detail-section">
      <h3>Información financiera</h3>
      <p class="patient-profile-copy">Información capturada para estimar capacidad de pago y definir documentación.</p>
      <div class="info-grid">
        ${patientPersonalInfo('Tipo de ingreso',d.incomeType||'No especificado')}
        ${patientPersonalInfo('Ingresos mensuales',formatMaybeMoney(d.monthlyIncome))}
        ${patientPersonalInfo('Pago mensual cómodo',formatMaybeMoney(d.comfortablePayment))}
        ${patientPersonalInfo('Situación de vivienda',d.housingStatus||'No especificado')}
        ${patientPersonalInfo('¿Cuánto pagas al mes?',patientHousingMonthlyLabel(d))}
        ${patientPersonalInfo('Documentos esperados',patientExpectedDocsText(d),true)}
      </div>
    </section>
  </div>`;
}
function renderPatientProfileSolicitudes(profile){
  return `<div class="patient-section-card"><div class="patient-section-head"><div><h3>Solicitudes</h3><p>Solicitudes asociadas a este paciente.</p></div></div><div class="patient-profile-requests">${profile.requests.map(req=>{const app=req.application||{};const offer=req.offer||{};const date=formatMaybeDate(patientProfileDateValue(req));return `<div class="patient-profile-request-card"><div><h4>${escapeHtml(dispersionApplicationCode(req))}</h4><p>${escapeHtml(date)} · ${escapeHtml(app.procedure||'Procedimiento no especificado')} · ${escapeHtml(app.doctorName||'Proveedor no especificado')}</p><div class="patient-profile-request-meta"><span class="pill pill-gray">Solicitado: ${fmtMoney(app.requestedAmount||app.amount||0)}</span><span class="pill pill-green">Aprobado: ${fmtMoney(offer.approvedAmount||0)}</span><span class="pill pill-gray">Estatus: ${labelStatus(app.applicationStatus||app.stage)}</span></div></div><div><button class="btn btn-sm btn-secondary" type="button" onclick="openPatientProfileRequest('${escapeAttr(req.id)}')">Abrir solicitud</button></div></div>`;}).join('')}</div></div>`;
}
function patientProfileHistoryEventHtml(e){
  const date=formatInternalNoteDate(e.at||e.createdAt||e.date)||'Fecha no especificada';
  const action=e.action||e.title||e.type||'Evento';
  const meta=[e.user,e.role,e.entity].filter(Boolean).join(' · ');
  const comment=e.comment||e.text||e.description||'';
  return `<div class="patient-profile-history-item"><div class="patient-profile-history-date">${escapeHtml(date)}</div><div><div class="patient-profile-history-action">${escapeHtml(action)}</div>${meta?`<div class="patient-profile-history-meta">${escapeHtml(meta)}</div>`:''}${comment?`<div class="patient-profile-history-meta">${escapeHtml(comment)}</div>`:''}</div></div>`;
}
function renderPatientProfileHistorial(profile){
  const events=profile.requests.flatMap(req=>entityHistoryEvents(req).map(ev=>({...ev,entity:req.id})))
    .sort((a,b)=>operationalEventTime(b)-operationalEventTime(a)).slice(0,30);
  return `<div class="patient-section-card"><h3>Historial del paciente</h3><p>Eventos consolidados de las solicitudes asociadas al paciente.</p><div class="patient-profile-history">${events.map(patientProfileHistoryEventHtml).join('')||'<div class="empty">Sin historial consolidado.</div>'}</div></div>`;
}
function providerElementId(id){return currentView==='providerRequests'?'request-'+id:id;}
function providerElement(id){return $('#'+providerElementId(id));}
function openProviderProfile(id,origin){
  if(!requireCapability('viewProviders'))return false;
  const p=db.providers.find(p=>p.id===id);if(!p)return false;
  // List buttons explicitly preserve their origin; dashboard links choose by membership.
  const view=origin==='providerRequests'?'providerRequests':origin==='providers'&&providerIsApproved(p)?'providers':providerViewFor(p);
  providerOriginView=view;selectedProviderId=id;providerTab='resumen';
  setView(view,{providerDetail:true});
  $('#'+view)?.scrollIntoView({behavior:'smooth',block:'start'});
  providerElement('providerDetail')?.focus({preventScroll:true});return true;
}
function backToProviders(){
  if(returnToCorrectionQueue()||returnToOperationalQueue())return;
  const view=providerOriginView||currentView;
  providerMode='list';setView(view);renderProviders();
  const target=$('#'+view+' [data-provider-id="'+selectedProviderId+'"]');
  if(target)target.focus({preventScroll:true});else providerElement('dfName')?.focus({preventScroll:true});
}
function providerDisplayName(p){const profile=p.profile||{};const clinic=/cl[ií]nica|hospital/i.test(profile.accountType||'')||!!profile.establishmentType;return [clinic?'':profile.prefix,profile.name].filter(Boolean).join(' ')||p.id;}
function providerReviewStatus(p){
  if(p.status&&p.status!=='aprobado')return p.status;
  if((p.files||[]).some(d=>d.status==='rejected'))return 'rechazado';
  if((p.files||[]).some(d=>d.status==='correction_required'))return 'correccion_requerida';
  if((p.files||[]).some(d=>d.status==='pending'))return 'perfil_en_revision';
  return p.status||'perfil_incompleto';
}
function providerReviewLabel(p){return providerIsApproved(p)?(providerReviewStatus(p)==='aprobado'?'Revisión al día':'Revisión actual: '+labelStatus(providerReviewStatus(p))):labelStatus(providerReviewStatus(p));}
function providerMembershipHtml(p){return providerIsApproved(p)?'<span class="pill pill-green">Alta aprobada · Expediente permanente</span>':'<span class="pill pill-gray">Alta por resolver</span>';}
function providerReviewHtml(p){return `<span class="pill ${providerReviewStatus(p)==='aprobado'?'pill-green':providerReviewStatus(p)==='rechazado'?'pill-red':'pill-amber'}">${escapeHtml(providerReviewLabel(p))}</span>`;}
function filteredProviders(){
  const intake=currentView==='providerRequests';
  return db.providers.filter(p=>{
    const approved=providerIsApproved(p);
    const member=intake?(providerFilters.history==='all'||(providerFilters.history==='approved'?approved:!approved)):approved;
    const searchRow={kind:'provider',record:p,ref:p.id};
    const q=normalizeSearchText(providerFilters.query);
    const matches=queueMatches(searchRow,q)||[p.profile.city,p.profile.state,...(p.procedures||[])].some(v=>normalizeSearchText(v).includes(q));
    return member&&matches&&(!providerFilters.type||p.profile.accountType===providerFilters.type)&&(!providerFilters.status||providerReviewStatus(p).includes(providerFilters.status));
  });
}
function renderProviders(){
  if(!requireCapability('viewProviders'))return false;
  const intake=currentView==='providerRequests',el=$('#'+currentView),other=$('#'+(intake?'providers':'providerRequests'));
  if(other)other.innerHTML='';
  const title=intake?'Bandeja de solicitudes':'Directorio de doctores y clínicas';
  if(providerMode==='detail'){
    el.innerHTML=`<div class="patient-request-detail-view provider-detail-view"><button class="patient-back-link" type="button" onclick="backToProviders()">← ${correctionReturnContext?'Volver a correcciones':operationalReturnContext?.view==='history'?'Volver al historial':['documents','corrections'].includes(operationalReturnContext?.view)?'Volver a revisión documental':intake?'Volver a solicitudes de doctores y clínicas':'Volver a doctores y clínicas'}</button>${correctionContextHtml('provider',selectedProviderId)}<div class="detail patient-detail-panel" id="${providerElementId('providerDetail')}" tabindex="-1"></div></div>`;
    renderProviderDetail();return;
  }
  el.innerHTML=`<div class="patient-request-list-view"><div class="patient-profiles-card">
    <div class="patient-profiles-head"><div><h2>${title}</h2><p>${intake?'Altas pendientes, correcciones y rechazos. Consulta también el historial de altas aprobadas.':'Expedientes permanentes, procedimientos e historial de quienes ya fueron aprobados.'}</p></div><div class="patient-request-count" id="${providerElementId('providerCount')}"></div></div>
    <div class="patient-profiles-filters"><h3>Filtros</h3><p>Busca por nombre, ID propio, RFC, CURP, correo, teléfono, ubicación o procedimiento.</p><div class="provider-filter-row">
      <input id="${providerElementId('dfName')}" class="patient-filter-search" aria-label="Buscar doctor o clínica" placeholder="Nombre, ID, RFC, CURP, correo o teléfono" value="${escapeAttr(providerFilters.query)}">
      <select id="${providerElementId('dfType')}" aria-label="Tipo de cuenta">${['','Doctor independiente','Clínica u hospital'].map(v=>`<option value="${v}" ${providerFilters.type===v?'selected':''}>${v||'Todos los tipos'}</option>`).join('')}</select>
      <select id="${providerElementId('dfStatus')}" aria-label="Revisión actual">${[['','Todas las revisiones'],['aprobado','Revisión aprobada'],['pendiente','Fiscal/banco pendiente'],['revision','En revisión'],['correccion','Corrección requerida'],['rechazado','Rechazado'],['incompleto','Perfil incompleto']].map(([v,l])=>`<option value="${v}" ${providerFilters.status===v?'selected':''}>${l}</option>`).join('')}</select>
      ${intake?`<select id="${providerElementId('dfHistory')}" aria-label="Estado del alta">${[['pending','Altas por resolver'],['approved','Historial: altas aprobadas'],['all','Todas las altas']].map(([v,l])=>`<option value="${v}" ${providerFilters.history===v?'selected':''}>${l}</option>`).join('')}</select>`:''}
    </div></div><div class="patient-directory-list" id="${providerElementId('providerList')}"></div></div></div>`;
  [['dfName','query'],['dfType','type'],['dfStatus','status'],...(intake?[['dfHistory','history']]:[])].forEach(([id,key])=>{providerElement(id).oninput=e=>{providerFilters[key]=e.target.value;renderProviderList();};});
  renderProviderList();
}
function renderProviderList(){
  const rows=filteredProviders();
  providerElement('providerCount').textContent=`${rows.length} ${currentView==='providerRequests'?(rows.length===1?'solicitud':'solicitudes'):(rows.length===1?'perfil':'perfiles')}`;
  providerElement('providerList').innerHTML=rows.length?pzTable('providers',['Doctor o clínica','Ubicación y tipo','Contacto','Estado','Expediente',''],rows.map(p=>`<div class="patient-profile-row pz-dt-row" role="row">
    <div class="pz-dt-cell pz-dt-main patient-profile-identity" role="cell"><div class="patient-profile-name pz-dt-name">${escapeHtml(providerDisplayName(p))}</div>
      <div class="patient-profile-ids pz-dt-sub">${escapeHtml(p.id)} · RFC: ${escapeHtml(p.fiscal.rfc)}</div></div>
    <div class="pz-dt-cell" role="cell" data-label="Ubicación y tipo"><span class="patient-profile-contact pz-dt-text">${escapeHtml(p.profile.city)}, ${escapeHtml(p.profile.state)} · ${escapeHtml(p.profile.accountType)}</span></div>
    <div class="pz-dt-cell" role="cell" data-label="Contacto">${pzContactCell(p.contact?.registered||p.contact?.officePhone,p.profile?.email||p.contact?.email,'—','—',p.contact?.officeWhats)}</div>
    <div class="pz-dt-cell pz-dt-status" role="cell" data-label="Estado"><div class="pz-dt-pills">${providerMembershipHtml(p)}${providerReviewHtml(p)}${window.PulzzoDoctorPublicationBO?.badge(p)||''}</div></div>
    <div class="pz-dt-cell pz-dt-status" role="cell" data-label="Expediente"><div class="pz-dt-pills"><span class="pill provider-identity">${p.procedures.length} procedimientos</span>${(p.files||[]).length?`<span class="pill pill-gray">Documentos: ${p.files.filter(d=>d.status==='approved').length}/${p.files.length}</span>`:''}<span class="pill pill-gray">${escapeHtml(p.profile.establishmentType)}</span></div></div>
    <div class="pz-dt-cell pz-dt-action patient-profile-actions" role="cell"><button class="btn btn-secondary patient-profile-view-btn" type="button" data-provider-id="${escapeAttr(p.id)}">${p.profile.accountType==='Clínica u hospital'?'Ver clínica':'Ver doctor'}</button></div></div>`)):`<div class="empty">${currentView==='providerRequests'?'Sin solicitudes encontradas':'Sin perfiles encontrados'}<br><small>Ajusta los filtros o busca con otro dato.</small></div>`;
  providerElement('providerList').onclick=e=>{const b=e.target.closest('button[data-provider-id]');if(b)openProviderProfile(b.dataset.providerId,currentView);};
}
const providerTabs=['resumen','documentos','fiscal','contacto','datos','procedimientos','interesados','operar','historial'];
function renderProviderDetail(){
  if(!requireCapability('viewProviders'))return false;
  const p=db.providers.find(x=>x.id===selectedProviderId),d=providerElement('providerDetail');
  if(!d)return;
  if(!p){d.innerHTML='<div class="empty">No se encontró el perfil.</div>';return;}
  const linked=db.patients.filter(patient=>providerMatchesPatient(p,patient));
  d.innerHTML=`<div class="patient-profile-detail-header">
    <div class="patient-profile-detail-title"><div><h2>${p.profile.accountType==='Clínica u hospital'?'Perfil de la clínica':'Perfil del doctor'}</h2><p>Perfil, documentación y pacientes vinculados mediante ID. Registros legados sin ID de proveedor quedan pendientes de conciliar.</p></div></div>
    <div class="patient-profile-hero"><div class="patient-profile-hero-top"><div><span class="pill provider-identity mono">${escapeHtml(p.id)}</span><h2>${escapeHtml(providerDisplayName(p))}</h2><p>${escapeHtml(p.profile.accountType)} · ${escapeHtml(p.profile.city)}, ${escapeHtml(p.profile.state)}</p></div><div>${providerMembershipHtml(p)} ${providerReviewHtml(p)}</div></div>
      <div class="patient-profile-kpis"><div class="mini"><small>Especialidades</small><strong>${escapeHtml(p.procedures.slice(0,2).join(', '))}</strong></div><div class="mini"><small>RFC</small><strong>${escapeHtml(p.fiscal.rfc)}</strong></div><div class="mini"><small>Fiscal y banco</small><strong>${escapeHtml(formatOperationalStatus(providerFiscalStatus(p),'documents'))}</strong></div><div class="mini"><small>Pacientes</small><strong>${linked.length} vinculados</strong></div></div>
      <div class="action-bar"><button class="btn btn-sm provider-approve" type="button" onclick="providerApprove('${p.id}')" ${!can('providerActions')?'disabled':''} ${providerReviewStatus(p)==='aprobado'?'hidden':''}>${providerIsApproved(p)?'Registrar revisión aprobada':'Aprobar alta'}</button><button class="btn btn-sm btn-danger" type="button" onclick="providerReject('${p.id}')" ${!can('providerActions')?'disabled':''} ${['aprobado','rechazado'].includes(providerReviewStatus(p))?'hidden':''}>${providerIsApproved(p)?'Rechazar revisión del expediente':'Rechazar alta'}</button><button class="btn btn-sm btn-warning" type="button" onclick="openCorrection('provider','${p.id}')" ${!can('providerActions')?'disabled':''}>Pedir corrección</button><button class="btn btn-sm btn-secondary" type="button" onclick="openNote('provider','${p.id}')" ${!can('notes')?'disabled':''}>Nota interna</button></div>
    </div><div class="patient-profile-tabbar" role="tablist" aria-label="Secciones del perfil">${providerTabs.map(t=>`<button type="button" class="tab ${providerTab===t?'active':''}" role="tab" aria-selected="${providerTab===t}" data-tab="${t}">${({resumen:'Resumen',documentos:'Documentos profesionales',fiscal:'Fiscal y banco',contacto:'Contacto',datos:'Datos de atención',procedimientos:'Procedimientos',interesados:'Pacientes interesados',operar:'Pacientes por operar',historial:'Historial'})[t]}</button>`).join('')}</div>
    <div class="tab-body" role="tabpanel">${providerTabContent(p,linked)}</div></div>`;
  d.querySelector('.patient-profile-tabbar').onclick=e=>{const b=e.target.closest('.tab');if(b){const scrollLeft=d.querySelector('.patient-profile-tabbar').scrollLeft;providerTab=b.dataset.tab;renderProviderDetail();const bar=d.querySelector('.patient-profile-tabbar');bar.scrollLeft=scrollLeft;bar.querySelector('[data-tab="'+providerTab+'"]')?.focus({preventScroll:true});}};
}
const providerFieldLabels={rfc:'RFC',banco:'Banco',clabe:'CLABE',titular:'Titular',registered:'Teléfono registrado',officePhone:'Teléfono del consultorio',officeWhats:'WhatsApp del consultorio',visible:'Contacto visible',website:'Sitio web',instagram:'Instagram',facebook:'Facebook',doctoralia:'Doctoralia',linkedin:'LinkedIn',other:'Otro enlace',consultationCost:'Costo de consulta',virtualConsults:'Consultas virtuales',virtualCost:'Costo de consulta virtual',consultDays:'Días de consulta',consultHours:'Horario de consulta',extraConsultPlaces:'Otros lugares de atención',procedureHospital:'Hospital para procedimientos',clinicDays:'Días de atención',clinicHours:'Horario de atención',clinicVirtualConsults:'Consultas virtuales de la clínica',procedureType:'Tipo de procedimiento',method:'Método de validación',curp:'CURP',medicalLicenseNumber:'Cédula profesional',specialtyLicenseNumber:'Cédula de especialidad',councilNumber:'Número de consejo',legalType:'Tipo de persona',street:'Calle y número',colony:'Colonia',municipality:'Municipio o alcaldía',stateName:'Estado',zip:'Código postal',certRequired:'Certificación requerida',certProcedure:'Procedimiento de certificación',sanitaryDocType:'Documento sanitario',responsibleRegister:'Responsable registrado',responsibleName:'Nombre del responsable',responsibleCurp:'CURP del responsable',bank_cover:'Carátula bancaria',BANK_COVER:'Carátula bancaria'};
function providerDocumentType(document){
  const key=normalizeSearchText(document?.type||document?.documentType||'').replace(/[ _-]+/g,' ');
  if(['bank cover','caratula','caratula bancaria','caratula de banco','caratula de cuenta bancaria'].includes(key))return 'bank_cover';
  if(key==='csf'||key.includes('constancia de situacion fiscal'))return 'csf';
  return key;
}
function providerFiscalDocument(p,type){return (p.files||[]).find(d=>providerDocumentType(d)===type);}
function providerFiscalStatus(p){
  const docs=['bank_cover','csf'].map(type=>providerFiscalDocument(p,type));
  if(docs.some(d=>d?.status==='rejected'))return 'rejected';
  if(docs.some(d=>d?.status==='correction_required'))return 'correction_required';
  return docs.every(d=>d?.status==='approved')?'approved':'pending';
}
function providerReviewRecordHtml(p,key){
  const review=p.operationalReviews?.[key];
  return review?info('Revisión manual registrada',`${review.reviewedBy} · ${formatInternalNoteDate(review.reviewedAt)}`):info('Revisión manual','Sin revisión registrada');
}
function providerDisplayValue(v){if(v===true||v==='true')return 'Sí';if(v===false||v==='false')return 'No';return v===null||v===undefined||v===''?'No especificado':v;}
function providerSafeLink(value){
  const raw=String(value||'').trim();
  if(!/^https?:\/\//i.test(raw))return '';
  try{const url=new URL(raw);return ['http:','https:'].includes(url.protocol)&&url.hostname&&!url.username&&!url.password?url.href:'';}catch(_){return '';}
}
function providerLinksHtml(links){return Object.entries(links||{}).filter(([,v])=>v).map(([key,value])=>{const href=providerSafeLink(value),label=providerFieldLabels[key]||key;return '<div><span>'+escapeHtml(label)+'</span> '+(href?'<a href="'+escapeAttr(href)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(String(value))+'</a>':'<span>'+escapeHtml(String(value))+' · URL pendiente de completar</span>')+'</div>';}).join('')||'Sin enlaces';}
function providerPublicBlock(p){return window.PulzzoDoctorPublicationBO?.render(p)||'<div class="empty">Perfil público: módulo de publicación no disponible.</div>';}
function providerInfo(k,v){return info(providerFieldLabels[k]||k,providerDisplayValue(v));}
function providerFields(data){return Object.entries(data||{}).map(([k,v])=>providerInfo(k,v)).join('')||info('Información','No especificada');}
function providerDocumentHtml(p,d){
  // Display-only mapping: retain the original document and action identifiers.
  return docHtml('provider',p.id)({...d,type:providerFieldLabels[d.type]||d.type});
}
function providerTabContent(p,linked){if(providerTab==='resumen')return `<div class="info-grid">${info('Tipo cuenta',p.profile.accountType)+info('Nombre visible',`${p.profile.prefix} ${p.profile.name}`)+info('Alta',providerIsApproved(p)?'Aprobada · Expediente permanente':'Por resolver')+info('Revisión actual',providerReviewLabel(p))+info('Aprobación registrada',p.onboarding?.approvedAt||'Sin fecha registrada')+info('Especialidades',(p.specialties||[]).join(', '))+info('Procedimientos',(p.procedures||[]).join(', '))+info('Ciudad',p.profile.city)+providerInfo('visible',p.contact.visible)+info('Preferencia de contacto capturada',p.contact.capturedVisibilityPreference??'Sin preferencia')+'<div><span class="info-label">Enlaces profesionales</span>'+providerLinksHtml(p.links)+'</div>'}</div>${providerPublicBlock(p)}`;
if(providerTab==='documentos')return `<div class="doc-grid">${p.files.map(d=>providerDocumentHtml(p,d)).join('')}</div><div class="info-grid" style="margin-top:12px">${info('Validación profesional','Datos del registro',true)+providerFields(p.medval)+info('Documentación de la clínica','Datos del registro',true)+providerFields(p.clinicDocs)}</div>`;
if(providerTab==='fiscal')return `<div class="info-grid">${providerFields(p.fiscal)+info('Carátula bancaria',providerFiscalDocument(p,'bank_cover')?formatOperationalStatus(providerFiscalDocument(p,'bank_cover').status,'documents'):'No registrada')+info('CSF',providerFiscalDocument(p,'csf')?formatOperationalStatus(providerFiscalDocument(p,'csf').status,'documents'):'No registrada')}</div><div class="action-bar"><button class="btn provider-approve" onclick="providerFiscal('${p.id}',true)" ${!can('providerActions')?'disabled':''}>Aprobar fiscal y banco</button><button class="btn btn-danger" onclick="providerFiscal('${p.id}',false)" ${!can('providerActions')?'disabled':''}>Rechazar CLABE / CSF</button></div>`;
if(providerTab==='contacto')return `<div class="info-grid">${info('Correo del registro',p.profile.email)+providerFields(p.contact)+providerLinksHtml(p.links)+providerReviewRecordHtml(p,'contact')}</div><div class="action-bar"><button class="btn btn-primary" onclick="providerSimple('${p.id}','contact')" ${!can('providerActions')?'disabled':''}>Registrar revisión manual de contacto</button></div>`;
if(providerTab==='datos')return `<div class="info-grid">${providerFields(p.profileData)+providerReviewRecordHtml(p,'careData')}</div><div class="action-bar"><button class="btn btn-primary" onclick="providerSimple('${p.id}','careData')" ${!can('providerActions')?'disabled':''}>Registrar revisión manual de datos</button></div>`;
if(providerTab==='procedimientos')return `<div class="doc-grid">${p.procedures.map(x=>`<div class="doc-card"><div><h4>${escapeHtml(String(x))}</h4><p>Procedimiento activo demo</p></div><div class="doc-actions"><button class="btn btn-sm btn-secondary" onclick="removeProc('${p.id}',${escapeAttr(JSON.stringify(String(x)))})" ${!can('providerActions')?'disabled':''}>Quitar</button></div></div>`).join('')}</div><div class="action-bar"><button class="btn btn-primary" onclick="addProc('${p.id}')" ${!can('providerActions')?'disabled':''}>Agregar procedimiento simulado</button></div>`;
if(providerTab==='interesados')return tablePatients(linked.filter(providerPatientInterested));
if(providerTab==='operar')return tablePatients(linked.filter(patientIsAdvancedStage));
if(providerTab==='historial')return `<div class="timeline">${p.timeline.map(eventHtml).join('')}</div>`;}
function tablePatients(rows){return `<div class="table-wrap"><table class="table"><thead><tr><th>Paciente</th><th>Procedimiento</th><th>Monto</th><th>Estatus</th><th>Fecha tentativa</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${pzEsc(x.patient.fullName)}</td><td>${pzEsc(x.application.procedure)}</td><td>${fmtMoney(x.application.requestedAmount)}</td><td>${statusPill(x.application.applicationStatus)}</td><td>${pzEsc(x.application.when)}</td></tr>`).join('')||'<tr><td colspan="5">Sin pacientes en esta vista.</td></tr>'}</tbody></table></div>`}
// Queue state survives rendering and detail/back navigation; no data is changed by search or opening a case.
const queueFilters={documents:{query:'',status:'pending',entity:''},corrections:{query:''}};
let correctionReturnContext=null;
function queueOwnerName(kind,p){return kind==='patient'?(p?.patient?.fullName||'Paciente sin nombre'):[p?.profile?.prefix,p?.profile?.name].filter(Boolean).join(' ')||'Perfil sin nombre';}
function queueSearchFields(kind,p){
  if(!p)return {text:[],phones:[]};
  if(kind==='patient'){
    const a=p.application||{},d=patientPersonalData(p),raw=p.patient||{};
    return {text:[p.id,a.applicationId,a.sourceApplicationId,p.sourceApplicationId,d.fullName,d.creditHolder,d.beneficiary,d.rfc,d.curp,d.email,raw.correo],phones:[d.phone,raw.telefono,raw.celular]};
  }
  const pr=p.profile||{},c=p.contact||{},m=p.medval||{},f=p.fiscal||{},cd=p.clinicDocs||{};
  return {text:[p.id,p.applicationId,pr.applicationId,queueOwnerName(kind,p),f.rfc,pr.rfc,m.curp,pr.curp,cd.responsibleCurp,pr.email,c.email,p.email],phones:[c.registered,c.officePhone,c.officeWhats,c.phone,pr.phone,p.phone]};
}
function queueMatches(row,query){
  const q=normalizeSearchText(query);if(!q)return true;
  const fields=queueSearchFields(row.kind,row.record);
  if([...fields.text,...fields.phones,row.ref].some(v=>normalizeSearchText(v).includes(q)))return true;
  const phoneQuery=/^[+\d\s().-]+$/.test(q)?phoneSearchKey(q):'';
  return !!phoneQuery&&fields.phones.some(v=>phoneSearchKey(v).includes(phoneQuery));
}
function documentQueueRows(){
  return ['patient','provider'].flatMap(kind=>(kind==='patient'?db.patients:db.providers).flatMap(p=>(kind==='patient'?p.documents||[]:p.files||[]).filter(Boolean).map(doc=>({kind,record:p,ref:p.id,entity:queueOwnerName(kind,p),doc}))));
}
// Operational work queues: one local correction record per issue; no network delivery.
function correctionState(value){return ({closed:'resolved',cerrada:'resolved',corregida:'resolved',correction_required:'pending',rejected:'pending',corrected:'received',review:'in_review'})[value]||(['pending','received','in_review','resolved'].includes(value)?value:'pending');}
function correctionRecord(kind,id){return (kind==='patient'?db.patients:kind==='provider'?db.providers:[]).find(p=>p.id===id);}
function correctionDocument(c){const p=correctionRecord(c.kind,c.entityId);return (c.kind==='patient'?p?.documents:p?.files)?.find(d=>d.id===c.docId);}
function correctionCanEdit(row){return !!row.record&&!row.missingDocument&&can(row.kind==='patient'?'patientActions':'providerActions')&&(!row.doc||can('docs'));}
function syncCorrectionRecords(){
  if(!Array.isArray(db.corrections))db.corrections=[];
  db.corrections.forEach((c,i)=>{if(!c.id)c.id='legacy-correction-'+i;if(!c.requestedBy)c.requestedBy=c.responsible||'';c.status=correctionState(c.status);});
  // Coalesce duplicate legacy document tasks without losing their original records.
  // The archive is provenance only; only the selected canonical record is actionable.
  const groups=new Map();
  db.corrections.forEach(c=>{if(!c.docId)return;const key=JSON.stringify([c.kind,c.entityId,c.docId]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(c);});
  const superseded=new Set();
  groups.forEach(items=>{if(items.length<2)return;items.sort((a,b)=>String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||'')));const canonical=items[0];if(!Array.isArray(canonical.legacyRecords))canonical.legacyRecords=[];items.slice(1).forEach(c=>{canonical.legacyRecords.push(c);superseded.add(c);});});
  if(superseded.size)db.corrections=db.corrections.filter(c=>!superseded.has(c));
  documentQueueRows().forEach(r=>{
    if(!r.doc.id)return;
    let c=db.corrections.find(c=>c.kind===r.kind&&c.entityId===r.ref&&c.docId===r.doc.id);
    if(!c&&['rejected','correction_required'].includes(r.doc.status)){
      c={id:'doc-correction-'+r.kind+'-'+r.ref+'-'+r.doc.id,kind:r.kind,entityId:r.ref,docId:r.doc.id,field:r.doc.type||r.doc.name||'Documento',reason:r.doc.rejectionReason||'Corrección solicitada',status:'pending',createdAt:r.doc.correctionRequestedAt||r.doc.reviewedAt||null,requestedBy:r.doc.reviewedBy||'',assignee:''};db.corrections.push(c);
    }
    if(!c)return;
    if(r.doc.status==='approved'&&c.status!=='resolved'){c.status='resolved';c.resolvedAt=r.doc.reviewedAt||null;c.resolvedBy=r.doc.reviewedBy||'';}
    // A fresh rejection after approval is an explicit reopening. Unchanged source status
    // never resets received/review/resolved workflow on save or reload.
    if(c.lastDocumentStatus==='approved'&&['rejected','correction_required'].includes(r.doc.status)){c.status='pending';c.reopenedAt=r.doc.reviewedAt||null;c.reopenedBy=r.doc.reviewedBy||'';}
    c.lastDocumentStatus=r.doc.status;
  });
  db.providers.forEach(p=>{
    if(p.status!=='correccion_requerida'||db.corrections.some(c=>c.kind==='provider'&&c.entityId===p.id&&!c.docId))return;
    const e=(p.timeline||[]).find(e=>e.action==='Corrección solicitada');if(!e)return;
    db.corrections.push({id:'legacy-profile-'+p.id,kind:'provider',entityId:p.id,field:'Datos del perfil',comment:e.comment||'',status:'pending',createdAt:e.createdAt||e.at||null,requestedBy:e.user||'',assignee:''});
  });
}
function correctionQueueRows(){
  const rows=(db.corrections||[]).map(c=>{
    const record=correctionRecord(c.kind,c.entityId),doc=c.docId?correctionDocument(c):null;
    return {kind:c.kind,record,ref:c.entityId,entity:record?queueOwnerName(c.kind,record):c.entityId||'Expediente no disponible',doc,correction:c,missingDocument:!!c.docId&&!doc,field:c.field||'Datos del perfil',motive:[c.reason,c.comment].filter(Boolean).join(' · '),status:correctionState(c.status),responsible:c.assignee||'',requestedBy:c.requestedBy||c.responsible||'',date:c.createdAt||''};
  });
  // Read-only projection also tolerates old imports; materialization happens only on save/action.
  documentQueueRows().filter(r=>['rejected','correction_required'].includes(r.doc.status)).forEach(r=>{
    if(rows.some(x=>x.kind===r.kind&&x.ref===r.ref&&x.doc===r.doc))return;
    rows.push({...r,field:r.doc.type||r.doc.name||'Documento',motive:r.doc.rejectionReason||'Corrección solicitada',status:'pending',responsible:'',requestedBy:r.doc.reviewedBy||'',date:r.doc.correctionRequestedAt||r.doc.reviewedAt||''});
  });
  db.providers.forEach(p=>{if(p.status!=='correccion_requerida'||rows.some(r=>r.kind==='provider'&&r.ref===p.id&&!r.doc))return;const e=(p.timeline||[]).find(e=>e.action==='Corrección solicitada');if(e)rows.push({kind:'provider',record:p,ref:p.id,entity:queueOwnerName('provider',p),field:'Datos del perfil',motive:e.comment||'',status:'pending',responsible:'',requestedBy:e.user||'',date:e.createdAt||e.at||''});});
  return rows;
}
const correctionLabels={pending:'Pendiente de corrección',received:'Corrección recibida (registro manual)',in_review:'En revisión',resolved:'Resuelta'};
function operationalDate(value){
  if(!value)return null;
  const raw=String(value).trim();let m=raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/),year,month,day;
  if(m){year=+m[1];month=+m[2]-1;day=+m[3];}
  else if((m=raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:$|[,\s])/))){day=+m[1];month=+m[2]-1;year=+m[3];}
  else if((m=raw.match(/^(\d{1,2})\s+(?:de\s+)?([a-záéíóúñ]+)\.?\s+(?:de\s+)?(\d{4})(?:$|[,\s])/i))){
    const months={ene:0,enero:0,feb:1,febrero:1,mar:2,marzo:2,abr:3,abril:3,may:4,mayo:4,jun:5,junio:5,jul:6,julio:6,ago:7,agosto:7,sep:8,sept:8,septiembre:8,oct:9,octubre:9,nov:10,noviembre:10,dic:11,diciembre:11};day=+m[1];month=months[m[2].toLowerCase()];year=+m[3];
  }else return null;
  const d=new Date(year,month,day,12);if(!Number.isFinite(d.getTime())||d.getFullYear()!==year||d.getMonth()!==month||d.getDate()!==day)return null;
  if(/^\d{4}-\d{2}-\d{2}T/.test(raw)){const exact=new Date(raw);return Number.isFinite(exact.getTime())?exact:null;}
  return d;
}
function correctionAge(value){const d=operationalDate(value);if(!d)return 'Sin fecha registrada';const today=new Date();const days=Math.round((Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())-Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/86400000);return days<0?'Fecha futura registrada':days===0?'Hoy':days+' días desde creación';}
function operationalSelect(id,label,value,options){return `<label class="operational-filter">${escapeHtml(label)}<select id="${id}" aria-label="${escapeAttr(label)}">${options.map(([v,t])=>`<option value="${escapeAttr(v)}" ${v===value?'selected':''}>${escapeHtml(t)}</option>`).join('')}</select></label>`;}
function renderCorrections(){
  if(!requireCapability('viewDocuments'))return false;
  const f=queueFilters.corrections;
  $('#corrections').innerHTML=`${reviewTabsHtml('corrections')}${queueSearchHtml('corrections')}<div class="table-wrap" tabindex="0" aria-label="Tabla de correcciones; desplaza horizontalmente para ver todas las columnas"><table class="table"><thead><tr><th>Entidad</th><th>Campo/documento</th><th>Motivo</th><th>Responsable / siguiente acción</th><th>Estado</th><th>Antigüedad</th><th>Acciones</th></tr></thead><tbody id="correctionsRows"></tbody></table></div>`;
  bindQueueSearch('corrections');
  ['Status','Entity'].forEach(k=>$('#corrections'+k).onchange=e=>{f[k.toLowerCase()]=e.target.value;renderQueueBody('corrections');});
  renderQueueBody('corrections');
}
function correctionNextActor(r){return r.status==='resolved'?'Sin acción pendiente':r.status==='pending'?'Esperar corrección del cliente':r.status==='received'?'Iniciar revisión interna':'Revisar documento o datos';}
function correctionActionsHtml(r,i){return `<button type="button" class="btn btn-sm btn-secondary" data-queue-index="${i}" ${!r.record||r.missingDocument?'disabled':''}>${!r.record?'Expediente no disponible':r.missingDocument?'Documento no disponible':'Revisar'}</button>`;}
function changeCorrection(row,action,assignee){
  if(reviewContext){const selected=reviewCorrectionRow();if(!selected||selected.kind!==row.kind||selected.ref!==row.ref||(selected.doc?.id||null)!==(row.doc?.id||null)||selected.correction!==row.correction)return false;}
  const current=correctionQueueRows().find(r=>row.correction?.id?r.correction?.id===row.correction.id&&r.kind===row.kind&&r.ref===row.ref&&(r.doc?.id||r.correction?.docId||null)===(row.doc?.id||row.correction?.docId||null):r.kind===row.kind&&r.ref===row.ref&&r.doc===row.doc&&r.field===row.field);
  if(!current||!correctionCanEdit(current)){toast('Tu rol no permite cambiar esta corrección.');return false;}
  const allowed={pending:current.doc?['received']:['received','in_review'],received:['in_review'],in_review:current.doc?[]:['resolved'],resolved:['pending']};
  if(action!=='assign'&&!allowed[current.status]?.includes(action))return false;
  if(action==='assign'&&(!staffAssignees([current.kind==='patient'?'patientActions':'providerActions',...(current.doc?['docs']:[])]).some(u=>u.email===assignee)&&assignee!==''))return false;
  syncCorrectionRecords();
  let c=current.correction||db.corrections.find(c=>c.kind===current.kind&&c.entityId===current.ref&&(current.doc?c.docId===current.doc.id:!c.docId&&c.field===current.field));
  if(!c){c={id:'correction-'+Date.now()+'-'+db.corrections.length,kind:current.kind,entityId:current.ref,field:current.field,reason:current.motive,createdAt:current.date||null,requestedBy:current.requestedBy||'',status:current.status};db.corrections.push(c);}
  if(action==='assign'&&c.assignee===assignee)return false;
  const at=new Date().toISOString(),previous=action==='assign'?c.assignee||'':c.status;
  if(action==='assign')c.assignee=assignee;else{c.status=action;c[action+'At']=at;c[action+'By']=session.email;if(action==='pending'&&current.doc&&current.doc.status==='approved'){current.doc.status='correction_required';current.doc.correctionRequestedAt=at;current.doc.reviewedAt=at;current.doc.reviewedBy=session.email;}}
  c.updatedAt=at;c.updatedBy=session.email;
  if(!Array.isArray(c.history))c.history=[];
  c.history.push({...staffActor(),at,user:session.email,action,previous,next:action==='assign'?assignee:action});
  addEntityEvent(current.record,action==='assign'?'Responsable de corrección actualizado':action==='received'?'Corrección recibida: registro manual':action==='in_review'?'Revisión de corrección iniciada':action==='resolved'?'Corrección resuelta':'Corrección reabierta',current.field);
  persist();renderCorrections();return true;
}
function openCorrectionAssignment(row){
  if(!correctionCanEdit(row))return;
  const choices=[['','Sin asignar'],...staffAssignees([row.kind==='patient'?'patientActions':'providerActions',...(row.doc?['docs']:[])]).map(u=>[u.email,u.email])];
  modal(`<div class="modal-head"><h3>Responsable de la corrección</h3><button class="x" onclick="closeModal()" aria-label="Cerrar">×</button></div><div class="modal-body">${operationalSelect('correctionAssignee','Responsable interno',row.responsible||'',choices)}</div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" id="saveCorrectionAssignee">Guardar responsable</button></div>`);
  $('#saveCorrectionAssignee').onclick=()=>{if(changeCorrection(row,'assign',$('#correctionAssignee').value))closeModal();};
}

function staffCanReadKind(kind){return kind==='patient'?can('viewPatients'):kind==='provider'?can('viewProviders'):false;}
function reviewTabsHtml(view){return `<div class="tabs workflow-tabs" aria-label="Revisión documental"><button class="tab ${view==='documents'?'active':''}" aria-current="${view==='documents'?'page':'false'}" onclick="setView('documents')">Por revisar <span>${documentQueueRows().filter(r=>staffCanReadKind(r.kind)&&reviewPending(r.doc)).length}</span></button><button class="tab ${view==='corrections'?'active':''}" aria-current="${view==='corrections'?'page':'false'}" onclick="setView('corrections')">Correcciones <span>${correctionQueueRows().filter(r=>staffCanReadKind(r.kind)&&r.status!=='resolved').length}</span></button></div>`;}
function requestTabsHtml(view){return `<div class="tabs workflow-tabs" aria-label="Solicitudes de pacientes"><button class="tab ${view==='patients'?'active':''}" onclick="setView('patients')">Solicitudes</button><button class="tab ${view==='offers'?'active':''}" onclick="setView('offers')">Ofertas <span>${offerQueueRows().length}</span></button></div>`;}
function reviewPending(doc){if(Array.isArray(doc.files)&&doc.files.some(f=>!['approved','aprobado','not_required','no_requerido','rejected','correction_required'].includes(f.status)))return true;return !['approved','aprobado','not_required','no_requerido','rejected','correction_required'].includes(doc.status);}
function queueSearchHtml(view){const f=queueFilters[view];return `<div class="tray patient-list-card workflow-filter-card"><div class="tray-head"><div class="patient-request-filters"><div class="queue-search-row"><label class="workflow-search-label" for="${view}Search">Buscar expediente<input type="search" id="${view}Search" class="patient-filter-search" aria-describedby="${view}SearchHelp" placeholder="Nombre, solicitud, RFC, teléfono, CURP o correo" value="${escapeAttr(f.query)}"></label><button type="button" class="btn btn-secondary" id="${view}Clear">Limpiar</button></div><div class="operational-filters">${operationalSelect(view+'Status','Estado',f.status||'',view==='documents'?[['pending','Por revisar'],['','Todos los estados'],['approved','Aprobados'],['correction_required','Corrección requerida'],['rejected','Rechazados']]:[['','Todos los estados'],...Object.entries(correctionLabels)])}${operationalSelect(view+'Entity','Entidad',f.entity||'',[['','Todas las entidades'],['patient','Pacientes'],['provider','Doctores y clínicas']])}</div></div><div class="workflow-filter-meta"><span id="${view}SearchHelp">Nombre, solicitud, RFC, teléfono, CURP o correo.</span><span id="${view}Count" role="status" aria-live="polite"></span></div></div></div>`;}
function bindQueueSearch(view){
  $('#'+view+'Search').oninput=e=>{queueFilters[view].query=e.target.value;renderQueueBody(view);};
  $('#'+view+'Clear').onclick=()=>{queueFilters[view].query='';queueFilters[view].status='';queueFilters[view].entity='';$('#'+view+'Status').value='';$('#'+view+'Entity').value='';$('#'+view+'Search').value='';renderQueueBody(view);$('#'+view+'Search').focus();};
}
function renderDocuments(){
  if(!requireCapability('viewDocuments'))return false;
  $('#documents').innerHTML=`${reviewTabsHtml('documents')}${queueSearchHtml('documents')}<div class="table-wrap" tabindex="0" aria-label="Tabla de documentos; desplaza horizontalmente para ver todas las columnas"><table class="table"><thead><tr><th>Propietario</th><th>Tipo</th><th>Documento</th><th>Estado</th><th>Archivo</th><th>Acciones</th></tr></thead><tbody id="documentsRows"></tbody></table></div>`;
  bindQueueSearch('documents');['Status','Entity'].forEach(k=>$('#documents'+k).onchange=e=>{queueFilters.documents[k.toLowerCase()]=e.target.value;renderQueueBody('documents');});renderQueueBody('documents');
}
function correctionActionLabel(r){return correctionCanEdit(r)?'Atender corrección':'Ver expediente';}
function renderQueueBody(view){
  const source=(view==='documents'?documentQueueRows():correctionQueueRows()).filter(r=>staffCanReadKind(r.kind)),f=queueFilters[view];
  const rows=source.filter(r=>queueMatches(r,f.query)&&(!f.entity||r.kind===f.entity)&&(!f.status||(view==='documents'?(f.status==='pending'?reviewPending(r.doc):r.doc.status===f.status):r.status===f.status)));
  $('#'+view+'Count').textContent=`${rows.length} de ${source.length} ${view==='documents'?'documentos':'correcciones'}`;
  $('#'+view+'Rows').innerHTML=rows.map((r,i)=>view==='documents'?`<tr data-control-context="${r.kind}"><td>${escapeHtml(r.entity)}<br><span class="muted mono">${escapeHtml(r.ref||'')}</span></td><td>${r.kind==='patient'?'Paciente':'Doctor/Clínica'}</td><td>${escapeHtml(r.doc.type||r.doc.name||'Documento')}</td><td>${docStatusPill(r.doc.status)}</td><td>${escapeHtml(r.doc.fileName||'Sin archivo')}</td><td><button type="button" class="btn btn-sm btn-secondary" data-queue-index="${i}">Revisar</button></td></tr>`:`<tr data-control-context="${r.kind}"><td>${escapeHtml(r.entity)}<br><span class="muted mono">${escapeHtml(r.ref||'')}</span></td><td>${escapeHtml(r.field)}</td><td>${escapeHtml(r.motive)}${r.requestedBy?`<small class="operational-meta">Solicitada por: ${escapeHtml(r.requestedBy)}</small>`:''}</td><td>${escapeHtml(r.responsible||'Sin asignar')}<small class="operational-meta">${correctionNextActor(r)}</small></td><td><span class="pill ${r.status==='resolved'?'pill-green':'pill-amber'}">${correctionLabels[r.status]}</span></td><td>${escapeHtml(correctionAge(r.date))}<small class="operational-meta">${escapeHtml(r.date?formatLocalDateMX(r.date):'')}</small></td><td><div class="operational-actions">${correctionActionsHtml(r,i)}</div></td></tr>`).join('')||`<tr><td colspan="${view==='documents'?6:7}" class="empty">${normalizeSearchText(f.query)||f.status||f.entity?'Sin resultados. Ajusta la búsqueda o limpia el filtro.':view==='documents'?'Sin documentos registrados.':'Sin correcciones pendientes.'}</td></tr>`;
  $('#'+view+'Rows').onclick=e=>{
    const action=e.target.closest('button[data-correction-index]');
    if(action&&!action.disabled&&action.dataset.correctionAction){const r=rows[Number(action.dataset.correctionIndex)];if(!r)return;if(action.dataset.correctionAction==='assign')openCorrectionAssignment(r);else changeCorrection(r,action.dataset.correctionAction);return;}
    const b=e.target.closest('button[data-queue-index]');if(!b||b.disabled)return;const r=rows[Number(b.dataset.queueIndex)];if(!r)return;openDocumentReview(r.kind,r.ref,r.doc?.id||r.correction?.docId||null,null,r.correction?.id||null);
  };
}
function correctionContextHtml(kind,id){const r=correctionReturnContext;if(!r||r.kind!==kind||r.ref!==id)return '';return `<div class="correction-context" id="${kind}CorrectionContext" tabindex="-1" role="status"><strong>${escapeHtml(r.field)}</strong><p>${escapeHtml(r.motive)}</p></div>`;}
function openQueueCorrection(row){
  const record=(row.kind==='patient'?db.patients:row.kind==='provider'?db.providers:[]).find(p=>p.id===row.ref);
  if(!record||row.missingDocument)return false;
  if(row.doc&&!(row.kind==='patient'?record.documents||[]:record.files||[]).includes(row.doc))return false;
  correctionReturnContext={kind:row.kind,ref:row.ref,field:row.field,motive:row.motive};
  if(row.kind==='patient'){
    setView('patients',{fromCorrection:true});selectedPatientId=row.ref;patientRequestMode='detail';patientPersonalEditMode=false;patientReferencesEditMode=false;patientTab=row.doc?'documentos':'datos';renderPatients();
  }else{
    selectedProviderId=row.ref;providerTab=row.doc?'documentos':'resumen';providerOriginView=providerViewFor(record);setView(providerOriginView,{providerDetail:true,fromCorrection:true});
  }
  $('#'+row.kind+'CorrectionContext')?.focus({preventScroll:true});
  if(row.doc&&row.kind==='provider')Array.from(document.querySelectorAll('#'+providerElementId('providerDetail')+' [data-queue-doc-id]')).find(el=>el.dataset.queueDocId===row.doc.id)?.scrollIntoView({block:'center'});
  if(row.doc&&row.kind==='patient')document.getElementById('docrow-'+String(row.doc.id||row.doc.key||row.doc.type||row.doc.name||'doc').replace(/[^a-zA-Z0-9_-]/g,''))?.scrollIntoView({block:'center'});
  return true;
}
function returnToCorrectionQueue(){if(!correctionReturnContext)return false;correctionReturnContext=null;setView('corrections');$('#correctionsSearch')?.focus({preventScroll:true});return true;}

const offerQueueLabels={prepare:'Por preparar',draft:'Borrador',sent:'Enviada',accepted:'Aceptada',rejected:'Rechazada',expired:'Vencida'};
const offerQueueFilters={query:'',status:''};
let operationalReturnContext=null;
function offerPipelineState(p){
  const a=p.application||{},o=p.offer||{},s=normalizeStatusKey(o.status||'');
  if(a.offerAccepted||o.accepted||['aceptada','aceptado','accepted','oferta_aceptada','offer_accepted'].includes(s)||['oferta_aceptada','offer_accepted'].includes(a.applicationStatus))return 'accepted';
  if(a.offerRejected||['rechazada','rejected','offer_rejected_by_client'].includes(s)||a.applicationStatus==='offer_rejected_by_client')return 'rejected';
  if(p.offer&&offerIsExpired(p))return 'expired';
  if(['borrador','draft','oferta_borrador'].includes(s))return 'draft';
  if(['enviada','sent','oferta_enviada'].includes(s)||o.sent||a.offerReady||a.applicationStatus==='oferta_enviada')return 'sent';
  if(p.offer)return 'draft';
  return 'prepare';
}
function offerQueueRows(){return db.patients.filter(p=>p.offer||p.application?.offerReady||p.application?.offerAccepted||p.application?.offerRejected||['aprobada_para_oferta','approved_for_offer','oferta_borrador','oferta_enviada','offer_rejected_by_client'].includes(p.application?.applicationStatus)).map(p=>({kind:'patient',record:p,ref:p.id,status:offerPipelineState(p)}));}
function offerQueueAction(r){return !can('approveCredit')||financialOfferLocked(r.record)?'Ver oferta':r.status==='prepare'?'Preparar oferta':'Editar oferta';}
function offerNextAction(r){if(r.status==='expired')return 'Guardar una nueva versión con vigencia actual';return ({prepare:'Preparar condiciones',draft:'Completar y revisar oferta',sent:'Esperar respuesta del cliente',accepted:'Consultar condiciones aceptadas',rejected:'Revisar rechazo registrado'})[r.status];}
function renderOffers(){
  if(!requireCapability('viewPatients'))return false;
  $('#offers').innerHTML=`${requestTabsHtml('offers')}<div class="tray patient-list-card workflow-filter-card patient-request-filters"><p id="offersSearchHelp">Busca por nombre, solicitud, RFC, teléfono, CURP o correo.</p><div class="queue-search-row"><input type="search" id="offersSearch" class="patient-filter-search" aria-label="Buscar ofertas" aria-describedby="offersSearchHelp" placeholder="Nombre, solicitud, RFC, teléfono, CURP o correo" value="${escapeAttr(offerQueueFilters.query)}"><button class="btn btn-secondary" id="offersClear">Limpiar</button></div><div class="operational-filters">${operationalSelect('offersStatus','Estado de oferta',offerQueueFilters.status,[['','Todos los estados'],...Object.entries(offerQueueLabels)])}</div><p id="offersCount" role="status" aria-live="polite"></p></div><div class="table-wrap" tabindex="0" aria-label="Tabla de ofertas; desplaza horizontalmente para ver todas las columnas"><table class="table"><thead><tr><th>Solicitud</th><th>Paciente</th><th>Solicitado</th><th>Aprobado</th><th>Plazo</th><th>Pago mensual</th><th>Vigencia registrada</th><th>Estado / siguiente acción</th><th>Acciones</th></tr></thead><tbody id="offersRows"></tbody></table></div>`;
  $('#offersSearch').oninput=e=>{offerQueueFilters.query=e.target.value;renderOfferQueueBody();};
  $('#offersStatus').onchange=e=>{offerQueueFilters.status=e.target.value;renderOfferQueueBody();};
  $('#offersClear').onclick=()=>{offerQueueFilters.query='';offerQueueFilters.status='';$('#offersSearch').value='';$('#offersStatus').value='';renderOfferQueueBody();$('#offersSearch').focus();};
  renderOfferQueueBody();
}
function renderOfferQueueBody(){
  const source=offerQueueRows(),rows=source.filter(r=>queueMatches(r,offerQueueFilters.query)&&(!offerQueueFilters.status||r.status===offerQueueFilters.status));
  $('#offersCount').textContent=`${rows.length} de ${source.length} solicitudes con oferta o por preparar`;
  const money=v=>v===undefined||v===null||v===''?'—':fmtMoney(v);
  $('#offersRows').innerHTML=rows.map((r,i)=>{const p=r.record,o=p.offer||{};return `<tr><td class="mono">${escapeHtml(r.ref)}</td><td>${escapeHtml(queueOwnerName('patient',p))}</td><td>${money(p.application?.requestedAmount)}</td><td>${money(o.approvedAmount)}</td><td>${escapeHtml(o.termMonths===undefined?'—':String(o.termMonths))}</td><td>${money(o.monthlyPayment)}</td><td>${escapeHtml(o.validUntil?formatLocalDateMX(o.validUntil):'Sin vigencia registrada')}</td><td><span class="pill ${r.status==='accepted'?'pill-green':r.status==='rejected'?'pill-red':'pill-aqua'}">${offerQueueLabels[r.status]}</span><small class="operational-meta">${offerNextAction(r)}</small></td><td><button class="btn btn-sm ${offerQueueAction(r)==='Ver oferta'?'btn-secondary':'btn-primary'}" data-offer-index="${i}">${offerQueueAction(r)}</button></td></tr>`;}).join('')||'<tr><td colspan="9" class="empty">Sin ofertas ni solicitudes por preparar con estos filtros.</td></tr>';
  $('#offersRows').onclick=e=>{const b=e.target.closest('button[data-offer-index]');if(!b||b.disabled)return;const r=rows[Number(b.dataset.offerIndex)];if(!r||!db.patients.includes(r.record))return;openOffer(r.ref,{view:'offers',focus:'offersSearch',kind:'patient',ref:r.ref});};
}
function returnToOperationalQueue(){if(!operationalReturnContext)return false;const c=operationalReturnContext;operationalReturnContext=null;setView(c.view);$('#'+c.focus)?.focus({preventScroll:true});return true;}
const historyFilters={query:'',from:'',to:'',user:'',entity:'',action:'',page:1};
function historyTarget(e){
  const patients=e.entityKind==='provider'?[]:db.patients.filter(p=>p.id===e.entity),providers=e.entityKind==='patient'?[]:db.providers.filter(p=>p.id===e.entity);
  if(patients.length+providers.length!==1)return null;
  return {kind:patients.length?'patient':'provider',record:patients[0]||providers[0],ref:e.entity};
}
function historyMatches(e){
  const f=historyFilters,q=normalizeSearchText(f.query);
  if(q&&!normalizeSearchText([e.action,e.entity,e.user,e.role,e.comment].join(' ')).includes(q))return false;
  if(f.user&&e.user!==f.user||f.entity&&e.entity!==f.entity||f.action&&e.action!==f.action)return false;
  const date=operationalDate(e.createdAt||e.at),day=date?toLocalISODate(date):'';
  return (!f.from||day&&day>=f.from)&&(!f.to||day&&day<=f.to);
}
function renderHistory(){
  if(!requireCapability('viewHistory'))return false;
  const choices=key=>[['','Todos'],...Array.from(new Set((db.audit||[]).map(e=>e[key]).filter(Boolean))).sort().map(x=>[x,x])];
  const f=historyFilters;
  $('#history').innerHTML=`<button class="patient-back-link" onclick="setView('dashboard')">← Volver al Dashboard</button><div class="tray patient-list-card workflow-filter-card patient-request-filters"><p class="muted">Registro demo local. Los cambios detallados se registran desde esta actualización.</p><div class="queue-search-row"><input type="search" id="historySearch" class="patient-filter-search" aria-label="Buscar historial" placeholder="Acción, entidad, usuario o comentario" value="${escapeAttr(f.query)}"><button class="btn btn-secondary" id="historyClear">Limpiar</button></div><div class="operational-filters"><label class="operational-filter">Desde<input type="date" id="historyFrom" aria-label="Historial desde" value="${escapeAttr(f.from)}"></label><label class="operational-filter">Hasta<input type="date" id="historyTo" aria-label="Historial hasta" value="${escapeAttr(f.to)}"></label>${operationalSelect('historyUser','Usuario',f.user,choices('user'))}${operationalSelect('historyEntity','Entidad',f.entity,choices('entity'))}${operationalSelect('historyAction','Acción',f.action,choices('action'))}</div><p id="historyCount" role="status" aria-live="polite"></p></div><div id="historyRows"></div><div class="operational-pagination"><button class="btn btn-secondary" id="historyPrev">Anterior</button><span id="historyPage" role="status"></span><button class="btn btn-secondary" id="historyNext">Siguiente</button></div>`;
  $('#historySearch').oninput=e=>{f.query=e.target.value;f.page=1;renderHistoryBody();};
  ['From','To','User','Entity','Action'].forEach(k=>$('#history'+k).onchange=e=>{f[k.toLowerCase()]=e.target.value;f.page=1;renderHistoryBody();});
  $('#historyClear').onclick=()=>{Object.assign(f,{query:'',from:'',to:'',user:'',entity:'',action:'',page:1});renderHistory();$('#historySearch').focus();};
  $('#historyPrev').onclick=()=>{f.page=Math.max(1,f.page-1);renderHistoryBody();$('#historyPrev').focus();};
  $('#historyNext').onclick=()=>{f.page++;renderHistoryBody();$('#historyNext').focus();};renderHistoryBody();
}
function renderHistoryBody(){
  const f=historyFilters,invalid=f.from&&f.to&&f.from>f.to,rows=invalid?[]:(db.audit||[]).filter(historyMatches),pages=Math.max(1,Math.ceil(rows.length/30));f.page=Math.min(Math.max(1,f.page),pages);
  const slice=rows.slice((f.page-1)*30,f.page*30);
  $('#historyCount').textContent=invalid?'La fecha Desde debe ser anterior o igual a Hasta.':`${rows.length} de ${(db.audit||[]).length} eventos. Las fechas no registradas no se incluyen al filtrar por fecha.`;
  $('#historyRows').innerHTML=slice.map((e,i)=>`<article class="operational-history-card"><small>${escapeHtml(e.at||e.createdAt||'Sin fecha registrada')} · ${escapeHtml(e.user||'Usuario no registrado')} · ${escapeHtml(e.role||'')}</small><h3>${escapeHtml((typeof carteraMailDisplayLabel==='function'?carteraMailDisplayLabel(e.action||'Acción no registrada'):(e.action||'Acción no registrada')))}</h3><p>${escapeHtml(e.entity||'Sin entidad')}${e.comment?' · '+escapeHtml(e.comment):''}</p>${Array.isArray(e.changes)&&e.changes.length?`<dl>${e.changes.filter(c=>operationalChangeLabels[c.field]).map(c=>`<dt>${escapeHtml(operationalChangeLabels[c.field])}</dt><dd>Antes: ${escapeHtml(operationalChangeValue(c.field,c.previous))}<br>Después: ${escapeHtml(operationalChangeValue(c.field,c.next))}</dd>`).join('')}</dl>`:'<p class="muted">Sin detalle anterior/posterior registrado.</p>'}<button class="btn btn-sm btn-secondary" data-history-index="${i}" ${!historyTarget(e)?'disabled':''}>${historyTarget(e)?'Ver expediente':'Expediente no disponible'}</button></article>`).join('')||'<div class="empty">Sin eventos con estos filtros.</div>';
  $('#historyPage').textContent=`Página ${f.page} de ${pages}`;$('#historyPrev').disabled=f.page<=1;$('#historyNext').disabled=f.page>=pages;
  $('#historyRows').onclick=e=>{const b=e.target.closest('button[data-history-index]');if(!b||b.disabled)return;const event=slice[Number(b.dataset.historyIndex)],target=event&&historyTarget(event);if(!target)return;
    if(target.kind==='patient'){setView('patients');selectedPatientId=target.ref;patientRequestMode='detail';patientTab='resumen';renderPatients();}else{selectedProviderId=target.ref;providerTab='resumen';providerOriginView=providerViewFor(target.record);setView(providerOriginView,{providerDetail:true});}
    operationalReturnContext={view:'history',focus:'historySearch',kind:target.kind,ref:target.ref};
    if(target.kind==='patient'){renderPatients();$('#patientDetail')?.setAttribute('tabindex','-1');$('#patientDetail')?.focus({preventScroll:true});}else{renderProviders();providerElement('providerDetail')?.focus({preventScroll:true});}
  };
}
// Whitelist only workflow fields. Never snapshot profiles, credentials, documents,
// CIEC, financial payloads, free-text notes or contact information into change logs.
const operationalChangeLabels={applicationStatus:'Estado de solicitud',providerStatus:'Estado de perfil',offerStatus:'Estado de oferta',offerAccepted:'Oferta aceptada',offerRejected:'Oferta rechazada',correctionStatus:'Estado de corrección',assignee:'Responsable interno',documentStatus:'Estado de documento'};
function operationalChangeValue(field,value){if(value===null||value===undefined||value==='')return 'Sin registro';if(typeof value==='boolean')return value?'Sí':'No';if(field==='correctionStatus')return correctionLabels[value]||'Estado no definido';if(field==='assignee')return staffAssignees().some(u=>u.email===value)?value:'Usuario no disponible';return formatOperationalStatus(value,field==='offerStatus'?'offer':field==='documentStatus'?'documents':'application');}
function operationalSnapshot(){
  const result={};
  for(const kind of ['patient','provider'])for(const p of kind==='patient'?db.patients:db.providers){
    result[kind+':'+p.id]={kind,entity:p.id,values:kind==='patient'?{applicationStatus:p.application?.applicationStatus||null,offerStatus:p.offer?.status||null,offerAccepted:!!p.application?.offerAccepted,offerRejected:!!p.application?.offerRejected}:{providerStatus:p.status||null}};
    for(const d of kind==='patient'?p.documents||[]:p.files||[])if(d.id)result[kind+':'+p.id+':doc:'+d.id]={kind,entity:p.id,label:d.type||d.name||'Documento',values:{documentStatus:d.status||null}};
  }
  for(const c of db.corrections||[])if(c.id)result['correction:'+JSON.stringify([c.kind,c.entityId,c.docId||null,c.id])]={kind:c.kind,entity:c.entityId,label:c.field||'Corrección',values:{correctionStatus:correctionState(c.status),assignee:c.assignee||null}};
  return result;
}
var operationalAuditBaseline;
function captureOperationalChanges(){
  const next=operationalSnapshot();
  if(operationalAuditBaseline&&session){
    const changes=[];
    for(const [key,item] of Object.entries(next)){
      const previous=operationalAuditBaseline[key];if(!previous)continue;
      const fields=Object.entries(item.values).filter(([field,value])=>previous.values[field]!==value).map(([field,value])=>({field,previous:previous.values[field]??null,next:value}));
      if(fields.length)changes.push({...staffActor(),at:now(),createdAt:new Date().toISOString(),user:session.email,role:session.label||session.roles?.join(', '),entity:item.entity,entityKind:item.kind,action:'Cambio operativo registrado',comment:item.label||'',changes:fields});
    }
    if(!Array.isArray(db.audit))db.audit=[];db.audit.unshift(...changes);
  }
  operationalAuditBaseline=next;
}

function renderStaffAdministration(){const html=window.PulzzoStaffAdminUI?.render()||'<p>El administrador de usuarios no está disponible.</p>';const host=document.getElementById('staffAdministration');if(host)host.innerHTML=html;return html;}
function renderSettings(){if(!requireCapability('settings'))return false;$('#settings').innerHTML=renderStaffAdministration();}

var modalFocusOrigin=null;
var modalInertState=[];
function modalReleaseBackground(){for(const item of modalInertState)item.node.inert=item.wasInert;modalInertState=[];}
function modalSetupAccessibility(){
  const panel=$('#modal'),backdrop=$('#modalBackdrop');
  if(!panel)return;
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('tabindex','-1');
  const heading=panel.querySelector?.('h3,h2');
  if(heading){if(!heading.id)heading.id='genericModalTitle';panel.setAttribute('aria-labelledby',heading.id);panel.removeAttribute?.('aria-label');}
  else {panel.removeAttribute?.('aria-labelledby');panel.setAttribute('aria-label',reviewContext?'Revisión documental':'Ventana de operación');}
  for(const button of panel.querySelectorAll?.('button.x')||[])if(!button.getAttribute?.('aria-label'))button.setAttribute('aria-label','Cerrar ventana');
  let sequence=0;for(const field of panel.querySelectorAll?.('.field')||[]){const label=field.querySelector?.('label'),input=field.querySelector?.('input,select,textarea');if(label&&input&&!label.contains?.(input)){if(!input.id)input.id='modalField'+(++sequence);label.setAttribute('for',input.id);}}
  if(!modalInertState.length){let branch=backdrop;while(branch?.parentElement){for(const sibling of branch.parentElement.children||[])if(sibling!==branch&&!['SCRIPT','STYLE','LINK'].includes(sibling.tagName)){modalInertState.push({node:sibling,wasInert:sibling.inert});sibling.inert=true;}branch=branch.parentElement;if(branch===document.body)break;}}
  panel.focus?.({preventScroll:true});
}
function modal(html){
  if(readonly())html=readonlyFinancialHtml(html);else if(/onclick="[^"]*(?:contract(?:Generate|Send|Save)|dispersion(?:Apply|AuthorizeExtension|Mark|ManageActionApply|Simulate|Reverse|OpenReceiptReversal))/.test(html))html=staffFinancialHtml(html);
  if(!$('#modalBackdrop').classList.contains('show'))modalFocusOrigin=document.activeElement;
  const modalEl=$('#modal');modalEl.className='modal';modalEl.innerHTML=html;$('#modalBackdrop').classList.add('show');modalSetupAccessibility();
}
function closeModal(){
  if(typeof clearReviewEvidence==='function')clearReviewEvidence();
  if(reviewContext&&reviewNested){reviewNested=false;reviewRestoreOrigin();render();renderDocumentReview();return;}
  if(reviewContext){closeDocumentReview();return;}
  $('#modalBackdrop').classList.remove('show');const modalEl=$('#modal');if(modalEl)modalEl.className='modal';modalReleaseBackground();
  const origin=modalFocusOrigin;modalFocusOrigin=null;if(origin?.isConnected!==false)origin?.focus?.({preventScroll:true});
}
function modalKeydown(event){
  if(!$('#modalBackdrop').classList.contains('show'))return;
  if(event.key==='Escape'){event.preventDefault();closeModal();return;}
  if(event.key!=='Tab')return;
  const panel=$('#modal'),controls=Array.from(panel.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),a[href],iframe,[tabindex="0"]')).filter(el=>!el.closest?.('[hidden]'));
  if(!controls.length){event.preventDefault();panel.focus?.();return;}
  const first=controls[0],last=controls[controls.length-1],outside=!panel.contains?.(document.activeElement)||document.activeElement===panel;
  if(event.shiftKey&&(document.activeElement===first||outside)){event.preventDefault();last.focus?.();}
  else if(!event.shiftKey&&(document.activeElement===last||outside)){event.preventDefault();first.focus?.();}
}
$('#modalBackdrop').onclick=e=>{if(e.target.id==='modalBackdrop')closeModal()};

function openNote(kind,id){modal(`<div class="modal-head"><div><h3>Agregar nota interna</h3><p>La nota se agregará al timeline y auditoría.</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body"><div class="field"><label>Nota</label><textarea id="modalText" placeholder="Escribe una nota interna"></textarea></div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" onclick="confirmNote('${kind}','${id}')">Guardar nota</button></div>`)}
function confirmNote(kind,id){
  if(!requireCapability('notes'))return false;
  const txt=$('#modalText').value||'Nota interna agregada';
  const ent=kind==='patient'?db.patients.find(x=>x.id===id):db.providers.find(x=>x.id===id);
  if(!ent)return;
  if(!Array.isArray(ent.notes))ent.notes=[];
  ent.notes.unshift({
    ...staffActor(),
    at:now(),
    createdAt:new Date().toISOString(),
    user:session?.email||'admin@pulzzo.mx',
    author:session?.name||session?.email||'Admin Pulzzo',
    text:txt,
    type:'internal'
  });
  addEntityEvent(ent,'Nota interna agregada',txt);
  persist();
  closeModal();
  render();
  toast('Nota agregada');
}
function openCorrection(kind,id,field='documento/campo'){modal(`<div class="modal-head"><div><h3>Pedir corrección</h3><p>Se actualizará el estatus y se agregará un evento.</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body"><div class="field"><label>Motivo de corrección</label><select id="modalReason"><option>Documento ilegible</option><option>Falta información obligatoria</option><option>Datos no coinciden</option><option>Requiere versión actualizada</option></select></div><div class="field"><label>Comentario</label><textarea id="modalText">Corrección requerida en ${field}.</textarea></div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-warning" onclick="confirmCorrection('${kind}','${id}')">Pedir corrección</button></div>`)}
function confirmCorrection(kind,id){
  if(!requireCapability(kind==='patient'?'patientActions':'providerActions'))return false;
  const txt=$('#modalText').value,reason=$('#modalReason').value;
  const ent=kind==='patient'?db.patients.find(x=>x.id===id):db.providers.find(x=>x.id===id);if(!ent)return false;
  if((db.corrections||[]).some(c=>c.kind===kind&&c.entityId===id&&!c.docId&&correctionState(c.status)!=='resolved')){toast('Ya existe una corrección de perfil abierta. Atiéndela en Correcciones.');return false;}
  if(kind==='patient'&&(patientHasContract(ent)||financialOfferLocked(ent)||patientHasPulzzoRejection(ent)||currentPatientStage(ent)==='offer_rejected_by_client')){toast('El estado de esta solicitud no permite volver a corrección de originación.');return false;}
  if(kind==='patient'){ent.application.applicationStatus='correccion_pendiente';ent.application.stage='Corrección pendiente';}else ent.status='correccion_requerida';
  if(!Array.isArray(db.corrections))db.corrections=[];
  db.corrections.push({id:`correction-${Date.now()}-${db.corrections.length}`,kind,entityId:id,field:'Datos del perfil',reason,comment:txt,status:'pending',createdAt:new Date().toISOString(),requestedBy:session.email,assignee:''});
  addEntityEvent(ent,'Corrección solicitada',reason+' · '+txt);persist();closeModal();render();toast('Corrección solicitada');
}

function openReject(kind,id){modal(`<div class="modal-head"><div><h3>Rechazar solicitud</h3><p>Define si puede volver a aplicar o queda bloqueada.</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body"><div class="field"><label>Tipo de rechazo</label><select id="rejectType"><option value="reapply">Rechazo Pulzzo con reaplicar</option><option value="blocked">Rechazo Pulzzo bloqueado</option></select></div><div class="field"><label>Motivo</label><textarea id="modalText">Capacidad de pago insuficiente para la oferta solicitada.</textarea></div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-danger" onclick="confirmReject('${id}')">Rechazar</button></div>`)}
function commitOperationalRecord(original,candidate,action,comment=''){
  if(!staffCurrentSession())return false;
  const needed=db.providers.includes(original)?'providerActions':candidate?.application?.applicationStatus==='aprobada_para_oferta'?'approveCredit':'riskActions';
  if(!requireCapability(needed))return false;
  if(!original||!candidate)return false;
  const collection=db.patients.includes(original)?'patients':db.providers.includes(original)?'providers':null;
  if(!collection||db[collection].filter(record=>record.id===original.id).length!==1)return false;
  if(collection==='patients'){
    const reopening=action==='Reapertura autorizada por administrador';
    if(candidate.application?.applicationStatus!==original.application?.applicationStatus&&!['aprobada_para_oferta','en_evaluacion','rejected_blocked','rejected_can_reapply'].includes(candidate.application?.applicationStatus))return false;
    if(reopening&&!staffIsAdmin())return false;
    if(!staffChangesOnly(original,candidate,reopening?['application','offer','offerHistory','reopeningHistory']:['application']))return false;
    const fields=['applicationStatus','stage','denied','pulzzoRejected','deniedNoReapply','reapplyBlocked','reapplyAllowed','pulzzoRejectReapply','pulzzoRejectBlocked','offerRejected','clientRejectedOffer','offerReady','contractReady'];
    if(!staffChangesOnly(original.application||{},candidate.application||{},fields))return false;
    if((patientHasPulzzoRejection(original)||currentPatientStage(original)==='offer_rejected_by_client')&&!patientHasPulzzoRejection(candidate)&&currentPatientStage(candidate)!=='offer_rejected_by_client'&&!reopening)return false;
    if(patientHasContract(original)||financialOfferLocked(original))return false;
  }else{
    if(!staffChangesOnly(original,candidate,['status','onboarding','files','operationalReviews']))return false;
    if(JSON.stringify(original.files)!==JSON.stringify(candidate.files)&&!can('docs'))return false;
  }

  const previousDb=db,baseline=operationalAuditBaseline,version=dispersionLedgerStorageVersion;
  try{
    if(localStorage.getItem(DEMO_STORAGE_KEY)!==version){toast('Los datos cambiaron en otra pestaña. Recarga antes de guardar.');return false;}
    db=JSON.parse(JSON.stringify(previousDb));
    const index=db[collection].findIndex(record=>record.id===original.id);
    db[collection][index]=candidate;
    // addEntityEvent persists the event and state together; never write a second time.
    addEntityEvent(candidate,action,comment);
    Object.keys(original).forEach(key=>delete original[key]);Object.assign(original,candidate);
    db[collection][index]=original;
    return true;
  }catch(error){
    db=previousDb;operationalAuditBaseline=baseline;dispersionLedgerStorageVersion=version;
    toast('No se pudo guardar el cambio. El expediente conserva su estado anterior. Libera espacio o recarga y vuelve a intentarlo.');return false;
  }
}
function confirmReject(id){
  if(!requireCapability('riskActions'))return false;
  const original=db.patients.find(x=>x.id===id),p=original?JSON.parse(JSON.stringify(original)):null,t=$('#rejectType')?.value;
  if(!p||!['blocked','reapply'].includes(t))return false;
  if(patientHasContract(p)||financialOfferLocked(p)){toast('Una solicitud aceptada o contratada no puede volver a originación.');return false;}
  if(patientHasPulzzoRejection(p)||currentPatientStage(p)==='offer_rejected_by_client'){toast('La solicitud ya está rechazada. Requiere reapertura explícita del administrador.');return false;}
  const a=p.application||(p.application={});
  a.denied=true;a.pulzzoRejected=true;a.applicationStatus=t==='blocked'?'rejected_blocked':'rejected_can_reapply';
  a.stage=t==='blocked'?'Rechazo Pulzzo bloqueado':'Rechazo Pulzzo con reaplicar';
  a.deniedNoReapply=t==='blocked';a.reapplyBlocked=t==='blocked';a.reapplyAllowed=t!=='blocked';
  if(!commitOperationalRecord(original,p,a.stage,$('#modalText')?.value||''))return false;closeModal();render();toast('Solicitud rechazada');return true;
}
function openPatientReopen(id){
  const p=db.patients.find(x=>x.id===id);
  if(!staffIsAdmin()||!p||patientHasContract(p)||financialOfferLocked(p)||!(patientHasPulzzoRejection(p)||currentPatientStage(p)==='offer_rejected_by_client'))return false;
  modal(`<div class="modal-head"><div><h3>Autorizar reapertura</h3><p>Solo administrador. La solicitud vuelve a evaluación; su rechazo y oferta anterior se conservarán en el historial. La oferta activa se retirará y deberá prepararse una nueva.</p></div><button class="x" onclick="closeModal()" aria-label="Cerrar">×</button></div><div class="modal-body"><div class="field"><label for="reopenReason">Motivo de autorización</label><textarea id="reopenReason" required></textarea></div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-warning" onclick="confirmPatientReopen('${escapeProcedureValue(id)}')">Autorizar reapertura</button></div>`);return true;
}
function confirmPatientReopen(id){
  if(!staffIsAdmin()){toast('La reapertura requiere autorización de administrador.');return false;}
  const original=db.patients.find(x=>x.id===id),p=original?JSON.parse(JSON.stringify(original)):null,reason=String($('#reopenReason')?.value||'').trim();
  if(!p||patientHasContract(p)||financialOfferLocked(p)){toast('Una solicitud aceptada o contratada no puede volver a originación.');return false;}
  if(!(patientHasPulzzoRejection(p)||currentPatientStage(p)==='offer_rejected_by_client'))return false;
  if(!reason){toast('Escribe el motivo de la autorización.');return false;}
  const a=p.application||(p.application={}),at=new Date().toISOString(),previousStatus=a.applicationStatus;
  if(!Array.isArray(p.reopeningHistory))p.reopeningHistory=[];
  p.reopeningHistory.push({...staffActor(),at,authorizedBy:session.email,reason,previousStatus,rejection:{denied:!!a.denied,pulzzoRejected:!!a.pulzzoRejected,reapplyAllowed:!!a.reapplyAllowed,reapplyBlocked:!!a.reapplyBlocked,offerRejected:!!a.offerRejected}});
  if(p.offer){if(!Array.isArray(p.offerHistory))p.offerHistory=[];p.offerHistory.push({offer:JSON.parse(JSON.stringify(p.offer)),archivedAt:at,archivedBy:session.email,archivedById:staffActor().actorId,reason:'reapertura_administrador',comment:reason,previousDecision:'rejected'});p.offer=null;}
  Object.assign(a,{applicationStatus:'en_evaluacion',stage:'En evaluación',denied:false,pulzzoRejected:false,deniedNoReapply:false,reapplyBlocked:false,reapplyAllowed:false,pulzzoRejectReapply:false,pulzzoRejectBlocked:false,offerRejected:false,clientRejectedOffer:false,offerReady:false,contractReady:false});
  if(!commitOperationalRecord(original,p,'Reapertura autorizada por administrador',`Estado anterior: ${previousStatus||'rechazada'} · ${reason}`))return false;
  closeModal();render();toast('Solicitud reabierta para evaluación.');return true;
}
function openReapplyBlock(id){modal(`<div class="modal-head"><div><h3>Bloquear nueva solicitud</h3><p>El historial del cliente mostrará nueva solicitud bloqueada.</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body"><div class="field"><label>Motivo</label><textarea id="modalText">Nueva solicitud bloqueada por política de riesgo.</textarea></div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-danger" onclick="setReapply('${id}',false);closeModal()">Bloquear</button></div>`)}
function setReapply(id,allowed){
  if(!requireCapability('riskActions'))return false;
  const original=db.patients.find(x=>x.id===id),p=original?JSON.parse(JSON.stringify(original)):null;if(!p||patientHasContract(p)||financialOfferLocked(p))return false;
  if(!patientHasPulzzoRejection(p)){toast('Esta acción solo aplica a solicitudes rechazadas por Pulzzo.');return false;}
  if(allowed&&p.application.reapplyBlocked){toast('Quitar un bloqueo requiere la reapertura explícita del administrador.');return false;}
  const a=p.application;if(a.reapplyAllowed===allowed&&a.reapplyBlocked===!allowed)return false;
  a.reapplyAllowed=allowed;a.reapplyBlocked=!allowed;a.deniedNoReapply=!allowed;a.applicationStatus=allowed?'rejected_can_reapply':'rejected_blocked';
  if(!commitOperationalRecord(original,p,allowed?'Nueva solicitud habilitada':'Nueva solicitud bloqueada'))return false;render();toast(allowed?'Nueva solicitud permitida':'Nueva solicitud bloqueada');return true;
}
function openOffer(id,returnContext=null){
  const p=db.patients.find(x=>x.id===id);if(!p)return;
  selectedPatientId=id;
  setView('patients');
  operationalReturnContext=returnContext;
  patientRequestMode='detail';patientTab='oferta';renderPatients();
  $('#patientDetail')?.setAttribute('tabindex','-1');$('#patientDetail')?.focus({preventScroll:true});
}

function confirmOffer(id){
  const p=db.patients.find(x=>x.id===id);
  if(!requireOfferEdit(p)||id!==selectedPatientId)return false;
  return savePatientOffer(false);
}

function openInitialPayments(id){const p=db.patients.find(x=>x.id===id);if(!requireOfferEdit(p))return false;modal(`<div class="modal-head"><div><h3>Pagos iniciales</h3><p>Si se desactivan, no deben mostrarse al cliente.</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body"><div class="toggle-row"><div><strong>initialPaymentRequired</strong><p class="muted">Mostrar u ocultar pagos iniciales</p></div><span id="sw" class="switch ${p.application.initialPaymentRequired?'on':''}" onclick="this.classList.toggle('on')"></span></div><div class="field" style="margin-top:14px"><label>Número de pagos iniciales</label><input id="initInst" type="number" value="${p.application.initialInstallments||0}"></div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" onclick="confirmInitial('${id}')">Guardar</button></div>`)}
function confirmInitial(id){const p=db.patients.find(x=>x.id===id);if(!requireOfferEdit(p))return false;const on=$('#sw').classList.contains('on');p.application.initialPaymentRequired=on;p.application.initialInstallments=on?Number($('#initInst').value||0):0;addEntityEvent(p,'Pagos iniciales actualizados',on?`${p.application.initialInstallments} pagos`:'Ocultos / 0');persist();closeModal();render();toast('Pagos iniciales actualizados')}
function sendOffer(id){
  const existing=db.patients.find(x=>x.id===id);if(!requireOfferEdit(existing))return false;const p=JSON.parse(JSON.stringify(existing));if(!p.offer){toast('Primero crea una oferta');return false;}if(!requireCurrentOffer(p))return false;
  if(p.application.offerRejected||p.offer.rejected||['rechazada','rejected'].includes(p.offer.status)){toast('Guarda una nueva versión para sustituir la oferta rechazada. Su decisión permanecerá en el historial.');return false;}
  if(p.offer.status==='enviada'&&p.application.offerReady)return true;
  p.offer.status='enviada';p.offer.sent=true;p.offer.sentAt=new Date().toISOString();p.application.applicationStatus='oferta_enviada';p.application.stage='Oferta enviada';p.application.offerReady=true;if(!commitOfferChange(p,'Oferta enviada'))return false;render();toast('Oferta enviada');return true;
}
function markOffer(id,status){
  const existing=db.patients.find(x=>x.id===id);if(!['aceptada','rechazada'].includes(status)||!requireUnlinkedHolderSimulation(existing)||!requireOfferEdit(existing))return false;const p=JSON.parse(JSON.stringify(existing));if(!p.offer){toast('Primero crea una oferta');return false;}
  if(status==='aceptada'&&!requireCurrentOffer(p))return false;
  if(p.offer.status===status)return true;
  if(status==='aceptada'&&(p.application.offerRejected||p.offer.rejected)){toast('La versión fue rechazada. Guarda y envía una nueva versión antes de aceptarla.');return false;}
  p.offer.status=status;p.offer.accepted=status==='aceptada';p.offer.rejected=status==='rechazada';p.application.offerAccepted=status==='aceptada';p.application.offerRejected=status==='rechazada';p.application.applicationStatus=status==='aceptada'?'oferta_aceptada':'offer_rejected_by_client';p.application.stage=status==='aceptada'?'Oferta aceptada':'Cliente rechazó oferta';
  if(status==='aceptada'){p.application.contractReady=true;p.application.amortizationReady=true;}else{p.application.offerRejectedAt=new Date().toISOString();p.application.reapplyAllowed=true;p.application.reapplyBlocked=false;}
  staffOfferDecisionCandidates.add(p);
  if(!commitOfferChange(p,status==='aceptada'?'Prueba: oferta aceptada':'Prueba: oferta rechazada','Caso ficticio sin cuenta vinculada; no acredita una decisión del titular'))return false;render();toast('Decisión registrada en este caso de prueba sin cuenta vinculada. No acredita una decisión del titular.');return true;
}

function approvePatient(id){
  if(!requireCapability('approveCredit'))return false;
  const original=db.patients.find(x=>x.id===id),p=original?JSON.parse(JSON.stringify(original)):null;if(!p)return false;
  const stage=currentPatientStage(p);
  if(patientHasContract(p)||financialOfferLocked(p)||patientHasPulzzoRejection(p)||stage==='offer_rejected_by_client'){
    toast('No se puede aprobar desde este estado. Una solicitud rechazada requiere reapertura explícita del administrador.');return false;
  }
  if(!['created','in_review','correction_pending'].includes(stage))return false;
  if(!p.application)p.application={};
  p.application.applicationStatus='aprobada_para_oferta';p.application.stage='Aprobada para oferta';
  if(!commitOperationalRecord(original,p,'Solicitud aprobada para oferta'))return false;render();toast('Solicitud aprobada');return true;
}
function simplePatient(id,action,type){
  if(!requireCapability('patientActions'))return false;const p=db.patients.find(x=>x.id===id);if(type==='geo'){p.application.locationReview={note:action,at:new Date().toISOString(),actor:session?.email||''};}if(type==='identity')p.application.identityDone=true;if(type==='references')p.application.referencesSaved=true;addEntityEvent(p,action);persist();render();toast(action)}
function reuseBureau(id){
  if(!requireCapability('riskActions'))return false;const p=db.patients.find(x=>x.id===id);p.application.creditAuthReusable=true;p.application.requiresBureauNip=false;p.application.bureauAuthorizationStatus='authorized_reused';addEntityEvent(p,'Buró reutilizado','Autorización vigente: no pedir NIP');persist();render();toast('Buró marcado como reutilizado')}
// One review surface. Resolving context never creates a document or attachment.
let reviewContext=null,reviewNested=false,reviewEvidenceEpoch=0,reviewEvidenceURL=null,documentRejectContext=null;
function clearReviewEvidence(){reviewEvidenceEpoch++;if(reviewEvidenceURL){URL.revokeObjectURL(reviewEvidenceURL);reviewEvidenceURL=null;}}
async function loadReviewEvidence(file,c){
 const epoch=reviewEvidenceEpoch,host=document.getElementById('reviewSharedEvidence');if(!host)return;
 try{
 const item=await window.PulzzoCRMOffice.readEvidence({office:window.PulzzoCRMOfficeAdapter,evidenceModule:window.PulzzoCRMEvidence,kind:c.kind,entityId:c.entityId,descriptor:file,isCurrent:()=>epoch===reviewEvidenceEpoch&&reviewContext===c&&host.isConnected&&staffCanReadKind(c.kind)});
 if(epoch!==reviewEvidenceEpoch||reviewContext!==c||!host.isConnected)return;
 const mime=item.mimeType;if(!/^(image\/(png|jpeg|webp|gif)|application\/pdf|video\/(mp4|webm))$/.test(mime))throw Error('Formato no disponible para vista previa.');
 reviewEvidenceURL=URL.createObjectURL(item.blob);const el=document.createElement(mime.startsWith('image/')?'img':mime.startsWith('video/')?'video':'iframe');
 if(el.tagName==='IFRAME'){el.setAttribute('sandbox','');el.title='Vista previa del archivo';el.className='review-preview-pdf';}else{el.className='review-preview-image';if(mime.startsWith('video/'))el.controls=true;else el.alt='Vista previa del archivo';}
 el.src=reviewEvidenceURL;host.replaceChildren(el);
 }catch(error){if(epoch===reviewEvidenceEpoch&&host.isConnected)host.textContent=error.message;}
}
window.addEventListener?.('pagehide',clearReviewEvidence);
function resolveReviewContext(c){
  if(!c||!['patient','provider'].includes(c.kind))return null;
  const record=correctionRecord(c.kind,c.entityId);
  const correction=(db.corrections||[]).find(x=>x.id===c.correctionId&&x.kind===c.kind&&x.entityId===c.entityId&&(x.docId||null)===(c.docId||null));
  const doc=(c.kind==='patient'?record?.documents:record?.files)?.find(d=>d.id===c.docId);
  const files=Array.isArray(doc?.files)&&doc.files.length?doc.files.map((f,index)=>({file:typeof f==='string'?{fileName:f,name:f}:f,index})):[];
  const selected=c.attachmentIndex===null?null:files.find(f=>f.index===c.attachmentIndex);const changedAttachment=c.attachmentRef!==undefined&&doc?.files?.[c.attachmentIndex]!==c.attachmentRef;
  return {record,doc,correction,files,file:selected?.file,missing:(!!c.correctionId&&!correction)||(c.documentRef!==undefined&&doc!==c.documentRef)||!record||!!c.docId&&!doc||c.attachmentIndex!==null&&(!selected||changedAttachment)};
}
function openDocumentReview(kind,entityId,docId,attachmentIndex=null,correctionId=null){
  if(!staffCanReadKind(kind)){toast('No tienes acceso a este expediente.');return false;}
  reviewContext={kind,entityId,docId,attachmentIndex,correctionId,origin:{view:currentView,patientTab,providerTab},focus:document.activeElement};reviewNested=false;
  const initial=resolveReviewContext(reviewContext);reviewContext.documentRef=initial?.doc;if(attachmentIndex!==null&&initial?.doc)reviewContext.attachmentRef=initial.doc.files?.[attachmentIndex];
  renderDocumentReview();return true;
}
function reviewRestoreOrigin(){if(!reviewContext)return;patientTab=reviewContext.origin.patientTab;providerTab=reviewContext.origin.providerTab;}
function closeDocumentReview(){
  clearReviewEvidence();
  const focus=reviewContext?.focus,origin=reviewContext?.origin;reviewRestoreOrigin();reviewContext=null;reviewNested=false;
  $('#modalBackdrop').classList.remove('show');$('#modal').className='modal';modalReleaseBackground();modalFocusOrigin=null;
  if(focus?.isConnected!==false&&focus?.focus)focus.focus({preventScroll:true});else if(origin){const target=$('#'+origin.view+'Search')||$('#'+origin.view);target?.setAttribute('tabindex','-1');target?.focus?.({preventScroll:true});}
}
function reviewTargetValid(kind,entityId,docId,index){const c=reviewContext;return !!c&&c.kind===kind&&c.entityId===entityId&&c.docId===docId&&c.attachmentIndex===index&&reviewCanAct(resolveReviewContext(c));}
function reviewCanAct(r){return !!r&&!r.missing&&!!r.doc&&(!!r.doc.fileName||!!r.file)&&can('docs')&&can(reviewContext.kind==='patient'?'patientActions':'providerActions')&&(!r.files.length||reviewContext.attachmentIndex!==null);}
function reviewCorrectionRow(){const c=reviewContext,r=resolveReviewContext(c);if(!c||!r||r.missing)return null;return correctionQueueRows().find(row=>row.kind===c.kind&&row.ref===c.entityId&&(row.doc?.id||row.correction?.docId||null)===(c.docId||null)&&(!c.correctionId||row.correction===r.correction));}
function reviewPreviewHtml(file){
  if(!file)return '<div class="preview review-preview-empty">No hay un archivo registrado para este documento.</div>';
  if(file.evidenceId)return '<div id="reviewSharedEvidence" class="preview" role="status">Cargando el archivo…</div>';
  const url=file.dataUrl||file.previewUrl||file.url||file.fileUrl||'',mime=file.mimeType||file.type||'';
  // Only locally embedded image/PDF bytes are rendered. No remote URL is fetched automatically.
  if(/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/.test(url))return `<img class="review-preview-image" src="${escapeAttr(url)}" alt="Vista previa del archivo registrado">`;
  if(/^data:video\/(webm|mp4);base64,[A-Za-z0-9+/=]+$/.test(url))return `<video controls preload="metadata" class="review-preview-image" src="${escapeAttr(url)}"></video>`;
  if(/^data:application\/pdf;base64,[A-Za-z0-9+/=\s]+$/.test(url))return `<iframe class="review-preview-pdf" sandbox title="Vista previa del PDF registrado" src="${escapeAttr(url)}"></iframe>`;
  return `<div class="preview review-preview-empty" role="status">Vista previa no disponible para este archivo.</div>`;
}
function renderDocumentReview(){
  clearReviewEvidence();
  const c=reviewContext,r=resolveReviewContext(c);if(!c||!r)return;
  reviewRestoreOrigin();
  const row=reviewCorrectionRow(),file=c.attachmentIndex!==null?r.file:r.files.length?null:r.doc?.fileName?r.doc:null;
  const name=r.record?queueOwnerName(c.kind,r.record):'Expediente no disponible';
  const reason=file?.rejectionReason||file?.correctionReason||r.doc?.rejectionReason||r.doc?.correctionReason||row?.motive;
  const act=reviewCanAct(r),workflow=row&&correctionCanEdit(row);
  const step=row?({pending:row.doc?null:['in_review','Revisar datos'],received:['in_review','Iniciar revisión'],in_review:row.doc?null:['resolved','Resolver corrección'],resolved:['pending','Reabrir corrección']})[row.status]:null;
  modal(`<div class="modal-head"><div><h3 id="documentReviewTitle">${escapeHtml(r.doc?.type||r.doc?.name||row?.field||'Revisión documental')}</h3><p>${escapeHtml(name)} · ${escapeHtml(c.entityId)} · ${c.kind==='patient'?'Paciente':'Doctor / clínica'}</p></div><button class="x" onclick="closeDocumentReview()" aria-label="Cerrar revisión">×</button></div><div class="modal-body review-body">${r.missing?'<div class="empty">El expediente, documento o archivo ya no está disponible. No se ha modificado ningún registro.</div>':`${r.doc?docStatusPill(file?.status||r.doc.status):''}${reason?`<div class="document-reason"><strong>Motivo registrado</strong><p>${escapeHtml(reason)}</p></div>`:''}${r.doc?`${r.files.length?`<div class="review-attachments" aria-label="Archivos del documento">${r.files.map(({file:f,index})=>`<button class="btn btn-sm review-attachment ${index===c.attachmentIndex?'active':''}" onclick="selectReviewAttachment(${index})">${escapeHtml(f.fileName||f.name||'Archivo '+(index+1))}</button>`).join('')}</div>`:''}${r.files.length&&c.attachmentIndex===null?'<div class="preview review-preview-empty">Selecciona un archivo para revisarlo y tomar una decisión.</div>':reviewPreviewHtml(file)}${file?`<div class="review-file-info"><strong>${escapeHtml(file.fileName||file.name||'Archivo registrado')}</strong>${file.mimeType?`<span>${escapeHtml(file.mimeType)}</span>`:''}${file.size?`<span>${escapeHtml(String(file.size))}</span>`:''}</div>`:''}`:'<div class="preview">Corrección de datos del perfil. Esta solicitud no tiene un archivo adjunto.</div>'}${row?`<section class="review-workflow"><h4>Seguimiento de corrección</h4><p>${correctionLabels[row.status]} · ${escapeHtml(correctionAge(row.date))}</p>${row.responsible?`<p>Responsable: ${escapeHtml(row.responsible)}</p>`:''}<p>${correctionNextActor(row)}</p><small>${row.doc?'Importa el archivo nuevo para enviarlo a revisión.':'Revisa los datos del expediente antes de resolver.'} No sincroniza los portales ni envía mensajes al cliente.</small>${workflow?`<div class="operational-actions">${step?`<button class="btn btn-secondary" onclick="reviewCorrectionAction('${step[0]}')">${step[1]}</button>`:''}${row.status!=='resolved'?'<button class="btn btn-secondary" onclick="reviewCorrectionAction(\'assign\')">Asignar responsable</button>':''}</div>`:''}</section>`:''}`}</div><div class="modal-actions">${!r.missing?`<button class="btn btn-secondary" onclick="openReviewCase('${r.doc?'historial':'perfil'}')">${r.doc?'Historial del expediente':'Ver datos del expediente'}</button>`:''}${reviewCanImport(r)?'<button class="btn btn-secondary" onclick="chooseReviewVersion()">Importar nueva versión local</button><input id="reviewVersionFile" type="file" accept="application/pdf,image/png,image/jpeg,image/webp,image/gif" hidden>':''}${act?((c.kind!=='provider'||(file?.status||r.doc?.status)!=='approved')?'<button class="btn btn-approve" onclick="reviewDocumentAction(\'approved\')">Aprobar documento</button>':'')+((c.kind!=='provider'||!['approved','rejected'].includes(file?.status||r.doc?.status))?'<button class="btn btn-danger" onclick="reviewDocumentAction(\'rejected\')">Rechazar documento</button>':''):''}<button class="btn btn-secondary" onclick="closeDocumentReview()">Cerrar</button></div>`);
  if(file?.evidenceId&&!r.missing)loadReviewEvidence(file,c);
  const el=$('#modal');el.classList.add('document-review-modal');if(c.kind==='provider')el.classList.add('review-provider');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','documentReviewTitle');el.setAttribute('tabindex','-1');el.focus?.({preventScroll:true});
}
// A deliberate file selection is the only new-version signal. No polling or
// inference from file names, timestamps, legacy statuses or portal metadata.
function reviewCanImport(r){return !!r&&!r.missing&&!!r.doc&&can('docs')&&can(reviewContext.kind==='patient'?'patientActions':'providerActions')&&(!r.files.length||reviewContext.attachmentIndex!==null);}
function reviewVersionStamp(c,target){return JSON.stringify([c.kind,c.entityId,c.docId,c.attachmentIndex,c.selectionRevision||0,session?.id||null,session?.email||null,session?.roles||null,target]);}
function chooseReviewVersion(){
  const c=reviewContext,r=resolveReviewContext(c);if(!reviewCanImport(r))return false;
  const input=$('#reviewVersionFile'),target=c.attachmentIndex===null?r.doc:r.file,stamp=reviewVersionStamp(c,target),actor=session;
  input.value='';input.onchange=()=>{
    const file=input.files?.[0];if(!file)return;
    if(!window.confirm('¿Importar este archivo como nueva versión en este navegador? Quedará pendiente de revisión. No se sincroniza con los portales ni con un servidor.'))return;
    if(!['application/pdf','image/png','image/jpeg','image/webp','image/gif'].includes(file.type)||file.size<=0||file.size>524288){toast('Usa un PDF o imagen de hasta 512 KB.');return;}
    const reader=new FileReader();
    reader.onerror=()=>toast('No se pudo leer el archivo. No se modificó el documento.');
    reader.onload=()=>{if(session!==actor)return;try{const version=window.PulzzoDemoBridge.localDocumentVersion(file,reader.result);importReviewVersion(c,stamp,version);}catch(error){toast(error.message);}};
    reader.readAsDataURL(file);
  };input.click();return true;
}
function importReviewVersion(context,stamp,version){
  const r=resolveReviewContext(context);
  if(reviewContext!==context||!reviewCanImport(r))return false;
  const target=context.attachmentIndex===null?r.doc:r.file;
  if(reviewVersionStamp(context,target)!==stamp)return false;
  // Revalidate at the mutation boundary; metadata-only payloads cannot advance it.
  version=window.PulzzoDemoBridge.localDocumentVersion({name:version?.fileName,type:version?.mimeType,size:version?.size},version?.dataUrl);
  const previousVersions=Array.isArray(target.versions)?target.versions:[];
  if(target.dataUrl===version.dataUrl||previousVersions.some(v=>v.dataUrl===version.dataUrl)){toast('Esta versión ya fue registrada.');return false;}
  const backup=JSON.stringify(db),baseline=operationalAuditBaseline,at=new Date().toISOString();
  const previous={...target};delete previous.versions;
  const next={...target,...version,versions:[...previousVersions,previous],uploadedAt:at,uploadedBy:session.email};
  for(const key of ['reviewedAt','reviewedBy','approvedAt','approvedBy','rejectionReason','correctionReason','correctionRequestedAt','simulatedPreview','previewUrl','url','fileUrl'])delete next[key];
  if(context.attachmentIndex===null){const docs=context.kind==='patient'?r.record.documents:r.record.files;docs[docs.indexOf(r.doc)]=next;}
  else{r.doc.files[context.attachmentIndex]=next;refreshDocumentGroupStatus(r.doc);delete r.doc.reviewedAt;delete r.doc.reviewedBy;}
  const correction=(db.corrections||[]).find(c=>c.kind===context.kind&&c.entityId===context.entityId&&c.docId===context.docId);
  if(correction){
    const previous=correction.status;correction.status='in_review';correction.updatedAt=at;correction.updatedBy=session.email;correction.in_reviewAt=at;correction.in_reviewBy=session.email;
    if(!Array.isArray(correction.history))correction.history=[];
    correction.history.push({...staffActor(),at,user:session.email,action:'new_file_imported',previous,next:'in_review',fileName:next.fileName,attachmentIndex:context.attachmentIndex});
  }
  try{addEntityEvent(r.record,'Nueva versión local pendiente de revisión',next.fileName);}catch(error){db=JSON.parse(backup);operationalAuditBaseline=baseline;closeDocumentReview();toast('No se pudo guardar la nueva versión. Libera espacio local y vuelve a intentarlo.');return false;}
  context.documentRef=context.attachmentIndex===null?next:r.doc;if(context.attachmentIndex!==null)context.attachmentRef=next;
  render();renderDocumentReview();toast('Nueva versión local pendiente de revisión.');return true;
}
function openReviewCase(tab){
  const c=reviewContext,r=resolveReviewContext(c);if(!c||!r||r.missing)return false;
  const origin=c.origin;closeDocumentReview();
  if(c.kind==='patient'){setView('patients');selectedPatientId=c.entityId;patientRequestMode='detail';patientTab=tab==='historial'?'historial':'datos';}
  else{selectedProviderId=c.entityId;providerTab=tab==='historial'?'historial':'resumen';providerOriginView=providerViewFor(r.record);setView(providerOriginView,{providerDetail:true});}
  if(['documents','corrections'].includes(origin.view))operationalReturnContext={view:origin.view,focus:origin.view+'Search',kind:c.kind,ref:c.entityId};
  render();return true;
}
function selectReviewAttachment(index){if(!reviewContext)return;const r=resolveReviewContext({...reviewContext,attachmentIndex:index,attachmentRef:undefined});if(!r||r.missing)return;reviewContext.selectionRevision=(reviewContext.selectionRevision||0)+1;reviewContext.attachmentIndex=index;reviewContext.attachmentRef=r.doc.files[index];renderDocumentReview();}
function reviewDocumentAction(action){
  const c=reviewContext,r=resolveReviewContext(c);if(!reviewCanAct(r)||!['approved','rejected','correction_required'].includes(action))return false;
  if(action==='approved'){
    if(c.kind==='patient'){if(c.attachmentIndex!==null)backofficePatientDocFileAction(c.entityId,c.docId,c.attachmentIndex,'approved');else backofficePatientDocAction(c.entityId,c.docId,'approved');}
    else docAction(c.kind,c.entityId,c.docId,'approved');
    reviewRestoreOrigin();render();renderDocumentReview();return true;
  }
  reviewNested=true;
  openDocumentRejectModal({kind:c.kind,ownerId:c.entityId,docId:c.docId,fileIndex:c.attachmentIndex,preset:action==='correction_required'?'para_corregir':''});
  return true;
}
function renderDocumentRejectModalHtml(kind,preset){
  const commentLabel=kind==='provider'?'Comentario':'Comentario para el paciente';
  const selected=v=>preset===v?' selected':'';
  const required=preset==='para_corregir';
  const hint=required?'Obligatorio para «Para corregir». Máximo 200 caracteres.':'Opcional si el motivo es «No válido». Máximo 200 caracteres.';
  return `<div class="modal-head"><div><h3>Rechazar documento</h3><p>Elige un motivo. «Para corregir» permite que se vuelva a subir el archivo; «No válido» es un rechazo definitivo.</p></div><button class="x" onclick="closeModal()" aria-label="Cerrar">×</button></div><div class="modal-body"><div class="field"><label for="modalRejectReasonType">Motivo</label><select id="modalRejectReasonType" required onchange="updateDocumentRejectCommentRequirement()"><option value="">Selecciona un motivo</option><option value="para_corregir"${selected('para_corregir')}>Para corregir</option><option value="no_valido"${selected('no_valido')}>No válido</option></select></div><div class="field"><label for="modalRejectMessage">${commentLabel}</label><textarea id="modalRejectMessage" maxlength="200" rows="3" ${required?'required':''} oninput="updateDocumentRejectCommentRequirement()"></textarea><small id="modalRejectHint">${hint}</small></div></div><div class="modal-actions"><button class="btn btn-secondary" type="button" onclick="closeModal()">Cancelar</button><button class="btn btn-danger" type="button" onclick="saveDocumentRejectModal()">Rechazar documento</button></div>`;
}
function updateDocumentRejectCommentRequirement(){
  const type=($('#modalRejectReasonType')||{}).value||'';
  const hint=$('#modalRejectHint');
  const area=$('#modalRejectMessage');
  if(area&&String(area.value||'').length>200)area.value=String(area.value).slice(0,200);
  if(hint)hint.textContent=type==='para_corregir'?'Obligatorio para «Para corregir». Máximo 200 caracteres.':'Opcional si el motivo es «No válido». Máximo 200 caracteres.';
}
function getDocumentRejectModalValues(){
  const reasonType=(($('#modalRejectReasonType')||{}).value||'').trim();
  const message=String(($('#modalRejectMessage')||{}).value||'').trim().slice(0,200);
  if(reasonType!=='para_corregir'&&reasonType!=='no_valido'){toast('Selecciona un motivo');return null;}
  if(reasonType==='para_corregir'&&!message){toast('Escribe el comentario para el paciente');return null;}
  return {reasonType,message};
}
function openDocumentRejectModal(ctx={}){
  const c=ctx||{};
  documentRejectContext={kind:c.kind,ownerId:c.ownerId,docId:c.docId,fileIndex:c.fileIndex??null};
  modal(renderDocumentRejectModalHtml(documentRejectContext.kind,c.preset||''));
  updateDocumentRejectCommentRequirement();
}
function saveDocumentRejectModal(){
  const ctx=documentRejectContext||{};
  const values=getDocumentRejectModalValues();
  if(!values)return false;
  const status=values.reasonType==='para_corregir'?'correction_required':'rejected';
  const reasonType=values.reasonType==='para_corregir'?'Para corregir':'No válido';
  const kind=ctx.kind,ownerId=ctx.ownerId,docId=ctx.docId,fileIndex=ctx.fileIndex;
  let ok=false;
  if(kind==='patient'){
    if(fileIndex!==null&&fileIndex!==undefined)ok=backofficePatientDocFileAction(ownerId,docId,fileIndex,status,values.message,reasonType)!==false;
    else ok=backofficePatientDocAction(ownerId,docId,status,values.message,reasonType)!==false;
  }else ok=docAction(kind,ownerId,docId,status,values.message,reasonType)!==false;
  if(ok)closeModal();
  return ok;
}
function saveReviewCorrection(){const c=reviewContext,r=resolveReviewContext(c),reason=$('#reviewCorrectionReason').value.trim();if(!reviewCanAct(r))return false;if(!reason){toast('Escribe el motivo de corrección');return false;}if(c.kind==='patient')backofficePatientDocFileAction(c.entityId,c.docId,c.attachmentIndex,'correction_required',reason);else docAction(c.kind,c.entityId,c.docId,'correction_required',reason);closeModal();return true;}
function reviewCorrectionAction(action){const row=reviewCorrectionRow();if(!row||!correctionCanEdit(row))return false;if(action==='assign'){reviewNested=true;openCorrectionAssignment(row);return true;}const ok=changeCorrection(row,action);if(ok){reviewRestoreOrigin();render();renderDocumentReview();}return ok;}
// Escape cancels a nested prompt before dismissing its parent. Tab stays in the dialog.
document.addEventListener('keydown',modalKeydown);

function viewDoc(name){modal(`<div class="modal-head"><div><h3>Documento simulado</h3><p>${escapeHtml(String(name||'Documento'))}</p></div><button class="x" onclick="closeModal()">×</button></div><div class="modal-body"><div class="preview" style="min-height:220px;display:grid;place-items:center;text-align:center">Vista previa simulada<br>No contiene documentos reales.</div></div><div class="modal-actions"><button class="btn btn-secondary" onclick="downloadSimulatedDoc('${escapeProcedureValue(String(name||'documento_demo.txt'))}')">Descargar documento</button><button class="btn btn-secondary" onclick="closeModal()">Cerrar</button></div>`)}
function downloadSimulatedDoc(name){
  const safeName=String(name||'documento_demo.txt').replace(/[\/:*?"<>|]+/g,'_');
  const blob=new Blob([`Documento simulado Pulzzo\n${safeName}\nNo contiene documentos reales.`],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=safeName.replace(/\.pdf$/i,'.txt')||'documento_demo.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function docAction(kind,ownerId,docId,status,reason='',reasonType=''){
  if(reviewContext&&!reviewTargetValid(kind,ownerId,docId,reviewContext.attachmentIndex))return false;
  if(!requireCapability(kind==='patient'?'patientActions':'providerActions')||!requireCapability('docs'))return false;
  const ent=correctionRecord(kind,ownerId),d=(kind==='patient'?ent?.documents:ent?.files)?.find(x=>x.id===docId);if(!d)return false;
  const index=reviewContext?.attachmentIndex;
  const target=index!==null&&index!==undefined?ensurePatientDocumentFiles(d)[index]:d;if(!target)return false;
  const before=documentReviewSnapshot(d,target!==d?target:undefined);
  applyDocumentDecisionFields(target,status,reason,reasonType);
  target.reviewedBy=session.email;target.reviewedAt=now();
  if(target!==d){refreshDocumentGroupStatus(d);d.reviewedBy=session.email;d.reviewedAt=now();}
  const after=documentReviewSnapshot(d,target!==d?target:undefined);
  addEntityEvent(ent,`${target.type||target.fileName||d.type}: ${documentDecisionLabel(status)}`,target.rejectionReason||target.correctionReason||'',before,after);persist();render();toast(`${d.type}: ${documentDecisionLabel(status)}`);return true;
}
function openDocReject(kind,ownerId,docId){openDocumentRejectModal({kind,ownerId,docId,fileIndex:reviewContext&&reviewContext.kind===kind&&reviewContext.entityId===ownerId&&reviewContext.docId===docId?reviewContext.attachmentIndex:null});}
function providerApprove(id){
  if(!requireCapability('providerActions'))return false;
  const original=db.providers.find(x=>x.id===id),p=original?JSON.parse(JSON.stringify(original)):null;if(!p||p.status==='aprobado'&&providerIsApproved(p))return false;
  if(!providerIsApproved(p))p.onboarding={approved:true,approvedAt:new Date().toISOString(),source:'backoffice_approval'};
  p.status='aprobado';if(!commitOperationalRecord(original,p,'Perfil aprobado'))return false;render();toast('Perfil aprobado');return true;
}
function providerReject(id){
  if(!requireCapability('providerActions'))return false;
  const original=db.providers.find(x=>x.id===id),p=original?JSON.parse(JSON.stringify(original)):null;if(!p||p.status==='rechazado')return false;
  p.status='rechazado';if(!commitOperationalRecord(original,p,'Perfil rechazado'))return false;render();toast('Perfil rechazado');return true;
}
function providerFiscal(id,ok){
  if(!requireCapability('providerActions')||!requireCapability('docs'))return false;
  const original=db.providers.find(x=>x.id===id),p=original?JSON.parse(JSON.stringify(original)):null;if(!p||typeof ok!=='boolean')return false;
  const docs=(p.files||[]).filter(d=>['csf','bank_cover'].includes(providerDocumentType(d))),status=ok?'approved':'rejected';
  if(!docs.length){toast('No hay documentos fiscales o bancarios registrados para revisar.');return false;}
  if(docs.every(d=>d.status===status))return false;
  docs.forEach(d=>{d.status=status;d.reviewedBy=session.email;d.reviewedAt=new Date().toISOString();if(ok){delete d.rejectionReason;delete d.correctionReason;}else d.rejectionReason='Documento fiscal o bancario requiere corrección';});
  p.status=ok?'perfil_en_revision':'correccion_requerida';
  const types=[...new Set(docs.map(providerDocumentType))].map(type=>type==='csf'?'CSF':'Carátula bancaria').join(' y ');
  if(!commitOperationalRecord(original,p,ok?'Documentos fiscales/bancarios aprobados':'Documentos fiscales/bancarios rechazados',types))return false;render();toast(ok?'Documentos registrados aprobados':'Documentos registrados rechazados');return true;
}
function providerSimple(id,action){
  if(!requireCapability('providerActions'))return false;
  const original=db.providers.find(x=>x.id===id),p=original?JSON.parse(JSON.stringify(original)):null,key=({contact:'contact',careData:'careData','Contacto validado':'contact','Datos de atención completos':'careData'})[action];
  if(!p||!key)return false;
  if(p.operationalReviews?.[key]){toast('La revisión manual ya está registrada.');return false;}
  if(!p.operationalReviews)p.operationalReviews={};
  p.operationalReviews[key]={status:'reviewed_manually',reviewedAt:new Date().toISOString(),reviewedBy:session.email,reviewedById:staffActor().actorId};
  const label=key==='contact'?'Revisión manual de contacto registrada':'Revisión manual de datos de atención registrada';
  if(!commitOperationalRecord(original,p,label,'Registro operativo; no acredita validación externa ni integridad de los datos.'))return false;render();toast(label);return true;
}
function addProc(id){
  if(!requireCapability('providerActions'))return false;const p=db.providers.find(x=>x.id===id);const name='Procedimiento demo '+(p.procedures.length+1);p.procedures.push(name);addEntityEvent(p,'Procedimiento agregado',name);persist();render()}
function removeProc(id,name){
  if(!requireCapability('providerActions'))return false;const p=db.providers.find(x=>x.id===id);p.procedures=p.procedures.filter(x=>x!==name);addEntityEvent(p,'Procedimiento eliminado',name);persist();render()}

document.addEventListener('click',function(e){
  const btn=e.target.closest&&e.target.closest('button.patient-profile-view-btn[data-patient-key]');
  if(!btn)return;
  e.preventDefault();
  e.stopPropagation();
  openPatientProfileFromButton(btn);
});

// Portal projections are detached, explicit-ID, allowlisted views of this ledger.
// Account bindings and legacy identity reconciliation live outside accepted offers.
function staffBridgeImport(accountId,applicationId){
  servicingOfficeRequire('riskActions');servicingOfficeAssertCurrent();
  const transport=window.PulzzoDemoServicing,bridge=window.PulzzoDemoBridge;
  if(!transport||!bridge)throw Error('El traspaso local no está disponible.');
  const envelope=transport.receive(localStorage,'patient_handoff',accountId,applicationId),handoff=envelope.payload;
  if(handoff.patientAccountId!==accountId||handoff.sourceApplicationId!==applicationId)throw Error('Identidad del traspaso inválida.');
  const existing=db.patients.find(p=>p.id===handoff.id),previous=existing?.demoBridge?.handoffEnvelope;
  if(previous&&(envelope.revision<previous.revision||envelope.revision===previous.revision&&envelope.fingerprint!==previous.fingerprint))throw Error('El traspaso es antiguo o cambió sin revisión.');
  if(previous?.fingerprint===envelope.fingerprint)return servicingOfficeCopy(existing);
  if(!existing){
    const fields=['applicationId','sourceApplicationId','applicationCreatedAt','applicationSubmittedAt','applicationStatus','stage','requestedAmount','selectedTerm','termMonths','procedureCost','procedure','procedures','specialties','procedureCosts','doctorName','doctorWhatsApp','doctorSource','forWhom','geoDone','geolocation','identityDone','identity','incomeDone','documentsDone','documentMetadataOnly','creditAuthConfirmed','creditAuth','referencesSaved','offerReady','offerAccepted','offerRejected','contractSigned','procedureProviderAssignments','procedureProviderContacts'];
    if(!staffChangesOnly({},handoff.application||{},fields)||handoff.application?.applicationStatus!=='en_evaluacion'||handoff.application?.offerAccepted||handoff.application?.contractSigned)throw Error('El caso inicial contiene acciones financieras o un estado no permitido.');
  }
  const candidate=servicingOfficeCopy(db),record=bridge.importHandoff(candidate,handoff);
  record.demoBridge.handoffEnvelope=envelope;
  const old=db,baseline=operationalAuditBaseline,version=dispersionLedgerStorageVersion;
  try{servicingOfficeAssertCurrent();db=candidate;addEntityEvent(record,'Traspaso del paciente importado','Cuenta y solicitud verificadas en el buzón demo');return servicingOfficeCopy(record);}
  catch(error){db=old;operationalAuditBaseline=baseline;dispersionLedgerStorageVersion=version;throw error;}
}
function staffBridgeFacade(){return {
  getDatabase:servicingOfficeDatabase,
  getSelected:()=>{servicingOfficeRequire('viewPatients');return servicingOfficeCopy(db.patients.find(p=>p.id===selectedPatientId)||null);},
  save:()=>{throw Error('Usa el traspaso verificado; no se aceptan escrituras arbitrarias del expediente.');},
  importHandoff:staffBridgeImport,canImport:()=>can('riskActions'),refresh:()=>render(),
  select:id=>{if(!staffCanView('patients'))return false;setView('patients');openPatientRequestDetail(id);return true;}
};}
function servicingOfficeDatabase(){
  const patients=can('viewPatients'),providers=can('viewProviders');
  if(patients&&providers)return servicingOfficeCopy(db);
  return servicingOfficeCopy({patients:patients?db.patients:[],providers:providers?db.providers:[],__version:db.__version,__staffProjection:true});
}
function servicingOfficeCopy(value){return JSON.parse(JSON.stringify(value));}
function servicingOfficeText(value){return typeof value==='string'?value:typeof value==='number'&&Number.isFinite(value)?String(value):'';}
function servicingOfficeId(value){return servicingOfficeText(value).trim();}
function servicingOfficeDate(value){const text=servicingOfficeText(value).slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(text))return '';const date=new Date(text+'T12:00:00Z');return !isNaN(date)&&date.toISOString().slice(0,10)===text?text:'';}
function servicingOfficeAuditEntries(before,after){
  const entries=[],digest=value=>window.PulzzoDemoServicing.digestText(window.PulzzoDemoServicing.fingerprint(value??null));
  const record=(kind,old,next,field,action)=>{
    const previous=old[field]??null,current=next[field]??null;if(JSON.stringify(previous)===JSON.stringify(current))return;
    const review=field==='demoProfileReview',oldValues=previous?.candidateSnapshot||previous?.snapshot||{},newValues=current?.candidateSnapshot||current?.snapshot||{};
    const changed=review?Object.keys({...oldValues,...newValues}).filter(key=>oldValues[key]!==newValues[key]):[field];
    entries.push({...staffActor(),id:'SERVICING-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),at:new Date().toISOString(),actor:session.email,role:session.label,roles:[...(session.roles||[])],entityKind:kind,entityId:next.id,action,previousVersion:Number(previous?.version||0),newVersion:Number(current?.version||(current?1:0)),requestId:review?current?.request?.requestId||previous?.request?.requestId||'':'',changedFieldIds:review&&current?.status==='requested'?(current.request?.allowedFields||[]):changed,beforeFingerprint:digest(previous),afterFingerprint:digest(current),before:servicingOfficeCopy(previous),after:servicingOfficeCopy(current)});
  };
  after.patients.forEach((next,i)=>{record('patient',before.patients[i],next,'patientAccountId','patient_account_reconciled');record('patient',before.patients[i],next,'demoServicingIdentity','payout_identity_reconciled');});
  after.providers.forEach((next,i)=>{record('provider',before.providers[i],next,'doctorAccountId','doctor_account_bound');record('provider',before.providers[i],next,'demoProfileReview',({review:'doctor_profile_imported',requested:'doctor_correction_requested',re_review:'doctor_correction_received',approved:'doctor_correction_approved'})[next.demoProfileReview?.status]||'doctor_review_updated');});
  return entries;
}
function servicingOfficeRequire(cap){if(!can(cap))throw Error('Tu rol no permite esta acción del portal demo.');}
function servicingOfficeAssertCurrent(){
  if(!staffCurrentSession())throw Error('La sesión de personal cambió o ya no está activa. Inicia sesión nuevamente.');
  if(localStorage.getItem(DEMO_STORAGE_KEY)!==dispersionLedgerStorageVersion)throw Error('Los datos cambiaron en otra pestaña. Recarga antes de continuar.');
  return true;
}
function servicingOfficeRecord(id){
  servicingOfficeRequire('viewPatients');
  const matches=(db.patients||[]).filter(p=>servicingOfficeId(p.id)===servicingOfficeId(id));
  if(matches.length!==1)throw Error('Selecciona un expediente con un ID único.');
  return matches[0];
}
function servicingOfficeProvider(id){
  servicingOfficeRequire('viewProviders');
  const matches=(db.providers||[]).filter(p=>servicingOfficeId(p.id)===servicingOfficeId(id));
  if(matches.length!==1)throw Error('Selecciona un proveedor con un ID único.');
  return matches[0];
}
function servicingOfficeAccount(kind,id){
  id=servicingOfficeId(id);
  const registry=JSON.parse(localStorage.getItem('pulzzo_demo_accounts_v1')||'{}');
  if(!id||!registry||typeof registry!=='object'||!registry[kind]||!Object.prototype.hasOwnProperty.call(registry[kind],id)||!registry[kind][id]||typeof registry[kind][id]!=='object')throw Error('Selecciona una cuenta de prueba registrada mediante su ID.');
  return id;
}
function servicingPatientAccountId(p){
  const ids=[p.patientAccountId,p.patient?.accountId,p.application?.patientAccountId,p.demoBridge?.patientAccountId].map(servicingOfficeId).filter(Boolean);
  if(new Set(ids).size>1)throw Error('El expediente contiene identidades de paciente incompatibles. Revisa el vínculo antes de exportar.');
  return ids[0]||'';
}
function servicingOfficeSave(candidateDb){
  servicingOfficeAssertCurrent();
  if(!candidateDb||!Array.isArray(candidateDb.patients)||!Array.isArray(candidateDb.providers))throw Error('No hay un cambio de portal válido para guardar.');
  const before=servicingOfficeCopy(db);
  if(candidateDb.__staffProjection){
    if(Object.keys(candidateDb).some(key=>!['patients','providers','__version','__staffProjection'].includes(key)))throw Error('La proyección contiene cambios no permitidos.');
    if(!can('viewPatients')&&candidateDb.patients.length||!can('viewProviders')&&candidateDb.providers.length)throw Error('No puedes modificar expedientes fuera de tu alcance.');
    candidateDb={...before,patients:can('viewPatients')?candidateDb.patients:before.patients,providers:can('viewProviders')?candidateDb.providers:before.providers};
  }
  const candidate=servicingOfficeCopy(candidateDb);
  const strip=(state)=>{const value=servicingOfficeCopy(state);for(const p of value.patients||[]){delete p.patientAccountId;delete p.demoServicingIdentity;delete p.code;}for(const p of value.providers||[]){delete p.doctorAccountId;delete p.demoProfileReview;}return value;};
  if(JSON.stringify(strip(candidate))!==JSON.stringify(strip(before)))throw Error('El portal solo puede guardar vínculos y revisiones demo; no modifica términos ni movimientos financieros.');
  const folioSource=servicingOfficeCopy(before);
  candidate.patients.forEach((p,i)=>{
    if(p.code!==before.patients[i].code){
      servicingOfficeRequire('riskActions');
      if(p.id!==before.patients[i].id||before.patients[i].code||!/^APP-CRM-/.test(p.id)||p.code!==window.PulzzoDemoServicing.nextCreditFolio(folioSource))throw Error('Solo se permite asignar un folio nuevo y único al mismo crédito.');
      folioSource.patients[i].code=p.code;
    }

    if(p.patientAccountId!==before.patients[i].patientAccountId){servicingOfficeRequire('riskActions');const account=servicingOfficeAccount('patient',p.patientAccountId),existing=servicingPatientAccountId(before.patients[i]);if(existing&&existing!==account||servicingPatientAccountId(p)!==account)throw Error('El expediente ya pertenece a otra cuenta de paciente.');}
    if(JSON.stringify(p.demoServicingIdentity)!==JSON.stringify(before.patients[i].demoServicingIdentity))servicingOfficeRequire('providerActions');
  });
  if(JSON.stringify(candidate.providers)!==JSON.stringify(before.providers))servicingOfficeRequire('providerActions');
  candidate.providers.forEach((p,i)=>{if(p.doctorAccountId!==before.providers[i].doctorAccountId){const account=servicingOfficeAccount('doctor',p.doctorAccountId);if(before.providers[i].doctorAccountId&&before.providers[i].doctorAccountId!==account||candidate.providers.filter(row=>servicingOfficeId(row.doctorAccountId)===account).length!==1)throw Error('La cuenta de doctor tiene otro vínculo de proveedor.');}});
  if(JSON.stringify(candidate)===JSON.stringify(before))return true;
  if(before.demoServicingAudit!==undefined&&!Array.isArray(before.demoServicingAudit))throw Error('El historial del portal no es válido. No se sobrescribió.');
  candidate.demoServicingAudit=[...(before.demoServicingAudit||[]),...servicingOfficeAuditEntries(before,candidate)];
  candidate.patients.forEach((p,i)=>{if(p.code!==before.patients[i].code)candidate.demoServicingAudit.push({at:new Date().toISOString(),action:'Folio de presentación asignado',creditId:p.id,folio:p.code,actor:session?.email||session?.name||''});});
  const previousDb=db,baseline=operationalAuditBaseline,version=dispersionLedgerStorageVersion;
  try{
    db=candidate;persist();
    // Keep the live root and existing record references valid for open office controls.
    for(const kind of ['patients','providers'])candidate[kind]=candidate[kind].map(item=>{const original=previousDb[kind].find(p=>p.id===item.id);if(!original)return item;Object.keys(original).forEach(key=>delete original[key]);Object.assign(original,item);return original;});
    Object.keys(previousDb).forEach(key=>delete previousDb[key]);Object.assign(previousDb,candidate);db=previousDb;
    return true;
  }catch(error){db=previousDb;operationalAuditBaseline=baseline;dispersionLedgerStorageVersion=version;throw Error('No se pudo guardar el cambio. El expediente conserva su estado anterior.');}
}
function servicingBindDoctorAccount(providerId,doctorAccountId){
  servicingOfficeRequire('providerActions');servicingOfficeAssertCurrent();
  const provider=servicingOfficeProvider(providerId),account=servicingOfficeAccount('doctor',doctorAccountId);
  if((db.providers||[]).some(p=>p!==provider&&servicingOfficeId(p.doctorAccountId)===account))throw Error('La cuenta ya está vinculada a otro proveedor. No se reasignó.');
  if(provider.doctorAccountId&&servicingOfficeId(provider.doctorAccountId)!==account)throw Error('El proveedor ya tiene otra cuenta vinculada. Revisa esa identidad antes de cambiarla.');
  const candidate=servicingOfficeCopy(db);candidate.providers.find(p=>p.id===provider.id).doctorAccountId=account;
  return servicingOfficeSave(candidate);
}
function servicingReconcilePatientAccount(recordId,patientAccountId){
  servicingOfficeRequire('riskActions');servicingOfficeAssertCurrent();
  const record=servicingOfficeRecord(recordId),account=servicingOfficeAccount('patient',patientAccountId),existing=servicingPatientAccountId(record);
  if(existing&&existing!==account)throw Error('El expediente ya pertenece a otra cuenta de paciente. No se reasignó.');
  const source=servicingOfficeId(record.demoBridge?.sourceApplicationId||record.sourceApplicationId||record.application?.sourceApplicationId);
  if(source&&(db.patients||[]).some(p=>p!==record&&servicingOfficeId(p.demoBridge?.sourceApplicationId||p.sourceApplicationId||p.application?.sourceApplicationId)===source&&servicingPatientAccountId(p)&&servicingPatientAccountId(p)!==account))throw Error('La solicitud de origen ya está vinculada a otra cuenta.');
  const candidate=servicingOfficeCopy(db);candidate.patients.find(p=>p.id===record.id).patientAccountId=account;
  return servicingOfficeSave(candidate);
}
function servicingPatientProjection(record){
  servicingOfficeRequire('riskActions');servicingOfficeAssertCurrent();
  const original=servicingOfficeRecord(record?.id||record),p=servicingOfficeCopy(original),patientAccountId=servicingPatientAccountId(p);
  if(!patientAccountId)throw Error('Concilia primero el ID de cuenta de este paciente.');
  const sourceIds=[p.demoBridge?.sourceApplicationId,p.sourceApplicationId,p.application?.sourceApplicationId].map(servicingOfficeId).filter(Boolean);
  if(new Set(sourceIds).size>1)throw Error('La solicitud tiene identificadores de origen incompatibles.');
  const terms=dispersionTerms(p),seen=new Set();
  const built=dispersionBuildSchedule(p).filter(row=>{const id=String(row.id);if(seen.has(id))return false;seen.add(id);return true;});
  // Use the very same pending/settlement rules as Cartera, with no separate engine.
  const pending=row=>dispersionExtensionIsClosedRow(row)?0:Math.max(dispersionNumber(row.pendingAmount,dispersionNumber(row.totalPayment,0)-dispersionNumber(row.paidAmount,0)),0);
  const date=row=>servicingOfficeText(row.currentDueDate||row.dueDate).slice(0,10);
  const today=dispersionBusinessDateMX(),settled=dispersionIsCreditLiquidated(p)||(built.length>0&&built.every(row=>pending(row)<=0));
  const next=built.filter(row=>pending(row)>0&&date(row)).sort((a,b)=>date(a).localeCompare(date(b)))[0];
  const numberKeys=['number','capital','interest','interestIva','moratory','moratoryIva','commission','totalPayment','paidAmount','pendingAmount','capitalPending','dpd','extensionDays','disbursementSchedulePolicyVersion','finalInstallmentAdjustment'];
  const textKeys=['id','type','originalDueDate','currentDueDate','dueDate','paymentFrequency','status','extensionStatus','extendedDueDate','accrualStartDate'];
  const rows=built.map(row=>{const safe={};for(const key of numberKeys)if(typeof row[key]==='number'&&Number.isFinite(row[key]))safe[key]=row[key];for(const key of textKeys)if(typeof row[key]==='string')safe[key]=row[key];safe.pendingAmount=pending(row);return safe;});
  const upfront=terms.openingFeeMode==='upfront';
  return {creditFolio:/^APP-PUL-\d+$/.test(p.code||p.id)?(p.code||p.id):'',creditId:servicingOfficeId(p.id),sourceApplicationId:sourceIds[0]||servicingOfficeId(p.application?.applicationId||p.id),patientAccountId,offerFingerprintDigest:window.PulzzoDemoServicing.digestText(window.PulzzoDemoBridge.fingerprint(original.offer)),calculatedAt:new Date().toISOString(),demoCutDate:dispersionDemoCut(),summary:{outstanding:settled?0:roundToCents(dispersionActiveCapitalRowsForSettlement(built).reduce((sum,row)=>sum+dispersionCapitalPendingForSettlement(row),0)),overdue:roundToCents(built.filter(row=>date(row)&&date(row)<today).reduce((sum,row)=>sum+pending(row),0)),settled,nextDueDate:next?date(next):'',nextPaymentAmount:next?pending(next):0,currency:'MXN',calendarStatus:!dispersionContractSigned(p)?'blocked':terms.dispersionDate?'active':'preliminary',openingFee:{mode:terms.openingFeeMode||'upfront',due:upfront?terms.openingFeeAmount:0,paid:upfront?dispersionUpfrontOpeningFeePaidAmount(p,terms.openingFeeAmount):0,pending:dispersionUpfrontOpeningFeePending(p,terms)}},rows,initialPayments:{required:terms.initialCount,covered:dispersionInitialCovered(built),pendingAmount:roundToCents(built.filter(row=>row.type==='Pago inicial requerido').reduce((sum,row)=>sum+pending(row),0))}};
}
function servicingPayoutSourceSignature(row){return JSON.stringify(['id','payoutId','procedureId','providerId','provider','concept','amount'].map(key=>[key,row[key]??null]));}
function servicingProcedureSourceSignature(row){return JSON.stringify(typeof row==='string'?row:['id','procedureId','providerId','doctorId','procedure','procedureName','name','provider','providerName','cost','approvedCost','selected'].map(key=>[key,row?.[key]??null]));}
function servicingIdentitySources(record){
  const p=servicingOfficeCopy(record),a=p.application||{},o=p.offer||{},sidecar=p.demoServicingIdentity||{};
  let procedureSource,rawProcedures;
  if(Array.isArray(o.financedProcedures)&&o.financedProcedures.length){procedureSource='offer';rawProcedures=o.financedProcedures;}
  else if(Array.isArray(a.procedureProviders)&&a.procedureProviders.length){procedureSource='application';rawProcedures=a.procedureProviders;}
  else if(Array.isArray(a.procedures)&&a.procedures.length){procedureSource='names';rawProcedures=a.procedures;}
  else {procedureSource='single';rawProcedures=a.procedure?[a.procedure]:[];}
  const procedures=rawProcedures.map((raw,index)=>{
    const row=typeof raw==='object'&&raw?raw:{procedure:servicingOfficeText(raw)},signature=servicingProcedureSourceSignature(raw);
    const mapped=(Array.isArray(sidecar.procedures)?sidecar.procedures:[]).find(item=>item.sourceKind===procedureSource&&item.sourceIndex===index&&item.sourceSignature===signature);
    const link=procedureSource!=='offer'?providerProcedureLinks(p).find(item=>item.index===index):null;
    const directId=servicingOfficeId(row.procedureId||row.id),directProvider=servicingOfficeId(row.providerId||row.doctorId||link?.providerId);
    return {procedureId:directId||mapped?.procedureId||`${p.id}:procedure:${procedureSource}:${index+1}`,procedureName:servicingOfficeText(row.procedureName||row.procedure||row.name),providerId:directProvider||mapped?.providerId||'',resolved:!!(directId||mapped)&&!!(directProvider||mapped?.providerId),sourceKind:procedureSource,sourceIndex:index,sourceSignature:signature,selected:row.selected!==false,procedureDate:servicingOfficeDate(row.procedureDate||a.procedureDate||a.desiredDate)};
  }).filter(row=>row.selected);
  const payoutSource=Array.isArray(a.providerDispersions)&&a.providerDispersions.length?'application':Array.isArray(o.providerDispersions)&&o.providerDispersions.length?'offer':'generated';
  const terms=dispersionTerms(p),canRelease=dispersionReadyForRelease(p);
  // Procedure costs and whole-credit fallbacks are not evidence of an allocated provider payout.
  const payouts=(payoutSource==='generated'?[]:dispersionProviderPayments(p,terms,canRelease)).map((row,index)=>{
    const signature=servicingPayoutSourceSignature(row),mapped=(Array.isArray(sidecar.payouts)?sidecar.payouts:[]).find(item=>item.sourceKind===payoutSource&&item.sourceIndex===index&&item.sourceSignature===signature);
    const payoutId=servicingOfficeId(row.payoutId)||mapped?.payoutId||`${p.id}:payout:${payoutSource}:${index+1}`;
    const procedureId=servicingOfficeId(row.procedureId)||mapped?.procedureId||'',providerId=servicingOfficeId(row.providerId)||mapped?.providerId||'';
    return {payoutId,procedureId,providerId,concept:servicingOfficeText(row.concept),amount:row.amount,amountValidation:row.amountValidation,status:servicingOfficeText(row.status),paidAt:servicingOfficeText(row.dispersionDate),reference:servicingOfficeText(row.reference),resolved:!!payoutId&&!!procedureId&&!!providerId,sourceKind:payoutSource,sourceIndex:index,sourceSignature:signature};
  });
  return {procedures,payouts};
}
function servicingIdentityCandidates(recordId){
  servicingOfficeRequire('providerActions');servicingOfficeAssertCurrent();
  const sources=servicingIdentitySources(servicingOfficeRecord(recordId));
  return {procedures:sources.procedures.map(({procedureId,procedureName,providerId,resolved})=>({procedureId,procedureName,providerId,resolved})),payouts:sources.payouts.map(({payoutId,procedureId,providerId,concept,amount,resolved})=>({payoutId,procedureId,providerId,concept,amount,resolved}))};
}
function servicingReconcileProcedureIdentity(recordId,procedureId,providerId){
  servicingOfficeRequire('providerActions');servicingOfficeAssertCurrent();
  const record=servicingOfficeRecord(recordId),provider=servicingOfficeProvider(providerId),sources=servicingIdentitySources(record);
  const matches=sources.procedures.filter(row=>row.procedureId===servicingOfficeId(procedureId));
  if(matches.length!==1)throw Error('Selecciona un procedimiento con un ID único.');
  const procedure=matches[0];
  if(procedure.providerId&&procedure.providerId!==String(provider.id))throw Error('El procedimiento ya tiene otra identidad de proveedor.');
  if(procedure.resolved)return true;
  const candidate=servicingOfficeCopy(db),next=candidate.patients.find(p=>p.id===record.id),identity=next.demoServicingIdentity||{procedures:[],payouts:[]};
  identity.procedures=(Array.isArray(identity.procedures)?identity.procedures:[]).filter(item=>!(item.sourceKind===procedure.sourceKind&&item.sourceIndex===procedure.sourceIndex));
  identity.procedures.push({procedureId:procedure.procedureId,providerId:String(provider.id),sourceKind:procedure.sourceKind,sourceIndex:procedure.sourceIndex,sourceSignature:procedure.sourceSignature});
  identity.version=Number(record.demoServicingIdentity?.version||0)+1;next.demoServicingIdentity=identity;
  return servicingOfficeSave(candidate);
}
function servicingReconcilePayoutIdentity(recordId,payoutId,procedureId,providerId){
  servicingOfficeRequire('providerActions');servicingOfficeAssertCurrent();
  const record=servicingOfficeRecord(recordId),provider=servicingOfficeProvider(providerId),sources=servicingIdentitySources(record);
  const procedures=sources.procedures.filter(row=>row.procedureId===servicingOfficeId(procedureId)),payouts=sources.payouts.filter(row=>row.payoutId===servicingOfficeId(payoutId));
  if(procedures.length!==1||payouts.length!==1)throw Error('Selecciona un procedimiento y una dispersión con IDs únicos.');
  const procedure=procedures[0],payout=payouts[0];
  if(procedure.providerId&&!dispersionProcedureHasBeneficiary(record,procedure,String(provider.id))||payout.providerId&&payout.providerId!==String(provider.id)||payout.procedureId&&payout.procedureId!==procedure.procedureId)throw Error('El vínculo contradice una identidad ya registrada. No se modificó.');
  if(procedure.resolved&&payout.resolved)return true;
  const candidate=servicingOfficeCopy(db),next=candidate.patients.find(p=>p.id===record.id),identity=next.demoServicingIdentity||{version:1,procedures:[],payouts:[]};
  identity.procedures=Array.isArray(identity.procedures)?identity.procedures:[];identity.payouts=Array.isArray(identity.payouts)?identity.payouts:[];
  for(const [kind,row] of [['procedures',procedure],['payouts',payout]]){
    identity[kind]=identity[kind].filter(item=>!(item.sourceKind===row.sourceKind&&item.sourceIndex===row.sourceIndex));
    identity[kind].push({...(kind==='payouts'?{payoutId:payout.payoutId}:{}),procedureId:procedure.procedureId,providerId:String(provider.id),sourceKind:row.sourceKind,sourceIndex:row.sourceIndex,sourceSignature:row.sourceSignature});
  }
  identity.version=Number(record.demoServicingIdentity?.version||0)+1;
  next.demoServicingIdentity=identity;
  return servicingOfficeSave(candidate);
}
function servicingDoctorProjection(providerId){
  servicingOfficeRequire('providerActions');servicingOfficeAssertCurrent();
  const provider=servicingOfficeProvider(providerId),doctorAccountId=servicingOfficeId(provider.doctorAccountId);
  if(!doctorAccountId)throw Error('Vincula primero la cuenta de prueba del proveedor mediante su ID.');
  if((db.providers||[]).filter(p=>servicingOfficeId(p.doctorAccountId)===doctorAccountId).length!==1)throw Error('La cuenta tiene vínculos de proveedor ambiguos.');
  const rows=[];
  for(const record of db.patients||[]){
    if((db.patients||[]).filter(p=>p.id===record.id).length!==1)continue;
    const sources=servicingIdentitySources(record),p=servicingOfficeCopy(record);
    for(const procedure of sources.procedures){
      if(!procedure.resolved||!dispersionProcedureHasBeneficiary(p,procedure,String(provider.id))||sources.procedures.filter(row=>row.procedureId===procedure.procedureId).length!==1)continue;
      const payouts=sources.payouts.filter(row=>row.resolved&&row.providerId===String(provider.id)&&row.procedureId===procedure.procedureId&&row.amountValidation==='valid'&&sources.payouts.filter(other=>other.payoutId===row.payoutId).length===1);
      const unresolved=sources.payouts.some(row=>!row.resolved&&(!row.providerId||row.providerId===String(provider.id)));
      const paid=!unresolved&&payouts.some(row=>row.amount>0)&&payouts.every(row=>row.amount===0||dispersionProviderIsDispersed({status:row.status,dispersionDate:row.paidAt}));
      const rejected=patientHasPulzzoRejection(p)||currentPatientStage(p)==='offer_rejected_by_client';
      if(rejected&&!paid)continue;
      const ready=payouts.some(row=>dispersionProviderIsDispersed({status:row.status,dispersionDate:row.paidAt}))||dispersionContractSigned(p)&&dispersionReadyForRelease(p);
      const status=paid?'paid':ready?'ready':'interested';
      rows.push({applicationId:servicingOfficeId(record.id),patientName:servicingOfficeText(p.patient?.fullName),procedureId:procedure.procedureId,procedureName:procedure.procedureName,status,procedureDate:procedure.procedureDate,payouts:payouts.map(({payoutId,amount,status,paidAt,reference})=>({payoutId,amount,status,paidAt,reference}))});
    }
  }
  return {providerId:String(provider.id),doctorAccountId,rows};
}

operationalAuditBaseline=operationalSnapshot();
bootLogin();
window.PulzzoBackofficeDemoBridge=staffBridgeFacade();
window.PulzzoServicingOffice={canSetDemoCut:()=>can('settings'),setDemoCut:dispersionSetDemoCut,getDemoCut:dispersionDemoCut,getDatabase:servicingOfficeDatabase,getSelected:()=>{servicingOfficeRequire('viewPatients');return servicingOfficeCopy(db.patients.find(p=>p.id===selectedPatientId)||null);},getProvider:id=>servicingOfficeCopy(servicingOfficeProvider(id)),getStorageVersion:()=>localStorage.getItem(DEMO_STORAGE_KEY),assertCurrent:servicingOfficeAssertCurrent,save:servicingOfficeSave,refresh:()=>render(),canExportPatient:()=>can('riskActions'),canManageProviders:()=>can('providerActions'),patientProjection:servicingPatientProjection,doctorProjection:servicingDoctorProjection,bindDoctorAccount:servicingBindDoctorAccount,reconcilePatientAccount:servicingReconcilePatientAccount,identityCandidates:servicingIdentityCandidates,reconcileProcedureIdentity:servicingReconcileProcedureIdentity,reconcilePayoutIdentity:servicingReconcilePayoutIdentity};
window.openPatientProfile=openPatientProfile;
window.backToPatientProfiles=backToPatientProfiles;
window.setPatientProfileTab=setPatientProfileTab;
window.openPatientProfileRequest=openPatientProfileRequest;

