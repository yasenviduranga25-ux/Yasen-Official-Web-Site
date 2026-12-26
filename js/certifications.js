(() => {
  const config = window.PORTFOLIO_CONFIG || {};
  const certificateGrid = document.getElementById("certificate-grid");
  const certificateModal = document.getElementById("certificate-modal");
  const certificateModalTitle = document.getElementById("certificate-modal-title");
  const certificateViewer = document.getElementById("certificate-viewer");
  const certificateActions = document.getElementById("certificate-actions");

  const badgeGrid = document.getElementById("badge-grid");
  const skillGrid = document.getElementById("skill-grid");
  const credentialModal = document.getElementById("credential-modal");
  const credentialModalTitle = document.getElementById("credential-modal-title");
  const credentialModalEyebrow = document.getElementById("credential-modal-eyebrow");
  const credentialModalContent = document.getElementById("credential-modal-content");
  const credentialModalActions = document.getElementById("credential-modal-actions");

  const supported = /\.(pdf|png|jpe?g|webp)$/i;

  function safeExternalLink(url) {
    try {
      const parsed = new URL(url);
      return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : "";
    } catch (_) {
      return "";
    }
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (!document.querySelector(".modal-backdrop.open")) {
      document.body.classList.remove("modal-open");
    }
  }

  function openCertificate(file) {
    const title = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
    certificateModalTitle.textContent = title;
    certificateViewer.innerHTML = "";

    const url = file.download_url;
    if (/\.pdf$/i.test(file.name)) {
      const frame = document.createElement("iframe");
      frame.src = url;
      frame.title = "Certificate PDF";
      frame.loading = "lazy";
      certificateViewer.append(frame);
    } else {
      const img = document.createElement("img");
      img.src = url;
      img.alt = title;
      certificateViewer.append(img);
    }

    certificateActions.innerHTML = "";
    const open = document.createElement("a");
    open.className = "button button-primary";
    open.href = url;
    open.target = "_blank";
    open.rel = "noopener noreferrer";
    open.textContent = "Open original file";
    certificateActions.append(open);

    certificateModal.classList.add("open");
    certificateModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function openCredential(item, type) {
    credentialModalTitle.textContent = item.name || (type === "badge" ? "Digital Badge" : "Skill");
    credentialModalEyebrow.textContent = type === "badge" ? "CREDLY DIGITAL BADGE" : "CREDLY SKILL";
    credentialModalContent.innerHTML = "";
    credentialModalActions.innerHTML = "";

    if (item.imageUrl) {
      const imageUrl = safeExternalLink(item.imageUrl);
      if (imageUrl) {
        const image = document.createElement("img");
        image.className = "credential-modal-image";
        image.src = imageUrl;
        image.alt = item.name || "Credential image";
        credentialModalContent.append(image);
      }
    }

    if (item.description) {
      const description = document.createElement("p");
      description.className = "credential-modal-description";
      description.textContent = item.description;
      credentialModalContent.append(description);
    }

    const details = document.createElement("div");
    details.className = "credential-detail-list";

    const fields = type === "badge"
      ? [
          ["Issuer", item.issuer],
          ["Issued", item.issuedOn],
          ["Expires", item.expiresOn],
          ["Credential ID", item.credentialId]
        ]
      : [
          ["Category", item.category],
          ["Level", item.level],
          ["Evidence", item.evidence]
        ];

    fields.forEach(([label, value]) => {
      if (!value) return;
      const key = document.createElement("strong");
      key.textContent = label;
      const content = document.createElement("span");
      content.textContent = value;
      details.append(key, content);
    });

    if (details.childElementCount) credentialModalContent.append(details);

    if (!item.description && !details.childElementCount && !item.imageUrl) {
      const note = document.createElement("p");
      note.className = "credential-note";
      note.textContent = "More information about this credential is available in the linked Credly record.";
      credentialModalContent.append(note);
    }

    const credlyUrl = safeExternalLink(item.credlyUrl || item.url);
    if (credlyUrl) {
      const link = document.createElement("a");
      link.className = "button button-primary";
      link.href = credlyUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = type === "badge" ? "View verified badge on Credly" : "View skill on Credly";
      credentialModalActions.append(link);
    }

    credentialModal.classList.add("open");
    credentialModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function createCredentialCard(item, type) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "credential-card";

    const top = document.createElement("span");
    top.className = "credential-card-top";

    const symbol = document.createElement("span");
    symbol.className = "credential-symbol";

    const imageUrl = safeExternalLink(item.imageUrl);
    if (imageUrl) {
      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = "";
      image.loading = "lazy";
      symbol.append(image);
    } else {
      const icon = document.createElement("i");
      icon.className = type === "badge" ? "fa-solid fa-award" : "fa-solid fa-brain";
      symbol.append(icon);
    }

    const externalIcon = document.createElement("span");
    externalIcon.className = "project-open";
    externalIcon.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square"></i>';
    top.append(symbol, externalIcon);

    const title = document.createElement("strong");
    title.className = "credential-card-title";
    title.textContent = item.name || (type === "badge" ? "Digital Badge" : "Skill");

    const description = document.createElement("p");
    description.className = "credential-card-description";
    description.textContent = item.description || (type === "badge"
      ? (item.issuer ? "Issued by " + item.issuer : "Verified digital achievement")
      : (item.category || "Professional skill"));

    const bottom = document.createElement("span");
    bottom.className = "credential-card-bottom";
    const label = document.createElement("small");
    label.textContent = type === "badge" ? (item.issuedOn || "Credly badge") : (item.level || "Credly skill");
    const action = document.createElement("span");
    action.textContent = "View details";
    bottom.append(label, action);

    card.append(top, title, description, bottom);
    card.addEventListener("click", () => openCredential(item, type));
    return card;
  }

  function renderCredlyCollection(grid, items, type, emptyMessage) {
    if (!grid) return;
    grid.innerHTML = "";

    async function loadCredlyData() {
    try {
        const response = await fetch("data/credly.json");

        if (!response.ok) {
            throw new Error("Could not load Credly data");
        }

        const data = await response.json();

        renderBadges(data.badges || []);
        renderSkills(data.skills || []);

    } catch (error) {
        console.error("Credly loading error:", error);
    }
    }

    items.forEach(item => grid.append(createCredentialCard(item, type)));
  }

  async function loadCertificates() {
    if (!certificateGrid) return;

    const certificatesRepo = config.certificatesRepo || config.portfolioRepo;
    const certificatesBranch = config.certificatesBranch || "main";
    const certificatesFolder = (config.certificatesFolder || "certifications").replace(/^\/+|\/+$/g, "");

    if (!config.githubUsername || !certificatesRepo || certificatesRepo.includes("YOUR-")) {
      certificateGrid.innerHTML = '<div class="empty-state"><i class="fa-solid fa-folder-plus"></i><p>There is no certificates to find.</p></div>';
      return;
    }

    // Recursively read the certificates repository, including issuer subfolders.
    async function getFilesFromFolder(folderPath) {
      const endpoint = `https://api.github.com/repos/${encodeURIComponent(config.githubUsername)}/${encodeURIComponent(certificatesRepo)}/contents/${folderPath
        .split("/")
        .map(part => encodeURIComponent(part))
        .join("/")}?ref=${encodeURIComponent(certificatesBranch)}`;

      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error("GitHub API returned " + response.status + " while reading " + folderPath);
      }

      const entries = await response.json();
      const files = [];

      for (const entry of entries) {
        if (entry.type === "dir") {
          files.push(...await getFilesFromFolder(entry.path));
        } else if (entry.type === "file" && supported.test(entry.name)) {
          files.push({
            ...entry,
            issuerFolder: entry.path.split("/").slice(-2, -1)[0] || "Certificates",
            download_url: entry.download_url
          });
        }
      }

      return files;
    }

    try {
      const certificates = await getFilesFromFolder(certificatesFolder);
      certificates.sort((a, b) => {
        const issuerCompare = a.issuerFolder.localeCompare(b.issuerFolder);
        return issuerCompare || a.name.localeCompare(b.name);
      });

      certificateGrid.innerHTML = "";

      certificates.forEach(file => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "certificate-card";

        const preview = document.createElement("span");
        preview.className = "certificate-thumb";

        if (/\.pdf$/i.test(file.name)) {
          preview.innerHTML = '<i class="fa-solid fa-file-pdf"></i><small>PDF</small>';
        } else {
          const img = document.createElement("img");
          img.src = file.download_url;
          img.alt = "";
          img.loading = "lazy";
          preview.append(img);
        }

        const info = document.createElement("span");
        info.className = "certificate-info";

        const heading = document.createElement("strong");
        heading.textContent = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");

        const sub = document.createElement("small");
        const issuer = file.issuerFolder.replace(/[-_]/g, " ");
        sub.textContent = `${issuer} · ${/\.pdf$/i.test(file.name) ? "PDF certificate" : "Image certificate"}`;
        info.append(heading, sub);

        const arrow = document.createElement("span");
        arrow.className = "certificate-arrow";
        arrow.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square"></i>';

        card.append(preview, info, arrow);
        card.addEventListener("click", () => openCertificate(file));
        certificateGrid.append(card);
      });

      if (!certificates.length) {
        certificateGrid.innerHTML = `<div class="empty-state"><i class="fa-solid fa-award"></i><p>No certificates found. Upload PDF, PNG, JPG, or WEBP files into the <strong>${certificatesFolder}</strong> folder of your certificates GitHub repository. Issuer subfolders are supported.</p></div>`;
      }
    } catch (error) {
      certificateGrid.innerHTML = '<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><p>Certificates could not be loaded. Check the GitHub username, certificates repository name, branch, folder path, public access, and GitHub API limit.</p></div>';
      console.error("Certificate loading error:", error);
    }
  }

  // Credly does not provide a documented, unrestricted browser API for pulling
  // an entire public wallet and its skills. The collections below are configured
  // in config.js; each card opens an on-page details modal.
  renderCredlyCollection(badgeGrid, config.credlyBadges || [], "badge");
  renderCredlyCollection(skillGrid, config.credlySkills || [], "skill");

  certificateModal?.querySelector(".modal-close")?.addEventListener("click", () => closeModal(certificateModal));
  certificateModal?.addEventListener("click", event => {
    if (event.target === certificateModal) closeModal(certificateModal);
  });

  credentialModal?.querySelector(".modal-close")?.addEventListener("click", () => closeModal(credentialModal));
  credentialModal?.addEventListener("click", event => {
    if (event.target === credentialModal) closeModal(credentialModal);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeModal(certificateModal);
      closeModal(credentialModal);
    }
  });

  loadCertificates();
})();
