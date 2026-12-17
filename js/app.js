async function loadBooks() {
    const res = await fetch('books.json');
    const data = await res.json();

    renderBooks(data.top, document.getElementById('top-books'));
    renderBooks(data.bestsellers, document.getElementById('bestsellers'));
    renderBooks(data.forYou, document.getElementById('for-you'));
}

function renderBooks(books, container) {
    container.innerHTML = books.map(b => `
        <a class="book" href="book.html?id=${b.id}">
            <img src="${b.cover}" alt="${b.title}" onerror="this.src='images/logo.png'">
            <span class="book-author">${b.author}</span>
            <span class="book-title">${b.title}</span>
        </a>`).join('');
}

loadBooks();

document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "privacy_notice_accepted";
    const banner = document.getElementById("storage-banner");
    const acceptBtn = document.getElementById("storage-accept");

    if (!banner || !acceptBtn) return;

    if (localStorage.getItem(STORAGE_KEY) !== "true") {
        banner.hidden = false;
    }

    acceptBtn.addEventListener("click", () => {
        localStorage.setItem(STORAGE_KEY, "true");
        banner.hidden = true;
    });
});
