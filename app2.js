async function logout(){await sb.auth.signOut();me=null;authView("in")}
function setTab(t){tab=t;shell()}
function shell(){
  var T=me.role=="client"?[["shop","Магазины"],["my","Мои заказы"]]:me.role=="driver"?[["route","Развоз"]]:[["req","Заявки"],["route","Развоз"],["cab","Магазины"],["ppl","Люди"],["fin","Итоги"]];
  if(!isAdm()&&me.ms.length)T.push(["cab","Мой магазин"]);
  T.push(["rev","Отзывы"]);
  var IC={shop:"🏪",my:"📦",route:"🚚",req:"📋",cab:"🛍️",ppl:"👥",fin:"📊",rev:"⭐"};
  C.innerHTML='<div class="top"><div class="who"><div class="av">'+esc((me.name||"?").charAt(0).toUpperCase())+'</div><div><b>'+esc(me.name)+'</b><div class="mut">'+ROLE[me.role]+'</div></div></div><div style="display:flex;gap:6px"><button class="btn sm ghost" onclick="chPw()">Пароль</button><button class="btn sm ghost" onclick="logout()">Выйти</button></div></div><div id="body"></div><nav class="nav">'+T.map(function(t){return '<button class="'+(tab==t[0]?"on":"")+'" onclick="setTab(\''+t[0]+'\')"><span>'+IC[t[0]]+'</span>'+t[1]+'</button>'}).join("")+'</nav>';
  show();
}
async function show(){
  $("body").innerHTML='<div class="empty">Загрузка…</div>';
  var f={shop:vShop,my:vMy,route:vRoute,req:vReq,cab:vCab,ppl:vPpl,fin:vFin,rev:vRev}[tab];
  try{$("body").innerHTML=await f()}catch(e){$("body").innerHTML='<div class="empty">Ошибка загрузки. Проверьте интернет.</div>'}
}

// Клиент
async function vShop(){
  var h="";
  if(CS){
    var s=(await sb.from("stores").select("*").eq("id",CS).single()).data;
    if(!s){CS="";return vShop()}
    var d=(await sb.from("products").select("*").eq("store_id",CS).order("created_at",{ascending:false})).data||[];
    h='<button class="btn ghost" onclick="CS=\'\';show()">← Все магазины</button><div class="card" style="margin-top:10px"><h2>'+esc(s.name)+'</h2><div class="mut">'+esc(s.about||"")+'</div></div>';
    d.forEach(function(p){p.sname=s.name;PR[p.id]=p;
      h+='<div class="card">'+(p.photo_url?'<img src="'+esc(p.photo_url)+'" alt="">':'')+'<b>'+esc(p.title)+'</b><div><span class="chip">Цена продавца '+money(p.seller_price)+'</span></div><div class="mut" style="margin-top:4px">Мы берём деньги только за доставку</div><button class="btn" onclick="orderForm(\''+p.id+'\')">Заказать</button></div>'});
    if(!d.length)h+='<div class="empty">В этом магазине пока нет товаров.</div>';
    return h;
  }
  var ss=(await sb.from("stores").select("*").order("name")).data||[];
  h=HERO+'<button class="btn" onclick="orderForm()">📦 Доставить мою посылку (Каспи, Wildberries, KazPost)</button><h2 style="margin-top:16px">Магазины-партнёры</h2>';
  ss.forEach(function(x){h+='<div class="card ord" style="cursor:pointer" onclick="CS=\''+x.id+'\';show()"><div class="who"><div class="av" style="background:'+col(x.name)+'">'+esc(x.name.charAt(0).toUpperCase())+'</div><div><b>'+esc(x.name)+'</b><div class="mut">'+esc(x.about||"")+'</div></div></div><span class="chev">›</span></div>'});
  if(!ss.length)h+='<div class="empty">Магазинов-партнёров пока нет.</div>';
  return h;
}
function orderForm(id){
  var p=id?PR[id]:null;
  $("body").innerHTML='<div class="card"><h2>Заявка на доставку</h2>'+(p?'':'<label>Магазин</label><select id="os" onchange="fc()">'+["Каспи","Wildberries","KazPost","Другой"].map(function(m){return '<option>'+m+'</option>'}).join("")+'</select>')+'<label>Что везём</label><input id="ot" value="'+esc(p?p.title:"")+'" placeholder="Название товара или магазин"><label>Село</label><select id="ov" onchange="fc()">'+V.map(function(v){return '<option>'+v+'</option>'}).join("")+'</select><label>Улица и номер дома</label><input id="oa" autocomplete="street-address" placeholder="Например: ул. Мира, 15">'+(p?'':'<label>Откуда забрать посылку</label><select id="pk" onchange="fc()"><option value="w">На склад: Иманова 7, Явленка</option><option value="p">Из постамата</option></select><input id="pa" placeholder="Адрес постамата" style="display:none;margin-top:8px">')+'<label>Трек-номер (если есть)</label><input id="ot2"><label>Количество посылок</label><input id="oq" type="number" inputmode="numeric" min="1" value="1" oninput="fc()"><label>Комментарий (не обязательно)</label><input id="oc" placeholder="Например: позвонить за час"><div class="mut" id="dd"></div><div id="kh"></div><div class="sum" id="of"></div><div class="mut">Первая посылка 1000 ₸, каждая следующая 500 ₸.</div><button class="btn" onclick="sendOrder(\''+(id||"")+'\')">Отправить заявку</button><button class="btn ghost" onclick="show()">Назад</button></div>';
  fc();
}
function fc(){var o=$("os");if($("pk"))$("pa").style.display=$("pk").value=="p"?"block":"none";$("of").textContent="Доставка: "+money(fee(+$("oq").value||0));
  $("dd").textContent="Ближайшая доставка в вашем селе: "+ds(nd($("ov").value));
  $("kh").innerHTML=o&&o.value=="Каспи"&&$("pk").value=="w"?'<div class="card" style="margin:10px 0 0"><b>Важно:</b> в Каспи укажите адрес доставки: <b>Иманова 7, Явленка</b></div>':""}
async function sendOrder(id){
  var t=$("ot").value.trim(),q=parseInt($("oq").value,10),a=$("oa").value.trim();
  if(!t)return toast("Укажите, что везём");
  if(!a)return toast("Укажите улицу и номер дома");
  if(!(q>0))return toast("Укажите количество посылок");
  var pk=$("pk")?($("pk").value=="p"?"Постамат: "+$("pa").value.trim():"Склад: Иманова 7, Явленка"):null;
  if($("pk")&&$("pk").value=="p"&&!$("pa").value.trim())return toast("Укажите адрес постамата");
  var r=await sb.from("orders").insert({client_name:me.name,phone:me.phone,village:$("ov").value,address:a,product_id:id||null,product_title:t,qty:q,store:id?PR[id].sname:$("os").value,track:$("ot2").value.trim()||null,pickup:pk,comment:$("oc").value.trim()||null,ddate:iso(nd($("ov").value))});
  if(r.error)return toast("Ошибка: "+r.error.message);
  toast("Заявка отправлена");tab="my";shell();
}
async function vMy(){
  var d=(await sb.from("orders").select("*").eq("client_id",me.id).order("created_at",{ascending:false})).data||[],cm={};
  ((await sb.from("order_codes").select("*")).data||[]).forEach(function(c){cm[c.order_id]=c.code});
  if(!d.length)return '<div class="empty">'+BOX+'<p>Заявок пока нет.<br>Оформите первую во вкладке «Магазины».</p></div>';
  return d.map(function(o){var act=o.status!="delivered"&&o.status!="rejected";
    return '<div class="card"><div class="ord"><b>'+esc(o.product_title)+'</b><span class="chip">'+money(o.delivery_fee)+'</span></div><div class="mut">'+esc(o.village)+', '+esc(o.address||"")+' · '+o.qty+' пос.</div>'
    +(o.status=="rejected"?'<div class="warn" style="margin-top:8px"><b>Отклонена</b></div>':o.status=="new"?'<div style="margin-top:8px"><span class="chip">Ждёт подтверждения</span></div>':stp(o.status))
    +(act&&o.ddate&&o.status!="new"?'<div class="mut">Доставка: '+ds(new Date(o.ddate+"T12:00:00"))+(o.paid?' · оплачено':'')+'</div>':'')
    +(o.status=="onway"&&cm[o.id]?'<div class="code">Код вручения<b>'+cm[o.id]+'</b><span class="mut">назовите его водителю</span></div>':'')
    +(o.status=="delivered"?(o.rating?'<div style="margin-top:8px">Ваша оценка: '+stars(o.rating)+'</div>':'<div class="rate"><b>Как вам доставка?</b><div class="mut">Пожалуйста, оцените качество обслуживания</div><div>'+[1,2,3,4,5].map(function(n){return '<button class="star" onclick="rate(\''+o.id+'\','+n+')" aria-label="'+n+' из 5">★</button>'}).join("")+'</div></div>'):'')
    +'</div>'}).join("");
}
async function vRev(){
  var r=await sb.rpc("public_reviews"),d=r.data||[];
  if(r.error)return '<div class="empty">Отзывы пока недоступны.</div>';
  if(!d.length)return '<div class="empty">'+BOX+'<p>Отзывов пока нет.<br>Первый появится после вручения заказа.</p></div>';
  var t=0;d.forEach(function(x){t+=x.stars});var a=t/d.length;
  var h='<h2>Отзывы клиентов</h2><div class="card sumr"><div class="big">'+a.toFixed(1)+'</div><div>'+stars(Math.round(a))+'<div class="mut">'+d.length+' оценок</div></div></div>';
  d.forEach(function(x){h+='<div class="card rev"><div class="ord"><div class="who"><div class="av" style="background:'+col(x.who||"?")+'">'+esc((x.who||"?").charAt(0).toUpperCase())+'</div><div><b>'+esc(x.who||"Клиент")+'</b><div class="mut">'+esc(x.village||"")+(x.dt?' · '+new Date(x.dt).toLocaleDateString("ru-RU"):'')+'</div></div></div>'+stars(x.stars)+'</div>'+(x.txt?'<p>'+esc(x.txt)+'</p>':'')+'</div>'});
  return h;
}

// Водитель и администратор
async function vRoute(){
  var d=(await sb.from("orders").select("*").in("status",["arrived","onway"]).order("village")).data||[];
  if(!d.length)return '<div class="empty">'+BOX+'<br>Нет посылок к доставке. Заказы появятся здесь, когда посылка прибудет на склад.</div>';
  var g={};d.forEach(function(o){(g[o.village]=g[o.village]||[]).push(o)});
  RL=g;var h='<button class="btn ghost" onclick="copyList()">Скопировать готовый список (для WhatsApp)</button>';
  Object.keys(g).forEach(function(v){
    var l=g[v];h+='<div class="vh"><span>'+esc(v)+' · '+ds(nd(v))+'</span><span class="mut">'+l.length+' зак.</span></div>';
    l.forEach(function(o){var on=o.status=="onway";h+='<div class="card ord"><div><b>'+esc(o.client_name)+'</b><br><a target="_blank" href="https://yandex.kz/maps/?text='+encodeURIComponent(o.village+", "+(o.address||""))+'">'+esc(o.address||"")+' (карта)</a><br>'+(o.phone?'<a href="tel:+'+esc(o.phone)+'">+'+esc(o.phone)+'</a><br>':'')+'<span class="mut">'+esc(o.product_title)+' · '+o.qty+' пос. · '+(o.paid?'оплачено':'к оплате '+money(o.delivery_fee))+'</span>'+(o.pickup?'<br><span class="mut">'+esc(o.pickup)+'</span>':'')+(o.comment?'<br>Комментарий: '+esc(o.comment):'')+(o.note?'<br><span class="mut">'+esc(o.note)+'</span>':'')+'</div><div style="display:flex;flex-direction:column;gap:6px">'+(on?'<button class="btn sm" onclick="done(\''+o.id+'\')">Вручено</button><button class="btn sm ghost" onclick="resched(\''+o.id+'\')">Не дозвонился</button>':'<button class="btn sm" onclick="setSt(\''+o.id+'\',\'onway\')">В путь</button>')+(o.paid?'':'<button class="btn sm ghost" onclick="setPaid(\''+o.id+'\')">Оплачено</button>')+'</div></div>'});
  });
  return h;
    }
              
