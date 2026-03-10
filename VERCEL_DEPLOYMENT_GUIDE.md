# Vercel Deployment Guide

If you are experiencing issues with Vercel deployment, please check the following:

## 1. Missing index page
Vercel needs a main entry file.
Make sure one of these exists:
- `app/page.tsx` (Current project uses this)
- `pages/index.js`

## 2. Root Directory in Vercel
Sometimes the project is inside another folder.
**Fix:**
1. Go to Vercel Dashboard
2. Open your project
3. Go to **Settings → General**
4. Check **Root Directory**
5. Set it to the correct folder (in this case, it should be the root `./`)

## 3. Build & Output Settings
The framework should be detected automatically as **Next.js**.
Check in **Vercel Settings → Build & Output**:
- **Framework Preset:** Next.js
- **Build Command:** `next build`
- **Output Directory:** `.next`

## 4. Wrong Deployment URL
Ensure you are opening the correct URL:
`https://project.vercel.app`

## 5. Static HTML Fallback
If you were using static HTML instead of Next.js, you would need an `index.html` in the root. However, this project uses Next.js, so `app/page.tsx` is the correct entry point.

---
**Quick Structure Check:**
Your project should look like:
```
project
 ├─ app
 │   └─ page.tsx
 ├─ package.json
 └─ next.config.js
```
*(Added `next.config.js` and `vercel.json` to match this requirement)*
