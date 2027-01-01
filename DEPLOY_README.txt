KANNAPPA UNIVERSITY WEBSITE - HOW TO PUT ONLINE (ANYTIME ACCESS)
==================================================================
Files in this package:
- index.html          = homepage (search + all students list)
- students/*.html     = one result page per student (click roll number)
- photos/*.jpg        = student photos
- dragon.jpg          = Dragon poster (background/banner)
- fullpage.html is NOT included (heavy 31 MB single file, not needed)

Pick ANY ONE option below. After uploading, you will get a permanent
link like https://your-site.netlify.app or https://yourname.github.io/repo/
That link works anytime, even when this PC is OFF.

------------------------------------------------------------------
OPTION A - NETLIFY DROP (EASIEST, recommended)
------------------------------------------------------------------
1. Open Chrome and go to: https://app.netlify.com/drop
2. Sign up free (Continue with GitHub / Google / Email) if it asks.
3. Drag this zip file (kannappa_university_website.zip) OR the
   unzipped folder into the drop area on the page.
4. Wait 1-2 minutes. Netlify gives your permanent link,
   e.g. https://kannappa-university.netlify.app
5. Done. Share that link to everyone - it works anytime.

------------------------------------------------------------------
OPTION B - VERCEL (drag & drop)
------------------------------------------------------------------
1. Go to https://vercel.com and Sign Up free (GitHub/Google/Email).
2. Dashboard -> "Add New..." -> "Project".
3. Drag the unzipped kannappa_university_website folder into the
   upload area (keep index.html at the root of the folder).
   (CLI alternative: npm i -g vercel, then inside the folder run
    `vercel --prod` and press Enter for defaults:
    Framework = Other, Build Command = empty, Output = ./)
4. Click Deploy. You get a permanent link like
   https://kannappa-university.vercel.app
5. Share that link - works anytime.

------------------------------------------------------------------
OPTION C - GITHUB PAGES (permanent, free)
------------------------------------------------------------------
1. Go to https://github.com and Sign Up free.
2. Click "+" (top right) -> "New repository".
   Repository name: kannappa-university-website  (Public) -> Create.
3. On your PC, open terminal in the unzipped folder and run:
     git init
     git add .
     git commit -m "Kannappa University website"
     git branch -M main
     git remote add origin https://github.com/YOURUSERNAME/kannappa-university-website.git
     git push -u origin main
   (Replace YOURUSERNAME with your GitHub username.
    First push will ask you to login in browser - that is normal.)
4. In your GitHub repo: Settings -> Pages (left menu).
5. Under "Build and deployment": Source = Deploy from a branch,
   Branch = main / (root) -> Save.
6. Wait 1-2 minutes, refresh Settings -> Pages. Your permanent
   link appears: https://YOURUSERNAME.github.io/kannappa-university-website/
7. Share that link - works anytime.

------------------------------------------------------------------
IMPORTANT NOTES
------------------------------------------------------------------
- Do ONLY ONE option. All three give the same website.
- Keep index.html at the ROOT (top level) - do not put files
  inside another extra folder.
- Never type your password anywhere except the official
  netlify.com / vercel.com / github.com pages.
- After deploying, test the link on your phone (Chrome/incognito)
  before sharing to everyone.
