(() => {
 const shelf = document.querySelector('#library-shelf');
 if (!shelf) return;
 const entries = window.teicheirLibrary || [];
 function render(kind) {
  shelf.replaceChildren();
  const visible = entries.filter(entry => kind === 'all' || entry.kind === kind);
  document.querySelector('.library-empty').hidden = visible.length > 0;
  for (const entry of visible) {
   const article = document.createElement('article'); article.className='library-volume';
   const cover = document.createElement('a'); cover.className='library-cover'; cover.href=entry.href; cover.setAttribute('aria-label','Read '+entry.title+' · '+entry.issue);
   const img=document.createElement('img'); img.src=new URL(entry.cover, document.querySelector('script[src*="data/library.js"]').src.replace(/data\/library\.js.*$/,'' )).href; img.alt=entry.title+' cover'; img.loading='lazy'; cover.append(img);
   const title=document.createElement('h2'); const link=document.createElement('a'); link.href=entry.href; link.textContent=entry.title; title.append(link);
   const meta=document.createElement('p'); meta.className='library-meta'; meta.textContent=entry.issue+' · '+entry.pages+' pages';
   const description=document.createElement('p'); description.textContent=entry.description;
   const read=document.createElement('a'); read.href=entry.href; read.textContent='Read this issue';
   article.append(cover,meta,title,description,read); shelf.append(article);
  }
 }
 document.querySelectorAll('[data-kind]').forEach(button=>button.addEventListener('click',()=>{ document.querySelectorAll('[data-kind]').forEach(item=>item.setAttribute('aria-pressed',String(item===button))); render(button.dataset.kind); }));
 render('all');
})();
