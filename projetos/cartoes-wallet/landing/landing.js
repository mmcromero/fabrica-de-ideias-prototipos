// Prévia local com o mesmo preparo de imagem da compra. Nada é enviado.
import {imgData} from '../image-prep.mjs';
import {saveDraft,clearDraft} from '../draft.mjs';
const $ = s => document.querySelector(s);
const view = $('.phone.mine .screen'), logoBox = view.querySelector('.logo'), hero = view.querySelector('.hero-art');
const page = {screen: $('.screen.page'), eyebrow: $('.pg-eyebrow'), logo: $('.pg-logo'), desc: $('.pg-desc'), hero: $('.pg-hero'), names: document.querySelectorAll('.pg-name')};
const demo = {color: page.screen.style.getPropertyValue('--card'), name: page.names[0].textContent, desc: page.desc.textContent, logo: page.logo.firstElementChild.getAttribute('src')};
const images = {logo: null, hero: null};
const text = id => $(id).value.trim();
const color = () => $('input[name=cor]:checked').value;
const picture = (src, alt = '') => Object.assign(new Image(), {src, alt});

function paint() {
  const name = text('#t-name'), desc = text('#t-desc'), {logo, hero: photo} = images;
  view.querySelector('.ct').textContent = name || 'Seu negócio';
  view.querySelector('.sh').textContent = desc || 'O que você faz aparece aqui';
  logoBox.replaceChildren(logo ? picture(logo.preview) : 'Seu logo');
  hero.hidden = !photo;
  if (photo) hero.src = photo.preview;
  // A página do cartão mostra a demonstração até a pessoa preencher algo.
  const own = Boolean(name || desc || logo || photo);
  for (const el of page.names) el.textContent = own ? name || 'Seu negócio' : demo.name;
  page.desc.textContent = own ? desc || 'O que você faz aparece aqui' : demo.desc;
  page.logo.replaceChildren(logo ? picture(logo.preview) : own ? 'Seu logo' : picture(demo.logo));
  page.eyebrow.hidden = own;
  page.screen.style.setProperty('--card', own ? color() : demo.color);
  page.hero.hidden = !photo;
  if (photo) page.hero.src = photo.preview;
}

const readURL = blob => new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fail; r.readAsDataURL(blob); });
// Guarda o original quando é pequeno; reduz só o que não caberia na aba.
async function keep(file) {
  if (file.size <= 1_500_000) return {url: await readURL(file), name: file.name};
  const im = await createImageBitmap(file), k = Math.min(1, 1400 / Math.max(im.width, im.height));
  const c = Object.assign(document.createElement('canvas'), {width: Math.round(im.width * k), height: Math.round(im.height * k)});
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); im.close();
  return {url: c.toDataURL('image/webp', .9), name: 'imagem.webp'};
}

const latest = {};
for (const kind of ['logo', 'hero']) $('#t-' + kind).addEventListener('change', async event => {
  const file = event.target.files[0], label = event.target.parentElement, turn = latest[kind] = {};
  if (!file) return;
  $('#t-msg').textContent = 'Preparando a imagem…';
  try {
    const ready = await imgData(file, kind), source = await keep(file);
    if (latest[kind] !== turn) return;
    images[kind] = {preview: 'data:' + ready.type + ';base64,' + ready.data, source};
    label.classList.add('done');
    label.querySelector('span').textContent = kind === 'logo' ? 'Trocar logo' : 'Trocar foto';
    $('#t-msg').textContent = '';
    paint();
  } catch (error) { if (latest[kind] === turn) $('#t-msg').textContent = error.message; }
});

for (const radio of document.querySelectorAll('input[name=cor]')) radio.addEventListener('change', () => { view.style.setProperty('--card', color()); paint(); });
for (const id of ['#t-name', '#t-desc']) $(id).addEventListener('input', paint);
view.style.setProperty('--card', color());
paint();

$('#t-go').addEventListener('click', () => {
  const draft = {name: text('#t-name'), description: text('#t-desc'), color: color(), logo: images.logo?.source, hero: images.hero?.source};
  if (!draft.name && !draft.description && !draft.logo && !draft.hero) return clearDraft();
  if (!saveDraft(draft)) saveDraft({...draft, hero: undefined});
});

const dock = $('.dock');
new IntersectionObserver(([e]) => { dock.hidden = e.isIntersecting || e.boundingClientRect.top > 0; }).observe($('.hero .actions'));
