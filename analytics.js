/* RADAR HUBEŇOUR: anonymous, cookieless Cloudflare public page-load statistics. */
(function(){
'use strict';
const publicHashes=new Set(['','#overview','#weight','#data','#strava','#body','#labs','#blog']);
function startPublicAnalytics(){
  if(window.radarWeightImportVisit||window.radarPublicAnalyticsStarted||window.radarPublicAnalyticsEligible!==true)return;
  if(!document.body.classList.contains('guest')||document.body.classList.contains('auth-pending'))return;
  if(location.hostname!=='fit.lubarek.cz'||!['/','/index.html'].includes(location.pathname)||!publicHashes.has(location.hash))return;
  if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1')return;
  // Avoid analytics on a URL containing authentication or recovery parameters.
  const query=new URLSearchParams(location.search);
  if([...query.keys()].some(key=>/token|code|auth|secret|password|session|key/i.test(key)))return;
  const script=document.createElement('script');
  script.type='module';
  script.src='https://static.cloudflareinsights.com/beacon.min.js';
  // Only measure the public page load, never private application navigation.
  script.setAttribute('data-cf-beacon',JSON.stringify({token:'68552c29323940e0820e31eae4f70d00',spa:false}));
  window.radarPublicAnalyticsStarted=true;
  document.head.appendChild(script);
}
window.radarStartPublicAnalytics=startPublicAnalytics;
startPublicAnalytics();
})();
