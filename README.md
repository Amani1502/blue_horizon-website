# Blue Horizon Beach Resort & Villas – Static Website (HTML + CSS + JS)

No PHP, no database, no server. Works on GitHub Pages, Netlify or by double-clicking `index.html`.

## How WhatsApp works here
A static website cannot send WhatsApp messages by itself. Instead:
- **Guest sign-in** → WhatsApp opens with "Guest sign-in: name, mobile, time" already typed.
- **Enquiry form** → WhatsApp opens with all enquiry details already typed (dates, room, meals, requests).
The guest just presses **Send**. Messages go to **+91 78936 38990**.
(For fully automatic sending with no tap, a server is needed – use the PHP version.)

## Put it online with GitHub Pages (free)
```bash
cd blue-horizon-static
git init
git add .
git commit -m "Blue Horizon resort website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/blue-horizon.git
git push -u origin main
```
Then on GitHub: **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
After about a minute the site is live at `https://YOUR-USERNAME.github.io/blue-horizon/`.

## Edit your details
| What | Where |
|---|---|
| WhatsApp number, site name, "sign-in required" switch | `js/config.js` |
| Address, email, phone shown on the page, room & food text | `index.html` (search for the text) |
| Colours, fonts, layout | `css/style.css` |
| Real 360° photos | save as `assets/beach.jpg`, `assets/pool.jpg`, `assets/sunset.jpg` |
| Hero video | save as `assets/resort-drone.mp4` |

## Files
```
index.html       the whole page
css/style.css    design
js/config.js     settings
js/app.js        sign-in, enquiry → WhatsApp, carousels, gallery, tabs
js/panorama.js   360° tour
assets/          your own photos / video
```

Note: sign-in only saves the guest's name and number in their own browser (no password), so it is a convenience, not security.
