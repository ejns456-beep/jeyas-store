# 🚀 24/7 Permanent Cloud Deployment Guide — Jaya's Homemade Food and Masalas

இந்த வெப்சைட்டில் **Next.js + SQLite (`better-sqlite3`)** உள்ளதால், இதை **Render.com** அல்லது **Railway.app**-இல் Deploy செய்தால் 24/7 நிரந்தரமாக இயங்கும் (மற்றும் உங்கள் ஆர்டர்கள், தயாரிப்புகள், விலை மாற்றங்கள் அனைத்தும் நிரந்தரமாகச் சேமிக்கப்படும்).

---

## Option 1: Render.com-இல் Deploy செய்வது எப்படி? (Recommended)

1. `c:\REEL EDITOR\jayas-store` ஃபோல்டரை உங்கள் **GitHub** account-இல் ஒரு Private Repository ஆக Upload செய்யுங்கள்.
   > ⚠️ `.env.local` மற்றும் `prisma/dev.db` ஆகியவை `.gitignore`-இல் உள்ளதா என உறுதி செய்யுங்கள்.
2. [Render.com](https://render.com) சென்று Login செய்யுங்கள்.
3. **New +** → **Blueprint** (அல்லது **Web Service**) கிளிக் செய்து உங்கள் GitHub repository-ஐத் தேர்ந்தெடுக்கவும்.
   * நாம் ஏற்கனவே [render.yaml](file:///c:/REEL%20EDITOR/jayas-store/render.yaml) மற்றும் [Dockerfile](file:///c:/REEL%20EDITOR/jayas-store/Dockerfile) சேர்த்துவிட்டதால் Render தானாகவே அனைத்தையும் செட்டப் செய்துவிடும்!
4. **Environment Variables** பகுதியில் இவற்றைக் கொடுங்கள்:
   * `RAZORPAY_KEY_ID`: `rzp_live_U4Qpm423zm3Yt6`
   * `RAZORPAY_KEY_SECRET`: `D8L0EHHZc1WZ5E8TMZVQs8xl`
   * `NEXT_PUBLIC_BASE_URL`: Render தரும் உங்கள் நிரந்தர URL (எ.கா. `https://jayas-homemade-food.onrender.com`)
5. **Deploy** கிளிக் செய்தால் 3–5 நிமிடங்களில் உங்கள் நிரந்தர Live Website URL தயாராகிவிடும்!

---

## Option 2: Railway.app-இல் Deploy செய்வது எப்படி?

1. [Railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**.
2. Railway தானாக [Dockerfile](file:///c:/REEL%20EDITOR/jayas-store/Dockerfile)-ஐப் பயன்படுத்தி Build செய்யும்.
3. **Volumes** பகுதியில் `/app/prisma` என்ற path-க்கு ஒரு Volume சேர்க்கவும் (database data அழியாமல் இருக்க).
4. **Variables** பகுதியில் `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `JWT_SECRET`, `NEXT_PUBLIC_BASE_URL` சேர்க்கவும்.
5. **Settings → Networking → Generate Domain** கிளிக் செய்தால் நிரந்தர `https://...up.railway.app` லிங்க் கிடைக்கும்!

---

## 💳 Deploy செய்த பிறகு செய்ய வேண்டியவை:
1. கிடைக்கும் நிரந்தர URL-ஐ (`https://...`) **Razorpay Dashboard → Account & Settings → Business Website Details**-இல் அப்டேட் செய்யுங்கள்.
2. Admin Panel (`/admin/login` → `admin` / `admin123`) சென்று கடவுச்சொல்லை மாற்றிக்கொண்டு, உங்கள் பொருட்கள் & விலையைச் சேர்த்து கஸ்டமர்களுக்கு லிங்கை அனுப்பலாம்!
