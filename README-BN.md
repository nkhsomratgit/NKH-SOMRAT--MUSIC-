# NKH SOMRAT MUSIC — সেটআপ নির্দেশিকা

## ১) ফাইল
- `index.html` — পাবলিক মিউজিক গ্যালারি
- `admin.html` — অ্যাডমিন লগইন ও ছবি আপলোড
- `config.js` — Supabase Project URL ও public anon key
- `supabase.sql` — গ্যালারি টেবিল, নিরাপত্তা নীতি ও Storage bucket
- `site.js`, `admin.js`, `style.css` — ওয়েবসাইটের কাজ ও ডিজাইন

## ২) Supabase সেটআপ
1. আগের Supabase project খুলুন।
2. SQL Editor → New query খুলুন।
3. `supabase.sql` ফাইলের সব কোড পেস্ট করে Run করুন।
4. Authentication → Users-এ আগের Admin user আছে কি না নিশ্চিত করুন। Admin email কোডে `nkhsomrat9@gmail.com` সেট করা আছে।

## ৩) config.js পূরণ
Supabase → Project Settings → API থেকে:
- Project URL
- anon / public key

`config.js`-এ placeholder-এর জায়গায় বসান। `service_role` key কখনো ব্যবহার করবেন না।

## ৪) GitHub Pages
সব ফাইল GitHub repository-র root folder-এ upload/replace করুন। Repository Settings → Pages → Deploy from branch → `main` / root নির্বাচন করুন।

## ৫) ব্যবহার
লাইভ সাইটের `/admin.html` খুলে আগের Supabase email/password দিয়ে লগইন করুন। New Photo থেকে JPG/PNG/WEBP (সর্বোচ্চ 10MB) বেছে নিয়ে Create New File & Publish চাপুন।

## নিরাপত্তা
- Admin email বর্তমানে `nkhsomrat9@gmail.com`; অন্য হলে `admin.js` এবং `supabase.sql`—দুই জায়গাতেই বদলাতে হবে।
- শুধু public anon key ওয়েবসাইটে রাখা যাবে। Password, service_role key বা secret key কখনো GitHub-এ দেবেন না।
- SQL চালানোর আগে নিশ্চিত হোন যে আপনি সঠিক পুরোনো Supabase project-এ আছেন।
