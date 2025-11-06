# 🚀 Netlify Deployment Guide

## 📋 Required Environment Variables

Your application requires these environment variables to work properly:

### 1. NEXT_PUBLIC_SUPABASE_URL
- **Description:** Your Supabase project URL
- **Example:** `https://xxxxxxxxxxxxx.supabase.co`
- **How to find:** Supabase Dashboard → Project Settings → API → Project URL

### 2. NEXT_PUBLIC_SUPABASE_ANON_KEY
- **Description:** Your Supabase anonymous/public API key
- **Example:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **How to find:** Supabase Dashboard → Project Settings → API → Project API keys → `anon` `public`

### 3. NEXT_PUBLIC_MAP_TILES_URL
- **Description:** OpenStreetMap tile server URL
- **Value:** `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`

---

## ⚙️ How to Add Environment Variables to Netlify

### Step 1: Navigate to Site Settings
1. Go to [app.netlify.com](https://app.netlify.com)
2. Click on your site (`igraj-app`)
3. Click **"Site settings"** button

### Step 2: Add Environment Variables
1. In the left sidebar, click **"Environment variables"**
2. Click **"Add a variable"** → **"Add a single variable"**
3. For each variable:
   - Enter the **Key** (exact name from above)
   - Enter the **Value** (from your `.env.local` file)
   - Select scopes: **Build time** and **Runtime** ✅
   - Click **"Create variable"**

### Step 3: Redeploy
1. Go to **"Deploys"** tab
2. Click **"Trigger deploy"** → **"Clear cache and deploy site"**
3. Wait 2-3 minutes for the build to complete ⏱️

---

## ✅ Verification Checklist

After deployment, verify:
- [ ] Site loads without errors
- [ ] Authentication (login/logout) works
- [ ] Map displays correctly
- [ ] Can create new events
- [ ] Profile page loads

---

## 🔧 Post-Deployment: Supabase Configuration

### Update Redirect URLs
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. **Authentication** → **URL Configuration**

**Site URL:**
```
https://your-site-name.netlify.app
```

**Redirect URLs (add both):**
```
https://your-site-name.netlify.app/**
https://your-site-name.netlify.app/auth/callback
```

---

## 🐛 Troubleshooting

### Build Fails with "Missing Supabase environment variables"
**Solution:** Environment variables not set correctly in Netlify
- Double-check variable names (exact match, case-sensitive)
- Ensure variables are available at **Build time**
- Click "Clear cache and deploy site"

### Authentication doesn't work
**Solution:** Redirect URLs not configured in Supabase
- Add your Netlify URL to Supabase redirect URLs (see above)

### Map doesn't load
**Solution:** Map tiles URL not set
- Verify `NEXT_PUBLIC_MAP_TILES_URL` is set correctly

---

## 📝 Notes

- All variables starting with `NEXT_PUBLIC_` are safe to expose to the browser
- Never commit `.env.local` to Git
- Keep your Supabase service role key private (not needed for this app)
- Netlify automatically redeploys on every Git push to `main` branch

---

## 🎉 Success!

Once deployed, share your app URL with friends:
```
https://your-site-name.netlify.app
```

Enjoy! 🏀⚽🎾

