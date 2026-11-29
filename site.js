document.addEventListener('DOMContentLoaded',async()=>{
 const gallery=document.getElementById('gallery');
 const count=document.getElementById('count');
 const moreBtn=document.getElementById('moreBtn');
 const moreHint=document.getElementById('moreHint');
 const PAGE_SIZE=6;
 let posts=[],shown=0;
 if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_ANON_KEY){
  gallery.innerHTML='<p class="empty">Supabase সংযোগ পাওয়া যায়নি।</p>';return;
 }
 const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 const {data,error}=await db.from('music_gallery')
  .select('id,title,caption,image_url,created_at')
  .eq('is_published',true).order('created_at',{ascending:false});
 if(error){gallery.innerHTML='<p class="empty">গ্যালারি লোড হয়নি। পরে আবার চেষ্টা করুন।</p>';console.error(error);return;}
 posts=data||[];
 count.textContent=`${posts.length} টি পোস্ট`;
 if(!posts.length){gallery.innerHTML='<p class="empty">এখনো কোনো পোস্ট প্রকাশ করা হয়নি।</p>';return;}
 gallery.innerHTML='';
 function renderMore(){
  const next=posts.slice(shown,shown+PAGE_SIZE);
  next.forEach(p=>{
   const card=document.createElement('article');card.className='photo-card';
   const wrap=document.createElement('div');wrap.className='photo-image-wrap';
   const img=document.createElement('img');img.src=p.image_url;img.alt=p.title||'বাউল সম্রাটের ছবি';img.loading='lazy';
   wrap.appendChild(img);card.appendChild(wrap);
   const info=document.createElement('div');info.className='photo-info';
   if(p.title){const h=document.createElement('h3');h.textContent=p.title;info.appendChild(h);}
   if(p.caption){const para=document.createElement('p');para.textContent=p.caption;info.appendChild(para);}
   const date=document.createElement('div');date.className='photo-date';
   date.textContent=new Date(p.created_at).toLocaleDateString('bn-BD',{year:'numeric',month:'long',day:'numeric'});
   info.appendChild(date);card.appendChild(info);gallery.appendChild(card);
  });
  shown+=next.length;
  const hasMore=shown<posts.length;
  moreBtn.classList.toggle('hidden',!hasMore);
  moreHint.classList.toggle('hidden',!hasMore);
  if(!hasMore)moreHint.classList.add('hidden');
 }
 moreBtn.addEventListener('click',renderMore);
 renderMore();
});
