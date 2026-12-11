document.addEventListener("DOMContentLoaded", async () => {

    // ==========================================
    // 1. CHARGEMENT DES PROJETS DEPUIS LE JSON
    // ==========================================

    const projectsGrid = document.getElementById("projects-grid");

    function createElement(tag, className, content) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (content !== undefined) {
            element.textContent = content;
        }

        return element;
    }

    function createSafeLink(url, label, className) {
        if (!url) return null;

        const link = createElement("a", className, label);

        if (/^(https?:\/\/|\/|[a-zA-Z0-9_-][a-zA-Z0-9._/-]*\.html$)/i.test(url)) {
            link.href = url;

            if (/^https?:\/\//i.test(url)) {
                link.target = "_blank";
                link.rel = "noopener noreferrer";
            }

            return link;
        }

        return null;
    }

    async function loadProjects() {
        if (!projectsGrid) return;

        try {
            const response = await fetch("data/projets.json");

            if (!response.ok) {
                throw new Error("Impossible de charger les projets.");
            }

            const projects = await response.json();

            if (!Array.isArray(projects)) {
                throw new Error("Le fichier JSON doit contenir une liste.");
            }

            projectsGrid.replaceChildren();

            projects
                .filter(project => project.visible !== false)
                .forEach(project => {
                    const card = createElement("article", "project-card");

                    const top = createElement("div", "project-top");

                    top.appendChild(
                        createElement("span", "project-category", project.category || "")
                    );

                    top.appendChild(
                        createElement("span", "project-symbol", project.symbol || "")
                    );

                    card.appendChild(top);

                    const heading = createElement("h3", "");

                    const pageLink = createSafeLink(
                        project.page_url,
                        project.title || "Projet sans titre"
                    );

                    if (pageLink) {
                        heading.appendChild(pageLink);
                    } else {
                        heading.textContent = project.title || "Projet sans titre";
                    }

                    card.appendChild(heading);

                    card.appendChild(
                        createElement("p", "", project.description || "")
                    );

                    const tagsContainer = createElement("div", "project-tags");

                    (Array.isArray(project.tags) ? project.tags : [])
                        .forEach(tag => {
                            tagsContainer.appendChild(
                                createElement("span", "", tag)
                            );
                        });

                    card.appendChild(tagsContainer);

                    const githubLink = createSafeLink(
                        project.github_url,
                        "Voir le projet GitHub ",
                        "project-link"
                    );

                    if (githubLink) {
                        card.appendChild(githubLink);
                    }

                    projectsGrid.appendChild(card);
                });

        } catch (error) {
            console.error("Erreur de chargement des projets :", error);

            projectsGrid.textContent =
                "Les projets ne sont pas disponibles pour le moment.";
        }
    }

    await loadProjects();


    // ==========================================
    // 2. ANIMATIONS AU DÉFILEMENT
    // ==========================================

    const elements = document.querySelectorAll(
        "section, .project-card, .skill-card, .timeline-item"
    );

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
        return;
    }

    elements.forEach((element, index) => {
        element.classList.add("reveal");

        const delay = Math.min(index * 80, 400);

        element.style.animationDelay = `${delay}ms`;
    });

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    elements.forEach((element) => {
        observer.observe(element);
    });

});
