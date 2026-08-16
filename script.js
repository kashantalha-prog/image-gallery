const photos = [
  { id:1,  title:"Ridge at Dawn",       cat:"nature",   src:"https://picsum.photos/id/1015/900/1100" },
  { id:2,  title:"Glass Canyon",        cat:"urban",    src:"https://picsum.photos/id/1011/900/1100" },
  { id:3,  title:"Study in Grey",       cat:"portrait", src:"https://picsum.photos/id/1027/900/1100" },
  { id:4,  title:"Fox in Frost",        cat:"animal",   src:"https://picsum.photos/id/1025/900/1100" },
  { id:5,  title:"River Bend",          cat:"nature",   src:"https://picsum.photos/id/1043/900/1100" },
  { id:6,  title:"Night Market",        cat:"urban",    src:"https://picsum.photos/id/1005/900/1100" },
  { id:7,  title:"Quiet Gaze",          cat:"portrait", src:"https://picsum.photos/id/1012/900/1100" },
  { id:8,  title:"Highland Sheep",      cat:"animal",   src:"https://picsum.photos/id/1074/900/1100" },
  { id:9,  title:"Pine Silence",        cat:"nature",   src:"https://picsum.photos/id/1019/900/1100" },
  { id:10, title:"Concrete Lines",      cat:"urban",    src:"https://picsum.photos/id/1031/900/1100" },
  { id:11, title:"Afternoon Light",     cat:"portrait", src:"https://picsum.photos/id/1024/900/1100" },
  { id:12, title:"Harbor Gull",         cat:"animal",   src:"https://picsum.photos/id/1084/900/1100" },
];

const gallery = document.getElementById('gallery');
const filters = document.getElementById('filters');

function renderGallery(){
  gallery.innerHTML = photos.map((p, i) => `
    <div class="card" data-cat="${p.cat}" data-index="${i}" style="animation-delay:${i*45}ms">
      <span class="frame-number">FR-${String(p.id).padStart(2,'0')}</span>
      <img src="${p.src}" alt="${p.title}" loading="lazy">
      <div class="overlay">
        <div class="title">${p.title}</div>
        <div class="cat">${p.cat}</div>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.card').forEach(card=>{
    card.addEventListener('click', () => openLightbox(parseInt(card.dataset.index)));
  });
}
renderGallery();

// ---------- Filtering ----------
filters.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if(!btn) return;
  filters.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const filter = btn.dataset.filter;
  document.querySelectorAll('.card').forEach(card=>{
    const show = filter === 'all' || card.dataset.cat === filter;
    card.classList.toggle('hidden', !show);
  });
});

// ---------- Lightbox ----------
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbTitle = document.getElementById('lbTitle');
const lbMeta = document.getElementById('lbMeta');
const lbCounter = document.getElementById('lbCounter');
const lbDownload = document.getElementById('lbDownload');
let currentIndex = 0;

function getVisibleIndices(){
  return [...document.querySelectorAll('.card')]
    .filter(c => !c.classList.contains('hidden'))
    .map(c => parseInt(c.dataset.index));
}

function openLightbox(index){
  currentIndex = index;
  updateLightbox();
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function updateLightbox(){
  const p = photos[currentIndex];
  const bigSrc = p.src.includes('picsum')
    ? p.src.replace('900/1100','1200/1400')
    : p.src.replace('900px-','1400px-');
  lbImg.src = bigSrc;
  lbImg.alt = p.title;
  lbTitle.textContent = p.title;
  lbMeta.textContent = `FR-${String(p.id).padStart(2,'0')} · ${p.cat}`;
  lbDownload.href = bigSrc;
  lbDownload.download = p.title.replace(/\s+/g,'_') + '.jpg';
  const visible = getVisibleIndices();
  const pos = visible.indexOf(currentIndex) + 1;
  lbCounter.textContent = `${pos} / ${visible.length}`;
}

function step(dir){
  const visible = getVisibleIndices();
  if(visible.length === 0) return;
  let pos = visible.indexOf(currentIndex);
  pos = (pos + dir + visible.length) % visible.length;
  currentIndex = visible[pos];
  updateLightbox();
}

document.getElementById('lbNext').addEventListener('click', () => step(1));
document.getElementById('lbPrev').addEventListener('click', () => step(-1));
document.getElementById('lbClose').addEventListener('click', closeLightbox);

// Force a real, direct download (not just opening the image in a new tab)
lbDownload.addEventListener('click', async (e) => {
  e.preventDefault();
  const p = photos[currentIndex];
  const fileName = p.title.replace(/\s+/g,'_') + '.jpg';
  const originalLabel = lbDownload.textContent;
  lbDownload.textContent = 'Downloading…';
  try{
    const response = await fetch(lbImg.src, { mode:'cors' });
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(blobUrl);
  }catch(err){
    // Fallback if the host blocks cross-origin fetch: open the image so it can be saved manually
    window.open(lbImg.src, '_blank');
  }finally{
    lbDownload.textContent = originalLabel;
  }
});

function closeLightbox(){
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

lightbox.addEventListener('click', (e) => {
  if(e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if(!lightbox.classList.contains('open')) return;
  if(e.key === 'ArrowRight') step(1);
  if(e.key === 'ArrowLeft') step(-1);
  if(e.key === 'Escape') closeLightbox();
});
