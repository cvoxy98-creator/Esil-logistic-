async function vReq(){
  var d=(await sb.from("orders").select("*").in("status",["new","accepted"]).order("created_at")).data||[];
  if(!d.length)return '<div class="empty">Новых заявок нет.</div>';
  return d.map(function(o){var n=o.status=="new";return '<div class="card"><span class="mut">'+(n?"Новая заявка":"Ждём посылку")+'</span><br><b>'+esc(o.client_name)+'</b> <span class="mut">+'+esc(o.phone)+'</span><br>'+esc(o.product_title)+(o.store?' ('+esc(o.store)+')':'')+(o.track?'<br>Трек: '+esc(o.track):'')+(o.pickup?'<br>Откуда: '+esc(o.pickup):'')+(o.comment?'<br>Комментарий: '+esc(o.comment):'')+'<br><span class="mut">'+esc(o.village)+', '+esc(o.address||"")+' · '+o.qty+' пос. · '+money(o.delivery_fee)+'</span><div class="ord" style="margin-top:8px">'+(n?'<button class="btn sm" onclick="setSt(\''+o.id+'\',\'accepted\')">Принять</button><button class="btn sm ghost" onclick="setSt(\''+o.id+'\',\'rejected\')">Отклонить</button>':'<button class="btn sm" onclick="setSt(\''+o.id+'\',\'arrived\')">Прибыла на склад</button>')+'</div></div>'}).join("");
}
async function setSt(id,st){var r=await sb.from("orders").update({status:st}).eq("id",id);if(r.error)return toast("Ошибка: "+r.error.message);show()}
function copyList(){
  var t="Развоз на "+new Date().toLocaleDateString("ru-RU")+"\n",s=0;
  Object.keys(RL).forEach(function(v){t+="\n"+v+":\n";RL[v].forEach(function(o){s+=o.delivery_fee;t+="- "+o.client_name+", "+(o.address||"")+", +"+o.phone+", "+o.product_title+", "+o.qty+" пос., "+o.delivery_fee+" ₸\n"})});
  t+="\nИтого за доставку: "+s+" ₸";
  navigator.clipboard.writeText(t).then(function(){toast("Список скопирован")},function(){prompt("Скопируйте:",t)});
}
async function done(id){
  var c=isAdm()?"":prompt("Код вручения от клиента (4 цифры)");if(c===null)return;
  var r=await sb.rpc("deliver_order",{oid:id,c:c});
  if(r.error)return toast(r.error.message.indexOf("Неверный")>=0?"Неверный код":"Ошибка: "+r.error.message);toast("Вручено");show();
}
async function rate(id,n){var t=prompt("Оценка "+n+" из 5. Хотите добавить отзыв? (можно оставить пустым)");if(t===null)return;var r=await sb.rpc("rate_order",{oid:id,stars:n,txt:t||null});toast(r.error?"Ошибка: "+r.error.message:"Спасибо за оценку!");show()}
async function setPaid(id){await sb.from("orders").update({paid:true}).eq("id",id);show()}
async function resched(id){var n=prompt("Что случилось (не дозвонился, перенос…)");if(n===null)return;await sb.from("orders").update({status:"arrived",note:n+" ("+new Date().toLocaleDateString("ru-RU")+")"}).eq("id",id);show()}
async function chPw(){var p=prompt("Новый пароль (минимум 6 символов)");if(!p)return;if(p.length<6)return toast("Минимум 6 символов");var r=await sb.auth.updateUser({password:p});toast(r.error?"Ошибка: "+r.error.message:"Пароль изменён")}
async function setPw(id){var p=prompt("Новый пароль для этого человека (минимум 6 символов)");if(!p)return;var r=await sb.rpc("admin_set_password",{uid:id,pw:p});toast(r.error?"Ошибка: "+r.error.message:"Пароль изменён")}

// Администратор
function shrink(f){return new Promise(function(res){var i=new Image();i.onload=function(){var k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);c.toBlob(res,"image/jpeg",.8)};i.src=URL.createObjectURL(f)})}
async function vCab(){
  var ss=(await sb.from("stores").select("*").order("name")).data||[],h="";
  if(!isAdm())ss=ss.filter(function(x){return me.ms.indexOf(x.id)>=0});
  if(isAdm())h+='<div class="card"><h2>Новый магазин-партнёр</h2><input id="sn" placeholder="Название магазина"><button class="btn" onclick="addStore()">Добавить магазин</button></div>';
  if(!ss.length)return h+'<div class="empty">Магазинов пока нет.</div>';
  var s=ss.filter(function(x){return x.id==CAB})[0]||ss[0];CAB=s.id;
  var pr=(await sb.from("products").select("*").eq("store_id",s.id).order("created_at",{ascending:false})).data||[];
  h+='<select onchange="CAB=this.value;show()">'+ss.map(function(x){return '<option value="'+x.id+'"'+(x.id==CAB?" selected":"")+'>'+esc(x.name)+'</option>'}).join("")+'</select>';
  h+='<div class="card" style="margin-top:10px"><h2>Кабинет магазина</h2><label>Название</label><input id="en" value="'+esc(s.name)+'"><label>Описание</label><input id="ea" value="'+esc(s.about||"")+'" placeholder="Адрес, график, что продаёте"><button class="btn" onclick="saveStore()">Сохранить</button></div>';
  h+='<div class="card"><h2>Новый товар</h2><label>Название</label><input id="pt"><label>Цена продавца, ₸</label><input id="pp" type="number" inputmode="numeric"><label>Фото</label><input id="pf" type="file" accept="image/*"><div class="mut">Клиенты увидят: цена продавца, мы берём только за доставку.</div><button class="btn" onclick="addProd()">Добавить товар</button></div>';
  pr.forEach(function(p){h+='<div class="card ord"><div><b>'+esc(p.title)+'</b><br><span class="mut">Цена продавца: '+money(p.seller_price)+'</span></div><button class="btn sm ghost" onclick="delProd(\''+p.id+'\')">Удалить</button></div>'});
  if(isAdm()){
    var mg=(await sb.from("store_managers").select("user_id").eq("store_id",s.id)).data||[];
    var pp=(await sb.from("profiles").select("id,name,phone").order("name")).data||[];
    var ids=mg.map(function(m){return m.user_id});
    h+='<div class="card"><h2>Представители магазина</h2><div class="mut">Владелец или доверенное лицо. Они зайдут в свой аккаунт и увидят вкладку «Мой магазин».</div>';
    pp.filter(function(x){return ids.indexOf(x.id)>=0}).forEach(function(x){h+='<div class="ord" style="margin-top:8px"><span>'+esc(x.name)+' <span class="mut">+'+esc(x.phone)+'</span></span><button class="btn sm ghost" onclick="rmMgr(\''+x.id+'\')">Убрать</button></div>'});
    h+='<label>Добавить человека</label><select id="mg">'+pp.filter(function(x){return ids.indexOf(x.id)<0}).map(function(x){return '<option value="'+x.id+'">'+esc(x.name)+' +'+esc(x.phone)+'</option>'}).join("")+'</select><button class="btn" onclick="addMgr()">Добавить представителя</button><button class="btn ghost" onclick="delStore()">Удалить магазин</button></div>';
  }
  return h;
}
async function addStore(){var n=$("sn").value.trim();if(!n)return toast("Укажите название магазина");var r=await sb.from("stores").insert({name:n}).select().single();if(r.error)return toast("Ошибка: "+r.error.message);CAB=r.data.id;show()}
async function saveStore(){var n=$("en").value.trim();if(!n)return toast("Укажите название");var r=await sb.from("stores").update({name:n,about:$("ea").value.trim()}).eq("id",CAB);toast(r.error?"Ошибка: "+r.error.message:"Сохранено")}
async function delStore(){if(!confirm("Удалить магазин вместе с товарами?"))return;await sb.from("stores").delete().eq("id",CAB);CAB="";show()}
async function addMgr(){var u=$("mg").value;if(!u)return toast("Некого добавлять");var r=await sb.from("store_managers").insert({store_id:CAB,user_id:u});if(r.error)return toast("Ошибка: "+r.error.message);show()}
async function rmMgr(u){await sb.from("store_managers").delete().eq("store_id",CAB).eq("user_id",u);show()}
async function addProd(){
  var t=$("pt").value.trim(),pr=+$("pp").value,f=$("pf").files[0],u=null;
  if(!t||!(pr>0))return toast("Укажите название и цену");
  if(f){var b=await shrink(f),n=Date.now()+".jpg",r=await sb.storage.from("photos").upload(n,b,{contentType:"image/jpeg"});
    if(r.error)return toast("Фото не загрузилось: "+r.error.message);
    u=sb.storage.from("photos").getPublicUrl(n).data.publicUrl}
  var x=await sb.from("products").insert({store_id:CAB,title:t,seller_price:pr,photo_url:u});
  if(x.error)return toast("Ошибка: "+x.error.message);toast("Товар добавлен");show();
}
async function delProd(id){if(!confirm("Удалить товар?"))return;await sb.from("products").delete().eq("id",id);show()}
async function vPpl(){
  var d=(await sb.from("profiles").select("*").order("name")).data||[];
  return '<div class="mut" style="margin:4px 2px 8px">Водителей назначают администраторы, администраторов — только главный администратор.</div>'+d.map(function(p){
    var s=p.id==me.id||p.role=="owner"||(me.role!="owner"&&p.role=="admin");
    return '<div class="card"><b>'+esc(p.name)+'</b> <span class="mut">+'+esc(p.phone)+'</span><select '+(s?"disabled":"")+' onchange="setRole(\''+p.id+'\',this.value)">'+["client","driver","admin"].concat(p.role=="owner"?["owner"]:[]).map(function(k){return '<option value="'+k+'"'+(p.role==k?" selected":"")+(k=="admin"&&me.role!="owner"&&p.role!="admin"?" disabled":"")+'>'+ROLE[k]+'</option>'}).join("")+'</select><button class="btn sm ghost" style="margin-top:8px" onclick="setPw(\''+p.id+'\')">Новый пароль</button></div>'}).join("");
}
async function setRole(id,r){var x=await sb.from("profiles").update({role:r}).eq("id",id);toast(x.error?"Ошибка: "+x.error.message:"Роль изменена")}
async function vFin(){
  var d=(await sb.from("orders").select("status,delivery_fee,created_at,delivered_at,rating,rating_note").order("delivered_at",{ascending:false})).data||[],M={},pend=0,rs=0,rn=0,nt=[];
  function key(t){var x=new Date(t);return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)}
  function m(k){return M[k]=M[k]||{r:0,d:0,x:0,sum:0,rs:0,rn:0}}
  var cur=key(new Date());m(cur);
  d.forEach(function(o){var c=m(key(o.created_at));c.r++;if(o.status=="rejected")c.x++;
    if(o.status=="delivered"&&o.delivered_at){var q=m(key(o.delivered_at));q.d++;q.sum+=o.delivery_fee;if(o.rating){q.rs+=o.rating;q.rn++;rs+=o.rating;rn++;if(o.rating_note&&nt.length<5)nt.push(o.rating+" ★: "+o.rating_note)}}
    else if(o.status!="rejected")pend+=o.delivery_fee});
  var h='<div class="card"><div class="mut">Ожидает доставки (сумма за доставку)</div><div class="big">'+money(pend)+'</div>'+(rn?'<div class="mut" style="margin-top:8px">Средняя оценка: '+(rs/rn).toFixed(1)+' ★ ('+rn+' оценок)</div>':'')+'</div>';
  Object.keys(M).sort().reverse().forEach(function(k){var q=M[k],y=k.split("-"),n=new Date(+y[0],+y[1]-1,1).toLocaleDateString("ru-RU",{month:"long",year:"numeric"});
    h+='<div class="card"><b>'+n+(k==cur?" (текущий)":"")+'</b><br>Получено заявок: '+q.r+'<br>Выполнено (вручено): '+q.d+(q.x?'<br>Отклонено: '+q.x:'')+'<br>Заработано на доставке: <b>'+money(q.sum)+'</b>'+(q.rn?'<br>Оценка: '+(q.rs/q.rn).toFixed(1)+' ★ ('+q.rn+')':'')+'</div>'});
  if(nt.length)h+='<h2>Последние отзывы</h2>'+nt.map(function(t){return '<div class="card">'+esc(t)+'</div>'}).join("");
  return h;
}
start().catch(function(e){C.innerHTML='<div class="card">Ошибка запуска: '+esc(e&&e.message||e)+'<button class="btn" onclick="location.reload()">Обновить</button></div>'});
