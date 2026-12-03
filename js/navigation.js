'use strict';
LMC.navigation={
  sessionId:'lmc-'+Date.now().toString(36),
  normalize(hash){return hash&&hash.startsWith('#/')?hash:'#/'},
  type(hash){const x=this.normalize(hash);if(x.startsWith('#/recipe/'))return'recipe';if(x.startsWith('#/category/'))return'category';if(x==='#/favorites')return'favorites';if(x==='#/history')return'history';return'home'},
  stampCurrent(){const hash=this.normalize(location.hash);const current=history.state||{};history.replaceState({...current,lmc:true,lmcSession:current.lmcSession||this.sessionId,hash},'',hash)},
  saveCurrentScroll(){if(LMC.browseKey(LMC.state.currentRoute)!=='recipe')LMC.saveScroll(LMC.state.currentRoute)},
  navigate(hash,{replace=false,origin=null}={}){hash=this.normalize(hash);if(hash===(location.hash||'#/'))return;this.saveCurrentScroll();const from=location.hash||'#/',enteringRecipe=this.type(hash)==='recipe'&&this.type(from)!=='recipe';if(enteringRecipe)LMC.instantScroll(0);const state={lmc:true,lmcSession:this.sessionId,hash,from,origin:origin||null};history[replace?'replaceState':'pushState'](state,'',hash);LMC.app.render()},
  openRecipe(id,origin){sessionStorage.setItem('origin',origin);this.navigate(`#/recipe/${encodeURIComponent(id)}`,{origin})},
  back(fallback='#/'){const state=history.state||{};if(state.lmc&&state.from){history.back();return}this.navigate(fallback,{replace:true})},
  policy(target,anchor){const from=this.type(location.hash||'#/'),to=this.type(target);if(anchor?.classList.contains('back'))return'back';if(to==='recipe')return'push';if(from==='recipe')return'push';if(from==='home'&&to==='category')return'push';if(from==='category'&&to==='home')return'back';if(['home','favorites','history'].includes(to))return'replace';return'push'},
  init(){if('scrollRestoration'in history)history.scrollRestoration='manual';this.stampCurrent();document.addEventListener('click',event=>{if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const anchor=event.target.closest('a[href^="#/"]');if(!anchor)return;const target=anchor.getAttribute('href'),policy=this.policy(target,anchor);event.preventDefault();if(policy==='back')this.back(target);else this.navigate(target,{replace:policy==='replace'})});addEventListener('popstate',()=>LMC.app.render())}
};
