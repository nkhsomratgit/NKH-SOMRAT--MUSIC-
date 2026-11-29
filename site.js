document.addEventListener('DOMContentLoaded', async () => {
 const $=id=>document.getElementById(id);
 const gallery=$('gallery'), moreBtn=$('moreBtn'), count=$('count');
 const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 let visitor=localStorage.getItem('baul_visitor_id');
 if(!visitor){visitor=crypto.randomUUID();localStorage.setItem('baul_visitor_id',visitor);}
 let posts=[],shown=0;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const {data,error}=await db.from('music_gallery').select('id,title,caption,image_url,created_at').eq('is_published',true).order('created_at',{ascending:true});
 if(error){gallery.textContent='পোস্ট লোড হয়নি: '+error.message;return;}
 posts=data||[];
 count.textContent=posts.length+' টি পোস্ট';
 if(!posts.length){gallery.textContent='এখনো কোনো পোস্ট প্রকাশ করা হয়নি।';return;}
 const first=posts.shift();
 const hero=$('mainPhoto');
 if(hero){hero.src=first.image_url;hero.alt=first.title||'বাউল সম্রাট';}
 posts.reverse();
 async function makeCard(p){
  const card=document.createElement('article');card.className='photo-card';
  card.innerHTML=`<div class="photo-image-wrap"><img src="${esc(p.image_url)}" alt="${esc(p.title)}" loading="lazy"></div>
  <div class="photo-info"><h3>${esc(p.title||'বাউল সম্রাট')}</h3>
  <button class="lyrics-toggle" type="button">গানের কথা</button>
  <p class="lyrics hidden">${esc(p.caption||'গানের কথা যোগ করা হয়নি।')}</p>
  <div class="social-row"><button class="like-btn" type="button">♡ লাইক <span>0</span></button>
  <button class="comment-toggle" type="button">কমেন্ট <span>0</span></button></div>
  <div class="comments hidden"><div class="comment-list"></div><form class="comment-form"><input maxlength="500" placeholder="কমেন্ট লিখুন..." required><button type="submit">পাঠান</button></form></div>
  <div class="photo-date">${new Date(p.created_at).toLocaleDateString('bn-BD')}</div></div>`;
  const like=card.querySelector('.like-btn'), commentToggle=card.querySelector('.comment-toggle');
  const refresh=async()=>{
   const [{count:likes},{data:comments}]=await Promise.all([
    db.from('music_likes').select('*',{count:'exact',head:true}).eq('post_id',p.id),
    db.from('music_comments').select('body,created_at').eq('post_id',p.id).order('created_at')
   ]);
   like.querySelector('span').textContent=likes??0;
   commentToggle.querySelector('span').textContent=comments?.length??0;
   card.querySelector('.comment-list').innerHTML=(comments||[]).map(c=>`<p>${esc(c.body)}</p>`).join('');
  };
  like.addEventListener('click',async()=>{
   like.disabled=true;
   const {data:existing}=await db.from('music_likes').select('post_id').eq('post_id',p.id).eq('visitor_id',visitor).maybeSingle();
   let result;
   if(existing) result=await db.from('music_likes').delete().eq('post_id',p.id).eq('visitor_id',visitor);
   else result=await db.from('music_likes').insert({post_id:p.id,visitor_id:visitor});
   if(result.error)alert('লাইক কাজ করেনি: '+result.error.message);
   await refresh();like.disabled=false;
  });
  card.querySelector('.lyrics-toggle').onclick=()=>card.querySelector('.lyrics').classList.toggle('hidden');
  commentToggle.onclick=()=>card.querySelector('.comments').classList.toggle('hidden');
  card.querySelector('.comment-form').addEventListener('submit',async e=>{
   e.preventDefault();const input=e.currentTarget.querySelector('input');
   const body=input.value.trim();if(!body)return;
   const btn=e.currentTarget.querySelector('button');btn.disabled=true;
   const {error}=await db.from('music_comments').insert({post_id:p.id,visitor_id:visitor,body});
   if(error)alert('কমেন্ট হয়নি: '+error.message);
   else{input.value='';await refresh();}
   btn.disabled=false;
  });
  await refresh();return card;
 }
 async function more(){
  const next=posts.slice(shown,shown+5);
  for(const p of next)gallery.appendChild(await makeCard(p));
  shown+=next.length;moreBtn.classList.toggle('hidden',shown>=posts.length);
 }
 moreBtn.onclick=more;
 await more();
});
