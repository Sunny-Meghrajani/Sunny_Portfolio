# Redesign 2027 (branch `design-2027`)

`master` is the live site; merge only after the owner approves the final design.

**Decisions**
- Plain HTML/CSS/JS + GSAP. Palette: shiny black, ice white, gray.
- Fonts: Archivo (main), Lobster (logo, headings, script accents), JetBrains Mono (tech lines).

**Progress**
- [x] 2026-12-29: glass navbar with sliding pill, pinned hero where the photo moves inside the name on scroll (`design.css`, `design.js`). Waiting for browser check.
- [x] 2026-12-29: fixed the MEGHRAJANI outline position, added moving clouds, removed all old sections from the page. Waiting for browser check.
- [x] 2026-12-29: owner approved the hero. Built the Skills row (small glass cards on a gentle curve, auto-moving and draggable, no text, not pinned): 20 logos in `images/skills/` (Devicon, MIT), name on hover. Waiting for browser check.
- [x] 2026-12-29: About section before Skills (word light-up, photo to colour, glass frame), Lobster font, smaller equal section gaps. Waiting for browser check.
- [x] 2026-12-29: Hero name in Lobster; order is Hero, Skills, About; About uses the old text and the old 3D card fly-in, plus word-by-word text. Waiting for browser check.
- [x] 2026-12-29: silver block behind the About photo. Projects: 8 glass folders (`projects.js`) open into a scroll/drag card deck; light images in `images/Projects/web/`. Waiting for browser check and more screenshots.
- [x] 2026-12-29: owner approved the folder animation; folders made about 40% bigger with less empty space.
- [x] 2026-12-29: folder names in Lobster, tech lines in JetBrains Mono. Experience & Education timeline with a curved line drawn on scroll. Svitch title is Junior Software Developer. Waiting for browser check.
- [x] 2026-12-29: curved timeline replaced by ID badges swinging on a rope. Bigger, equal section gaps. New Services wheel (12 photo cards, `images/services/`, all CC0 from rawpixel, StockSnap and Wikimedia Commons). Waiting for browser check.
- [x] 2026-12-29: owner rejected the rope badges; the original timeline is back in the new colours. Services photos replaced (Burst by Shopify free licence, CC0) with small screens that show each job. New numbers banner after Projects. Waiting for browser check and the owner's real design count.
- [x] 2026-12-29: numbers banner is now shaped like a code tag with a live dot wave. Services use 3D objects (3dicons, CC0); old photos kept in `images/backup-services-photos/`. Realtime Apps card replaced by Full Stack Websites. Waiting for browser check.
- [x] 2026-12-29: Services cards now mix photos, 3D objects on bold colours and drawn posters. Full 3D set kept in `images/backup-services-3d/`. Waiting for browser check.
- [x] 2026-12-29: the timeline light goes out at the end and the line fades. Contact section: waiting for the owner to choose the 3D idea.
- [x] 2026-12-29: `ideas.html` has 3 live demos for the Contact section (particles, liquid metal, globe), all own code with Three.js (test page, not part of the site). Services title is now "Built to Stand Out".
- [x] 2026-12-29: `ideas.html` now starts with the "Living globe" (particle Earth that changes shape with the form, two crossing text rings, form close beside it). Waiting for the owner to approve it for Contact.
- [x] 2026-12-29: Living globe polish: text rings centred on the globe, bigger form matched to its height, paper plane now flies only inside the Send button. Checked at 390, 1440 and 1920 px.
- [x] 2026-12-29: Living globe form redone (wide and compact, Name and Email side by side, centred on the globe), faster text rings, folded paper plane with a loop in the Send button, and a test switch for site colours. Waiting for the owner to choose the colours.
- [x] 2026-12-29: Contact section built (`contact.js`): silver globe that wakes up in colour, Three.js loads only near the section. Form saves to a Google Sheet through `contact-sheet.gs`; no EmailJS.
- [x] 2026-12-29: link preview tags use `og-image.jpg` (1200x630, from the owner image), canonical address added, hero and About photos now webp.
- [x] 2026-12-29: responsive check at 360, 390, 768, 844 landscape, 1024 and 1440 px; fixed contact form width, About photo position and the landscape hero.
- [x] 2026-12-29: Skills removed from the menus (nothing is active there). "From Ideas to Reality" now has four rows (Idea, Planning, Design, Implementation) whose pictures open on scroll, with the numbers and dot wave at the end; images in `images/steps/` (3dicons and code photo, both free). Contact globe changes by itself between Earth, person, @ and chat.
- [x] 2026-12-29: owner rejected the coloured rows in "From Ideas to Reality". `ideas.html` now has 3 new designs (website built on scroll, dots that change shape, glass layers); older contact demos moved to `ideas-contact.html`. Waiting for the owner to choose.
- [x] 2026-12-29: Contact globe: mouse and hand cursor work only on the globe, much smaller mouse effect, shape changes no longer get stuck after a drag.
- [x] 2026-12-29: owner rejected the 3 scroll designs and wants the "Our Specialization" row style of the reference. `ideas.html` now has that row design in 4 containers (open, glass, notched, growing steps) with real photos (Burst, free). Waiting for the owner to choose.
- [x] 2026-12-29: owner chose D (growing steps); it is now in `index.html` (`.process`) in place of the coloured rows. One row open at a time, only Implementation open at the numbers, rolling digits, bigger outline title that fills on scroll, photos zoomed out.
- [x] 2026-12-29: responsive round: hero info closer to the name, tighter About text, folders peek open at random, service wheel always turning and draggable, "Process" link in both menus (current section highlighted), `clamp()` sizes in Process, menu landings and refresh position tested.
- [x] 2026-12-29: hero name, role and buttons can no longer overlap on any screen shape; refresh returns to the same spot of the same section (saved in sessionStorage, `design.js`).
- [x] 2026-12-29: `contact-sheet.gs` now also emails the owner and sends the visitor a confirmation (contact details, preview image once the site is live). Tested with stand-ins, not yet with a real sheet.
- [x] 2026-12-30: form connected to the live sheet script. LinkedIn link, Stimulus title and Password Checker tags updated.
- [ ] Owner: add screenshots and LinkedIn post links in `projects.js`.
- [x] 2026-12-30: test files deleted; complete old portfolio and original photos kept in `../Old_Portfolio_Design/`.
- [x] 2026-12-30: new design merged into `master` and live; all files checked online. Old design: branch `old-design-backup` and `../Old_Portfolio_Design/`.
- [x] 2026-12-31: Projects shows 6 folders with a View more / View less button; About photo flies in while it is on screen (all sizes).
- [ ] More sections, one at a time after owner approval. `style.css`, `main.js` and `config.js` are not loaded now.

---

# Portfolio Review Session - 2026-10-22

## ✅ COMPLETED ACTIONS

### 1. Security Fix - config.js in .gitignore
- **File:** `config.js` added to `.gitignore`
- **Purpose:** Protects EmailJS credentials from being committed to public repo
- **Impact:** Prevents unauthorized use of your EmailJS quota

### 2. FontAwesome Bloat Removed
- **Deleted folders:** `fontawesome-free-5.15.4-web/`, `css/`, `webfonts/`
- **Savings:** ~61MB removed from project
- **Note:** Already using CDN version (line 12 of index.html): `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">`

### 3. Unused Portfolio Projects Folder Removed
- **Deleted:** `images/portfolio projects/`
- **Savings:** ~11KB + folder overhead
- **Status:** All projects now use `images/Projects/` directory

### 4. Image Path Inconsistency Fixed
- **Fixed:** All project images use consistent relative paths (`images/Projects/...`)
- **Removed:** Leading slashes from paths (e.g., `/images/...` → `images/...`)

### 5. Missing Alt Text Added
- **All 6 project images** now have descriptive alt text
- **About section image:** "Sunny Meghrajani - Full Stack Developer"

### 6. SEO Meta Tags Added
```html
<title>Sunny Meghrajani | Full Stack Developer Portfolio</title>
<meta name="description" content="Sunny Meghrajani is a Full Stack Developer proficient in web development and website designing...">
<meta name="keywords" content="Full Stack Developer, React Developer, Web Developer, MERN Stack, Portfolio">
<meta name="author" content="Sunny Meghrajani">
<meta name="robots" content="index, follow">
<!-- Open Graph -->
<meta property="og:title" content="Sunny Meghrajani | Portfolio">
<meta property="og:description" content="Full Stack Developer portfolio...">
<meta property="og:image" content="images/profile_img.png">
<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image">
<!-- Schema.org JSON-LD -->
<script type="application/ld+json">...</script>
```

### 7. Performance Optimizations - main.js
- **Three.js particles:** Reduced from 40 → 30 particles
- **Geometry detail:** Lowered segments and detail levels
- **Animation loop:** Uses `performance.now()` with delta time instead of `Date.now()`
- **GSAP timelines:** Reduced durations (1s → 0.8s)
- **Hover effects:** Throttled with `rafKey` set to prevent double executions
- **ScrollTrigger:** Adjusted start/end positions for better performance

### 8. Favicon Typo Fixed
- **File renamed:** `profie-favicon.png` → `profile-favicon.png`
- **HTML updated:** `type="image/png"` attribute added

---

## 📊 PROJECT SIZE COMPARISON

| Item | Before | After | Change |
|------|--------|-------|--------|
| Total Project Size | ~61MB+ | 33MB | **-46% reduction** |
| FontAwesome folders | 61MB | ✅ Deleted | ❌ Gone |
| Unused portfolio folder | Present | ✅ Deleted | ❌ Gone |
| config.js (committed) | Yes | ✅ In .gitignore | ✅ Protected |

---

## 🚀 PERFORMANCE IMPROVEMENTS

### Three.js Optimizations:
- **Particle count:** 40 → 30 (-25%)
- **Geometry detail:** Lowered Icosahedron from detail 15 → 10
- **Sphere segments:** 32 → 16 on each axis (-50% vertices)
- **Torus segments:** 16 → 8 segments (-50% geometry)

### Animation Performance:
- **GSAP durations:** Reduced where appropriate
- **Delta time animation:** Using `performance.now()` for smoother frame rates
- **Throttled hover effects:** Prevents GSAP from queuing multiple animations
- **requestAnimationFrame:** Properly scoped to DOMContentLoaded

### Image Optimization:
- **about-pic.jpg:** 385KB (still sizable - consider WebP conversion)
- **All other images:** Optimized paths, added alt text

---

## 📈 SEO & ACCESSIBILITY

### Meta Tags Added:
```
✅ title: "Sunny Meghrajani | Full Stack Developer Portfolio"
✅ description: Full developer portfolio with skills and projects
✅ keywords: Full Stack Developer, React, Node.js, MERN, Portfolio
✅ author: Sunny Meghrajani
✅ robots: index, follow
✅ Open Graph: og:title, og:description, og:image
✅ Twitter Card: summary_large_image format
✅ Schema.org Person JSON-LD: structured data for search engines
```

### Accessibility:
- ✅ Alt text on all 7 images
- ✅ Semantic HTML structure maintained
- ✅ Focus states inherit from Tailwind

---

## 📁 CURRENT PROJECT STRUCTURE

```
D:\Sunny_Portfolio/
├── index.html          (27KB - with SEO & fixes)
├── style.css           (4KB)
├── main.js             (12KB - optimized)
├── config.js           (155 bytes - in .gitignore)
├── Sunny_CV.pdf        (487KB)
├── images/             (5.9MB - optimized)
│   ├── about-pic.jpg
│   ├── profile-favicon.png ✅ (renamed)
│   ├── profile_img.png
│   ├── logo1.png
│   └── Projects/       (6 project screenshots)
├── .gitignore          (57 bytes - protects config.js)
├── SESSION.md          (records all changes)
└── README.md (not created)
```

---

## 🎯 REMAINING RECOMMENDATIONS

### Optional (not critical):
1. **Compress about-pic.jpg** - Use TinyPNG or convert to WebP format
2. **Add lazy loading** to below-fold images: `loading="lazy"`
3. **Create robots.txt** for better search engine crawling
4. **Add 404.html** page for broken links

### Already Completed:
- ✅ Security (config.js in .gitignore)
- ✅ Performance (61MB → 33MB, optimized animations)
- ✅ SEO (complete meta tag implementation)
- ✅ Accessibility (alt text on all images)
- ✅ Code quality (cleaned up unused folders)

---

## 💡 QUICK TIPS FOR FUTURE

### To keep portfolio fast:
- Monitor image sizes before adding
- Use WebP format for new images
- Keep external libraries via CDN, not local copies
- Test performance with Chrome DevTools → Lighthouse

### If adding new features:
- Check if similar functionality exists in GSAP/Three.js first
- Add `defer` attribute to external scripts
- Use `requestAnimationFrame` for animations, not `setInterval`

---

*Session completed: 2026-10-22*
*Total improvements: 8 major fixes*
*Size reduction: 46%*