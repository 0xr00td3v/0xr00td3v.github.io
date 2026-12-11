(() => {
    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const DAYS = ["", "Mon", "", "Wed", "", "Fri", ""];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function ordinal(n) {
        const rem = n % 100;
        if (rem >= 11 && rem <= 13) return `${n}th`;
        return n + (["th", "st", "nd", "rd"][n % 10] || "th");
    }

    function tooltip(day) {
        const [y, m, d] = day.date.split("-").map(Number);
        const when = `${MONTHS[m - 1]} ${ordinal(d)}`;
        if (!day.count) return `No contributions on ${when}.`;
        return `${day.count} contribution${day.count === 1 ? "" : "s"} on ${when}.`;
    }

    function render(section, data) {
        const total = data.total.toLocaleString("en-US");
        section.querySelector(".contrib-title").textContent =
            `${total} contribution${data.total === 1 ? "" : "s"} in the last year`;

        const weeks = data.weeks;
        const graph = el("div", "contrib-graph");
        graph.style.setProperty("--weeks", weeks.length);

        graph.append(el("span", "contrib-corner"));

        let lastLabel = -3;
        weeks.forEach((week, index) => {
            const first = week[0];
            const month = Number(first.date.split("-")[1]) - 1;
            const prev = index > 0 ? Number(weeks[index - 1][0].date.split("-")[1]) - 1 : -1;
            const label = el("span", "contrib-month");
            label.style.gridColumn = index + 2;
            if (month !== prev && index - lastLabel >= 3 && index < weeks.length - 2) {
                label.textContent = MONTHS[month];
                lastLabel = index;
            }
            graph.append(label);
        });

        DAYS.forEach((name, row) => {
            const label = el("span", "contrib-day", name);
            label.style.gridRow = row + 2;
            graph.append(label);
        });

        weeks.forEach((week, index) => {
            week.forEach((day) => {
                const cell = el("span", "contrib-cell");
                cell.dataset.level = day.level;
                cell.style.gridColumn = index + 2;
                cell.style.gridRow = day.weekday + 2;
                cell.title = tooltip(day);
                graph.append(cell);
            });
        });

        const scroller = section.querySelector(".contrib-scroll");
        scroller.replaceChildren(graph);
        section.hidden = false;
        const toEnd = () => { scroller.scrollLeft = scroller.scrollWidth; };
        requestAnimationFrame(() => requestAnimationFrame(toEnd));
        window.addEventListener("load", toEnd, { once: true });
    }

    async function load() {
        const section = document.getElementById("contributions");
        if (!section) return;
        try {
            const res = await fetch("contributions.json", { cache: "no-cache" });
            if (!res.ok) throw new Error(res.status);
            const data = await res.json();
            if (!data.weeks || !data.weeks.length) throw new Error("empty");
            render(section, data);
        } catch {
            section.hidden = true;
        }
    }

    load();
})();
