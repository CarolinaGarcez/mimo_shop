const footerYear = document.querySelector('#footer-year');
if (footerYear) { const year = String(new Date().getFullYear()); footerYear.textContent = year; footerYear.dateTime = year; }

const newsletterForm = document.querySelector('#sib-form');
const loadBrevoForm = () => {
  if (!newsletterForm || document.querySelector('script[data-mimo-brevo]')) return;
  const script = document.createElement('script');
  script.src = 'https://sibforms.com/forms/end-form/build/main.js';
  script.async = true;
  script.dataset.mimoBrevo = 'true';
  document.head.append(script);
};
const newsletterContainer = document.querySelector('#sib-form-container');
if (newsletterContainer && 'IntersectionObserver' in window) {
  const newsletterObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      loadBrevoForm();
      newsletterObserver.disconnect();
    }
  }, { rootMargin: '320px 0px' });
  newsletterObserver.observe(newsletterContainer);
} else if (newsletterContainer) {
  newsletterContainer.addEventListener('focusin', loadBrevoForm, { once: true });
}
newsletterForm?.addEventListener('focusin', loadBrevoForm, { once: true });

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu');
  nav.classList.toggle('is-open', !open);
});
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Abrir menu');
  nav.classList.remove('is-open');
  if (window.matchMedia('(max-width: 840px)').matches) menuButton?.focus();
}));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menu');
    nav?.classList.remove('is-open');
    menuButton.focus();
  }
});

const personalizedContact = document.querySelector('.personalized-whatsapp');
if (personalizedContact) {
  const number = (personalizedContact.dataset.whatsappNumber || '').replace(/\D/g, '');
  const message = personalizedContact.dataset.whatsappMessage || '';
  if (/^\d{10,15}$/.test(number) && message) {
    personalizedContact.href = `https://api.whatsapp.com/send/?phone=${number}&text=${encodeURIComponent(message)}&type=phone_number&app_absent=0`;
  } else {
    personalizedContact.href = 'https://wa.me/';
    personalizedContact.setAttribute('aria-disabled', 'true');
    personalizedContact.title = 'O número comercial do WhatsApp precisa ser configurado.';
    personalizedContact.addEventListener('click', (event) => event.preventDefault());
  }
}

const HOMEPAGE_PRODUCT_LIMIT = 12;
async function loadProducts() {
  const viewport=document.querySelector('#products-grid'); if(!viewport)return;
  const filterBar=document.querySelector('#products-filters'), sortSelect=document.querySelector('#products-sort');
  const checkoutUrl=(value)=>{try{const url=new URL(value);return url.protocol==='https:'&&(url.hostname==='kiwify.com.br'||url.hostname.endsWith('.kiwify.com.br'))?url:null}catch{return null}};
  const safeImage=(value)=>{try{const url=new URL(value,location.href);return url.origin===location.origin&&['http:','https:'].includes(url.protocol)?url:null}catch{return null}};
  const money=(value)=>typeof value==='number'&&Number.isFinite(value)?new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value):'';
  const labels={'cartoes-digitais':'Cart\u00f5es','livros-colorir':'Livros de colorir','calendarios-organizacao':'Calend\u00e1rios'};
  const displayName=(value)=>labels[value]||String(value||'').replace(/[-_]/g,' ').replace(/\b\p{L}/gu,(letter)=>letter.toLocaleUpperCase('pt-BR'));
  let products=[], activeCategory='all'; const dialog=document.querySelector('#featured-product-preview');
  const openDetails=(product,trigger)=>{if(!dialog)return;const area=dialog.querySelector('.featured-preview-image');area.replaceChildren();const src=safeImage(product.image);if(src){const picture=document.createElement('picture');const source=window.MimoProductData.responsiveImageSource(src.href);if(source){source.sizes='(max-width: 700px) 90vw, 45vw';picture.append(source)}const image=document.createElement('img');image.alt=product.imageAlt||product.name;image.decoding='async';picture.append(image);area.append(picture);image.src=src.href}
    dialog.querySelector('#featured-preview-title').textContent=product.name;dialog.querySelector('.featured-preview-description').textContent=product.fullDescription||product.description||product.shortDescription||'';
    const contents=dialog.querySelector('.featured-preview-contents'),included=Array.isArray(product.kitContents)?product.kitContents.join(' \u00b7 '):'',files=Number.isInteger(product.fileCount)&&product.fileCount>0?product.fileCount+' '+(product.fileCount===1?'arquivo inclu\u00eddo':'arquivos inclu\u00eddos'):'',format=typeof product.format==='string'&&product.format.trim()?'Formato: '+product.format.trim():'';
    contents.textContent=[included,files,format].filter(Boolean).join(' \u00b7 ');contents.hidden=!contents.textContent;dialog.querySelector('.featured-preview-price').textContent=money(product.price);
    const action=dialog.querySelector('.featured-preview-action');action.replaceChildren();const checkout=product.purchaseEnabled===true?checkoutUrl(product.checkoutUrl):null;if(checkout){const buy=document.createElement('a');buy.className='btn btn-primary';window.MimoProductData.setKiwifyCheckoutLink(buy,checkout.href,{productId:product.id,placement:'home_showcase'});buy.textContent='Comprar agora';action.append(buy)}dialog.showModal();dialog.querySelector('.featured-preview-close').focus();dialog.addEventListener('close',()=>trigger&&trigger.focus(),{once:true});};
  dialog?.querySelector('.featured-preview-close')?.addEventListener('click',()=>dialog.close());dialog?.addEventListener('click',(event)=>{if(event.target===dialog)dialog.close()});
  const render=()=>{const ordered=products.filter(p=>activeCategory==='all'||p.category===activeCategory);if(sortSelect?.value==='price-asc')ordered.sort((a,b)=>a.price-b.price);else if(sortSelect?.value==='price-desc')ordered.sort((a,b)=>b.price-a.price);else ordered.sort((a,b)=>b.sourceOrder-a.sourceOrder);
    const cards=ordered.map((product)=>{const card=document.createElement('article');card.className='card product-card';card.dataset.productId=product.id;const frame=document.createElement('div');frame.className='product-image-frame';const productUrl=`/produtos/${encodeURIComponent(product.id)}/`;const src=safeImage(product.image);
      if(src){const imageLink=document.createElement('a');imageLink.className='product-image-link';imageLink.href=productUrl;imageLink.setAttribute('aria-label','Ver detalhes de '+product.name);const picture=document.createElement('picture');const source=window.MimoProductData.responsiveImageSource(src.href,[320,480,640,768]);if(source){source.sizes='(max-width: 700px) 90vw, (max-width: 1050px) 42vw, 25vw';picture.append(source)}const image=document.createElement('img');image.dataset.originalSrc=src.href;image.alt=product.imageAlt||product.name;image.loading='lazy';image.fetchPriority='low';image.decoding='async';image.addEventListener('error',()=>{frame.classList.add('is-image-error');frame.setAttribute('role','img');frame.setAttribute('aria-label','Imagem indispon\u00edvel: '+product.name);const error=document.createElement('span');error.className='product-image-error';error.textContent='Mockup indispon\u00edvel';frame.replaceChildren(error)},{once:true});picture.append(image);imageLink.append(picture);frame.append(imageLink)}else{frame.classList.add('is-image-error');const imageLink=document.createElement('a');imageLink.className='product-image-link';imageLink.href=productUrl;imageLink.setAttribute('aria-label','Ver detalhes de '+product.name);const error=document.createElement('span');error.className='product-image-error';error.textContent='Mockup n\u00e3o cadastrado';imageLink.append(error);frame.append(imageLink)}
      const info=document.createElement('div');info.className='product-info';const category=document.createElement('span');category.className='product-category';category.textContent=displayName(product.category);const title=document.createElement('h3');const titleLink=document.createElement('a');titleLink.className='product-title-link';titleLink.href=productUrl;titleLink.textContent=product.name;title.append(titleLink);const description=document.createElement('p');description.className='product-description';description.textContent=product.shortDescription||product.description||'';info.append(category,title,description);
      if(product.category==='calendarios-organizacao'&&typeof product.format==='string'&&product.format.trim()){const item=document.createElement('p');item.className='product-format';item.textContent='PDF digital · '+product.format.trim();info.append(item)}else if(['cartoes-digitais','livros-colorir'].includes(product.category)){const item=document.createElement('p');item.className='product-format';item.textContent='PDF digital';info.append(item)}
      const price=document.createElement('p');price.className='product-price';price.textContent=money(product.price);const actions=document.createElement('div');actions.className='product-actions';const buyUrl=product.purchaseEnabled===true?checkoutUrl(product.checkoutUrl):null;
      if(buyUrl){const buy=document.createElement('a');buy.className='product-link product-checkout-link';window.MimoProductData.setKiwifyCheckoutLink(buy,buyUrl.href,{productId:product.id,placement:'home_showcase'});buy.textContent='Comprar agora';actions.append(buy)}
      const details=document.createElement('a');details.className='product-link product-preview-link';details.href=productUrl;details.textContent='Ver detalhes';details.setAttribute('aria-label','Ver detalhes de '+product.name);actions.append(details);info.append(price,actions);card.append(frame,info);return card});viewport.replaceChildren(...cards);viewport.querySelectorAll('img[data-original-src]').forEach(image=>{image.src=image.dataset.originalSrc;delete image.dataset.originalSrc});viewport.setAttribute('aria-busy','false')};
  try{const response=await fetch('/data/products.json');if(!response.ok)throw Error('products request failed');const data=await response.json();if(!Array.isArray(data))throw Error('invalid products');const published=window.MimoProductData.displayable(data.filter(p=>p?.status==='published'&&p.purchaseEnabled===true&&checkoutUrl(p.checkoutUrl)));products=published.slice(0,HOMEPAGE_PRODUCT_LIMIT).map((p,index)=>({...p,sourceOrder:index}));window.mimoProducts=data;
    const categoryGrid=document.querySelector('#homepage-categories');if(categoryGrid){const available=new Set(products.map(p=>p.category));const shortcuts=[{title:'Calendários',category:'calendarios-organizacao',icon:'▦',tone:'calendar'},{title:'Planners e organização',comingSoon:true,icon:'✎',tone:'planner'},{title:'Cartões digitais',category:'cartoes-digitais',icon:'♡',tone:'cards'},{title:'Livros de colorir',category:'livros-colorir',icon:'✿',tone:'coloring'},{title:'Personalizados',href:'/contato',icon:'✳',tone:'custom'}];const cards=shortcuts.filter(item=>item.comingSoon||item.href||available.has(item.category)).map(item=>{const link=document.createElement(item.comingSoon?'div':'a');link.className=`category-shortcut category-shortcut-${item.tone}${item.comingSoon?' is-coming-soon':''}`;if(item.href)link.href=item.href;else if(item.category)link.href=`/catalogo?categoria=${encodeURIComponent(item.category)}`;if(item.comingSoon){link.setAttribute('aria-label',`${item.title}, em breve`);link.setAttribute('aria-disabled','true')}else link.setAttribute('aria-label',item.href?`${item.title}: solicitar um produto personalizado. Fale conosco`:`Explorar ${item.title}`);const icon=document.createElement('span');icon.className='category-shortcut-icon';icon.setAttribute('aria-hidden','true');icon.textContent=item.icon;const title=document.createElement('span');title.className='category-shortcut-title';title.textContent=item.title;link.append(icon,title);if(item.comingSoon){const status=document.createElement('span');status.className='category-shortcut-status';status.textContent='Em breve';link.append(status)}return link});categoryGrid.replaceChildren(...cards)}
    if(filterBar){const categories=[...new Set(products.map(p=>p.category))];const makeFilter=(id,label)=>{const button=document.createElement('button');button.type='button';button.className='products-filter';button.textContent=label;button.setAttribute('aria-pressed',String(activeCategory===id));button.addEventListener('click',()=>{activeCategory=id;filterBar.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));render()});return button};filterBar.replaceChildren(makeFilter('all','Todos'),...categories.map(id=>makeFilter(id,displayName(id))));filterBar.hidden=false}
    sortSelect?.addEventListener('change',render);render();
  }catch(error){console.error('A vitrine n\u00e3o p\u00f4de carregar os produtos.',error);viewport.setAttribute('aria-busy','false');viewport.replaceChildren(Object.assign(document.createElement('p'),{className:'products-loading',textContent:'N\u00e3o foi poss\u00edvel carregar os produtos.'}))}
}
loadProducts();

// O script oficial do Brevo valida os campos e controla a resposta real do envio.
const brevoSuccess = document.querySelector('#success-message');
const brevoError = document.querySelector('#error-message');
const brevoForm = document.querySelector('#sib-form');
const brevoContainer = document.querySelector('#sib-form-container');
const brevoSubmitButton = brevoForm?.querySelector('button[type="submit"]');
const brevoSubmitLabel = brevoSubmitButton?.querySelector('span');
const brevoIdleLabel = brevoSubmitLabel?.textContent || '';
let brevoSubmissionPending = false;

const setBrevoSubmissionPending = (pending) => {
  brevoSubmissionPending = pending;
  brevoForm?.setAttribute('aria-busy', String(pending));
  brevoSubmitButton?.setAttribute('aria-busy', String(pending));
  if (brevoSubmitLabel) brevoSubmitLabel.textContent = pending ? 'Enviando…' : brevoIdleLabel;
};

brevoForm?.addEventListener('submit', (event) => {
  if (brevoSubmissionPending) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }

  brevoSuccess?.classList.remove('sib-form-message-panel--active');
  brevoError?.classList.remove('sib-form-message-panel--active');
  setBrevoSubmissionPending(true);

  // Brevo validates the form in its submit listener and disables the button
  // synchronously only when it starts a request. Clear the pending state when
  // that validation blocks submission, so the visitor can correct the fields.
  queueMicrotask(() => {
    if (brevoSubmissionPending && !brevoSubmitButton?.disabled) {
      setBrevoSubmissionPending(false);
    }
  });
}, { capture: true });

const updateBrevoMessages = (records = []) => {
  const successActive = brevoSuccess?.classList.contains('sib-form-message-panel--active');
  const errorActive = brevoError?.classList.contains('sib-form-message-panel--active');
  if (successActive && errorActive) {
    const lastActivated = [...records].reverse().find((record) => record.attributeName === 'class' && record.target.classList.contains('sib-form-message-panel--active'))?.target;
    (lastActivated === brevoError ? brevoSuccess : brevoError).classList.remove('sib-form-message-panel--active');
  }
  const hasResponseMessage = brevoSuccess?.classList.contains('sib-form-message-panel--active')
    || brevoError?.classList.contains('sib-form-message-panel--active');
  const formReplacedByBrevo = brevoForm && !brevoForm.isConnected;
  if (brevoSubmissionPending && (hasResponseMessage || formReplacedByBrevo)) {
    setBrevoSubmissionPending(false);
  }
};
if (brevoContainer && (brevoSuccess || brevoError)) {
  const brevoMessageObserver = new MutationObserver(updateBrevoMessages);
  brevoMessageObserver.observe(brevoContainer, {
    attributes: true,
    attributeFilter: ['class'],
    childList: true,
    subtree: true
  });
  updateBrevoMessages();
}
