(() => {
  const config = window.PORTFOLIO_CONFIG;
  const individualBox = document.getElementById("individual-projects");
  const groupBox = document.getElementById("group-projects");
  const modal = document.getElementById("project-modal");
  const title = document.getElementById("modal-title");
  const category = document.getElementById("modal-category");
  const meta = document.getElementById("modal-meta");
  const body = document.getElementById("modal-body");
  const actions = document.getElementById("modal-actions");

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const openModal = async repo => {
    title.textContent = repo.name.replace(/[-_]/g, " ");
    category.textContent = (repo.category === "group" ? "GROUP PROJECT" : "INDIVIDUAL PROJECT");
    meta.innerHTML = `<span><i class="fa-regular fa-calendar"></i> Updated ${new Date(repo.updated_at).toLocaleDateString()}</span><span><i class="fa-solid fa-code-branch"></i> ${escapeHTML(repo.language || "Not specified")}</span>`;
    body.innerHTML = '<div class="loading-state"><i class="fa-solid fa-circle-notch fa-spin"></i> Loading project information…</div>';
    actions.innerHTML = "";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    const repoLink = document.createElement("a");
    repoLink.className = "button button-primary";
    repoLink.href = repo.html_url; repoLink.target = "_blank"; repoLink.rel = "noopener"; repoLink.innerHTML = 'View on GitHub <i class="fa-brands fa-github"></i>';
    actions.append(repoLink);

    try {
      const readmeUrl = `https://raw.githubusercontent.com/${config.githubUsername}/${repo.name}/${repo.default_branch || "main"}/README.md`;
      const response = await fetch(readmeUrl);
      if (response.ok) {
        const markdown = await response.text();
        body.textContent = markdown.trim() || repo.description || "No project description has been added yet.";
        body.classList.add("readme-text");
      } else {
        body.textContent = repo.description || "No README.md was found in this repository. Add a README.md file to describe the project, its objectives, tools, process, and your contribution.";
      }
    } catch {
      body.textContent = repo.description || "Project details could not be loaded. Please use the GitHub link to view this repository.";
    }
  };
  const closeModal = () => { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); document.body.classList.remove("modal-open"); };
  modal.querySelector(".modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });

  function projectCard(repo) {
    const card = document.createElement("button");
    card.type = "button"; card.className = "project-card";
    const language = repo.language || "Project";
    card.innerHTML = `<span class="project-card-top"><span class="project-symbol"><i class="fa-solid fa-cube"></i></span><span class="project-open"><i class="fa-solid fa-arrow-up-right-from-square"></i></span></span><span class="project-card-title">${escapeHTML(repo.name.replace(/[-_]/g, " "))}</span><span class="project-card-description">${escapeHTML(repo.description || "Open to explore project details, development notes, and source code.")}</span><span class="project-card-bottom"><span>${escapeHTML(language)}</span><span>View details <i class="fa-solid fa-arrow-right"></i></span></span>`;
    card.addEventListener("click", () => openModal(repo));
    return card;
  }
  function showEmpty(container, message) {
    container.innerHTML = `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>${message}</p></div>`;
  }
  async function loadProjects() {
    if (!config.githubUsername || config.githubUsername.includes("YOUR-")) {
      showEmpty(individualBox, "Add your GitHub username in js/config.js to display your projects.");
      showEmpty(groupBox, "Add your GitHub username in js/config.js to display your projects.");
      return;
    }
    try {
      const response = await fetch(`https://api.github.com/users/${encodeURIComponent(config.githubUsername)}/repos?per_page=100&sort=updated&type=owner`);
      if (!response.ok) throw new Error("GitHub API returned " + response.status);
      const repos = await response.json();
      const excluded = (config.excludeRepositories || []).filter(Boolean).map(x => x.toLowerCase());
      const visible = repos.filter(repo => !repo.fork && !excluded.includes(repo.name.toLowerCase()));
      const individual = [], group = [];
      visible.forEach(repo => {
        const topics = repo.topics || [];
        const isGroup = topics.includes("group-project") || topics.includes("group");
        const isIndividual = topics.includes("individual-project") || topics.includes("individual");
        repo.category = isGroup ? "group" : (isIndividual ? "individual" : config.defaultProjectCategory || "individual");
        (repo.category === "group" ? group : individual).push(repo);
      });
      individualBox.innerHTML = ""; groupBox.innerHTML = "";
      individual.forEach(repo => individualBox.append(projectCard(repo)));
      group.forEach(repo => groupBox.append(projectCard(repo)));
      if (!individual.length) showEmpty(individualBox, "No individual projects found yet. Add a public repository to GitHub and give it the topic <strong>individual-project</strong>.");
      if (!group.length) showEmpty(groupBox, "No group projects found yet. Add a public repository to GitHub and give it the topic <strong>group-project</strong>.");
    } catch (error) {
      showEmpty(individualBox, "Projects could not be loaded. Check your GitHub username, internet connection, or GitHub API rate limit.");
      showEmpty(groupBox, "Projects could not be loaded. Check your GitHub username, internet connection, or GitHub API rate limit.");
      console.error(error);
    }
  }
  loadProjects();
})();