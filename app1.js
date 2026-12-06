// ВСТАВЬТЕ СВОИ ДАННЫЕ ИЗ SUPABASE (Project Settings → API)
var SB_URL="https://lldvkzjkddvuksyhwqgf.supabase.co",SB_KEY="sb_publishable_mg8sLOGFp9oZTeoX-N1cuQ_1rFvr5A1";
window.onerror=function(m){var a=document.getElementById("app");if(a&&a.textContent=="Загрузка…")a.textContent="Ошибка: "+m};
var sb=(function(){
  var S=null;try{S=JSON.parse(localStorage.getItem("esil_s"))}catch(e){}
  function keep(x){S=x;try{x?localStorage.setItem("esil_s",JSON.stringify(x)):localStorage.removeItem("esil_s")}catch(e){}}
  function sess(j){if(j&&j.access_token){j.exp=Date.now()/1000+(j.expires_in||3600);return j}return null}
  async function raw(m,p,b,h){var r=await fetch(SB_URL+p,{method:m,headers:Object.assign({apikey:SB_KEY},h||{}),body:b}),t=await r.text(),j=null;try{j=JSON.parse(t)}catch(e){}return{ok:r.ok,j:j,s:r.status}}
  function msg(x){var j=x.j||{};return j.msg||j.error_description||j.message||(typeof j.error=="string"?j.error:"")||("Ошибка "+x.s)}
  var JH={"Content-Type":"application/json"};
  async function tok(){if(S&&S.exp-Date.now()/1000<60){var x=await raw("POST","/auth/v1/token?grant_type=refresh_token",JSON.stringify({refresh_token:S.refresh_token}),JH);keep(x.ok?sess(x.j):null)}return S?S.access_token:null}
  async function api(m,p,b,h){var t=await tok(),hh=Object.assign({},h||{});if(t)hh.Authorization="Bearer "+t;var x=await raw(m,p,b,hh);return x.ok?{data:x.j,error:null}:{data:null,error:{message:msg(x)}}}
  async function login(p,b){var x=await raw("POST",p,JSON.stringify(b),JH);if(!x.ok)return{data:{session:null},error:{message:msg(x)}};var s=sess(x.j);keep(s);return{data:{session:s},error:null}}
  function Q(t){this.t=t;this.f=[];this.m="GET";this.sel="*";this.o=null;this.one=false;this.b=null;this.rep=false}
  Q.prototype.select=function(c){if(this.m=="GET")this.sel=c||"*";else this.rep=true;return this};
  Q.prototype.eq=function(k,v){this.f.push(k+"=eq."+encodeURIComponent(v));return this};
  Q.prototype.in=function(k,a){this.f.push(k+"=in.("+a.map(encodeURIComponent).join(",")+")");return this};
  Q.prototype.order=function(k,o){this.o=k+"."+(o&&o.ascending===false?"desc":"asc");return this};
  Q.prototype.single=function(){this.one=true;return this};
  Q.prototype.insert=function(b){this.m="POST";this.b=b;return this};
  Q.prototype.update=function(b){this.m="PATCH";this.b=b;return this};
  Q.prototype.delete=function(){this.m="DELETE";return this};
  Q.prototype.then=function(a,b){return this.run().then(a,b)};
  Q.prototype.run=async function(){
    var q=this.f.slice(),h={};if(this.m=="GET")q.push("select="+encodeURIComponent(this.sel));if(this.o)q.push("order="+this.o);
    if(this.b)h["Content-Type"]="application/json";if(this.m!="GET"&&this.rep)h.Prefer="return=representation";
    var r=await api(this.m,"/rest/v1/"+this.t+"?"+q.join("&"),this.b?JSON.stringify(this.b):undefined,h);
    if(r.error||!this.one)return r;var d=Array.isArray(r.data)?r.data[0]:r.data;return d?{data:d,error:null}:{data:null,error:{message:"Не найдено"}}};
  return{
    auth:{
      getSession:async function(){await tok();return{data:{session:S}}},
      signUp:function(o){return login("/auth/v1/signup",{email:o.email,password:o.password,data:(o.options||{}).data})},
      signInWithPassword:function(o){return login("/auth/v1/token?grant_type=password",{email:o.email,password:o.password})},
      signOut:async function(){keep(null)},
      updateUser:function(o){return api("PUT","/auth/v1/user",JSON.stringify(o),JH)}
    },
    from:function(t){return new Q(t)},
    rpc:function(f,a){return api("POST","/rest/v1/rpc/"+f,JSON.stringify(a||{}),JH)},
    storage:{from:function(bk){return{
      upload:async function(n,b,o){var t=await tok(),h={"Content-Type":(o&&o.contentType)||"application/octet-stream"};if(t)h.Authorization="Bearer "+t;var x=await raw("POST","/storage/v1/object/"+bk+"/"+n,b,h);return x.ok?{data:x.j,error:null}:{data:null,error:{message:msg(x)}}},
      getPublicUrl:function(n){return{data:{publicUrl:SB_URL+"/storage/v1/object/public/"+bk+"/"+n}}}}}}
  };
})();

var V=["Явленка","Покровка","Двинск","Тарангул","Советское","Корнеевка","Стрельниковка","Ясновка"];
var ROLE={client:"клиент",driver:"водитель",admin:"администратор",owner:"главный администратор (руководитель)"},CS="",CAB="",RL={};
var ST={new:"Ждёт подтверждения",accepted:"Принята, ждём посылку",arrived:"Посылка на складе",onway:"В пути",delivered:"Вручено",rejected:"Отклонена"},DAYS={"Покровка":[2,5]};
function nd(v){var d=new Date(),k=DAYS[v]||[6];for(var i=1;i<=8;i++){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i);if(k.indexOf(x.getDay())>=0)return x}}
function ds(x){return x.toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"})}
function iso(x){return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2)}
function isAdm(){return me.role=="admin"||me.role=="owner"}
var HERO='<div class="hero"><svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f6b57"/><stop offset="1" stop-color="#3bb89a"/></linearGradient></defs><rect width="360" height="150" fill="url(#hg)"/><circle cx="305" cy="40" r="20" fill="#f9c74f"/><path d="M0 108 Q60 72 130 102 T260 96 T360 92 V150 H0Z" fill="#0b4d3e" opacity=".55"/><rect x="22" y="90" width="22" height="18" fill="#fff3dc"/><path d="M19 90 L33 77 L47 90Z" fill="#c2571a"/><rect x="62" y="94" width="18" height="14" fill="#fff3dc"/><path d="M59 94 L71 84 L83 94Z" fill="#c2571a"/><rect y="118" width="360" height="32" fill="#25343a"/><path d="M0 134 H360" stroke="#f9c74f" stroke-width="2" stroke-dasharray="14 12"/><rect x="130" y="80" width="20" height="14" fill="#d9a066"/><rect x="154" y="84" width="16" height="10" fill="#e8b97f"/><rect x="120" y="94" width="86" height="32" rx="4" fill="#fffdf9"/><rect x="132" y="102" width="16" height="14" rx="2" fill="#0f6b57"/><path d="M206 100 h22 l14 14 v12 h-36Z" fill="#f2a31b"/><path d="M212 104 h12 l8 9 h-20Z" fill="#bfe9dd"/><circle cx="148" cy="128" r="9" fill="#1d2b27"/><circle cx="224" cy="128" r="9" fill="#1d2b27"/><circle cx="148" cy="128" r="3" fill="#ccc"/><circle cx="224" cy="128" r="3" fill="#ccc"/></svg><div class="ht"><h1>Esil Logistic</h1><p>Доставка посылок по Есильскому району</p></div></div>',BOX='<svg viewBox="0 0 120 90" width="110" aria-hidden="true"><path d="M60 8 L104 28 V66 L60 86 L16 66 V28Z" fill="#e8b97f"/><path d="M60 8 L104 28 L60 48 L16 28Z" fill="#f3d3a4"/><path d="M60 48 V86" stroke="#c9904f" stroke-width="3"/><path d="M38 18 L82 38" stroke="#f2a31b" stroke-width="6"/></svg>';
function stars(n){var h="";for(var i=1;i<=5;i++)h+='<span style="color:'+(i<=n?"var(--gold)":"var(--line)")+'">★</span>';return '<span class="stars">'+h+'</span>'}
function stp(st){var L=["Принята","На складе","В пути","Вручено"],i={accepted:0,arrived:1,onway:2,delivered:3}[st];return '<div class="stp">'+L.map(function(l,k){return '<div class="'+(k<=i?"on":"")+'"><i></i><span>'+l+'</span></div>'}).join("")+'</div>'}
function col(t){var h=0;for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%360;return "hsl("+h+",45%,38%)"}
var me=null,tab="",PR={},C=document.getElementById("app");
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function money(n){return Math.round(n).toLocaleString("ru-RU")+" ₸"}
function fee(q){return q>0?1000+(q-1)*500:0}
function toast(t){var e=$("toast");e.textContent=t;e.style.display="block";setTimeout(function(){e.style.display="none"},2600)}
function ph(s){var d=String(s).replace(/\D/g,"");if(d.length==11&&d[0]=="8")d="7"+d.slice(1);return d.length==11&&d[0]=="7"?d:""}

function authView(m){
  C.innerHTML=HERO+'<div class="card"><div class="tabs"><button class="'+(m=="in"?"on":"")+'" onclick="authView(\'in\')">Вход</button><button class="'+(m=="up"?"on":"")+'" onclick="authView(\'up\')">Регистрация</button></div>'+
  (m=="up"?'<label>Имя</label><input id="an" autocomplete="name">':'')+
  '<label>Номер телефона</label><input id="ap" type="tel" inputmode="tel" placeholder="8 7XX XXX XX XX"><label>Пароль</label><input id="aw" type="password" placeholder="не меньше 6 символов">'+
  (m=="up"?'<label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="ac" style="width:auto;margin-top:3px">Согласен на обработку моих данных (имя, телефон, адрес) для доставки</label>':'')+'<button class="btn" onclick="auth(\''+m+'\')">'+(m=="in"?"Войти":"Зарегистрироваться")+'</button></div>';
}
async function auth(m){
  var p=ph($("ap").value),w=$("aw").value;
  if(!p)return toast("Введите номер: 11 цифр");
  if(w.length<6)return toast("Пароль — минимум 6 символов");
  var e=p+"@yavlenka-dostavka.com",r;
  if(m=="up"){var n=$("an").value.trim();if(!n)return toast("Укажите имя");if(!$("ac").checked)return toast("Нужно согласие на обработку данных");
    r=await sb.auth.signUp({email:e,password:w,options:{data:{name:n,phone:p}}})}
  else r=await sb.auth.signInWithPassword({email:e,password:w});
  if(r.error){var t=r.error.message;return toast(t.indexOf("Invalid login")>=0?"Неверный номер или пароль":t.indexOf("registered")>=0?"Этот номер уже зарегистрирован":"Ошибка: "+t)}
  if(!r.data.session)return toast("Отключите подтверждение почты в Supabase (см. инструкцию)");
  start();
}
async function start(){
  var s=(await Promise.race([sb.auth.getSession(),new Promise(function(r){setTimeout(function(){r({data:{session:null}})},4000)})])).data.session;
  if(!s)return authView("in");
  var r=await sb.from("profiles").select("*").eq("id",s.user.id).single();
  if(r.error)return toast("Не удалось загрузить профиль");
  me=r.data;me.ms=((await sb.from("store_managers").select("store_id").eq("user_id",me.id)).data||[]).map(function(x){return x.store_id});tab=me.role=="client"?"shop":me.role=="driver"?"route":"req";shell();
}
