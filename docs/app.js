const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),titles=['台账概览','试剂管理','仪器管理','保质期管理'],cats=['有机试剂','无机试剂','生化试剂','其他试剂'],palette=['#426afb','#25bbaa','#ffb447','#9981f6'],states=['正常','临期','已过期'],devices=['空闲','使用中','维护中','停用'],esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),date=n=>{let d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'})},days=r=>Math.round((Date.parse(r.exp)-Date.parse(date(0)))/86400000)
let db={rows:[],threshold:30,log:[]},page=0,filter='',query='',place='',cat='',limit=10
const status=r=>r.inst?r.status:!r.qty?'已用完':states[days(r)<0?2:days(r)<=db.threshold?1:0],stock=()=>db.rows.filter(r=>!r.inst&&r.qty),due=()=>stock().filter(r=>days(r)<=db.threshold).sort((a,b)=>days(a)-days(b)),eq=()=>db.rows.filter(r=>r.inst)
$('#logo').innerHTML=ic(1,26);$('#search').innerHTML=ic(4,22);$('#bell').innerHTML=ic(5,22)
$('#user').onclick=settings;$('#bell').onclick=()=>go(3,'待处理');$('#search').onclick=()=>go(4)
function go(p,f='',c=''){page=p;filter=f;cat=c;query=place='';limit=10;render();if(page===4)$('#q').focus();scrollTo(0,0)}
function render(){if(!me)return;
$('nav').innerHTML=titles.map((t,i)=>`<button class="${page===i?'on':''}" onclick="go(${i})">${ic(i)}${t}</button>`).join('')
$('#bell').classList.toggle('red',!!due().length)
main.innerHTML=`<section class="heading"><div><h1>${titles[page]||'全局搜索'}</h1><div class="sub">${page===0?ic(3,16)+new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'}):page===3?'临期提醒范围为 '+db.threshold+' 天':'共 '+(page===4?db.rows:page===1?db.rows.filter(r=>!r.inst):eq()).length+' 条记录'}</div></div><div class="actions"><button class="btn" onclick="${page===3?'settings()':'csv()'}">${page===3?'提醒设置':ic(6)+'导出台账'}</button><button class="btn primary" onclick="add()">${ic(7)}${page===2?'新增仪器':page===1||page===3?'新增试剂':'新增登记'}</button></div></section>`
if(!page){
let d=due(),over=d.filter(r=>days(r)<0).length
main.innerHTML+='<section class="stats">'+['在库试剂','仪器设备','临期试剂','已过期试剂'].map((t,i)=>`<button onclick="go(${[1,2,3,3][i]},'${['在库','','临期','已过期'][i]}')">${art(i)}<span>${t}</span><div><b>${[stock().length,eq().length,d.length-over,over][i]}</b> ${i===1?'台':'批'}</div></button>`).join('')+'</section>'+ `<section class="grid"><article><div class="bar"><h2>到期提醒 <em>${d.length}</em></h2><button onclick="go(3,'待处理')">查看全部 ${ic(9,15)}</button></div><div id="list"></div></article><div><article><div class="bar"><h2>试剂分类分布</h2><small>按批次</small></div>${chart()}</article><article><div class="bar"><h2>最近动态</h2><button onclick="logs()">查看全部 ${ic(9,15)}</button></div>${historyList(4)}</article></div></section>`
}else{
let arr=page===2?eq():page===4?db.rows:db.rows.filter(r=>!r.inst)
main.innerHTML+=`<article><div class="tools"><label>${ic(4)}<input type="search" id="q" autocomplete="off" value="${esc(query)}" placeholder="搜索名称、品牌、编号或 CAS 号" oninput="query=this.value.trim();refresh()"></label>${page===1||page===3?'<select aria-label="分类" onchange="cat=this.value;refresh()"><option value="">全部分类</option>'+options(cats,cat)+'</select>':''}<select aria-label="位置" onchange="place=this.value;refresh()"><option value="">全部位置</option>${options([...new Set(arr.map(r=>r.loc))],place)}</select></div><div id="list"></div></article>`
}
main.innerHTML+='<footer><button onclick="settings()">'+esc(lab.name)+' · '+esc(me.display_name)+' · '+roles[me.role]+'</button>　<button id="sync" onclick="loadData()">刷新</button></footer>'
if(!writer())$('.heading .primary').remove()
if(page===3&&admin())$('.heading .btn').onclick=preferences
if(!admin()&&page!==3)$('.heading .btn')?.remove()
if(page===3&&!admin())$('.heading .btn')?.remove()
syncLabel()
list()
}
function chart(){
let n=stock().length,a=0,stops=[],legend=cats.map((c,i)=>{let v=stock().filter(r=>r.cat===c).length,start=a;a+=100*v/(n||1);stops.push(palette[i]+' '+start+'% '+a+'%');return `<button onclick="go(1,'在库','${c}')"><i style="background:${palette[i]}"></i>${c}<b>${v}</b></button>`}).join('')
return `<div class="chart"><div class="ring" style="background:${n?'conic-gradient('+stops.join(',')+')':'#eee'}"><div><b>${n}</b>在库批次</div></div><div class="legend">${legend}</div></div>`}
function historyList(n){return db.log.slice(0,n).map(l=>`<div class="event"><i>${ic(l.action.includes('仪器')?2:1)}</i><div>${esc(l.name)}<small>${esc(l.action)}</small></div><small>${l.time.slice(5)}</small></div>`).join('')||'<p>暂无动态</p>'}
function logs(){modal('最近出入库与仪器记录',historyList(db.log.length))}
function options(a,v){return a.map(s=>'<option '+(v===s?'selected':'')+'>'+esc(s)+'</option>').join('')}
function rows(){return (!page?due():page===3?stock().sort((a,b)=>days(a)-days(b)):page===4?db.rows:db.rows.filter(r=>!!r.inst===(page===2))).filter(r=>(!place||r.loc===place)&&(!cat||r.cat===cat)&&Object.values(r).join(' ').toLowerCase().includes(query.toLowerCase()))}
function filtered(){return rows().filter(r=>!filter||(filter==='在库'?r.qty:filter==='待处理'?days(r)<=db.threshold:status(r)===filter))}
function refresh(){limit=10;list()}
function list(){
let a=rows(),b=filtered(),tabs=[['','已过期','临期'],['','在库','已用完'],['',...devices],['','待处理','已过期','临期','正常'],[]][page]
$('#list').innerHTML='<div class="tabs">'+tabs.map(t=>`<button class="${filter===t?'on':''}" onclick="filter='${t}';refresh()">${t||'全部'} ${!t?a.length:a.filter(r=>t==='在库'?r.qty:t==='待处理'?days(r)<=db.threshold:status(r)===t).length}</button>`).join('')+'</div>'+ `<div class="line labels"><span>${page===2?'仪器名称':page===4?'名称':'试剂名称'}</span><span>存放位置</span><span>${page===2?'资产编号':page===4?'到期日 / 编号':'到期日期'}</span><span>状态</span></div>`+b.slice(0,page?limit:6).map((r,i)=>`<button class="line row" onclick="edit('${r.id}')"><span class="product"><i>${r.inst?ic(2,26):bottle(parseInt(r.id.slice(0,4),16)%17)}</i><span><b>${esc(r.name)}</b><small>${esc(r.spec)}${r.inst?'':' · '+r.qty+' '+esc(r.unit)}</small></span></span><span>${esc(r.loc)}</span><span>${esc(r.inst?r.code:r.exp)}</span><span><mark class="s${states.indexOf(status(r))}">${status(r)==='临期'?(days(r)?'剩 '+days(r)+' 天':'今日到期'):status(r)}</mark></span>${ic(9,16)}</button>`).join('')+(!b.length?'<p>暂无符合条件的记录</p>':page&&b.length>limit?'<button class="more" onclick="limit+=20;list()">加载更多</button>':'')
}
function modal(t,html){dlg.innerHTML='<div class="bar"><h2>'+t+'</h2><button aria-label="关闭" onclick="dlg.close()">'+ic(8,23)+'</button></div>'+html;dlg.showModal();dlg.scrollTop=0}
function add(){if(page===0||page===4)modal('新增登记','<div class="actions"><button class="btn primary" onclick="edit()">'+ic(1)+'新增试剂</button><button class="btn" onclick="edit(null,true)">'+ic(2)+'新增仪器</button></div>');else edit(null,page===2)}
function csv(){if(!admin())return;let a=page?filtered():db.rows,lines=[['类型','名称','批号或资产编号','规格型号','品牌','CAS','位置','分类','库存（瓶）','到期日','状态','负责人','下次校准','备注','示例'],...a.map(r=>[r.inst?'仪器':'试剂',r.name,r.code,r.spec,r.brand,r.cas,r.loc,r.cat,r.qty,r.exp,status(r),r.owner,r.check,r.note,r.demo?'是':'否'])],el=document.createElement('a');el.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(l=>l.map(x=>'"'+String(x??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));el.download=(titles[page]||'搜索结果')+date(0)+'.csv';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),10000)}
const roles={admin:'管理员',member:'普通成员',viewer:'只读成员'},admin=()=>me?.role==='admin',writer=()=>admin()||me?.role==='member'
const fmt=t=>new Date(t).toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).slice(0,16)
const uuid=()=>crypto.randomUUID()
let client,me,lab,people=[],locations=[],channel,live=false,loading=false,again=false,busy=false,toastTimer,activeId='',updated='',lastDay='',generation=0
const btn=(s,fn,primary=false)=>`<button type="button" class="btn ${primary?'primary':''}" onclick="${fn}">${s}</button>`
function toast(s){$('output').textContent=s;$('output').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('output').hidden=true,4200)}
function errorText(e){
 const msg=e?.message||String(e)
 if(/fetch|network/i.test(msg))return '网络连接异常，请刷新并核对记录后再操作'
 if(/rate limit/i.test(msg))return '发送过于频繁，请稍后重试'
 if(/not allowed|signups|not registered/i.test(msg))return '请确认管理员已在 Authentication 创建账号，并配置登录邮件服务'
 if(/duplicate key/i.test(msg))return '编号或批次重复，已有库存请通过“入库”补充'
 if(/yb_register|schema cache/i.test(msg))return '请先在 Supabase 运行新版 01-Setup.sql，再刷新页面'
 return msg.slice(0,280)
}
async function result(req){const {data,error}=await req;if(error)throw error;return data}
async function run(job,msg='已保存'){
 if(busy)return;busy=true;dlg.classList.add('busy')
 try{if(await job()===false)return;dlg.close();toast(msg);await loadData()}
 catch(e){alert(errorText(e))}finally{dlg.classList.remove('busy');busy=false}
}
function landing(title,body){
 $('header').hidden=true;dlg.close()
 main.innerHTML=`<section class="gate"><div class="brand"><i>${ic(1,26)}</i>研簿 · 实验室台账</div><div class="hero">${art(0)}<h1>${title}</h1></div>${body}</section>`
}
function login(message=''){
 landing('成员登录',`<p>请使用管理员登记的邮箱获取登录链接。</p><form id="login"><label>邮箱地址<input name="email" type="email" autocomplete="email" placeholder="name@example.com" required></label><button class="btn primary">发送登录链接</button></form><p id="message" role="status">${esc(message)}</p>`)
 const form=$('#login'),button=form.querySelector('button'),info=$('#message')
 const storage='yb-mail-'+new URL(window.YANBU.url).hostname
 let until=0,pending=false,timer
 try{until=Number(localStorage.getItem(storage))||0}catch{}
 function tick(){
  if(!form.isConnected){clearInterval(timer);return}
  const left=Math.ceil((until-Date.now())/1000)
  button.disabled=pending||left>0
  button.textContent=pending?'正在发送…':left>0?'请等待 '+left+' 秒':'发送登录链接'
 }
 function wait(seconds){
  until=Date.now()+seconds*1000
  try{localStorage.setItem(storage,String(until))}catch{}
 }
 if(until>Date.now()&&!message)info.textContent='请先查看收件箱和垃圾邮件。倒计时结束仅表示可以重新尝试。'
 tick();timer=setInterval(tick,1000)
 form.onsubmit=async e=>{
  e.preventDefault()
  try{until=Math.max(until,Number(localStorage.getItem(storage))||0)}catch{}
  if(pending||Date.now()<until){tick();return}
  pending=true;tick();info.textContent='正在发送…'
  try{
   await result(client.auth.signInWithOtp({email:form.elements.namedItem('email').value.trim(),options:{shouldCreateUser:false,emailRedirectTo:location.href.split(/[?#]/)[0]}}))
   wait(60);info.textContent='请检查收件箱和垃圾邮件，用当前浏览器打开最新登录链接。请勿重复申请。'
  }catch(err){
   const code=err.code||'',msg=err.message||''
   if(code==='over_email_send_rate_limit'||/email rate limit/i.test(msg)){
    wait(60);info.textContent='邮件发送受限。内置服务全项目每小时仅 2 封，请暂停申请约 1 小时。倒计时仅防重复点击。管理员请检查 SMTP 和邮件额度。'
   }else if(code==='over_request_rate_limit'){
    wait(180);info.textContent='当前网络请求过多，请等几分钟再试。'
   }else if(code!=='email_address_not_authorized'&&(err.status===429||/rate limit|after \d+ seconds/i.test(msg))){
    wait(60);info.textContent='请求受到限制，请至少等待 60 秒。若仍失败，请管理员核对发信额度和认证日志。'
   }else if(code==='email_address_not_authorized'){
    info.textContent='当前邮件服务不允许向此地址发信，请管理员配置自定义 SMTP。'
   }else info.textContent=errorText(err)
   if(code)info.textContent+='（'+code+'）'
  }finally{pending=false;tick()}
 }

}
function reset(){
 generation++;me=null;lab=null;people=[];locations=[];db={rows:[],log:[],threshold:30};live=false
 if(channel)client.removeChannel(channel);channel=null;dlg.close();dlg.innerHTML='';$('header').hidden=true;main.innerHTML='';$('output').hidden=true
}
async function logout(){
 reset();activeId=''
 try{await result(client.auth.signOut({scope:'local'}));location.replace(location.pathname)}
 catch(e){landing('退出失败','<p>请检查网络并重试。</p>'+btn('重试','logout()'))}
}
function switchUser(id){
 if(activeId===id&&id)return
 reset();activeId=id;page=0;filter=place=query=cat=''
 if(!id){login();return}
 landing('正在加载','<p>正在核验成员身份…</p>');loadData()
}
function syncLabel(){if($('#sync'))$('#sync').textContent=(live?'实时同步':'定时刷新')+' · '+updated+'　刷新'}
let defer
function watch(){
 if(channel)return
 let token=generation
 channel=client.channel('lab-'+uuid())
 for(const name of ['labs','members','locations','reagents','reagent_batches','stock_records','instruments','instrument_records']){
 channel.on('postgres_changes',{event:'*',schema:'public',table:'yb_'+name},()=>{clearTimeout(defer);defer=setTimeout(loadData,350)})}
 channel.subscribe(s=>{if(token!==generation)return;live=s==='SUBSCRIBED';syncLabel()})
}
async function all(table,key){
 let a=[]
 for(;;){const part=await result(client.from('yb_'+table).select('*').order(key).range(a.length,a.length+499));a.push(...part);if(part.length<500)return a}
}
async function loadData(){
 if(!activeId)return
 if(loading){again=true;return}
 loading=true;let token=generation
 try{
 const member=await result(client.from('yb_members').select('*').eq('user_id',activeId).eq('active',true).maybeSingle())
 if(token!==generation)return
 if(!member){reset();landing('暂未授权','<p>请将下面的登录 UID 交给实验室管理员登记或启用。</p><code>'+esc(activeId)+'</code><div class="actions">'+btn('重新检查','loadData()')+btn('退出','logout()')+'</div>');return}
 const recent=t=>result(client.from('yb_'+t).select('*').order(t==='stock_records'?'created_at':'started_at',{ascending:false}).limit(150))
 const [settingsRow,users,locs,items,equip,stockLog,useLog,uses]=await Promise.all([
 result(client.from('yb_labs').select('*').single()),all('members','user_id'),all('locations','id'),all('inventory','batch_id'),all('instruments','id'),recent('stock_records'),recent('instrument_records'),result(client.from('yb_instrument_records').select('*').is('ended_at',null))])
 if(token!==generation)return
 if(me&&me.role!==member.role)dlg.close()
 me=member;lab=settingsRow;people=users;locations=locs.filter(x=>!x.archived)
 const rows=items.map(x=>({...x,id:x.batch_id,code:x.batch_code,owner:x.owner_name,cat:x.category,exp:x.expires_on,qty:x.quantity,loc:x.location})).concat(equip.filter(x=>!x.archived).map(x=>({...x,inst:true,code:x.asset_code,spec:x.model,owner:x.owner_name,check:x.calibration_due,loc:locs.find(l=>l.id===x.location_id)?.name,use:uses.find(u=>u.instrument_id===x.id)})))
 const name=id=>rows.find(x=>x.id===id)?.name||'已归档'
 const entries=stockLog.map(x=>({name:name(x.batch_id),action:person(x.actor_id)+' · '+({in:'入库',out:'领用',return:'归还',adjust:'调整'}[x.action])+' '+x.delta+' 瓶',time:fmt(x.created_at)}))
 for(const x of useLog){entries.push({name:name(x.instrument_id),action:person(x.user_id)+' · 使用仪器',time:fmt(x.started_at)});if(x.ended_at)entries.push({name:name(x.instrument_id),action:person(x.ended_by)+' · 结束仪器使用',time:fmt(x.ended_at)})}
 db={threshold:lab.warning_days,rows,log:entries.sort((a,b)=>b.time.localeCompare(a.time))}
 $('#user').textContent=me.display_name.slice(0,1);$('header').hidden=false
 updated=fmt(Date.now()).slice(11)
 const focus=document.activeElement?.id==='q',start=focus?$('#q').selectionStart:0
 render();if(focus&&$('#q')){$('#q').focus();$('#q').setSelectionRange(start,start)}
 watch()
 }catch(e){if(token!==generation)return;reset();landing('台账加载失败','<p>'+esc(errorText(e))+'</p><div class="actions">'+btn('重试','loadData()',true)+btn('退出','logout()')+'</div>')}
 finally{loading=false;if(again){again=false;loadData()}}
}
function person(id){return people.find(x=>x.user_id===id)?.display_name||'历史成员'}
async function boot(){
 const {url,key}=window.YANBU||{}
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!/^sb_publishable_[\w-]+$/.test(key)){
 landing('尚未连接实验室','<p>请管理员使用压缩包里的 02-Config.html 生成 config.js，替换 docs 中的同名文件并重新发布。</p>');return}
 if(location.protocol!=='https:'&&location.hostname!=='localhost'){landing('请通过 HTTPS 打开','<p>请访问部署后的 GitHub Pages 网址。</p>');return}
 client=makeClient(url,key,{auth:{flowType:'pkce',detectSessionInUrl:false,storageKey:'yanbu-'+new URL(url).hostname+'-'+location.pathname}})
 const params=new URLSearchParams(location.search)
 if(params.has('code')||params.has('error')||location.hash.includes('access_token')||location.hash.includes('error=')){
  history.replaceState(null,'',location.pathname)
  if(!params.has('code')){login('请从本页重新申请登录链接。');return}
  try{await result(client.auth.exchangeCodeForSession(params.get('code')))}catch{login('链接过期或浏览器不同，请重新申请。');return}
 }
 client.auth.onAuthStateChange((event,s)=>{if(event==='SIGNED_OUT'||s?.user)setTimeout(()=>switchUser(s?.user?.id||''),0)})
 const {session}=await result(client.auth.getSession())
 switchUser(session?.user?.id||'')
 setInterval(()=>{if(!document.hidden&&me)loadData()},60000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&activeId)loadData()})
}
function field(k,title,value='',type='text',optional=false){
 const attrs=`name="${k}" ${optional?'':'required'}`
 return `<label>${title}${Array.isArray(type)?'<select '+attrs+'>'+type.map(([v,t])=>`<option value="${esc(v)}" ${v===value?'selected':''}>${esc(t)}</option>`).join('')+'</select>':`<input ${attrs} type="${type}" maxlength="160" value="${esc(value)}" ${k==='loc'?'list="places"':''} ${type==='number'?'step="1" min="0" max="2147483647"':''}>`}</label>`
}
function formBox(title,html,job,label='保存',hint='',message){
 modal(title,`<form id="entry">${hint}<div class="fields">${html}</div><div class="actions">${btn('取消','dlg.close()')}<button class="btn primary">${label}</button></div></form>`)
 $('#entry').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));for(const k in d)d[k]=d[k].trim();run(()=>job(d),message)}
}
function details(r){
 let lines=[['名称',r.name],['编号',r.code],['规格',r.spec],['品牌',r.brand],['位置',r.loc],['负责人',r.owner],...(r.inst?[['当前使用人',r.use?person(r.use.user_id):''],['下次校准',r.check]]:[['分类',r.cat],['CAS',r.cas],['入库日期',r.received_on],['到期日期',r.exp],['库存',r.qty+' '+r.unit]]),['备注',r.note]]
 return '<dl>'+lines.filter(a=>a[1]).map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'
}
function edit(id,inst=false){
 if(!id)return register(inst)
 const r=db.rows.find(x=>x.id===id);if(!r)return toast('该记录已变更，请刷新')
 let actions=''
 if(writer()){
  if(r.inst){
   if(r.status==='空闲')actions+=btn('开始使用',`useDevice('${id}','start')`,true)
   if(r.use&&(r.use.user_id===me.user_id||admin()))actions+=btn('结束使用',`useDevice('${id}','end')`,true)
   if(admin()&&!r.use)for(const [a,v] of [['ready','空闲'],['maintenance','维护中'],['disable','停用']])if(v!==r.status)actions+=btn('设为'+v,`useDevice('${id}','${a}')`)
  }else{
   for(const [a,v] of Object.entries(actionsMap))if((a!=='adjust'||admin())&&(a!=='out'||(r.qty>0&&days(r)>=0)))actions+=btn(v,`movement('${id}','${a}')`,a==='out')
  }
 }
 actions+=btn('查看记录',`recordLog('${id}',${!!r.inst})`)
 if(admin()){
 actions+=btn('编辑资料',`register(${!!r.inst},'${id}')`)
 if(!r.inst)actions+=btn('试剂信息',`editMaster('${id}')`)
 if(!r.qty&&!r.use)actions+=btn('归档',`archive('${id}')`)
 }
 modal((r.inst?'仪器':'批次')+'详情 · '+esc(status(r)),details(r)+'<div class="actions wrapBtns">'+actions+'</div>')
}
const actionsMap={in:'入库',out:'领用',return:'归还',adjust:'盘点调整'}
function movement(id,a){
 const r=db.rows.find(x=>x.id===id),req=uuid()
 if(!r)return
 const adj=a==='adjust'
 formBox(actionsMap[a]+' · '+esc(r.name),field('amount',adj?'调整后总量（瓶）':'数量（瓶）',adj?r.qty:1,'number')+field('note',adj?'调整原因':'备注（选填）','','text',!adj),async d=>{
 if(adj&&r.qty!==db.rows.find(x=>x.id===id)?.qty)throw Error('库存刚刚发生变化，请重新打开盘点')
 const amount=+d.amount-(adj?r.qty:0)
 if(!amount)throw Error('变动数量不能为零')
 await result(adj?client.rpc('yb_count_stock',{p_batch:id,p_before:r.qty,p_after:+d.amount,p_request:req,p_note:d.note}):client.rpc('yb_move_stock',{p_batch:id,p_action:a,p_amount:amount,p_request:req,p_note:d.note}))
 },'确认'+actionsMap[a],'<p>'+esc(r.code)+' · '+esc(r.loc)+' · 当前 '+r.qty+' 瓶</p>')
}
function useDevice(id,a){
 formBox('仪器登记',field('note','使用备注（选填）','','text',true),d=>result(client.rpc('yb_use_instrument',{p_instrument:id,p_action:a,p_note:d.note})),'确认'+({start:'开始使用',end:'结束使用',ready:'恢复空闲',maintenance:'维护',disable:'停用'}[a]),'<p>'+esc(db.rows.find(x=>x.id===id)?.name)+'</p>')
}
const update=(table,id,data)=>result(client.from('yb_'+table).update(data).eq('id',id).select('id').single())
function archive(id){
 const r=db.rows.find(x=>x.id===id);if(r&&confirm('归档后将从当前列表移除，历史记录保留。确认归档「'+r.name+'」？'))run(()=>update(r.inst?'instruments':'reagent_batches',id,{archived:true}),'已归档')
}
const pairs=arr=>arr.map(x=>[x,x])
function masterFields(r){return field('name','试剂名称',r.name)+field('spec','包装规格',r.spec)+field('brand','品牌（选填）',r.brand,'text',true)+field('cas','CAS 号（选填）',r.cas,'text',true)+field('cat','分类',r.cat,pairs(cats))}
function editMaster(id){
 const r=db.rows.find(x=>x.id===id);if(!r)return
 formBox('试剂基础信息',masterFields(r),d=>update('reagents',r.reagent_id,{name:d.name,spec:d.spec,brand:d.brand,cas:d.cas,category:d.cat}),'保存修改','<p>修改会同步到该试剂的所有批次。</p>')
}
function register(inst,id){
 if(!writer()||(id&&!admin()))return
 const r=id?db.rows.find(x=>x.id===id):{}
 if(!r)return
 let h=inst?field('name','仪器名称',r.name)+field('spec','规格型号',r.spec)+field('brand','品牌（选填）',r.brand,'text',true)+field('check','下次校准（选填）',r.check,'date',true):id?'':masterFields(r)
 h+=field('code',inst?'资产编号':'试剂批号',r.code)+field('loc','存放位置',r.loc)+'<datalist id="places">'+options(locations.map(l=>l.name))+'</datalist>'
 if(!inst)h+=field('exp','到期日期',r.exp,'date')+(id?field('received_on','入库日期',r.received_on,'date'):field('qty','初始库存（瓶）',1,'number'))
 h+=field('owner','负责人（选填）',r.owner,'text',true)+field('note','备注（选填）',r.note,'text',true)
 formBox((id?'编辑':'新增')+(inst?'仪器':'试剂批次'),h,async d=>{
 if(!id){await result(client.rpc('yb_register',{p_rows:[{...d,inst}]}));return}
 let loc=locations.find(l=>l.name===d.loc)
 if(!loc)loc=await result(client.from('yb_locations').insert({name:d.loc}).select('id').single())
 const base={owner_name:d.owner,note:d.note,location_id:loc.id}
 if(inst)await update('instruments',id,{...base,name:d.name,model:d.spec,asset_code:d.code,brand:d.brand,calibration_due:d.check||null})
 else await update('reagent_batches',id,{...base,batch_code:d.code,expires_on:d.exp,received_on:d.received_on})
 },'保存',!id&&!inst?'<p>相同批次补货，请在原批次详情中选择“入库”。</p>':'')
}
function settings(){
 const menu=btn('操作记录','logs()')+btn('刷新台账','dlg.close();loadData()')+(admin()?btn('成员管理','memberList()',true)+btn('提醒与名称','preferences()')+btn('导入旧版 CSV','importDialog()')+btn('审计日志','audit()'):'')
 modal('个人中心','<h3>'+esc(me.display_name)+' · '+roles[me.role]+'</h3><small>'+esc(lab.name)+' · 提前 '+db.threshold+' 天提醒</small><code>'+esc(me.user_id)+'</code><div class="actions wrapBtns">'+menu+btn('退出登录','logout()')+'</div>')
}
function preferences(){formBox('台账设置',field('name','实验室名称',lab.name)+field('days','临期提醒天数',db.threshold,'number'),d=>update('labs',1,{name:d.name,warning_days:+d.days}))}
function memberList(){
 if(!admin())return
 modal('成员管理',btn('登记已有账号','memberForm()',true)+people.map(x=>`<button class="event full" onclick="memberForm('${x.user_id}')"><span>${esc(x.display_name)}<small>${roles[x.role]} · ${x.active?'启用':'停用'}</small></span>${ic(9)}</button>`).join(''))
}
function memberForm(id){
 const m=people.find(x=>x.user_id===id)||{}
 formBox('成员权限',(id?'':field('uid','登录账号 UID'))+field('name','姓名',m.display_name)+field('role','权限',m.role||'member',Object.entries(roles))+field('active','状态',String(m.active??true),[['true','启用'],['false','停用']]),async d=>{
 const uid=id||d.uid
 if(!id&&people.some(x=>x.user_id===uid.toLowerCase()))throw Error('账号已登记，请从成员列表修改')
 if(!confirm('确认将 '+d.name+' 设为'+roles[d.role]+'（'+(d.active==='true'?'启用':'停用')+'）？'))return false
 await result(client.rpc('yb_manage_member',{p_user:uid,p_name:d.name,p_role:d.role,p_active:d.active==='true'}))
 },'保存',id?'<code>'+id+'</code>':'<p>先在 Supabase → Authentication → Users 创建或邀请账号，然后复制其 UID。</p>')
}
async function showRecords(title,req,format){
 let uid=activeId
 try{const data=await result(req);if(uid!==activeId||!me)return
 modal(title,data.map(x=>'<div class="entry">'+esc(format(x))+'</div>').join('')||'<p>暂无记录</p>')}catch(e){toast(errorText(e))}
}
function recordLog(id,inst){
 showRecords('最近 100 条记录',client.from(inst?'yb_instrument_records':'yb_stock_records').select('*').eq(inst?'instrument_id':'batch_id',id).order(inst?'started_at':'created_at',{ascending:false}).limit(100),
 x=>inst?person(x.user_id)+' · '+fmt(x.started_at)+' 至 '+(x.ended_at?fmt(x.ended_at):'使用中')+' '+(x.note||''):fmt(x.created_at)+' · '+person(x.actor_id)+' · '+actionsMap[x.action]+' '+x.before_qty+' → '+x.after_qty+' '+(x.note||''))
}
function audit(){if(admin())showRecords('最近 100 条审计记录',client.from('yb_operation_logs').select('*').order('created_at',{ascending:false}).limit(100),x=>fmt(x.created_at)+' · '+(x.actor_id?person(x.actor_id):'数据库后台')+' · '+x.source_table+' · '+x.action+'\n'+JSON.stringify(x.new_row||x.old_row))}
function importDialog(){
 if(!admin())return
 modal('导入原版首页 CSV','<p>自动排除标记为示例的记录。使用中的仪器导入为空闲，请重新登记使用人。仅导入当前库存，入库日期记为今天。</p><input type="file" id="file" accept=".csv"><p id="preview"></p><button id="upload" disabled class="btn primary">确认导入</button>')
 $('#file').onchange=async e=>{
 const file=e.target.files[0],b=$('#upload'),p=$('#preview');b.disabled=true
 try{
 if(!file||file.size>3000000)throw Error('请选择小于 3 MB 的原版 CSV')
 const parsed=csvParser.parse(await file.text(),{skipEmptyLines:true,delimiter:','})
 const [head,...body]=parsed.data
 if(parsed.errors.length||head.join(',')!=='类型,名称,批号或资产编号,规格型号,品牌,CAS,位置,分类,库存（瓶）,到期日,状态,负责人,下次校准,备注,示例')throw Error('请直接使用原版首页导出的 CSV 文件')
 const a=[]
 for(const row of body){
 if(row.length!==15||!['是','否'].includes(row[14]))throw Error('请检查 CSV 列数和示例标识')
 if(row[14]==='是')continue
 const [type,name,code,spec,brand,cas,loc,cat,qty,exp,status,owner,check,note]=row
 const inst=type==='仪器'
 if((!inst&&(type!=='试剂'||!cats.includes(cat)||!/^\d+$/.test(qty)||!/^\d{4}-\d\d-\d\d$/.test(exp)))||!name||!loc||!code)throw Error('数据格式有误，请检查 '+name)
 a.push({inst,name,code,spec,brand,cas,loc,cat,qty,exp,status,owner,check,note})
 }
 if(!a.length||a.length>500)throw Error('去除示例后应有 1 至 500 条正式记录')
 p.textContent='将导入 '+a.filter(r=>!r.inst).length+' 批试剂、'+a.filter(r=>r.inst).length+' 台仪器。重复编号或格式错误会取消整次导入。'
 b.disabled=false;b.onclick=()=>run(()=>result(client.rpc('yb_register',{p_rows:a})),'导入完成')
 }catch(e){p.textContent=errorText(e)}
 }
}
boot().catch(e=>landing('连接失败','<p>'+esc(errorText(e))+'</p>'+btn('重新加载','location.reload()')))
