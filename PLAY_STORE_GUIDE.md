# Launching Cherry (`ce`) on the Google Play Store

Your live web app (`https://cherryeditzz08-bot.github.io/cherry/`) is already configured as an installable **PWA** with Play Store–ready assets included in this repo.

## Included Play Store Assets
- **Live App URL**: `https://cherryeditzz08-bot.github.io/cherry/`
- **Live Privacy Policy URL**: `https://cherryeditzz08-bot.github.io/cherry/privacy.html`
- **App Icon (512×512 PNG)**: `play-store-assets/play-store-icon-512.png`
- **Feature Graphic (1024×500 PNG)**: `play-store-assets/feature-graphic-1024x500.png`
- **PWA Manifest & Icons**: `public/manifest.webmanifest`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-maskable-512.png`
- **Service Worker**: `public/sw.js`

---

## Step 1: Generate Your Signed Android App Bundle (`.aab`)

### Option A — Fastest: PWABuilder (No Android Studio needed, ~5 mins)
1. Visit **[pwabuilder.com](https://www.pwabuilder.com/)** and paste:
   `https://cherryeditzz08-bot.github.io/cherry/`
2. Click **Package for stores → Android → Generate Package**.
3. Set your package ID (e.g. `com.cherryeditzz.cherry`), app name `Cherry`, and download the `.zip`.
4. Inside the `.zip`, you'll get:
   - Signed **`.aab`** file (upload to Play Console)
   - **`assetlinks.json`** (upload to `public/.well-known/assetlinks.json` in this repo so the browser address bar is hidden in the Android app!)
   - Your **signing keystore** (back it up safely—you'll need it for future updates!)

### Option B — Native Project: Capacitor (for future camera/push plugins)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init Cherry com.cherryeditzz.cherry --web-dir dist
npm run build
npx cap add android
npx cap open android   # Generate Signed Bundle (.aab) in Android Studio
```

---

## Step 2: Publish on Google Play Console
1. Sign up for a **Google Play Developer account** ($25 USD one-time fee) at [play.google.com/console](https://play.google.com/console) and complete identity verification.
2. Click **Create app**:
   - Name: `Cherry`
   - Type: `App` · `Free`
3. Upload your **store listing assets**:
   - App icon: `play-store-assets/play-store-icon-512.png`
   - Feature graphic: `play-store-assets/feature-graphic-1024x500.png`
   - Phone screenshots: capture 2–4 vertical screenshots from the mobile web view (`390×844` or phone).
4. Complete the required compliance forms:
   - **Privacy Policy URL**: `https://cherryeditzz08-bot.github.io/cherry/privacy.html`
   - **Data safety**: Select *"No, my app does not collect or share any of the required user data types"* (local-only storage).
   - **Content rating**: Fill out the short questionnaire.
5. Upload the **`.aab`** under **Testing → Closed testing** *(new personal developer accounts must run a closed test with **12+ opted-in testers for 14 days** before applying for Production)*.
6. Apply for **Production** access and roll out **Cherry** to the Play Store!
