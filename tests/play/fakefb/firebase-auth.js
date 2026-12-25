const K='fakeauth';const mk=n=>n?{uid:'G-'+n,isAnonymous:false,displayName:n,email:n+'@x.test',providerData:[{providerId:'google.com'}]}:null;
const A={currentUser:null,async authStateReady(){A.currentUser=mk(localStorage.getItem(K))}};
export function getAuth(){return A}
export async function signInAnonymously(){A.currentUser={uid:'anon',isAnonymous:true,providerData:[]};return{user:A.currentUser}}
export class GoogleAuthProvider{setCustomParameters(){}}
export async function signInWithPopup(){if(window.__authErr){const e=new Error('x');e.code=window.__authErr;throw e}const n=window.__who||'Walt';localStorage.setItem(K,n);A.currentUser=mk(n);return{user:A.currentUser}}
export async function signOut(){localStorage.removeItem(K);A.currentUser=null}
