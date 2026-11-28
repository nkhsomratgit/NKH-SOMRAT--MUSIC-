document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('year').textContent = new Date().getFullYear();
  const gallery = document.getElementById('gallery');
  const count = document.getElementById('count');
  if (!window.supabase || !SUPABASE_URL.startsWith('https://') || SUPABASE_ANON_KEY.startsWith('PASTE_')) {
    gallery.innerHTML = '<p class="empty">ওয়েবসাইট চালু করতে config.js-এ Supabase Project URL ও anon key বসাতে হবে।</p>'; return;
  }
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const {data, error} = await db.from('music_gallery').select('id,title,caption,image_url,created_at').eq('is_published', true).order('created_at',{ascending:false});
  if (error) { gallery.innerHTML = '<p class="empty">গ্যালারি লোড হয়নি। Supabase SQL ও table settings পরীক্ষা করুন।</p>'; console.error(error); return; }
  count.textContent = `${data.length} PHOTO${data.length===1?'':'S'}`;
  if (!data.length) { gallery.innerHTML = '<p class="empty">এখনো কোনো ছবি প্রকাশ করা হয়নি।</p>'; return; }
  gallery.innerHTML = data.map(p => `<article class="photo-card"><img src="${escapeAttr(p.image_url)}" alt="${escapeAttr(p.title||'Gallery photo')}" loading="lazy"><div class="photo-info"><h3>${escapeHtml(p.title||'Untitled')}</h3>${p.caption?`<p>${escapeHtml(p.caption)}</p>`:''}</div></article>`).join('');
});
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function escapeAttr(s){return escapeHtml(s);}
