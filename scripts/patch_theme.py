"""Patch the downloaded book-theme template:
1. Inject Google Fonts (Source Serif 4, IBM Plex Sans, Atkinson Hyperlegible
   Next, IBM Plex Mono) and a pre-paint localStorage preference loader in <head>.
2. Replace the dialog-based search with a flat top-bar input.
3. Add an "Aa" Reader Display menu (font family, size, line spacing, page width)
   in the top bar, persisted per browser in localStorage.
4. Keep teaching videos muted so autoplay works reliably.

Run after the template has been downloaded (any `myst build` or `myst start`
does that), and re-run whenever _build is cleared:

    python3 scripts/patch_theme.py

The deploy workflow runs this between a warm-up build and the real build.
"""

import glob
import hashlib
import json
import os
import re
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))


def _theme_dir():
    """Where myst saved the site template. A template given by URL in
    myst.yml (the pinned book-theme zip) lands in a folder named by the
    sha256 of the URL; a template given by name lands under its name."""
    with open(os.path.join(ROOT, "myst.yml")) as f:
        m = re.search(r"^\s*template:\s*(https?://\S+)\s*$", f.read(), re.M)
    site = os.path.join(ROOT, "_build", "templates", "site")
    if m:
        return os.path.join(site, hashlib.sha256(m.group(1).encode()).hexdigest())
    return os.path.join(site, "myst", "book-theme")


THEME = _theme_dir()

# Font preconnect + pre-paint reader preference loader injected before </head>.
# The font stylesheet itself is @imported at the top of style.css so it also
# hot-reloads in `myst start`. Uses single quotes so JSON escaping stays minimal.
_HEAD = (
    "<link rel='preconnect' href='https://fonts.googleapis.com'>"
    "<link rel='preconnect' href='https://fonts.gstatic.com' crossorigin>"
    "<script>(function(){try{"
    "var p=JSON.parse(localStorage.getItem('tem-reader-prefs')||'{}');"
    "var r=document.documentElement,d=r.dataset;"
    "if(p.font)d.temFont=p.font;"
    "if(typeof p.size==='number')r.style.setProperty('--tem-size-scale',String(p.size/100));"
    "if(typeof p.leading==='number')r.style.setProperty('--tem-leading-val',String(p.leading));"
    "if(p.width)d.temWidth=p.width;"
    "}catch(e){}})();</script>"
)

# Flat top-bar search + Aa reader controls runtime injected before </body>.
_RUNTIME = """
;(function(){
  /* ---------- flat top-bar search (replaces the theme's dialog) -------- */
  var idx=null,loading=false,waiters=[],base='';
  function basePrefixes(){
    var seg=window.location.pathname.split('/').filter(Boolean);
    return seg.length?['/'+seg[0],'']:[''];
  }
  function href(u){
    return (u&&u.charAt(0)==='/')?base+u:u;
  }
  function load(cb){
    if(cb&&idx)return cb();
    if(cb)waiters.push(cb);
    if(idx||loading)return;
    loading=true;
    var pre=basePrefixes();
    function attempt(i){
      if(i>=pre.length){loading=false;waiters=[];return;}
      fetch(pre[i]+'/myst.search.json').then(function(r){
        if(!r.ok)throw new Error('http '+r.status);
        return r.json();
      }).then(function(d){
        idx=d.records||[];base=pre[i];loading=false;
        prepare(idx);
        var w=waiters;waiters=[];w.forEach(function(f){f();});
      }).catch(function(){attempt(i+1);});
    }
    attempt(0);
  }
  function prepare(recs){
    var titles={};
    recs.forEach(function(r){
      if(r.type==='lvl1')titles[r.url]=r.hierarchy.lvl1;
    });
    recs.forEach(function(r){
      var h=r.hierarchy||{},up=[];
      var seg=r.url.split('#')[0].split('/').filter(Boolean);
      for(var i=1;i<seg.length;i++){
        var t=titles['/'+seg.slice(0,i).join('/')];
        if(t)up.push(t);
      }
      var own=[h.lvl1,h.lvl2,h.lvl3].filter(Boolean);
      r.crumb=up.concat(own).join(' \\u203a ');
      r.ownHay=own.join(' ').toLowerCase();
      r.upHay=up.join(' ').toLowerCase();
      r.hay=(r.crumb+' '+(r.content||'')).toLowerCase();
    });
  }
  function search(q){
    if(!idx)return [];
    var terms=q.toLowerCase().split(/\\s+/).filter(Boolean);
    if(!terms.length)return [];
    var seen={},out=[];
    idx.forEach(function(rec){
      var score=0;
      for(var i=0;i<terms.length;i++){
        if(rec.hay.indexOf(terms[i])<0)return;
        if(rec.ownHay.indexOf(terms[i])>=0)score+=3;
        else if(rec.upHay.indexOf(terms[i])>=0)score+=2;
        score+=1;
      }
      if(rec.type!=='content')score+=2;
      var key=rec.url.split('#')[0];
      if(seen[key]!==undefined){
        if(out[seen[key]].score>=score)return;
        out[seen[key]]={score:score,url:rec.url,crumb:rec.crumb,
                        content:rec.content||''};
        return;
      }
      seen[key]=out.length;
      out.push({score:score,url:rec.url,crumb:rec.crumb,
                content:rec.content||''});
    });
    out.sort(function(a,b){return b.score-a.score;});
    return out.slice(0,8);
  }
  function buildSearch(bar){
    if(!bar||bar.dataset.mscSearch)return;
    bar.dataset.mscSearch='1';
    var wrap=document.createElement('div');
    wrap.className='msc-search';
    var input=document.createElement('input');
    input.type='search';
    input.placeholder='Search';
    input.setAttribute('aria-label','Search this site');
    var list=document.createElement('div');
    list.className='msc-search-results';
    list.hidden=true;
    wrap.appendChild(input);
    wrap.appendChild(list);
    bar.style.display='none';
    bar.after(wrap);
    var active=-1,hits=[];
    function render(){
      list.innerHTML='';
      if(!hits.length){list.hidden=true;return;}
      hits.forEach(function(h,i){
        var a=document.createElement('a');
        a.href=href(h.url);
        a.className='msc-search-hit'+(i===active?' active':'');
        var t=document.createElement('div');
        t.className='msc-search-hit-title';
        t.textContent=h.crumb;
        a.appendChild(t);
        if(h.content){
          var c=document.createElement('div');
          c.className='msc-search-hit-text';
          c.textContent=h.content.slice(0,110);
          a.appendChild(c);
        }
        list.appendChild(a);
      });
      list.hidden=false;
    }
    function run(){
      active=-1;
      hits=search(input.value.trim());
      render();
    }
    input.addEventListener('focus',function(){load();});
    input.addEventListener('input',function(){load(run);run();});
    input.addEventListener('keydown',function(ev){
      if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
        ev.preventDefault();
        if(!hits.length)return;
        active=(active+(ev.key==='ArrowDown'?1:-1)+hits.length)%hits.length;
        render();
      }else if(ev.key==='Enter'){
        var h=hits[active<0?0:active];
        if(h){ev.preventDefault();window.location.href=href(h.url);}
      }else if(ev.key==='Escape'){
        input.value='';hits=[];render();input.blur();
      }
    });
    document.addEventListener('click',function(ev){
      if(!wrap.contains(ev.target)){hits=[];render();}
    });
    document.addEventListener('keydown',function(ev){
      if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'){
        ev.preventDefault();ev.stopPropagation();input.focus();input.select();
      }
    },true);
  }

  /* ---------- "Aa" reader typography & layout controls ----------------- */
  var PREFS_KEY='tem-reader-prefs';
  var DEFAULTS={font:'hyper',size:100,leading:1.65,width:'standard'};
  var SIZES=[50,60,70,80,90,100,115,130,150,175,200];
  var LEADINGS=[0.90,1.00,1.15,1.30,1.45,1.65,1.90,2.20,2.50,2.80];
  var LEGACY_SIZES={sm:85,md:100,lg:125,xl:150};
  var LEGACY_LEADINGS={compact:1.25,normal:1.65,relaxed:2.20};

  function snap(val,arr,fallback){
    var n=typeof val==='number'?val:fallback;
    if(typeof n!=='number'||isNaN(n))return fallback;
    var best=arr[0],bestD=Math.abs(n-best);
    for(var i=1;i<arr.length;i++){
      var d=Math.abs(n-arr[i]);
      if(d<bestD){best=arr[i];bestD=d;}
    }
    return best;
  }
  function readPrefs(){
    try{
      var raw=JSON.parse(localStorage.getItem(PREFS_KEY)||'{}');
      var sz=typeof raw.size==='number'?raw.size:LEGACY_SIZES[raw.size];
      var ld=typeof raw.leading==='number'?raw.leading:LEGACY_LEADINGS[raw.leading];
      return {
        font:(raw.font==='sans'||raw.font==='serif'||raw.font==='hyper')?raw.font:DEFAULTS.font,
        size:snap(sz,SIZES,DEFAULTS.size),
        leading:snap(ld,LEADINGS,DEFAULTS.leading),
        width:(raw.width==='standard'||raw.width==='wide')?raw.width:DEFAULTS.width
      };
    }catch(e){return Object.assign({},DEFAULTS);}
  }
  function applyPrefs(p,persist){
    var r=document.documentElement,d=r.dataset;
    d.temFont=p.font;
    delete d.temSize;
    delete d.temLeading;
    r.style.setProperty('--tem-size-scale',String(p.size/100));
    r.style.setProperty('--tem-leading-val',String(p.leading));
    d.temWidth=p.width;
    if(persist){
      try{localStorage.setItem(PREFS_KEY,JSON.stringify(p));}catch(e){}
    }
    window.dispatchEvent(new CustomEvent('tem:prefs-change',{detail:p}));
  }
  function isDefault(p){
    return p.font===DEFAULTS.font&&p.size===DEFAULTS.size&&
           p.leading===DEFAULTS.leading&&p.width===DEFAULTS.width;
  }

  function buildReaderControls(searchWrap){
    if(!searchWrap||document.querySelector('.tem-reader-ctl'))return;
    var ctl=document.createElement('div');
    ctl.className='tem-reader-ctl';

    var btn=document.createElement('button');
    btn.type='button';
    btn.className='tem-reader-btn';
    btn.textContent='Aa';
    btn.title='Reading display settings';
    btn.setAttribute('aria-label','Reading display settings');
    btn.setAttribute('aria-haspopup','true');
    btn.setAttribute('aria-expanded','false');

    var panel=document.createElement('div');
    panel.className='tem-reader-panel';
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label','Reading display settings');
    panel.hidden=true;
    panel.innerHTML=
      "<div class='tem-rp-header'>"+
        "<span class='tem-rp-title'>Reading display</span>"+
        "<button type='button' class='tem-rp-reset'>Reset</button>"+
      "</div>"+
      "<div class='tem-rp-group'>"+
        "<span class='tem-rp-label'>Typeface</span>"+
        "<div class='tem-rp-seg' data-pref='font'>"+
          "<button type='button' class='tem-rp-opt' data-val='sans'>Sans</button>"+
          "<button type='button' class='tem-rp-opt' data-val='hyper'>Legible</button>"+
          "<button type='button' class='tem-rp-opt' data-val='serif'>Serif</button>"+
        "</div>"+
      "</div>"+
      "<div class='tem-rp-group'>"+
        "<span class='tem-rp-label'>Text size</span>"+
        "<div class='tem-rp-stepper'>"+
          "<button type='button' class='tem-rp-opt' data-size-step='-1' aria-label='Decrease text size'>A\\u2212</button>"+
          "<span class='tem-rp-step-val tem-rp-size-val'>100%</span>"+
          "<button type='button' class='tem-rp-opt' data-size-step='1' aria-label='Increase text size'>A+</button>"+
        "</div>"+
      "</div>"+
      "<div class='tem-rp-group'>"+
        "<span class='tem-rp-label'>Line spacing</span>"+
        "<div class='tem-rp-stepper'>"+
          "<button type='button' class='tem-rp-opt' data-lead-step='-1' aria-label='Decrease line spacing'>\\u2212</button>"+
          "<span class='tem-rp-step-val tem-rp-lead-val'>1.65\\u00d7</span>"+
          "<button type='button' class='tem-rp-opt' data-lead-step='1' aria-label='Increase line spacing'>+</button>"+
        "</div>"+
      "</div>"+
      "<div class='tem-rp-group tem-rp-width-group'>"+
        "<span class='tem-rp-label'>Column width</span>"+
        "<div class='tem-rp-seg' data-pref='width'>"+
          "<button type='button' class='tem-rp-opt' data-val='standard'>Standard</button>"+
          "<button type='button' class='tem-rp-opt' data-val='wide'>Wide</button>"+
        "</div>"+
      "</div>";

    ctl.appendChild(btn);
    ctl.appendChild(panel);
    searchWrap.after(ctl);

    var prefs=readPrefs();
    applyPrefs(prefs,false);

    var resetBtn=panel.querySelector('.tem-rp-reset');
    var sizeVal=panel.querySelector('.tem-rp-size-val');
    var sizeDec=panel.querySelector('[data-size-step="-1"]');
    var sizeInc=panel.querySelector('[data-size-step="1"]');
    var leadVal=panel.querySelector('.tem-rp-lead-val');
    var leadDec=panel.querySelector('[data-lead-step="-1"]');
    var leadInc=panel.querySelector('[data-lead-step="1"]');

    function syncUI(){
      panel.querySelectorAll('[data-pref]').forEach(function(group){
        var k=group.dataset.pref;
        group.querySelectorAll('.tem-rp-opt').forEach(function(opt){
          opt.setAttribute('aria-pressed',opt.dataset.val===prefs[k]?'true':'false');
        });
      });
      var si=SIZES.indexOf(prefs.size);
      sizeVal.textContent=prefs.size+'%';
      sizeDec.disabled=si<=0;
      sizeInc.disabled=si>=SIZES.length-1;
      var li=LEADINGS.indexOf(prefs.leading);
      leadVal.textContent=prefs.leading.toFixed(2)+'\\u00d7';
      leadDec.disabled=li<=0;
      leadInc.disabled=li>=LEADINGS.length-1;
      resetBtn.disabled=isDefault(prefs);
    }
    syncUI();

    function setOpen(open){
      panel.hidden=!open;
      btn.setAttribute('aria-expanded',open?'true':'false');
    }
    btn.addEventListener('click',function(ev){
      ev.stopPropagation();
      setOpen(panel.hidden);
    });
    panel.addEventListener('click',function(ev){
      var opt=ev.target.closest('button');
      if(!opt)return;
      if(opt.classList.contains('tem-rp-reset')){
        prefs=Object.assign({},DEFAULTS);
        applyPrefs(prefs,true);
        syncUI();
        return;
      }
      if(opt.dataset.sizeStep){
        var ns=SIZES.indexOf(prefs.size)+parseInt(opt.dataset.sizeStep,10);
        if(ns>=0&&ns<SIZES.length){
          prefs.size=SIZES[ns];
          applyPrefs(prefs,true);
          syncUI();
        }
        return;
      }
      if(opt.dataset.leadStep){
        var nl=LEADINGS.indexOf(prefs.leading)+parseInt(opt.dataset.leadStep,10);
        if(nl>=0&&nl<LEADINGS.length){
          prefs.leading=LEADINGS[nl];
          applyPrefs(prefs,true);
          syncUI();
        }
        return;
      }
      var group=opt.closest('[data-pref]');
      if(group&&opt.dataset.val){
        prefs[group.dataset.pref]=opt.dataset.val;
        applyPrefs(prefs,true);
        syncUI();
      }
    });
    document.addEventListener('click',function(ev){
      if(!panel.hidden&&!ctl.contains(ev.target))setOpen(false);
      // In Wide desktop mode, clicking outside an open nav drawer closes it
      if(document.documentElement.dataset.temWidth==='wide'){
        var sb=document.querySelector('.myst-primary-sidebar:not(.hidden)');
        var mb=document.querySelector('.myst-top-nav-menu-button');
        if(sb&&mb&&!sb.contains(ev.target)&&!mb.contains(ev.target)){
          mb.click();
        }
      }
    });
    document.addEventListener('keydown',function(ev){
      if(ev.key==='Escape'){
        if(!panel.hidden){setOpen(false);btn.focus();return;}
        if(document.documentElement.dataset.temWidth==='wide'){
          var sb=document.querySelector('.myst-primary-sidebar:not(.hidden)');
          var mb=document.querySelector('.myst-top-nav-menu-button');
          if(sb&&mb)mb.click();
        }
      }
    });
  }

  /* ---------- reliable scrollspy for right-hand CONTENTS outline -------
     book-theme's built-in outline only checks headings inside an
     IntersectionObserver callback (top 33% of viewport), so scrolling through
     long sections or sitting at the top of a page often leaves zero items
     highlighted or highlights the wrong section. Track scroll position
     directly and always keep exactly one section active. */
  var spyRaf=0,spyLockId='',spyLockUntil=0;
  function outlineId(a){
    if(!a)return '';
    var raw=(a.getAttribute('href')||'').slice(1);
    try{return decodeURIComponent(raw);}catch(e){return raw;}
  }
  function updateOutlineSpy(){
    spyRaf=0;
    var nav=document.querySelector('.myst-outline');
    if(!nav)return;
    nav.dataset.temSpy='1';
    var items=Array.prototype.slice.call(nav.querySelectorAll('.myst-outline-item'));
    if(!items.length)return;
    var entries=[];
    items.forEach(function(li){
      var a=li.querySelector('a[href^="#"]');
      var id=outlineId(a);
      if(!id)return;
      var target=document.getElementById(id);
      if(target)entries.push({li:li,id:id,target:target});
    });
    if(!entries.length)return;

    var activeId='';
    if(spyLockId&&Date.now()<spyLockUntil){
      activeId=spyLockId;
    }else{
      var header=document.querySelector('.myst-top-nav-bar');
      var cutoff=(header?header.getBoundingClientRect().bottom:60)+48;
      var atBottom=(window.scrollY+window.innerHeight)>=
                   (document.documentElement.scrollHeight-4);
      if(atBottom){
        activeId=entries[entries.length-1].id;
      }else{
        activeId=entries[0].id;
        for(var i=0;i<entries.length;i++){
          if(entries[i].target.getBoundingClientRect().top<=cutoff){
            activeId=entries[i].id;
          }else{
            break;
          }
        }
      }
    }
    items.forEach(function(li){
      var id=outlineId(li.querySelector('a[href^="#"]'));
      var isAct=id===activeId;
      if(li.classList.contains('tem-outline-active')!==isAct){
        li.classList.toggle('tem-outline-active',isAct);
      }
    });
  }
  function scheduleOutlineSpy(){
    if(!spyRaf)spyRaf=requestAnimationFrame(updateOutlineSpy);
  }
  function bindOutlineClicks(){
    var nav=document.querySelector('.myst-outline');
    if(!nav||nav.dataset.temSpyBound)return;
    nav.dataset.temSpyBound='1';
    nav.addEventListener('click',function(ev){
      var a=ev.target&&ev.target.closest?ev.target.closest('a[href^="#"]'):null;
      if(!a)return;
      spyLockId=outlineId(a);
      spyLockUntil=Date.now()+650;
      scheduleOutlineSpy();
    });
  }
  window.addEventListener('scroll',scheduleOutlineSpy,{passive:true});
  window.addEventListener('resize',scheduleOutlineSpy,{passive:true});
  window.addEventListener('hashchange',scheduleOutlineSpy);

  /* ---------- uniform KaTeX math factor spacing ------------------------
     Splits merged italic variable runs (iλ, πσ, πi, iσV, Et, πm) outside
     subscripts and inserts a single uniform gap (.tem-mg / .tem-mg-frac)
     between all multiplied factors (variables, numbers, fractions, closing
     parens, square roots), with zero gap inside subscripts, after partial
     signs (∂z, ∂ψ, ∂²Ψ), or around division slashes (/). */
  function isMathSubscript(el){
    var ms=el.closest('.msupsub');
    if(!ms)return false;
    var vt2=ms.querySelector('.vlist-t2');
    if(!vt2||!vt2.contains(el))return false;
    var vl=el.closest('.vlist');
    if(!vl)return false;
    var cur=el;
    while(cur&&cur.parentElement!==vl)cur=cur.parentElement;
    if(!cur||!cur.style||!cur.style.top)return false;
    return parseFloat(cur.style.top)>-2.85;
  }
  function isMathFrac(el){
    if(!el.classList.contains('mord'))return false;
    for(var i=0;i<el.children.length;i++){
      if(el.children[i].classList.contains('mfrac'))return true;
    }
    return false;
  }
  function spaceMathContainer(parent){
    if(!parent||isMathSubscript(parent))return;
    var cl=parent.classList;
    if(cl.contains('vlist')||cl.contains('vlist-t')||cl.contains('vlist-r')||
       cl.contains('mfrac')||cl.contains('mtable')||cl.contains('msupsub')||
       cl.contains('sqrt')||cl.contains('katex-html')||cl.contains('accent-body'))return;
    var prev=null;
    for(var i=0;i<parent.children.length;i++){
      var c=parent.children[i];
      var cc=c.classList;
      if(cc.contains('strut')||cc.contains('pstrut')||cc.contains('nulldelimiter')||
         cc.contains('frac-line')||cc.contains('vlist-s')||cc.contains('msupsub'))continue;
      if(cc.contains('mopen')){
        if(prev==='CLOSE'||prev==='FRAC')c.classList.add('tem-mg');
        prev=null;
        continue;
      }
      if(cc.contains('mspace')||cc.contains('mbin')||cc.contains('mrel')||
         cc.contains('mpunct')||cc.contains('mop')||
         cc.contains('mord')&&cc.contains('text')){
        prev=null;
        continue;
      }
      if(cc.contains('mclose')){
        prev='CLOSE';
        continue;
      }
      if(cc.contains('minner')){
        if(prev==='FRAC'||prev==='CLOSE'||prev==='MINNER'||prev==='VAR'||prev==='SQRT'){
          c.classList.add('tem-mg');
        }
        prev='MINNER';
        continue;
      }
      if(cc.contains('mord')&&!cc.contains('vlist-t')&&!cc.contains('sizing')){
        var frac=isMathFrac(c);
        var txt=frac?'':(c.textContent||'').trim();
        if(!frac&&(txt==='/'||txt==='\\u2212'||txt==='-'||txt==='+'||
                   txt==='.'||txt===','||txt===';'||txt===':')){
          prev=null;
          continue;
        }
        // Merged slash + symbol (e.g. "/ℏ", "/Δ"): zero gap before '/'
        if(!frac&&txt.charAt(0)==='/'){
          var afterSlash=txt.charAt(1);
          prev=(afterSlash==='\\u2202'||afterSlash==='\\u0394')?'PREFIX':'VAR';
          continue;
        }
        // Prefix operators (∂, ∂², Δ, and differential d, d², d³):
        // zero gap after them (∂z, ∂ψ, ΔE, dx, dy, dk_x, d²k).
        var prefix=!frac&&(txt.charAt(0)==='\\u2202'||txt.charAt(0)==='\\u0394'||
                           txt==='d'||txt==='d2'||txt==='d3');
        if(frac){
          if(prev==='FRAC'){
            c.classList.add('tem-mg-frac');
          }else if(prev==='VAR'||prev==='CLOSE'||prev==='MINNER'||prev==='SQRT'){
            c.classList.add('tem-mg');
          }
          prev='FRAC';
        }else{
          var kind=cc.contains('sqrt')?'SQRT':(prefix?'PREFIX':'VAR');
          if(prev==='FRAC'||prev==='CLOSE'||prev==='MINNER'||prev==='SQRT'||prev==='VAR'){
            c.classList.add('tem-mg');
          }
          prev=kind;
        }
        continue;
      }
      prev=null;
    }
  }
  function spaceMath(){
    document.querySelectorAll('.katex-html:not([data-tem-math-spaced])').forEach(function(kh){
      kh.dataset.temMathSpaced='1';
      // 1. Split merged variable/symbol runs (e.g. iλ, πσ, iσV, ℏ∇) outside subscripts
      var runs=Array.prototype.slice.call(
        kh.querySelectorAll('span.mord.mathnormal, span.mord:not(.text):not(.mathrm):not(.mathbf):not(.mathsf):not(.mathtt)')
      );
      runs.forEach(function(sp){
        if(isMathSubscript(sp)||sp.children.length)return;
        var raw=sp.textContent||'';
        var chars=Array.from(raw);
        if(chars.length<=1)return;
        // For non-mathnormal .mord spans, only split math symbol pairs (like ℏ∇),
        // never numbers (300, 0.25) or slash-prefixed runs (/ℏ, /Δ).
        if(!sp.classList.contains('mathnormal')){
          if(/^[0-9.,]+$/.test(raw)||raw.charAt(0)==='/')return;
          if(!/[\\u210f\\u2207\\u0393-\\u03a9]/.test(raw))return;
        }
        var frag=document.createDocumentFragment();
        var cls=sp.className;
        var mr=sp.style.marginRight;
        chars.forEach(function(ch,idx){
          var s=document.createElement('span');
          s.className=cls;
          s.textContent=ch;
          if(idx===chars.length-1&&mr)s.style.marginRight=mr;
          frag.appendChild(s);
        });
        sp.parentNode.replaceChild(frag,sp);
      });
      // 2. Apply uniform factor spacing across all expression containers
      kh.querySelectorAll('.base, .mord, .minner').forEach(spaceMathContainer);
    });
  }

  /* ---------- instant light/dark flip (zero transition lag) ----------- */
  document.addEventListener('click',function(ev){
    if(ev.target&&ev.target.closest&&ev.target.closest('.myst-theme-button')){
      var r=document.documentElement;
      r.classList.add('tem-no-transitions');
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){r.classList.remove('tem-no-transitions');});
      });
    }
  },true);

  /* ---------- autoplay teaching movies ----------
     The theme writes autoplay/loop but not muted, so browsers block
     playback; mute them (they have no audio track anyway) and play. */
  function vidTick(){
    document.querySelectorAll('video[autoplay]').forEach(function(v){
      if(!v.muted)v.muted=true;
      if(v.paused)v.play().catch(function(){});
    });
  }

  function tick(){
    buildSearch(document.querySelector('button.myst-search-bar'));
    buildReaderControls(document.querySelector('.msc-search'));
    bindOutlineClicks();
    scheduleOutlineSpy();
    spaceMath();
    vidTick();
  }
  function start(){
    tick();
    // React hydration replaces these nodes, so keep re-checking for a while
    var n=0,iv=setInterval(function(){tick();if(++n>40)clearInterval(iv);},250);
    new MutationObserver(function(){tick();}).observe(
      document.documentElement,{subtree:true,childList:true});
  }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',start);
  }else{start();}
})();
"""

# Markers embed a hash of each injected payload so re-running patch_theme.py
# replaces any older injected copy idempotently.
HEAD_MARK = (
    "<!--msc-head-" + hashlib.sha1(_HEAD.encode()).hexdigest()[:8] + "-->"
)
HEAD_PAYLOAD = HEAD_MARK + _HEAD

INLINER_MARK = (
    "/*msc-runtime-" + hashlib.sha1(_RUNTIME.encode()).hexdigest()[:8] + "*/"
)
INLINER = INLINER_MARK + _RUNTIME


def main():
    if not os.path.isdir(THEME):
        sys.exit(f"book-theme template not found at {THEME}; run `myst build` first")
    total = 0
    # dev server: drop the 1-year immutable cache so patched bundles reload
    server_js = os.path.join(THEME, "server.js")
    if os.path.exists(server_js):
        with open(server_js) as f:
            ssrc = f.read()
        fixed = ssrc.replace(
            "{ immutable: true, maxAge: '1y' }", "{ maxAge: '5m' }"
        )
        if fixed != ssrc:
            with open(server_js, "w") as f:
                f.write(fixed)
            print("patched server.js (cache headers)")

    # Inject head (fonts + pre-paint prefs) and runtime (search + Aa controls)
    # into the server-rendered HTML itself.
    server_bundle = os.path.join(THEME, "build", "index.js")
    with open(server_bundle) as f:
        bsrc = f.read()

    head_tag = json.dumps(HEAD_PAYLOAD + "</head>")
    body_tag = json.dumps("<script>" + INLINER + "</script></body>")
    combined_chain = (
        f'.replace("</head>",{head_tag}).replace("</body>",{body_tag})'
    )

    if HEAD_MARK in bsrc and INLINER_MARK in bsrc:
        print("already patched: build/index.js (head + runtime)")
    else:
        # Match either a previously patched chain (with or without head) or raw Response
        pat_existing = re.compile(
            r'(?:\.replace\("</head>","(?:[^"\\]|\\.)*msc-head(?:[^"\\]|\\.)*"\))?'
            r'\.replace\("</body>","(?:[^"\\]|\\.)*msc-runtime(?:[^"\\]|\\.)*"\)'
        )
        if "msc-runtime" in bsrc:
            new_bsrc, n = pat_existing.subn(lambda m: combined_chain, bsrc)
            if n == 0:
                sys.exit("existing runtime injection could not be replaced")
            with open(server_bundle, "w") as f:
                f.write(new_bsrc)
            total += n
            print(f"updated build/index.js (head + runtime, {n} site)")
        else:
            new_bsrc, n = re.subn(
                r'new Response\("<!DOCTYPE html>"\+(\w+),',
                lambda m: (
                    f'new Response("<!DOCTYPE html>"+{m.group(1)}{combined_chain},'
                ),
                bsrc,
            )
            if n == 0:
                sys.exit("SSR injection point not found; theme version changed?")
            with open(server_bundle, "w") as f:
                f.write(new_bsrc)
            total += n
            print(f"patched build/index.js (head + runtime, {n} site)")

    # Link previews (Slack, etc.) show "ITEM - Multislice". The browser tab keeps
    # the page name first, because narrow tabs cut off the end.
    og_targets = [server_bundle] + sorted(
        glob.glob(os.path.join(THEME, "public", "build", "_shared", "chunk-*.js"))
    )
    og_pat = re.compile(r'(property:"og:title",content:\w+)\}')
    og_patched = 0
    og_done = False
    for path in og_targets:
        with open(path) as f:
            src = f.read()
        og_done = og_done or 'property:"og:title",content:' in src
        new_src, n = og_pat.subn(r'\1.replace(/^(.*) - (.*)$/,"$2 - $1")}', src)
        if n:
            with open(path, "w") as f:
                f.write(new_src)
            og_patched += n
            total += n
    if og_patched:
        print(f"patched link preview titles ({og_patched} sites)")
    elif og_done:
        print("already patched: link preview titles")
    else:
        sys.exit("link preview title not found; theme version changed?")

    # Rename the patched entry + manifest so browsers that cached the stock
    # bundles (1-year immutable) fetch the patched versions.
    pub = os.path.join(THEME, "public", "build")
    rename = []
    for stem in ("entry.client-", "manifest-"):
        hits = [os.path.basename(f)[:-3]
                for f in sorted(glob.glob(os.path.join(pub, stem + "*.js")))
                if not f.endswith("-msc.js")]
        if len(hits) == 1:
            rename.append((hits[0], hits[0] + "-msc"))
    if len(rename) != 2:
        print("skipped cache-bust rename: stock bundle names not found")
    elif os.path.exists(os.path.join(pub, rename[0][1] + ".js")):
        print("already renamed: entry.client + manifest")
    else:
        for old, new in rename:
            shutil.copyfile(
                os.path.join(pub, f"{old}.js"), os.path.join(pub, f"{new}.js")
            )
        for path in [os.path.join(THEME, "build", "index.js"),
                     os.path.join(pub, rename[1][1] + ".js")]:
            with open(path) as f:
                s = f.read()
            for old, new in rename:
                s = s.replace(old, new)
            with open(path, "w") as f:
                f.write(s)
        print("renamed entry.client + manifest (cache bust)")

    print(f"done ({total} replacements)")


if __name__ == "__main__":
    main()
