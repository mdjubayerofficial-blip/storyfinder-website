# Story Finder Jubayer — Website Guide

## Website kivabe update korben (Admin Panel)

Website online e thakle:

1. Browser e jan: **`apnar-site-er-link/admin`**
2. **Login with GitHub** e click kore sign in korun.
3. Bam dike 4 ta section paben:
   - **📷 Photography:** notun photo jog, title/category bodlano, muche fela
   - **🎬 Videography:** notun video (YouTube/Vimeo link)
   - **🎞️ Photo Documentary:** notun story, cover, golpo ar caption shoho chobi
   - **⚙️ Site Info:** nam, About, contact, homepage er chobi
4. Kaj shesh hole upore **Publish → Publish now** din. 1-2 minute er moddhe website update hoye jabe.

**Tips:**
- Notun photo/video/documentary list er **upore** jog hoy. Bam dike er `=` dhore tene order bodlano jay.
- Chobi upload er age choto kore nin: **2000px er beshi choura na, 500KB er kom** (Lightroom export: Long edge 2000px, quality 80). Boro chobi dile site slow hobe.
- Mobile theke o admin panel kaj kore.
- Shudhu apni (ba jake GitHub repository te access diben) sign in korte parben. Onno keu parbe na.

---

## Website online e newa (ekbar korlei hobe, sob free)

Duita free account lagbe: **GitHub** (file rakhar jonno) ar **Netlify** (website chalanor jonno).

### Step 1 — GitHub e file rakha
1. https://github.com e account khulun.
2. **New repository** → nam din `storyfinder-website` → **Public** → Create.
3. **"uploading an existing file"** link e click kore website folder er **sob file ar folder** drag kore chhere din (`.claude` folder baade). Tarpor **Commit changes**.

### Step 2 — Admin panel ke repository chenano
GitHub e `admin/config.yml` file khulun → pencil (✏️) icon → ei line ta bodlan:
```
repo: YOUR-GITHUB-USERNAME/storyfinder-website
```
`YOUR-GITHUB-USERNAME` er jaygay apnar GitHub username din → **Commit changes**.

### Step 3 — Netlify te website chalu kora
1. https://app.netlify.com e **GitHub diye** sign up korun.
2. **Add new site → Import an existing project → GitHub** → `storyfinder-website` bachai korun.
3. Build command ar publish directory **khali** rakhun → **Deploy**.
4. Kichukkhon pore ekta link paben (jemon `storyfinder-jubayer.netlify.app`). **Site configuration → Change site name** theke nam bodlano jay.

### Step 4 — GitHub sign-in chalu kora
1. GitHub e: **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Application name: `Story Finder Admin`
   - Homepage URL: apnar Netlify link (jemon `https://storyfinder-jubayer.netlify.app`)
   - Authorization callback URL: **`https://api.netlify.com/auth/done`**
2. **Register application** → **Client ID** copy korun → **Generate a new client secret** → secret copy korun.
   (Secret ta karo sathe share korben na.)
3. Netlify te: apnar site → **Site configuration → Access & security → OAuth → Install provider → GitHub** → Client ID ar Secret paste kore **Install**.

### Step 5 — Test
`apnar-netlify-link/admin` e giye **Login with GitHub** korun. Dhukte parle setup shesh! 🎉

---

## Nijer domain (optional)
`storyfinderjubayer.com` er moto domain chaile Namecheap / Porkbun theke kinun (bochore ~$10-12), tarpor Netlify te **Domain management → Add a domain** theke connect korun. Netlify free te HTTPS (🔒) o diye dey.

## Shotorkota
- GitHub e free te jayga ache, tobe protita chobi choto kore upload korun. Tahole bohu bochor shomossa hobe na.
- Rong ba design bodlate chaile `style.css` er upore `:root` er value gulo bodlan.
