(() => {
    const avatar = document.querySelector(".avatar");
    const dialog = document.getElementById("lightbox");
    if (!avatar || !dialog) return;

    let timer = 0;

    function finish() {
        clearTimeout(timer);
        dialog.classList.remove("closing");
        if (dialog.open) dialog.close();
    }

    function close() {
        if (!dialog.open || dialog.classList.contains("closing")) return;
        dialog.classList.add("closing");
        dialog.addEventListener("animationend", finish, { once: true });
        timer = setTimeout(finish, 400);
    }

    avatar.addEventListener("dblclick", () => {
        if (!dialog.open) dialog.showModal();
    });
    dialog.addEventListener("click", close);
    dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        close();
    });
})();
