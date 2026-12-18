/* Reeact Inventories.
   Two small things: the mobile menu, and the price estimator on the contact page.
   Every page reads and works with this file blocked. */
(function(){
  /* While the mobile menu is open the page behind it must not scroll (iOS ignores overflow:hidden),
     so the body is pinned where it was and put back on close */
  var savedY=0;
  function lockScroll(on){
    var b=document.body;
    if(on){ savedY=window.pageYOffset||0; b.style.top=(-savedY)+'px'; b.classList.add('menu-open'); }
    else { b.classList.remove('menu-open'); b.style.top=''; window.scrollTo({top:savedY,left:0,behavior:'instant'}); }
  }
  /* Every burger opens the menu it names in aria-controls (bar menu, homepage cover menu) */
  [].forEach.call(document.querySelectorAll('.burger[aria-controls]'),function(b){
    var m=document.getElementById(b.getAttribute('aria-controls'));
    if(m) b.addEventListener('click',function(){
      var open=m.hasAttribute('data-open');
      if(open){ m.removeAttribute('data-open'); m.hidden=true; b.setAttribute('aria-expanded','false'); }
      else { m.setAttribute('data-open','1'); m.hidden=false; b.setAttribute('aria-expanded','true'); }
      lockScroll(!open);
    });
  });

  /* Homepage: once the cover has scrolled away, the cover burger floats top right */
  var lp=document.querySelector('.landing'), lpb=document.getElementById('lpburger');
  if(lp&&lpb){
    var past=function(){ document.body.classList.toggle('lp-past', lp.getBoundingClientRect().bottom < 70); };
    window.addEventListener('scroll', past, {passive:true}); window.addEventListener('resize', past); past();
  }

  /* ---- price estimator: same tables and rules as the original quote wizard ---- */
  var box=document.getElementById('est');
  if(!box) return;
  var INV_UNF=[130,145,175,200,230,null], INV_FUR=[145,160,190,215,245,null],
      OUT_UNF=[120,135,165,190,220,null], OUT_FUR=[135,150,180,205,235,null],
      INTERIM=[80,85,100,105,115,null],
      HEAVY=20, EXTRA=10, SUN=50;
  var svc=document.getElementById('estSvc'), beds=document.getElementById('estBeds'),
      furn=document.getElementById('estFurn'), extra=document.getElementById('estExtra'),
      sun=document.getElementById('estSun'), out=document.getElementById('estVal'),
      note=document.getElementById('estNote'), hidden=document.getElementById('estHidden');
  var CUSTOM=box.getAttribute('data-custom')||'', NOTE=note?note.textContent:'';
  var furnRow=furn?furn.closest('.field'):null, extraRow=extra?extra.closest('.field'):null;

  function table(){
    var s=+svc.value, f=+furn.value;
    if(s===0) return f===0?INV_UNF:INV_FUR;
    if(s===1) return f===0?OUT_UNF:OUT_FUR;
    if(s===2) return INTERIM;
    return null;                     // snagging, commercial, record keeping, something else
  }
  function calc(){
    var s=+svc.value, interim=(s===2), bespoke=(s>2);
    if(furnRow) furnRow.hidden = interim||bespoke;
    if(extraRow) extraRow.hidden = interim||bespoke;
    if(bespoke){ show(null, CUSTOM); return; }
    var tb=table(); if(!tb){ show(null, CUSTOM); return; }
    var base=tb[+beds.value];
    if(base==null){ show(null, CUSTOM); return; }   // more than five bedrooms
    var p=base;
    if(!interim && +furn.value===2) p+=HEAVY;
    if(!interim) p+=(+extra.value)*EXTRA;
    if(sun.checked) p+=SUN;
    show(p, NOTE);
  }
  function show(p, msg){
    out.textContent = p==null ? '—' : '£'+p;
    if(note) note.textContent = msg;
    if(hidden) hidden.value = p==null ? 'quoted individually' : '£'+p;
  }
  [svc,beds,furn,extra,sun].forEach(function(el){
    if(el){ el.addEventListener('change', calc); el.addEventListener('input', calc); }
  });
  box.hidden=false;
  calc();
})();

/* ---- booking calendar: the original month grid, as a progressive enhancement.
        No JavaScript: the native date field is used instead. ---- */
(function(){
  var grid=document.getElementById('bkCal'), input=document.getElementById('bkDate'),
      field=document.getElementById('bkDateField'), lab=document.getElementById('bkDateLabel'),
      out=document.getElementById('bkDateOut'), form=document.getElementById('bkForm');
  if(!grid||!input||!field) return;

  /* England and Wales. This list runs out at the end of 2027: add the next years. */
  var BANK_HOLS={'2026-12-25':1,'2026-12-28':1,'2027-01-01':1,'2027-03-26':1,'2027-03-29':1,
                 '2027-05-03':1,'2027-05-31':1,'2027-08-30':1,'2027-12-27':1,'2027-12-28':1};
  var loc=(document.documentElement.lang==='it')?'it-IT':'en-GB';
  var Y=null,M=null,picked=null;

  function key(dt){ return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0'); }
  function isBH(dt){ return !!BANK_HOLS[key(dt)]; }

  function draw(){
    var now=new Date(); now.setHours(0,0,0,0);
    if(Y===null){ Y=now.getFullYear(); M=now.getMonth(); }
    var first=new Date(Y,M,1), days=new Date(Y,M+1,0).getDate(), lead=(first.getDay()+6)%7;
    var atMin=(Y===now.getFullYear()&&M===now.getMonth());
    var dow='';
    for(var i=0;i<7;i++){ var ref=new Date(2024,0,1+i);
      dow+='<div class="cal-dow">'+ref.toLocaleDateString(loc,{weekday:'short'}).slice(0,2)+'</div>'; }
    var cells='';
    for(var l=0;l<lead;l++) cells+='<div class="cal-e"></div>';
    for(var n=1;n<=days;n++){
      var dt=new Date(Y,M,n), past=dt<now, bh=isBH(dt), sur=(dt.getDay()===0||bh);
      var on=(picked&&key(picked)===key(dt));
      cells+='<button type="button" class="cal-d'+(sur?' sun':'')+(on?' on':'')+'"'+
             (past?' disabled':'')+(bh?' title="Bank holiday"':'')+
             ' data-d="'+n+'">'+n+'</button>';
    }
    grid.innerHTML='<div class="cal-head">'+
      '<button type="button" class="cal-nav" data-step="-1"'+(atMin?' disabled':'')+'>‹</button>'+
      '<b>'+first.toLocaleDateString(loc,{month:'long',year:'numeric'})+'</b>'+
      '<button type="button" class="cal-nav" data-step="1">›</button></div>'+
      '<div class="cal-grid">'+dow+cells+'</div>';
  }

  grid.addEventListener('click',function(ev){
    var b=ev.target.closest('button'); if(!b||b.disabled) return;
    if(b.dataset.step){ M+=(+b.dataset.step); if(M<0){M=11;Y--;} if(M>11){M=0;Y++;} draw(); return; }
    if(b.dataset.d){
      picked=new Date(Y,M,+b.dataset.d);
      input.value=key(picked);
      out.textContent=picked.toLocaleDateString(loc,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
      grid.classList.remove('is-missing');
      draw();
    }
  });

  /* swap the native field for the grid */
  input.removeAttribute('required');
  input.type='hidden';
  field.hidden=true;
  if(lab) lab.hidden=false;
  grid.hidden=false;
  draw();

  if(form) form.addEventListener('submit',function(ev){
    if(!input.value){
      ev.preventDefault();
      grid.classList.add('is-missing');
      grid.scrollIntoView({block:'center',behavior:'smooth'});
    }
  });
})();


/* ---- "Parliamo italiano." Shown once per visit on every English page, to
        everyone: plenty of Italians in London use an English phone. The button
        opens the Italian contact form. ---- */
(function(){
  if(document.documentElement.lang !== 'en') return;
  try { if(sessionStorage.getItem('it-offer') === 'no') return; } catch(e){}
  var alt = document.querySelector('link[rel="alternate"][hreflang="it"]');
  if(!alt) return;
  var href = alt.getAttribute('href') || '';
  var m = href.match(/reeactinventories\.com\/(.*)$/);
  var rel = m ? m[1] : 'it/';
  /* a path ending in a slash is a folder, which is a dead link when the site
     is opened from a folder rather than served, so name the file */
  if(rel === '' || rel.charAt(rel.length-1) === '/') rel = rel + 'index.html';
  if(rel.indexOf('it/') !== 0) rel = 'it/' + rel;

  var bar = document.createElement('div');
  bar.className = 'itbar';
  bar.innerHTML =
    '<div class="itbar-t"><b>Parliamo italiano.</b>' +
    '<span>Hai un immobile a Londra o lo gestisci dall\'Italia? Scrivici in italiano, ti rispondiamo in italiano.</span></div>' +
    '<a class="btn btn--solid" href="it/contatti.html" hreflang="it">Scrivici in italiano</a>' +
    '<button type="button" aria-label="Chiudi">&times;</button>';
  function done(){
    bar.removeAttribute('data-on');
    try { sessionStorage.setItem('it-offer','no'); } catch(e){}
  }
  /* closing it OR taking it both count as answered: somebody who has already
     been to the Italian side should not be asked again on the way back */
  bar.querySelector('button').addEventListener('click', done);
  bar.querySelector('a').addEventListener('click', done);
  document.body.appendChild(bar);
  setTimeout(function(){ bar.setAttribute('data-on','1'); }, 700);
})();

/* ---- the keys question reveals its follow-up ---- */
(function(){
  var sel=document.getElementById('cKeys'), fld=document.getElementById('cKeysFromField');
  if(!sel||!fld) return;
  function sync(){ fld.hidden = (sel.selectedIndex !== 1); }
  sel.addEventListener('change', sync); sync();
})();

/* ---- there is no estimator on the contact page any more. A price row, an
        "Ask us" row or a "more than five bedrooms" button still carries its
        choice over: we fill the enquiry form in instead. ---- */
(function(){
  var form=document.getElementById('enquiry');
  if(!form || document.getElementById('est')) return;
  var q=location.search;
  if(!/[?&](ask|svc)=/.test(q)) return;

  var it=(document.documentElement.lang === 'it');
  var SVC = it
    ? ['Inventario e check-in','Report di check-out','Ispezione intermedia',
       'Snagging per nuove costruzioni','Ispezione di immobili commerciali',
       'Ispezione di controllo periodico','Altro']
    : ['Inventory and check-in','Check-out report','Interim inspection',
       'Snagging for new builds','Commercial inspection',
       'Record keeping inspection','Something else'];
  var BEDS = it
    ? ['Monolocale o una camera','Due camere','Tre camere','Quattro camere',
       'Cinque camere','Pi\u00f9 di cinque']
    : ['Studio or one bedroom','Two bedrooms','Three bedrooms','Four bedrooms',
       'Five bedrooms','More than five'];

  var sel=document.getElementById('cSvc'), msg=document.getElementById('cMsg');

  function choose(name){
    if(!sel || !name) return false;
    var want=name.toLowerCase();
    for(var i=0;i<sel.options.length;i++){
      if(sel.options[i].text.toLowerCase() === want){ sel.selectedIndex=i; return true; }
    }
    return false;
  }
  function note(line){
    if(!msg) return;
    msg.value = msg.value ? (line + '\n\n' + msg.value) : (line + '\n\n');
  }
  function num(re){
    var m=q.match(re);
    return m ? parseInt(m[1],10) : -1;
  }

  var askM=q.match(/[?&]ask=([^&]*)/);
  if(askM){
    var what=decodeURIComponent(askM[1].replace(/\+/g,' '));
    if(!choose(what)) note(what);
    var kf=document.getElementById('cKeys'), kff=document.getElementById('cKeysFromField');
    if(kf && kf.closest('.field')) kf.closest('.field').hidden=true;
    if(kff) kff.hidden=true;
  } else {
    var si=num(/[?&]svc=(\d+)/), bi=num(/[?&]beds=(\d+)/);
    var name=(si>=0 && si<SVC.length) ? SVC[si] : '';
    var lines=[];
    if(name && !choose(name)) lines.push(name);
    if(bi>=0 && bi<BEDS.length) lines.push(BEDS[bi]);
    if(lines.length) note(lines.join('\n'));
  }

  setTimeout(function(){
    var back=document.querySelector('.backlink');
    (back || form).scrollIntoView({block:'start'});
    var nm=document.getElementById('cName');
    if(nm) nm.focus({preventScroll:true});
  }, 60);
})();

/* ---- arriving at the contact page from a price, an "Ask us" row or the
        "more than five bedrooms" button: a way back to where they came from ---- */
(function(){
  var form=document.getElementById('enquiry');
  if(!form) return;
  if(!/[?&](ask|svc)=/.test(location.search)) return;
  if(document.querySelector('.backlink')) return;
  var it=(document.documentElement.lang === 'it');
  var p=document.createElement('p');
  p.className='backlink';
  var a=document.createElement('a');
  a.setAttribute('href', it ? 'tariffe.html' : 'pricing.html');
  a.textContent = it ? '\u2190 Torna alle tariffe' : '\u2190 Back to prices';
  p.appendChild(a);
  form.parentNode.insertBefore(p, form);
})();

/* ---- the quote, asked one question at a time and finished in one place.
        It drives the same <select> elements the plain estimator uses, so there
        is only ever one set of prices. Without JavaScript the plain estimator
        and the form below it do the same job. ---- */
(function(){
  var box=document.getElementById('est');
  if(!box) return;

  /* arriving from "Ask us" or "More than five bedrooms": there is no price to
     work out, so skip the estimator entirely and go straight to the enquiry */
  var askM=location.search.match(/[?&]ask=([^&]*)/);
  if(askM){
    var what=decodeURIComponent(askM[1].replace(/\+/g,' '));
    box.remove();
    var sel0=document.getElementById('cSvc');
    if(sel0){
      for(var o=0;o<sel0.options.length;o++){
        if(sel0.options[o].text === what){ sel0.selectedIndex=o; break; }
      }
    }
    var msg0=document.getElementById('cMsg');
    if(msg0 && !msg0.value) msg0.value = what + '\n\n';
    var kf0=document.getElementById('cKeys'), kff0=document.getElementById('cKeysFromField');
    if(kf0 && kf0.closest('.field')) kf0.closest('.field').hidden=true;
    if(kff0) kff0.hidden=true;
    var form0=document.getElementById('enquiry');
    if(form0) setTimeout(function(){
      (document.querySelector('.backlink') || form0).scrollIntoView({block:'start'});
      var nm=document.getElementById('cName'); if(nm) nm.focus({preventScroll:true});
    }, 60);
    return;
  }

  var grid=box.querySelector('.est-grid'), sunRow=box.querySelector('.est-sun');
  var svc=document.getElementById('estSvc'), beds=document.getElementById('estBeds'),
      furn=document.getElementById('estFurn'), extra=document.getElementById('estExtra'),
      sun=document.getElementById('estSun'), out=document.getElementById('estVal'),
      noteRow=document.getElementById('estNote'), outRow=box.querySelector('.est-out');
  if(!grid||!svc||!beds||!furn||!extra||!sun) return;

  var form=document.getElementById('enquiry');
  var EP=form?form.getAttribute('action'):'';
  var it=(document.documentElement.lang==='it');
  var T=it
    ? {back:'Indietro', step:'Domanda %1 di %2', again:'Ricomincia', go:'Continua',
       when:'Quando ti serve?', skip:'Non lo so ancora',
       sunNote:'Domeniche e festivi hanno un supplemento di £50 e sono evidenziati nel calendario. Le visite prima delle 9 o dopo le 18 costano £25 in più: diccelo e lo aggiungiamo al preventivo.',
       slot:'Scegli un orario', slots:['Mattina, 9–12','Pomeriggio, 12–15','Tardo pomeriggio, 15–18'],
       bh:'Giorno festivo +£50', sunday:'Domenica +£50',
       where:'Indirizzo o postcode dell’immobile', email:'La tua email',
       send:'Invia richiesta', sending:'Invio in corso…',
       doneH:'Richiesta inviata.',
       doneP:'Abbiamo ricevuto la tua richiesta e ti rispondiamo via email entro 48 ore.',
       restart:'Invia un’altra richiesta',
       failH:'L’invio non è andato a buon fine.',
       failP:'Qualcosa ha bloccato il messaggio. Non hai perso niente: copia qui sotto i dati e mandaceli per email.',
       failBtn:'Copia questi dati', copied:'Copiato', price:'Prezzo indicativo',
       needWhere:'Scrivi l’indirizzo o il postcode.', needEmail:'Scrivi la tua email.',
       badEmail:'Questa email non sembra corretta.'}
    : {back:'Back', step:'Question %1 of %2', again:'Start again', go:'Continue',
       when:'When do you need it?', skip:'Not sure yet',
       sunNote:'Sundays and bank holidays carry a £50 surcharge, and those dates are marked. Visits before 9am or after 6pm are £25: tell us and we will add it to the quote.',
       slot:'Pick a time', slots:['Morning, 9am to 12pm','Afternoon, 12pm to 3pm','Late afternoon, 3pm to 6pm'],
       bh:'Bank holiday +£50', sunday:'Sunday +£50',
       where:'Property address or postcode', email:'Your email',
       send:'Send enquiry', sending:'Sending…',
       doneH:'Enquiry sent.',
       doneP:'We have your enquiry and will come back to you by email within 48 hours.',
       restart:'Send another enquiry',
       failH:'That did not send.',
       failP:'Something blocked the message on its way to us. Nothing is lost: copy the details below and send them to us by email.',
       failBtn:'Copy these details', copied:'Copied', price:'Indicative price',
       needWhere:'Please give the address or postcode.', needEmail:'Please give your email.',
       badEmail:'That does not look like an email address.'};

  var keysSel=document.getElementById('cKeys'),
      keysFromFld=document.getElementById('cKeysFromField'),
      keysFrom=document.getElementById('cKeysFrom'),
      keysFld=keysSel?keysSel.closest('.field'):null;
  var keysOpen=false;
  /* The enquiry form stays on the page. The estimator works out a price;
     anyone who would rather just write to us uses the form below it. */
  if(keysFromFld) keysFromFld.hidden = !(keysSel && keysSel.selectedIndex === 1);

  var ans={date:'', dateText:'', slot:'', where:'', email:''};
  var steps=[svc,beds,furn,extra,'when','price','where'];
  if(keysSel) steps.push('keys');
  steps.push('email');
  var at=0, ended='';

  var wiz=document.createElement('div');
  wiz.className='wiz';
  grid.hidden=true;
  if(sunRow) sunRow.hidden=true;
  if(outRow) outRow.hidden=true;
  if(noteRow) noteRow.hidden=true;
  grid.parentNode.insertBefore(wiz, grid);

  function labelFor(el){ var l=el.closest('.field').querySelector('label'); return l?l.textContent:''; }
  function hintFor(el){ var h=el.closest('.field').querySelector('.est-hint'); return h?h.textContent:''; }
  function fire(el){ el.dispatchEvent(new Event('change', {bubbles:true})); }
  function esc(x){ return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function visible(){
    var s=+svc.value;
    return steps.filter(function(st){
      if(s>=2 && (st===furn || st===extra)) return false;
      if(s>=3 && st===beds) return false;
      return true;
    });
  }
  var SHOWN=function(){ return visible().filter(function(st){ return st!=='price'; }); };

  /* ---- the month grid, the same one the booking page uses ---- */
  var BH={'2026-12-25':1,'2026-12-28':1,'2027-01-01':1,'2027-03-26':1,'2027-03-29':1,
          '2027-05-03':1,'2027-05-31':1,'2027-08-30':1,'2027-12-27':1,'2027-12-28':1};
  var loc=it?'it-IT':'en-GB', calY=null, calM=null, picked=null;
  function key(dt){ return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0'); }
  function isBH(dt){ return !!BH[key(dt)]; }
  function calHTML(){
    var now=new Date(); now.setHours(0,0,0,0);
    if(calY===null){ calY=now.getFullYear(); calM=now.getMonth(); }
    var first=new Date(calY,calM,1), days=new Date(calY,calM+1,0).getDate(), lead=(first.getDay()+6)%7;
    var atMin=(calY===now.getFullYear()&&calM===now.getMonth());
    var dow='';
    for(var i=0;i<7;i++){ var ref=new Date(2024,0,1+i);
      dow+='<div class="cal-dow">'+ref.toLocaleDateString(loc,{weekday:'short'}).slice(0,2)+'</div>'; }
    var cells='';
    for(var l=0;l<lead;l++) cells+='<div class="cal-e"></div>';
    for(var n=1;n<=days;n++){
      var dt=new Date(calY,calM,n), past=dt<now, bh=isBH(dt), sur=(dt.getDay()===0||bh);
      var on=(picked&&key(picked)===key(dt));
      cells+='<button type="button" class="cal-d'+(sur?' sun':'')+(on?' on':'')+'"'+
             (past?' disabled':'')+' data-d="'+n+'">'+n+'</button>';
    }
    return '<div class="cal"><div class="cal-head">'+
      '<button type="button" class="cal-nav" data-step="-1"'+(atMin?' disabled':'')+'>‹</button>'+
      '<b>'+first.toLocaleDateString(loc,{month:'long',year:'numeric'})+'</b>'+
      '<button type="button" class="cal-nav" data-step="1">›</button></div>'+
      '<div class="cal-grid">'+dow+cells+'</div></div>';
  }

  function priceNow(){ return out.textContent; }

  function summary(){
    var bits=[svc.options[svc.selectedIndex].text];
    var s=+svc.value;
    if(s<3) bits.push(beds.options[beds.selectedIndex].text);
    if(s<2){ bits.push(furn.options[furn.selectedIndex].text);
      if(+extra.value>0) bits.push(extra.options[extra.selectedIndex].text); }
    if(ans.dateText) bits.push(ans.dateText);
    if(ans.slot) bits.push(ans.slot);
    if(ans.where) bits.push(ans.where);
    var p=priceNow();
    if(p && p.indexOf('£')===0) bits.push(p);
    return bits.join(' · ');
  }

  function plain(){
    var lines=[];
    lines.push(labelFor(svc)+' '+svc.options[svc.selectedIndex].text);
    var s=+svc.value;
    if(s<3) lines.push(labelFor(beds)+' '+beds.options[beds.selectedIndex].text);
    if(s<2){ lines.push(labelFor(furn)+' '+furn.options[furn.selectedIndex].text);
      lines.push(labelFor(extra)+' '+extra.options[extra.selectedIndex].text); }
    if(ans.dateText) lines.push(T.when+' '+ans.dateText+(ans.slot?' — '+ans.slot:''));
    lines.push(T.where+': '+ans.where);
    if(keysSel){
      lines.push(labelFor(keysSel)+' '+keysSel.value);
      if(keysFrom && keysFrom.value) lines.push(keysFrom.value);
    }
    lines.push(T.email+': '+ans.email);
    var p=priceNow(); if(p && p.indexOf('£')===0) lines.push(T.price+': '+p);
    return lines.join('\n');
  }

  var moved=false;
  function keepInView(){
    if(!moved) return;
    var r=box.getBoundingClientRect();
    if(r.top < 0 || r.top > window.innerHeight - 120){
      window.scrollTo({top: window.scrollY + r.top - 20, behavior:'auto'});
    }
  }
  function draw(){
    if(ended==='done'){
      wiz.innerHTML='<div class="wiz-done"><b>'+T.doneH+'</b><p>'+T.doneP+'</p>'+
        '<button type="button" class="btn btn--line" data-again="1">'+T.restart+'</button></div>';
      keepInView();
      return;
    }
    if(ended==='fail'){
      wiz.innerHTML='<div class="wiz-done"><b>'+T.failH+'</b><p>'+T.failP+'</p>'+
        '<p class="wiz-mail"><a href="mailto:info@reeactinventories.com">info@reeactinventories.com</a></p>'+
        '<pre class="wiz-copy" id="wizCopy">'+esc(plain())+'</pre>'+
        '<button type="button" class="btn btn--solid" data-copy="1">'+T.failBtn+'</button></div>';
      keepInView();
      return;
    }
    var list=visible(), st=list[at], h='';
    var shownList=SHOWN(), n=shownList.indexOf(st);
    if(n>=0) h+='<p class="wiz-k">'+T.step.replace('%1',n+1).replace('%2',shownList.length)+'</p>';

    if(st==='when'){
      h+='<p class="wiz-q">'+T.when+'</p>'+calHTML()+
         '<p class="cal-note">'+T.sunNote+'</p>';
      if(picked){
        h+='<p class="wiz-k">'+T.slot+'</p><div class="wiz-opts">';
        for(var sl=0;sl<T.slots.length;sl++)
          h+='<button type="button" class="wiz-opt'+(ans.slot===T.slots[sl]?' is-on':'')+'" data-slot="'+sl+'">'+T.slots[sl]+'</button>';
        h+='</div><button type="button" class="btn btn--solid" data-whengo="1">'+T.go+'</button>';
      }
      h+='<div><button type="button" class="wiz-skip" data-skip="1">'+T.skip+'</button></div>';
    }
    else if(st==='price'){
      h='<p class="wiz-k">'+T.price+'</p><p class="wiz-price">'+priceNow()+'</p>'+
        '<p class="fine">'+(noteRow?noteRow.textContent:'')+'</p>'+
        '<button type="button" class="btn btn--solid" data-next="1">'+T.go+'</button>';
    }
    else if(st==='where'){
      h+='<p class="wiz-q">'+T.where+'</p>'+
         '<div class="field"><input type="text" id="wizWhere" autocomplete="street-address" value="'+esc(ans.where)+'"></div>'+
         '<button type="button" class="btn btn--solid" data-wherego="1">'+T.go+'</button>';
    }
    else if(st==='keys'){
      if(keysOpen){
        var lab2=keysFromFld.querySelector('label'), hint=keysFromFld.querySelector('.fine');
        h+='<p class="wiz-q">'+(lab2?lab2.textContent:'')+'</p>'+
           (hint?'<p class="fine">'+hint.innerHTML+'</p>':'')+
           '<div class="field"><input type="text" id="wizKeysFrom" value="'+esc(keysFrom.value||'')+'" placeholder="'+esc(keysFrom.getAttribute('placeholder')||'')+'"></div>'+
           '<button type="button" class="btn btn--solid" data-keysgo="1">'+T.go+'</button>';
      } else {
        h+='<p class="wiz-q">'+labelFor(keysSel)+'</p><div class="wiz-opts">';
        for(var k=0;k<keysSel.options.length;k++)
          h+='<button type="button" class="wiz-opt" data-keys="'+k+'">'+keysSel.options[k].text+'</button>';
        h+='</div>';
      }
    }
    else if(st==='email'){
      h+='<p class="wiz-q">'+T.email+'</p>'+
         '<p class="wiz-sum">'+esc(summary())+'</p>'+
         (keysSel && keysSel.selectedIndex===1 ? '<p class="wiz-sum">'+(it?'Più ritiro chiavi, confermato nel preventivo':'Plus key collection, confirmed in your quote')+'</p>' : '')+
         '<div class="field"><input type="email" id="wizEmail" autocomplete="email" value="'+esc(ans.email)+'"></div>'+
         '<button type="button" class="btn btn--solid" data-sendit="1">'+T.send+'</button>'+
         '<p class="fine">'+(it?'Usiamo i tuoi dati solo per risponderti.':'We only use your details to answer your enquiry.')+'</p>';
    }
    else {
      h+='<p class="wiz-q">'+labelFor(st)+'</p>';
      /* the note explains what the price already covers: it has to come before
         the choices, not after them */
      var hint2=hintFor(st);
      if(hint2) h+='<p class="fine wiz-hint">'+esc(hint2)+'</p>';
      h+='<div class="wiz-opts">';
      for(var i=0;i<st.options.length;i++)
        h+='<button type="button" class="wiz-opt" data-i="'+i+'">'+st.options[i].text+'</button>';
      h+='</div>';
    }
    if(at>0 || keysOpen) h+='<button type="button" class="wiz-back" data-back="1">&larr; '+T.back+'</button>';
    wiz.innerHTML=h;
    keepInView();
  }

  function say(msg){
    var e=wiz.querySelector('.wiz-err');
    if(!e){
      e=document.createElement('p');
      e.className='wiz-err';
      e.setAttribute('role','alert');
      var fld=wiz.querySelector('.field');
      if(fld) fld.insertAdjacentElement('afterend', e); else wiz.appendChild(e);
    }
    e.textContent=msg;
  }
  function okEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function send(){
    var box2=document.getElementById('wizEmail');
    var v=box2?box2.value.trim():'';
    if(!okEmail(v)){ say(v ? T.badEmail : T.needEmail); box2 && box2.focus(); return; }
    ans.email=v;
    var btn=wiz.querySelector('[data-sendit]');
    if(btn){ btn.disabled=true; btn.textContent=T.sending; }
    var fd=new FormData();
    fd.append('_subject','Quote request — reeactinventories.com');
    fd.append('form','quote');
    fd.append('email', ans.email);
    fd.append('service', svc.options[svc.selectedIndex].text);
    fd.append('bedrooms', beds.options[beds.selectedIndex].text);
    fd.append('furnishing', furn.options[furn.selectedIndex].text);
    fd.append('extra rooms', extra.options[extra.selectedIndex].text);
    fd.append('address', ans.where);
    fd.append('when', ans.dateText || '');
    fd.append('time', ans.slot || '');
    if(keysSel){ fd.append('keys', keysSel.value);
      fd.append('key collection from', keysFrom?keysFrom.value:''); }
    fd.append('indicative price', priceNow());
    fetch(EP, {method:'POST', body:fd, headers:{'Accept':'application/json'}})
      .then(function(r){ ended = r.ok ? 'done' : 'fail'; draw(); })
      .catch(function(){ ended='fail'; draw(); });
  }

  wiz.addEventListener('click', function(ev){
    var b=ev.target.closest('button'); if(!b) return;
    moved=true;

    if(b.dataset.step){ calM+=(+b.dataset.step); if(calM<0){calM=11;calY--;} if(calM>11){calM=0;calY++;} draw(); return; }
    if(b.dataset.d){
      picked=new Date(calY,calM,+b.dataset.d);
      ans.date=key(picked);
      ans.dateText=picked.toLocaleDateString(loc,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
      var isSur=(picked.getDay()===0 || isBH(picked));
      sun.checked=isSur; fire(sun);
      if(!ans.slot) ans.slot=T.slots[0];
      draw(); return;
    }
    if(b.dataset.slot!==undefined){ ans.slot=T.slots[+b.dataset.slot]; draw(); return; }
    if(b.dataset.whengo){ at++; draw(); return; }
    if(b.dataset.skip){
      picked=null; ans.date=''; ans.dateText=''; ans.slot='';
      sun.checked=false; fire(sun);
      at++; draw(); return;
    }
    if(b.dataset.next){ at++; draw(); return; }
    if(b.dataset.wherego){
      var w=document.getElementById('wizWhere');
      if(!w || !w.value.trim()){ say(T.needWhere); w && w.focus(); return; }
      ans.where=w.value.trim(); at++; draw(); return;
    }
    if(b.dataset.back){
      if(keysOpen){ keysOpen=false; draw(); return; }
      at--; draw(); return;
    }
    if(b.dataset.keys!==undefined){
      keysSel.selectedIndex=+b.dataset.keys; fire(keysSel);
      if(+b.dataset.keys===1){ keysOpen=true; draw(); return; }
      if(keysFrom) keysFrom.value='';
      at++; draw(); return;
    }
    if(b.dataset.keysgo){
      var kb=document.getElementById('wizKeysFrom');
      if(keysFrom && kb) keysFrom.value=kb.value;
      keysOpen=false; at++; draw(); return;
    }
    if(b.dataset.sendit){ send(); return; }
    if(b.dataset.copy){
      var pre=document.getElementById('wizCopy');
      if(pre && navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(function(){ b.textContent=T.copied; });
      return;
    }
    if(b.dataset.again){
      ended=''; at=0; keysOpen=false; picked=null;
      ans={date:'',dateText:'',slot:'',where:'',email:''};
      svc.selectedIndex=0; beds.selectedIndex=0; furn.selectedIndex=0; extra.selectedIndex=0;
      sun.checked=false; fire(svc);
      if(keysSel){ keysSel.selectedIndex=0; if(keysFrom) keysFrom.value=''; }
      draw(); return;
    }
    if(b.dataset.i!==undefined){
      var list=visible(), st=list[at];
      st.selectedIndex=+b.dataset.i; fire(st);
      at++; draw();
    }
  });

  /* arriving from a price row: the service and the bedrooms are already chosen */
  var qs=location.search;
  function qv(k){ var m=qs.match(new RegExp('[?&]'+k+'=(\\d+)')); return m?+m[1]:null; }
  var qSvc=qv('svc'), qBeds=qv('beds');
  if(qSvc!==null && qSvc<svc.options.length){ svc.selectedIndex=qSvc; fire(svc); at=1; }
  if(qBeds!==null && qBeds<beds.options.length){ beds.selectedIndex=qBeds; fire(beds); at=2; }

  box.hidden=false;
  draw();
})();


/* ---- the booking page locks to one visit type when you arrive from a
        "Book your check-in" or "Book your check-out" link. Without
        JavaScript the choice simply stays visible. ---- */
(function(){
  var form=document.getElementById('bkForm'); if(!form) return;
  var want=(location.search.match(/[?&]visit=(in|out)/)||[])[1];
  if(!want) return;
  var radios=form.querySelectorAll('input[name="visit"]');
  if(!radios.length) return;
  var it=(document.documentElement.lang==='it');
  var target=(want==='in')?0:1;
  radios[target].checked=true;
  var set=radios[0].closest('fieldset');
  if(set) set.hidden=true;
  var h1=document.querySelector('h1.h1-page');
  if(h1) h1.textContent = it
    ? (want==='in' ? 'Prenota il check-in' : 'Prenota il check-out')
    : (want==='in' ? 'Book your check-in'  : 'Book your check-out');
  var sub=document.querySelector('.kicker');
  if(sub) sub.textContent = it
    ? (want==='in' ? 'Check-in' : 'Check-out')
    : (want==='in' ? 'Check-in' : 'Check-out');
})();

/* ---- a link straight to one service, such as .../for-agents.html#s3,
        opens that card instead of landing on a closed one ---- */
(function(){
  function openFromHash(){
    var id=location.hash.slice(1); if(!id) return;
    var el=document.getElementById(id);
    if(el && el.tagName === 'DETAILS'){ el.open=true; el.scrollIntoView({block:'start'}); }
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();

/* ---- the three audience tabs on the home and services pages.
        Without JavaScript all three lists show, each under its own heading. ---- */
(function(){
  var row=document.querySelector('.tabs[role="tablist"]');
  if(!row) return;
  var panels=[].slice.call(document.querySelectorAll('.audpanel'));
  if(!panels.length) return;
  var tabs=[].slice.call(row.querySelectorAll('.tab'));

  function show(which){
    panels.forEach(function(p){ p.hidden = (p.dataset.aud !== which); });
    tabs.forEach(function(t){
      if(t.dataset.aud === which) t.setAttribute('aria-selected','true');
      else t.removeAttribute('aria-selected');
    });
    try { sessionStorage.setItem('aud', which); } catch(e){}
  }
  row.addEventListener('click', function(ev){
    var t=ev.target.closest('.tab'); if(!t) return;
    show(t.dataset.aud);
  });
  function known(v){ return !!v && panels.some(function(p){ return p.dataset.aud === v; }); }
  var start='agents';
  /* always open on agents (Roberta 17 dic); a #hash in the link still picks a tab */
  var fromLink=(location.hash||'').slice(1);
  if(known(fromLink)) start=fromLink;
  if(!known(start)) start='agents';
  show(start);
  window.addEventListener('hashchange', function(){
    var h=(location.hash||'').slice(1);
    if(known(h)) show(h);
  });
})();

/* ---- the plain forms send in the background, so nobody is thrown onto the
        form service's own page, and a failure can be told to them instead of
        disappearing. Without JavaScript they post the ordinary way, which
        still works. ---- */
(function(){
  var forms=[].slice.call(document.querySelectorAll('form[action*="formspree.io"]'));
  if(!forms.length || !window.fetch || !window.FormData) return;
  var it=(document.documentElement.lang === 'it');

  var T = it
    ? {sending:'Invio in corso\u2026',
       enquiry:'Grazie. Abbiamo ricevuto la tua richiesta e ti rispondiamo via email entro 48 ore.',
       review:'Grazie della recensione. L\u2019abbiamo ricevuta.',
       guide:'Ecco la tua guida.',
       download:'Scarica la guida (PDF)',
       other:'Grazie. Abbiamo ricevuto il tuo messaggio.',
       fail:'L\u2019invio non \u00e8 andato a buon fine. Scrivici a info@reeactinventories.com e la prendiamo da l\u00ec.'}
    : {sending:'Sending\u2026',
       enquiry:'Thank you. We have your enquiry and will come back to you by email within 48 hours.',
       review:'Thank you for the review. We have it.',
       guide:'Here is your guide.',
       download:'Download the guide (PDF)',
       other:'Thank you. We have your message.',
       fail:'That did not send. Please email info@reeactinventories.com and we will pick it up there.'};

  function kindOf(f){
    var k=f.querySelector('input[name="form"]');
    var v=k ? k.value : '';
    return T[v] || T.other;
  }
  function replaceWith(f, text, failed){
    var note=document.createElement('p');
    note.className='form-done' + (failed ? ' form-done--bad' : '');
    note.setAttribute('role','status');
    note.textContent=text;
    if(failed){
      /* a failure must not take the form away: they may want to try again */
      var old=f.parentNode.querySelector('.form-done');
      if(old) old.parentNode.removeChild(old);
      f.parentNode.insertBefore(note, f);
    } else {
      f.parentNode.insertBefore(note, f);
      f.hidden=true;
      var box=f.closest('.guide');
      if(box && box.getAttribute('data-pdf')){
        var dl=document.createElement('a');
        dl.className='btn btn--solid form-dl';
        dl.setAttribute('href', box.getAttribute('data-pdf'));
        dl.setAttribute('download', box.getAttribute('data-pdfname') || '');
        dl.textContent=T.download;
        note.parentNode.insertBefore(dl, note.nextSibling);
      }
    }
    note.scrollIntoView({block:'nearest'});
  }

  forms.forEach(function(f){
    f.addEventListener('submit', function(ev){
      if(typeof f.reportValidity === 'function' && !f.reportValidity()) return;
      ev.preventDefault();
      var btn=f.querySelector('button[type="submit"]') || f.querySelector('button');
      var label=btn ? btn.textContent : '';
      if(btn){ btn.disabled=true; btn.textContent=T.sending; }
      fetch(f.getAttribute('action'), {
        method:'POST',
        body:new FormData(f),
        headers:{'Accept':'application/json'}
      }).then(function(r){
        if(!r.ok) throw new Error('bad status');
        replaceWith(f, kindOf(f), false);
      }).catch(function(){
        if(btn){ btn.disabled=false; btn.textContent=label; }
        replaceWith(f, T.fail, true);
      });
    });
  });
})();

/* ---- after sending a form you land on the form service's thank-you page.
        Press Back and the browser restores everything that was typed, so the
        next person at that computer sees it. Empty every form on the way back. ---- */
(function(){
  var forms=document.querySelectorAll('form');
  if(!forms.length) return;
  window.addEventListener('pageshow', function(ev){
    var nav=(performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    if(!ev.persisted && nav.type !== 'back_forward') return;
    for(var i=0;i<forms.length;i++) forms[i].reset();
    /* the keys follow-up and the booking calendar read their own state */
    var sel=document.getElementById('cKeys'), fld=document.getElementById('cKeysFromField');
    if(sel&&fld) fld.hidden=(sel.selectedIndex !== 1);
    var out=document.getElementById('bkDateOut'), dt=document.getElementById('bkDate');
    if(out) out.textContent='';
    if(dt) dt.value='';
  });
})();

/* ---- the price rows are clickable again: they carry you into the quote with
        the service and the number of bedrooms already chosen ---- */
(function(){
  var rows=document.querySelectorAll('.prow[data-svc],.prow[data-ask]');
  if(!rows.length) return;
  var to=(document.documentElement.lang === 'it') ? 'contatti.html' : 'contact.html';
  function go(r){
    var ask=r.getAttribute('data-ask');
    if(ask){ location.href = to + '?ask=' + ask + '#enquiry'; return; }
    var q='?svc='+r.getAttribute('data-svc');
    var beds=r.getAttribute('data-beds');
    if(beds !== null) q += '&beds=' + beds;
    location.href = to + q;
  }
  for(var i=0;i<rows.length;i++){
    (function(r){
      r.addEventListener('click', function(){ go(r); });
      r.addEventListener('keydown', function(ev){
        if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); go(r); }
      });
    })(rows[i]);
  }
})();

/* ---- the service cards behave as one accordion: opening one closes the rest.
        Modern browsers do this on their own from name="svc"; this covers the others. ---- */
(function(){
  var cards=[].slice.call(document.querySelectorAll('details.svc-card[name]'));
  if(cards.length < 2) return;
  if('name' in document.createElement('details')) return;  // the browser handles it
  cards.forEach(function(d){
    d.addEventListener('toggle', function(){
      if(!d.open) return;
      cards.forEach(function(o){ if(o !== d) o.open = false; });
    });
  });
})();

/* ---- Floating WhatsApp button, every page ---- */
(function () {
  if (document.querySelector('.wa-fab')) return;
  /* not on the booking and contact pages: the number is already there */
  if (/\/(book|contact|quote|prenota|contatti|preventivo)(\.html)?\/?$/.test(location.pathname)) return;
  var it = (document.documentElement.lang || '').indexOf('it') === 0;
  var a = document.createElement('a');
  a.className = 'wa-fab';
  a.href = 'https://wa.me/447850573075';
  a.target = '_blank';
  a.rel = 'noopener';
  a.setAttribute('aria-label', it ? 'Scrivici su WhatsApp' : 'Message us on WhatsApp');
  a.title = 'WhatsApp';
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
  document.body.appendChild(a);
  document.body.classList.add('has-wa');
})();

/* Desktop menu: "Who we help" / "Per chi" dropdown. Click or Enter opens it, Escape or a click elsewhere closes it */
(function(){
  var dds=document.querySelectorAll('.nav-dd');
  if(!dds.length) return;
  function close(dd,focus){
    var b=dd.querySelector('.nav-dd-btn'), m=dd.querySelector('.nav-dd-menu');
    dd.classList.remove('open'); b.setAttribute('aria-expanded','false'); m.hidden=true;
    if(focus) b.focus();
  }
  [].forEach.call(dds,function(dd){
    var b=dd.querySelector('.nav-dd-btn'), m=dd.querySelector('.nav-dd-menu');
    b.addEventListener('click',function(e){
      e.stopPropagation();
      var open=!dd.classList.contains('open');
      [].forEach.call(dds,function(o){ if(o!==dd) close(o); });
      dd.classList.toggle('open',open); b.setAttribute('aria-expanded',String(open)); m.hidden=!open;
    });
    dd.addEventListener('keydown',function(e){ if(e.key==='Escape'&&dd.classList.contains('open')) close(dd,true); });
    dd.addEventListener('focusout',function(e){ if(!dd.contains(e.relatedTarget)) close(dd); });
  });
  document.addEventListener('click',function(e){
    [].forEach.call(dds,function(dd){ if(!dd.contains(e.target)) close(dd); });
  });
})();

/* Show the language switch in the sticky bar once the top utility bar has scrolled away */
(function(){
  var tb=document.querySelector('.topbar');
  if(!tb || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function(es){
    document.body.classList.toggle('tb-gone', !es[0].isIntersecting);
  }).observe(tb);
})();
