# Anantham Studios website

The website of **The Anantham Design Studio**. It's a static site: plain HTML, CSS and JavaScript. It has no build step, no framework and no outside services, so it runs on any web host, GitHub Pages included.

Brand colours: Dark Jungle Green `#0F4C45` and Antique Gold `#C9AA6C` (plus lighter and darker tints of these two).
Brand font: Didot. The site uses **GFS Didot**, a free Didot revival under the SIL Open Font License, and hosts it in `assets/fonts/`.

---

## What's inside

```
index.html          Home: the scroll story (an idea takes form), services, work, sketchpad, process
work.html           All projects, with filters and a project viewer
studio.html         About the studio and the meaning of the mark
contact.html        Enquiry form, email, phone, WhatsApp
404.html            "Page not found" page (GitHub Pages uses it automatically)
assets/css/style.css
assets/js/brand.js      The official mark as vector data (taken from the logo files)
assets/js/main.js       Cursor, menu, page transitions, reveals, project viewer, contact form
assets/js/story.js      The homepage scroll story
assets/js/sketch.js     The "Draw an idea" symmetry sketchpad
assets/js/studio.js     The interactive mark on the Studio page
assets/js/art.js        Gold line artwork used for services and for projects without photos
assets/js/projects.js   ← YOUR PROJECT LIST (edit this)
assets/img/             Logos, mark, favicons, social share image
assets/fonts/           GFS Didot + licence
.nojekyll           Tells GitHub Pages to serve the files exactly as they are
```

---

## Before you launch: three things to fill in

1. **Your real projects.** Open `assets/js/projects.js`. The entries in it are starter examples that show the *kinds* of work you do. Replace them with real projects.
   - Put photos in a new folder `assets/img/work/` (JPG or WebP, about 1600 px wide, under 400 KB each).
   - For each project, set `image: 'assets/img/work/your-photo.jpg'` and write an `alt` description. A project without an `image` shows the gold line artwork instead.
   - Set `featured: true` on the projects that should appear on the homepage.
2. **Check the email address.** The site uses `info@thananthamstudios.com`, exactly as it was supplied. If the domain is spelled differently (for example `theananthamstudios.com`), search all files for `thananthamstudios` and replace it.
3. **Contact form delivery (optional, recommended).** Out of the box, "Send your idea" opens the visitor's email app with the message ready to send. To get messages straight to your inbox instead:
   - Create a free form at <https://formspree.io>, using your studio email address.
   - Copy the form address it gives you (it looks like `https://formspree.io/f/abcdwxyz`).
   - In `contact.html`, replace `https://formspree.io/f/YOUR_FORM_ID` with that address.

---

## Hosting on GitHub Pages (step by step)

### 1. Create a GitHub account and a repository
1. Sign in at <https://github.com> (create a free account if you don't have one).
2. Click **+** (top right) → **New repository**.
3. Name it, for example `anantham-studios`. Set it to **Public**. GitHub Pages is free for public repositories; a private one needs a paid plan.
4. Leave "Add a README" unticked and click **Create repository**.

### 2. Upload the website files

**Option A: in the browser (no tools needed)**
1. Unzip the website folder on your computer.
2. In your new repository, click **uploading an existing file** (or **Add file → Upload files**).
3. Open the unzipped folder and **drag in everything inside it**: `index.html`, the `assets` folder, all other files. Drag the *contents*, not the outer folder, so that `index.html` sits at the top level of the repository.
4. Scroll down and click **Commit changes**.
5. Check that the hidden file `.nojekyll` was uploaded. Some computers hide files that start with a dot. If it is missing: **Add file → Create new file**, name it `.nojekyll`, leave it empty, then **Commit**.

**Option B: with Git (for developers)**
```bash
cd path/to/unzipped/site
git init
git add .
git commit -m "Anantham Studios website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/anantham-studios.git
git push -u origin main
```

### 3. Turn on GitHub Pages
1. In the repository, go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)**. Click **Save**.
4. Wait a minute or two and refresh. A link appears at the top: `https://YOUR-USERNAME.github.io/anantham-studios/`
5. Open it. That is your live site. Every time you commit a change, the site updates within a minute or two.

### 4. Updating the site later
- Small text change: open the file on GitHub, click the pencil icon, edit, **Commit changes**.
- New photos: open `assets/img/work/` → **Add file → Upload files**, then add the path in `projects.js`.

---

## Moving to the studio's own domain

When the site is final, either keep it on GitHub Pages with the domain pointed at it (simplest), or hand the files to the domain owner's host.

### Option 1: Point the domain at GitHub Pages (recommended)
1. In the repository: **Settings → Pages → Custom domain**. Type the domain, e.g. `www.theananthamstudios.com`, and click **Save**. GitHub adds a `CNAME` file to the repository.
2. At the company where the domain is registered (GoDaddy, Hostinger, Namecheap, BigRock…), open **DNS settings** and add:

   | Type  | Name / Host | Value / Points to             |
   |-------|-------------|-------------------------------|
   | CNAME | `www`       | `YOUR-USERNAME.github.io`     |
   | A     | `@`         | `185.199.108.153`             |
   | A     | `@`         | `185.199.109.153`             |
   | A     | `@`         | `185.199.110.153`             |
   | A     | `@`         | `185.199.111.153`             |

   Remove any old A or CNAME records for `@` and `www` that point somewhere else. Leave email records (MX, TXT) alone, or your email will stop working.
3. DNS changes can take from a few minutes to 24 hours. When GitHub shows the domain as verified, tick **Enforce HTTPS**.
4. GitHub's current IP addresses are published here; check them before you set up DNS: <https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>

### Option 2: Hand the files to another host
The site is only files, so any host works (cPanel/Hostinger file manager, Netlify, Vercel, Cloudflare Pages, an S3 bucket…):
1. Download the repository: **Code → Download ZIP** on GitHub.
2. Unzip it and upload **the contents** to the host's web root, usually `public_html/` or `www/`. Again, `index.html` must sit at the top level.
3. Most hosts use `404.html` as the "not found" page automatically. On cPanel/Apache, add a file `.htaccess` containing `ErrorDocument 404 /404.html`.

### After the move
- In each HTML file there is a commented line `<!-- When the site moves to its own domain, add: <link rel="canonical" ...> -->`. Replace it with the real address of that page (this helps Google).
- Add a `sitemap.xml` listing the five pages with the real domain, and submit it in Google Search Console.
- Social share previews use `assets/img/og-image.png`. Some platforms need a full address, so you can change `content="assets/img/og-image.png"` to `content="https://your-domain/assets/img/og-image.png"`.

---

## Testing it on your own computer
Double-clicking `index.html` works for most things. For everything to behave exactly as it will online, run a tiny local server from the site folder:
```bash
python3 -m http.server 8000
```
Then open <http://localhost:8000>.

## Accessibility and performance notes
- Every animation switches off when the visitor has "Reduce motion" turned on in their device settings.
- The site uses keyboard focus styles, a "Skip to content" link, and real buttons and labels throughout.
- Nothing loads from outside: no trackers, no external fonts. The whole site is under 1 MB before you add photos.
- If a script ever fails to load, the opening curtain lifts on its own after 5 seconds, so the content is never hidden.
