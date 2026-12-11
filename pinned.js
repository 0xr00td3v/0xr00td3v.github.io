const ICONS = {
    repo: "M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z",
    star: "M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z",
    fork: "M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z",
};

const SVG = "http://www.w3.org/2000/svg";

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
}

function icon(name) {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("class", "octicon");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", ICONS[name]);
    svg.append(path);
    return svg;
}

function label(repo) {
    const visibility = repo.private ? "Private" : "Public";
    if (repo.archived) return `${visibility} archive`;
    if (repo.template) return `${visibility} template`;
    return visibility;
}

function counter(name, count, href, title) {
    const link = el("a", "pinned-meta-link");
    link.href = href;
    link.title = title;
    link.append(icon(name), document.createTextNode(count.toLocaleString("en-US")));
    return link;
}

function card(repo, user) {
    const item = el("li", "pinned-item");

    const head = el("div", "pinned-head");
    head.append(icon("repo"));
    const name = el("a", "pinned-name", repo.owner === user ? repo.name : repo.full_name);
    name.href = repo.url;
    head.append(name, el("span", "pinned-label", label(repo)));
    item.append(head);

    if (repo.parent) {
        const from = el("p", "pinned-fork", "Forked from ");
        const link = el("a", null, repo.parent.nameWithOwner);
        link.href = repo.parent.url;
        from.append(link);
        item.append(from);
    }

    item.append(el("p", "pinned-desc", repo.description || ""));

    const meta = el("p", "pinned-meta");
    if (repo.language) {
        const lang = el("span", "pinned-lang");
        const dot = el("span", "pinned-lang-color");
        dot.style.backgroundColor = repo.language.color || "#8b949e";
        lang.append(dot, el("span", null, repo.language.name));
        meta.append(lang);
    }
    if (repo.stars > 0) meta.append(counter("star", repo.stars, `${repo.url}/stargazers`, "stars"));
    if (repo.forks > 0) meta.append(counter("fork", repo.forks, `${repo.url}/forks`, "forks"));
    if (meta.childNodes.length) item.append(meta);

    return item;
}

async function loadPinned() {
    const section = document.getElementById("pinned");
    if (!section) return;
    const user = section.dataset.user;

    try {
        const res = await fetch("pinned.json", { cache: "no-cache" });
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        if (!data.repos || !data.repos.length) throw new Error("empty");

        const list = section.querySelector(".pinned-list");
        list.replaceChildren(...data.repos.map((repo) => card(repo, user)));
        section.hidden = false;
    } catch {
        section.hidden = true;
    }
}

loadPinned();
