
document.addEventListener('DOMContentLoaded',()=>{
  if(window.PulzzoStaffAdminUI?.openInvitationFromLocation())return;
  try{session=staffAccess?.getSession()||null;if(session){$('#loginView').classList.add('hidden');$('#appView').classList.remove('hidden');initApp();}}catch(error){session=null;staffShowLoggedOut();}
});
