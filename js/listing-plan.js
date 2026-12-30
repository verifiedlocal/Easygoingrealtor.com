// Listing plan builder, shared by /selling/ and /selling-parkway-fields/. Services and prices live in MENU below.
(function(){
  var SCRIPT_URL = window.EGR_SCRIPT_URL || ""; // set in /js/config.js
  var REPORT_URL = "/parkway-fields-report/"; // the "Not ready yet?" link
  document.getElementById('ctlp-report').href = REPORT_URL;
  function $(id){return document.getElementById(id);}
  $('ctlp-nr').onclick=function(){ $('ctlp-rep').hidden=!$('ctlp-rep').hidden; };
  if($('ctlp-pf-yes')){
  $('ctlp-pf-yes').onclick=function(){ this.classList.add('sel'); $('ctlp-pf-no').classList.remove('sel'); $('ctlp-pf').hidden=false; $('ctlp-rform').hidden=true; };
  $('ctlp-pf-no').onclick=function(){ this.classList.add('sel'); $('ctlp-pf-yes').classList.remove('sel'); $('ctlp-pf').hidden=true; $('ctlp-rform').hidden=false; };
  }
  function send(data,ok,bad){
    if(!SCRIPT_URL){ bad('This form isn\'t connected yet. Please call or text <a href="tel:8019197574">801-919-7574</a>.'); return; }
    var body=new URLSearchParams(window.egrSource ? egrSource(data) : data), sent=false;
    if(window.egrDesk) egrDesk(body);
    try{ sent=navigator.sendBeacon && navigator.sendBeacon(SCRIPT_URL, body); }catch(x){}
    if(sent){ ok(); return; }
    fetch(SCRIPT_URL,{method:'POST',mode:'no-cors',body:body}).then(ok).catch(function(){ bad('Something went wrong. Please call or text <a href="tel:8019197574">801-919-7574</a>.'); });
  }
  $('ctlp-rform').addEventListener('submit',function(e){
    e.preventDefault(); var err=$('ctlp-rerr'); err.textContent='';
    var addr=$('ctlp-raddr').value.trim(), em=$('ctlp-remail').value.trim();
    if(!addr||!em){ err.textContent='Please add your address and email.'; return; }
    var data={type:'Value report request', address:addr, email:em, money:A.money, speed:A.speed, ease:A.ease, condition:A.condition, occupancy:A.occupancy};
    send(data, function(){ window.egrThanks(data); },
      function(m){ err.innerHTML=m; });
  });

  var root=document.getElementById('ctlp');
  var A={money:0,speed:0,ease:0,timeline:'',condition:'',occupancy:'',hometype:''};
  var step=1, plan=null;
  var PF=root.getAttribute('data-area')==='parkway-fields'; // Parkway Fields version
  var LAST=root.querySelectorAll('.step').length;

  // rating buttons
  root.querySelectorAll('.rate').forEach(function(r){
    var k=r.getAttribute('data-k'), box=r.querySelector('.scale');
    for(var i=1;i<=5;i++){(function(n){
      var b=document.createElement('button'); b.type='button'; b.textContent=n;
      b.setAttribute('aria-label',r.querySelector('b').textContent+': '+n+' of 5'+(n===3?', typical':''));
      b.onclick=function(){A[k]=n; box.querySelectorAll('button').forEach(function(x){x.classList.toggle('sel',x===b)}); check();};
      box.appendChild(b);})(i);}
  });
  // single-choice options
  root.querySelectorAll('[data-q]').forEach(function(g){
    var k=g.getAttribute('data-q');
    g.querySelectorAll('.opt').forEach(function(o){ o.type='button';
      o.onclick=function(){A[k]=o.getAttribute('data-v'); g.querySelectorAll('.opt').forEach(function(x){x.classList.toggle('sel',x===o)}); check();};
    });
  });
  function ready(s){
    if(s===1) return A.money&&A.speed&&A.ease;
    if(PF && s===4) return true; // the already-done list is optional
    return !!A[['','','condition','occupancy'][s]];
  }
  function check(){ var b=root.querySelector('.step[data-s="'+step+'"] [data-next]'); if(b) b.disabled=!ready(step); }
  function go(s,noScroll){
    step=s;
    root.querySelectorAll('.step').forEach(function(x){x.classList.toggle('show',+x.getAttribute('data-s')===s)});
    root.querySelectorAll('.prog i').forEach(function(x,i){x.classList.toggle('on',i<s)});
    if(s===LAST) render();
    check();
    if(!noScroll) try{ root.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){}
  }
  root.querySelectorAll('[data-next]').forEach(function(b){ b.onclick=function(){ if(ready(step)) go(step+1); }; });
  root.querySelectorAll('[data-back]').forEach(function(b){ b.onclick=function(){ go(step-1); }; });

  function buildPlan(){
    var M=A.money,S=A.speed,E=A.ease;
    var allHigh = M>=4&&S>=4&&E>=4 && Math.max(M,S,E)-Math.min(M,S,E)<=1;
    var p={};
    var lived = A.occupancy!=='vacant', notReady = A.condition!=='ready';
    var MENU = {
      drone:['Drone photos','$149',149], tour:['Virtual tour','$209',209], floor:['Floor plan mapping','$77',77],
      staging:['Professional staging','0.6% of sale price',0], vstage:['Virtual staging','$499',499],
      showcase:['Showcase video','$64',64], cinematic:['Cinematic video','$800',800], ads:['Online marketing ads','Budget you choose',0],
      openhouse:['Open house','By request',0], postcards:['1,000 mailed postcards','$1,250 ($1.25 per card)',1250],
      storage:['Unlimited storage units','$2,499',2499], cleaning:['Two professional cleanings','$500',500], dumpster:['Dumpster delivery','$650',650]
    };
    if(PF) delete MENU.openhouse; // included in the Parkway Fields base service
    var pick={}, why={};
    function add(k,r){ if(!pick[k]){ pick[k]=1; why[k]=r; } }
    var mTxt='You rated most money a '+M, sTxt='You rated a fast sale a '+S, eTxt='You rated least hassle a '+E;
    if(M>=3||S>=3) add('drone',(M>=S?mTxt:sTxt)+'. Aerial photos make your listing stand out in search results for very little cost, so more buyers click on it.');
    if(S>=3) add('tour',sTxt+'. Buyers who tour online first book showings faster, and the ones who come are already serious.');
    if(S>=4){ add('ads',sTxt+'. Ads put your home in front of local buyers on day one, when interest is highest.'); add('showcase',sTxt+'. A quick video gets shared on social media and keeps your listing in front of buyers.'); }
    if(M>=3 && lived) { add('staging',mTxt+'. Staged homes photograph better and tend to draw stronger offers, even when your own furniture is nice.'); add('storage','You will be living there and staging is in your plan, so storage gives your furniture and extras somewhere to go while the home is staged.'); }
    if(A.occupancy==='vacant'){ if(M>=3) add('staging',mTxt+' and your home will be empty. Empty rooms are hard for buyers to picture, and real furniture helps them see themselves there.'); else add('vstage','Your home will be empty, and you rated most money a '+M+'. Virtual staging furnishes the photos for much less than real staging.'); }
    if(E>=4 && lived){ add('storage',eTxt+'. Packing the extras once means less to keep tidy for every showing.'); add('cleaning',eTxt+'. A deep clean before photos and a move-out clean means two fewer big jobs for you.'); }
    if(A.occupancy==='partly') add('storage','You are partly moved out. Storage gives your packed boxes a home, so rooms look open in photos.');
    if(notReady && E>=3) add('dumpster','Your home needs some work and '+eTxt.charAt(0).toLowerCase()+eTxt.slice(1)+'. A dumpster clears repair debris and clutter in one trip.');
    if(A.condition==='work' && E>=4) add('cleaning','Your home needs real work and '+eTxt.charAt(0).toLowerCase()+eTxt.slice(1)+'. A deep clean after repairs and a move-out clean take those jobs off your list.');
    if(pick.tour) add('floor','It pairs with your virtual tour, so buyers can see how the rooms fit together.');
    p.menu=MENU; p.pick=pick; p.why=why;
    p.adds = Object.keys(pick).map(function(k){ return {k:k,name:MENU[k][0],price:MENU[k][1],cost:MENU[k][2],why:why[k]}; });
    p.other = Object.keys(MENU).filter(function(k){return !pick[k];}).map(function(k){return MENU[k][0]+' ('+MENU[k][1]+')';});
    var flat = p.adds.reduce(function(t,x){return t+x.cost;},0);
    var pct = 2.25 + (pick.staging?0.6:0);
    p.pkg = 'Base service + '+p.adds.length+' add-on'+(p.adds.length===1?'':'s');
    p.rate = pct.toFixed(2).replace(/0$/,'')+'%' + (flat?' + $'+flat.toLocaleString()+' in add-ons':'');
    p.variable = (pick.ads?['ad budget']:[]);
    p.includes = ['Market analysis and pricing strategy','Pre-listing advice on repairs and staging','Solar-lit yard sign','Professional photography','Paperwork, contracts and coordinating every party','Negotiation and appraisal help','Settlement review and attending closing'];

    // pricing strategy
    if(allHigh){ p.strat='Balanced'; p.price='Priced right at market. We fine-tune at your walkthrough.'; }
    else if(S>=4 && M>=4){ p.strat='Sharp and polished'; p.price='Priced right at market, with full presentation to stand out in week one.'; }
    else if(S>=4){ p.strat='Price to move'; p.price='Priced right at market so buyers act fast.'; }
    else if(M>=4){ p.strat='Full value'; p.price='Priced at full market value, with no rush to take the first offer.'; }
    else { p.strat='Market-matched'; p.price='Priced in line with recent nearby sales.'; }
    p.conc = (S>=4) ? 'Closing-cost credit offered up front' : 'Closing-cost credit ready, used only if needed';

    // extras based on situation
    p.extra=[];
    if(A.condition==='touch') p.extra.push('A short touch-up list with trusted local pros, finished before photos');
    if(A.condition==='work') p.extra.push('A side-by-side look at selling as-is vs. fixing first, so you know which nets more');
    if(A.occupancy==='lived') p.extra.push('A simple showing plan that works around your schedule');
    if(A.occupancy==='partly') p.extra.push('Help deciding what stays for photos and what goes to storage');
    if(E>=4) p.extra.push('We coordinate vendors, showings and paperwork, so you have fewer calls to make');
    if(A.timeline==='soon') p.extra.push('A fast prep schedule to get you on the market in about 2 to 3 weeks');
    if(A.timeline==='mid'||A.timeline==='later') p.extra.push('A prep timeline, so we list in the best season for your price');
    if(A.hometype==='sfh-bsmt') p.extra.push('Your finished basement featured front and center, since it\'s space buyers would otherwise pay to finish');
    if(A.hometype==='town') p.extra.push('Marketing aimed at first-time and move-down buyers');

    if(PF){
      p.done = Array.prototype.slice.call(root.querySelectorAll('[data-done]:checked')).map(function(c){return c.value;});
      p.loan = !!root.querySelector('[data-loan]:checked'); p.warranty = !!root.querySelector('[data-warranty]:checked');
      p.extra.unshift('PARKWAY FIELDS PLAN: compare against current builder offers', 'Open house included in base service');
      if(p.done.length) p.extra.push('Already done to their home: '+p.done.join(', '));
      if(p.loan) p.extra.push('Has an FHA or VA loan: check if a buyer can take it over');
      if(p.warranty) p.extra.push('Builder warranty still active: check if it transfers');
    }
    p.both = M>=4 && S>=4;
    p.exploring = A.timeline==='exploring';
    return p;
  }

  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});}
  var DESC = {
    base:'Market analysis and pricing strategy, advice on repairs and staging before you list, a solar-lit yard sign, professional photography, all paperwork and contracts, coordinating every party, negotiation, appraisal help, reviewing your settlement statement and attending closing.',
    drone:'Aerial photos taken by a drone pilot. They show your home, the lot and what is nearby, like parks, trails and views.',
    tour:'A 3D walkthrough buyers can explore online from a phone or computer. Great for out-of-town buyers, and the people who book showings already know they like the layout.',
    floor:'A measured floor plan that shows the room layout and sizes. Most useful when the layout is a selling point. If your layout is unusual, I will give you a second opinion first.',
    staging:'A professional stager temporarily replaces your furniture with hers, chosen to make each room look its best in photos and showings. Staged homes usually show better and draw stronger offers. Priced at 0.6% of the sale price.',
    vstage:'Furniture and decor added digitally to your listing photos. A low-cost option that works best for empty homes.',
    showcase:'A short video made from your listing photos, for social media and the listing.',
    cinematic:'A professionally filmed and edited video of your home. Best for higher-end homes.',
    ads:'Ads for your listing on Facebook and Instagram, shown to local buyers. You choose the budget.',
    openhouse:'An open house for your home. It isn\'t part of every plan, so check this if you want one, and we\'ll go over the details at your walkthrough.',
    postcards:'1,000 postcards about your home mailed to targeted addresses, at $1.25 per card.',
    storage:'Storage units at a facility you pick, in your name, with as many units as you need. I pay the bill until your home sells.',
    cleaning:'Two professional cleanings: a deep clean before photos and a move-out clean after you leave.',
    dumpster:'A dumpster delivered to your home and hauled away when you are done.'
  };
  // Parkway Fields only: what's included in the base service to compete with new builds
  function builders(p){
    var li=function(t,x){ return '<li><strong>'+t+'</strong> '+x+'</li>'; }, o='';
    o+=li('Builder offer check.','Before you list, I look up what builders are offering here and set your price and seller help against it.');
    o+=li('Side-by-side comparison.','Buyers see your home next to a similar new build: price, seller help and what each one still needs.');
    if(p.done.length) o+=li('Your already-done list.',esc(p.done.join(', '))+'. New-build buyers often pay for things like these after closing, so your listing will spell them out.');
    if(p.loan) o+=li('Your loan.','FHA and VA loans can often be taken over by a qualified buyer, with the lender\'s approval. I\'ll look into yours.');
    if(p.warranty) o+=li('Your builder warranty.','I\'ll check whether what\'s left can transfer to the buyer. If it can, it goes in the listing.');
    o+=li('Seller help, decided up front.','We\'ll pick your number before you list, so a buyer quoting a builder\'s offer doesn\'t catch you off guard.');
    return '<div class="sec bld"><h5>How we\'ll compete with the builders <em class="tag">Included</em></h5><ul>'+o+'</ul></div>';
  }
  function render(){
    plan=buildPlan();
    var M=plan.menu, keys=Object.keys(M).sort(function(a,b){return (plan.pick[b]?1:0)-(plan.pick[a]?1:0);});
    var h='';
    h+='<div class="plan"><p class="kick">Tailored to your needs</p><h4 id="ctlp-total"></h4><p class="rate2" id="ctlp-totnote"></p></div>';
    function row(k){ return '<li><label class="ck"><input type="checkbox" data-add="'+k+'"'+(plan.pick[k]?' checked':'')+'><span class="nm"><strong>'+esc(M[k][0])+'</strong> &middot; '+esc(M[k][1])+'</span></label><details><summary>'+(plan.pick[k]?'What\'s this and why?':'What\'s this?')+'</summary><p>'+esc(DESC[k])+'</p>'+(plan.pick[k]?'<p class="whyme"><strong>Why it\'s recommended for you:</strong> '+esc(plan.why[k])+'</p>':'')+'</details></li>'; }
    var rec=keys.filter(function(k){return plan.pick[k];}), oth=keys.filter(function(k){return !plan.pick[k];});
    h+='<div class="sec"><h5>Recommended for you</h5><p class="hint" style="margin:0 0 4px">Uncheck anything you don\'t want. The total updates as you go.</p><ul class="svc"><li><label class="ck"><input type="checkbox" checked disabled><span class="nm"><strong>Base service</strong> &middot; 2.25%</span></label><details><summary>What\'s this?</summary><p>'+esc(DESC.base)+'</p></details></li>'+(PF?'<li><label class="ck"><input type="checkbox" checked disabled><span class="nm"><strong>Open house</strong> &middot; Included</span></label><details><summary>What\'s this?</summary><p>An open house for your home, included in the base service at no added cost.</p></details></li>':'')+rec.map(row).join('')+'</ul></div>';
    if(oth.length) h+='<details class="sec more"><summary>Add more services</summary><ul class="svc">'+oth.map(row).join('')+'</ul></details>';
    h+='<div class="sec"><h5>Pricing: '+esc(plan.strat)+'</h5><p style="margin:0">'+esc(plan.price)+' '+esc(plan.conc)+'.</p></div>';
    if(plan.both) h+='<div class="bm">Most money and a fast sale usually go together. Homes priced right at market get their best offers in the first two weeks.</div>';
    if(PF) h+=builders(plan);
    else h+='<div class="bm">Every plan is priced against nearby competition, including new builds and their incentives.</div>';
    var box=document.getElementById('ctlp-result'); box.innerHTML=h;
    box.querySelectorAll('[data-add]').forEach(function(c){ c.onchange=total; });
    total();
  }
  function selected(){ return Array.prototype.slice.call(document.querySelectorAll('#ctlp [data-add]:checked')).map(function(c){return c.getAttribute('data-add');}); }
  function total(){
    var M=plan.menu, sel=selected(), flat=0, pct=2.25, ads=false;
    sel.forEach(function(k){ flat+=M[k][2]; if(k==='staging') pct+=0.6; if(k==='ads') ads=true; });
    plan.sel=sel;
    plan.rate=pct.toFixed(2).replace(/0$/,'')+'%'+(flat?' + $'+flat.toLocaleString():'');
    document.getElementById('ctlp-total').textContent=plan.rate;
    document.getElementById('ctlp-totnote').textContent='Estimated fee'+(ads?', plus your ad budget':'')+'. Add-ons are paid at closing.';
  }

  // submit
  var form=document.getElementById('ctlp-form');
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var err=document.getElementById('ctlp-err'); err.textContent='';
    var f=new FormData(form);
    if(!f.get('name')||!f.get('address')){ err.textContent='Please add your name and home address.'; return; }
    if(!f.get('phone')&&!f.get('email')){ err.textContent='Please add a phone number or email so we can reach you.'; return; }
    var data={ type:'Walkthrough request', name:f.get('name'), address:f.get('address'), phone:f.get('phone'), email:f.get('email'), besttime:'', notes:'',
      money:A.money, speed:A.speed, ease:A.ease, timeline:A.timeline, condition:A.condition, occupancy:A.occupancy, hometype:A.hometype,
      package:plan.sel.map(function(k){return plan.menu[k][0]+' ('+plan.menu[k][1]+')'}).join(' | '), rate:plan.rate+(plan.sel.indexOf('ads')>-1?' + ad budget':''), strategy:plan.strat, concession:plan.conc, extras:plan.extra.join(' | ') };
    var body=new URLSearchParams(window.egrSource ? egrSource(data) : data);
    if(window.egrDesk) egrDesk(body);
    var done=function(){ window.egrThanks(data); };
    if(!SCRIPT_URL){ err.innerHTML='This form isn\'t connected yet. Please call or text <a href="tel:8019197574">801-919-7574</a>.'; return; }
    var sent=false;
    try{ sent=navigator.sendBeacon && navigator.sendBeacon(SCRIPT_URL, body); }catch(x){}
    if(sent){ done(); return; }
    fetch(SCRIPT_URL,{method:'POST',mode:'no-cors',body:body}).then(done).catch(function(){ err.innerHTML='Something went wrong. Please call or text <a href="tel:8019197574">801-919-7574</a>.'; });
  });

  go(1,true);
})();
