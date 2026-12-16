'use strict';
(function(root){
  function createDrafts(){
    const values=new Map();
    return {
      save(key,text){if(key){if(text)values.set(key,text);else values.delete(key);}},
      read(key){return values.get(key)||'';},
      clear(key){values.delete(key);}
    };
  }
  if(typeof module==='object'&&module.exports){module.exports={createDrafts};return;}
  const drafts=createDrafts();
  let composerObserver=null,returnFocus=null;
  const composer=()=>document.querySelector('.chat-input');
  function beforeRender(){
    const box=composer(),input=box?.querySelector('input[name=text]');
    if(input)drafts.save(box.dataset.draftKey,input.value);
    composerObserver?.disconnect();
    composerObserver=null;
  }
  function afterRender(page,user,thread){
    const box=composer();
    if(page!=='chat'||!box)return;
    const key=JSON.stringify([user,thread]);
    box.dataset.draftKey=key;
    box.querySelector('input[name=text]').value=drafts.read(key);
    const size=()=>{
      if(!box.isConnected)return;
      document.querySelector('.chat-messages')?.style.setProperty('--composer-space',Math.ceil(box.getBoundingClientRect().height+24)+'px');
    };
    size();
    if(typeof ResizeObserver!=='undefined'){
      composerObserver=new ResizeObserver(size);composerObserver.observe(box);
    }
  }
  function clearDraft(){
    const box=composer();if(!box)return;
    drafts.clear(box.dataset.draftKey);
    const input=box.querySelector('input[name=text]');if(input)input.value='';
  }
  function beforeSheet(){
    if(!document.querySelector('#modal .sheet'))returnFocus=document.activeElement;
  }
  function afterSheet(){
    document.querySelector('#app').setAttribute('inert','');
    const heading=document.querySelector('.sheet-header h2');
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  }
  function afterClose(){
    document.querySelector('#app').removeAttribute('inert');
    if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
    returnFocus=null;
  }
  document.addEventListener('keydown',e=>{
    const sheet=document.querySelector('#modal .sheet');
    if(!sheet||e.key!=='Tab')return;
    const items=[...sheet.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')]
      .filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length>0);
    if(!items.length){e.preventDefault();return;}
    const index=items.indexOf(document.activeElement);
    if(e.shiftKey&&index<=0){e.preventDefault();items[items.length-1].focus();}
    else if(!e.shiftKey&&(index<0||index===items.length-1)){e.preventDefault();items[0].focus();}
  });
  root.UniUI={beforeRender,afterRender,clearDraft,beforeSheet,afterSheet,afterClose};
})(typeof window==='undefined'?globalThis:window);
