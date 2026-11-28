// Replace with your studio's exact Instagram profile URL when ready.
const INSTAGRAM_URL = 'https://www.instagram.com/penultimatependulum';
const gallery = document.getElementById('gallery-grid');
const dialog = document.getElementById('art-dialog');
const dialogContent = document.getElementById('dialog-content');
document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('instagram-link').href = INSTAGRAM_URL;
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const placeholder = '<div class="art-placeholder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="3" y="3" width="18" height="18" rx="1"/><circle cx="8" cy="8" r="2"/><path d="m3 18 6-6 4 4 3-3 5 5"/></svg><span>Photograph coming soon</span></div>';
let works=[];
// Dimensions are width × height in inches. A common pixels-per-inch factor
// is used for every work, including across rows and responsive breakpoints.
function dimensionsOf(work){
  const match=String(work.dimensions||'').match(/(\d+(?:\.\d+)?)\s*[×xX]\s*(\d+(?:\.\d+)?)/);
  const width=Number(work.width_inches ?? match?.[1]);
  const height=Number(work.height_inches ?? match?.[2]);
  return Number.isFinite(width)&&Number.isFinite(height)&&width>0&&height>0 ? {width,height}:null;
}
const galleryButton=document.getElementById('view-gallery');
const scaleButton=document.getElementById('view-scale');
const scaleNote=document.getElementById('scale-note');
function updateScale(){
  const sizes=works.map(dimensionsOf).filter(Boolean);
  const maxWidth=Math.max(1,...sizes.map(s=>s.width));
  const maxHeight=Math.max(1,...sizes.map(s=>s.height));
  gallery.style.setProperty('--scale-stage-ratio',`${maxWidth} / ${maxHeight}`);
  gallery.querySelectorAll('.art-card').forEach((card,index)=>{
    const size=dimensionsOf(works[index]);
    if(!size){card.classList.add('scale-unknown');return;}
    card.style.setProperty('--scale-width',`${100*size.width/maxWidth}%`);
    card.style.setProperty('--scale-height',`${100*size.height/maxHeight}%`);
  });
}
function setView(scaled){
  gallery.classList.toggle('to-scale',scaled);
  galleryButton.setAttribute('aria-pressed',String(!scaled));
  scaleButton.setAttribute('aria-pressed',String(scaled));
  scaleNote.hidden=!scaled;
}
if (galleryButton && scaleButton && scaleNote) {
  galleryButton.addEventListener('click',()=>setView(false));
  scaleButton.addEventListener('click',()=>setView(true));
} else {
  console.warn('Gallery view controls missing; using standard gallery.');
}
function showWork(work){
  const image = work.image ? `<img class="dialog-art" src="${escapeHTML(work.image)}" alt="${escapeHTML(work.title)}">` : '<div class="dialog-placeholder">Photograph coming soon</div>';
  const subject = encodeURIComponent(`Inquiry about ${work.title}`);
  dialogContent.innerHTML = `${image}<p class="eyebrow">${escapeHTML(work.status || 'Collection')}</p><h2 id="dialog-title">${escapeHTML(work.title)}</h2><p class="dialog-meta">${escapeHTML([work.year,work.dimensions,work.medium].filter(Boolean).join(' · '))}</p><p>${escapeHTML(work.description || 'More details coming soon.')}</p>${work.status==='Available'?`<a class="contact-button" href="mailto:penultimatependulum@gmail.com?subject=${subject}">Inquire about this work ↗</a>`:''}${work.marketplace_url?` <p><a href="${escapeHTML(work.marketplace_url)}" target="_blank" rel="noopener noreferrer">View Marketplace listing ↗</a></p>`:''}`;
  dialog.showModal();
}
document.getElementById('dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
fetch('data/paintings.json').then(response=>{if(!response.ok)throw Error('Collection unavailable');return response.json()}).then(data=>{
  works=data.filter(item=>item.published!==false);
  if(!works.length){gallery.innerHTML='<p>New work coming soon.</p>';return;}
  gallery.innerHTML='';
  works.forEach((work,index)=>{
    const card=document.createElement('article');card.className='art-card';
    card.innerHTML=`<button type="button" aria-label="View ${escapeHTML(work.title)}"><div class="art-stage"><div class="art-visual">${work.image?`<img loading="lazy" src="${escapeHTML(work.image)}" alt="${escapeHTML(work.title)}">`:placeholder}</div></div><div class="art-info"><div><h3>${escapeHTML(work.title)}</h3><p>${escapeHTML([work.year,work.dimensions].filter(Boolean).join(' · '))}</p></div><span class="status">${escapeHTML(work.status||'')}</span></div></button>`;
    card.querySelector('button').addEventListener('click',()=>showWork(works[index]));gallery.append(card);
  });
  updateScale();
}).catch(()=>gallery.innerHTML='<p>Unable to load the collection. Please refresh the page.</p>');
