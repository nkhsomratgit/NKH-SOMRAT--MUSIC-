document.addEventListener('DOMContentLoaded',async()=>{
 const $=id=>document.getElementById(id);
 const loginPanel=$('loginPanel'),dashboard=$('dashboard');
 if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_ANON_KEY){$('loginMsg').textContent='Supabase config.js পাওয়া যায়নি।';return;}
 const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 const allowedEmail='nkhsomrat9@gmail.com';
 const status=async()=>{
  const {data:{session}}=await db.auth.getSession();
  if(session&&session.user.email?.toLowerCase()===allowedEmail){
   loginPanel.classList.add('hidden');dashboard.classList.remove('hidden');await loadPosts();
  }else{
   if(session)await db.auth.signOut();
   dashboard.classList.add('hidden');loginPanel.classList.remove('hidden');
  }
 };
 $('loginForm').addEventListener('submit',async e=>{
  e.preventDefault();$('loginMsg').textContent='লগইন হচ্ছে...';
  const {error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
  if(error){$('loginMsg').textContent='লগইন হয়নি: '+error.message;return;}
  $('loginMsg').textContent='';await status();
 });
 $('logout').addEventListener('click',async()=>{await db.auth.signOut();await status();});
 $('photo').addEventListener('change',()=>{
  const f=$('photo').files[0];
  if(!f){$('preview').classList.add('hidden');return;}
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10*1024*1024){
   $('uploadMsg').textContent='JPG, PNG বা WEBP ছবি দিন (সর্বোচ্চ ১০ MB)।';$('photo').value='';return;
  }
  $('preview').src=URL.createObjectURL(f);$('preview').classList.remove('hidden');$('uploadMsg').textContent='';
 });
 $('uploadForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const file=$('photo').files[0];if(!file)return;
  const txt=$('textFile').files[0];
  if(txt&&(txt.size>500*1024||(!txt.name.toLowerCase().endsWith('.txt')&&txt.type!=='text/plain'))){
   $('uploadMsg').textContent='সর্বোচ্চ ৫০০ KB-এর TXT ফাইল দিন।';return;
  }
  const btn=e.submitter;btn.disabled=true;$('uploadMsg').textContent='পোস্ট প্রকাশ হচ্ছে...';
  try{
   let caption=$('caption').value.trim();
   if(txt){const text=await txt.text();caption=caption?caption+'\n\n'+text:text;}
   const ext=file.name.split('.').pop().toLowerCase();
   const path=`${Date.now()}-${crypto.randomUUID()}.${ext}`;
   const {error:upErr}=await db.storage.from('music-posts').upload(path,file,{cacheControl:'3600',upsert:false,contentType:file.type});
   if(upErr)throw new Error('ছবি আপলোড হয়নি: '+upErr.message);
   const {data:{publicUrl}}=db.storage.from('music-posts').getPublicUrl(path);
   const {error:insErr}=await db.from('music_gallery').insert({
    title:$('title').value.trim()||'বাউল সম্রাট',
    caption,image_url:publicUrl,storage_path:path,is_published:true
   });
   if(insErr){await db.storage.from('music-posts').remove([path]);throw new Error('পোস্ট তৈরি হয়নি: '+insErr.message);}
   $('uploadForm').reset();$('preview').classList.add('hidden');
   $('uploadMsg').textContent='সফল! পোস্ট ওয়েবসাইটে প্রকাশ হয়েছে।';await loadPosts();
  }catch(err){$('uploadMsg').textContent=err.message;}
  finally{btn.disabled=false;}
 });
 async function loadPosts(){
  const {data,error}=await db.from('music_gallery').select('id,title,caption,image_url,storage_path,created_at').order('created_at',{ascending:false});
  if(error){$('adminGallery').textContent='পোস্ট লোড হয়নি: '+error.message;return;}
  $('adminCount').textContent=`${data.length} টি পোস্ট`;
  $('adminGallery').innerHTML=data.length?data.map(p=>
   `<div class="admin-item"><img src="${attr(p.image_url)}" alt=""><p>${html(p.title||'বাউল সম্রাট')}</p>${p.caption?`<p>${html(p.caption)}</p>`:''}<button class="btn btn-outline" data-delete="${attr(p.id)}" data-path="${attr(p.storage_path)}">DELETE POST</button></div>`
  ).join(''):'<p class="empty">এখনো কোনো পোস্ট নেই।</p>';
 }
 $('adminGallery').addEventListener('click',async e=>{
  const b=e.target.closest('[data-delete]');if(!b)return;
  if(!confirm('এই পোস্টটি মুছে ফেলবেন?'))return;
  b.disabled=true;
  const {error}=await db.from('music_gallery').delete().eq('id',b.dataset.delete);
  if(error){alert('মুছতে পারেনি: '+error.message);b.disabled=false;return;}
  await db.storage.from('music-posts').remove([b.dataset.path]);await loadPosts();
 });
 await status();
});
function html(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function attr(s){return html(s);}
