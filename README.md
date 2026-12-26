# Viduranga — Personal Portfolio

A responsive multi-page portfolio website built with HTML, CSS, and vanilla JavaScript.

## Pages
- `index.html` — home slideshow, about preview, project links, certification preview, footer
- `about.html` — full About Me page
- `projects.html` — GitHub-powered Individual and Group Projects
- `certifications.html` — GitHub-folder-powered certificate gallery

## 1. Configure your details
Open `js/config.js` and update:
- `githubUsername`
- `portfolioRepo` (the repository name containing this website)
- email, Facebook, LinkedIn, and Instagram links
- optionally the excluded repository list

The GitHub repository must be **public** for the automatic project/certificate loading to work without a personal access token. Never put a GitHub token or password in frontend JavaScript.

## 2. Add your photos
Replace the sample image files in `assets/images/` with your own photos. Keep the same filenames, or update the corresponding paths in the HTML/CSS.

Image names used:
- `profile-home-1.jpg` through `profile-home-4.jpg`
- `about-profile.jpg`
- `sidebar-profile.jpg`
- `hero-background-1.jpg` through `hero-background-4.jpg`

Use clear, professional photos. Use landscape images for the hero backgrounds and portrait images for your profile photos.

## 3. Make GitHub projects appear automatically
The site reads up to 100 public repositories owned by your configured GitHub username. It ignores forked repositories and repositories listed in `excludeRepositories`.

For each project repository:
1. Open the repository on GitHub.
2. Add a `README.md` with the project title, overview, objectives, technologies/components, your role/contribution, process, outcome, and images/links if available.
3. Open the repository's About/settings area and add one topic:
   - `individual-project` for an individual project
   - `group-project` for a group project

Repositories without a category topic appear under the configured default category.

The project details panel displays the README text and provides a link to the source repository. Keep project repositories public.

## 4. Add certificates automatically
Create a folder named `certifications` in the same repository as this portfolio. Upload PDF, PNG, JPG, JPEG, or WEBP certificates into that folder. The gallery checks that folder through the GitHub API and lists supported files automatically.

Use clear filenames, for example:
- `Cisco-Introduction-to-Cybersecurity.pdf`
- `Cisco-Networking-Basics.pdf`

After you commit and push new files to GitHub, refresh the website. GitHub Pages may take a short time to publish updates.

## 5. Preview locally
You can open `index.html` directly for basic layout testing. For reliable fetch/API behaviour, run a local development server from this folder, for example with the VS Code Live Server extension.

## 6. Publish free with GitHub Pages
1. Push this folder to a public GitHub repository.
2. Open repository **Settings → Pages**.
3. Under Build and deployment, select **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then Save.
5. Wait for the Pages URL to become available.

## Notes
- The site uses Font Awesome and Google Fonts CDNs, so those need an internet connection.
- GitHub's unauthenticated API has rate limits. A small personal portfolio should normally be fine, but avoid excessive refresh requests.
- The browser cannot read arbitrary folders on your computer after deployment. Upload certificates to the configured GitHub folder instead.
- The GitHub API is public data only. Do not add private repositories or confidential information.
