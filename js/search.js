const siteUrl = new URL('../', document.currentScript.src);
const books = fetch(new URL('books.json', siteUrl))
    .then(response => response.json())
    .then(data => Object.values(data).flat());

document.querySelectorAll('.search').forEach(form => {
    const input = form.querySelector('input');
    const icon = form.querySelector('svg');
    const button = document.createElement('button');

    form.removeAttribute('onsubmit');
    button.type = 'submit';
    button.className = 'search-submit';
    button.setAttribute('aria-label', 'Шукати книги');
    icon.replaceWith(button);
    button.append(icon);

    input.addEventListener('input', () => input.setCustomValidity(''));
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const query = input.value.trim().toLocaleLowerCase('uk');
        if (!query) return;

        try {
            const book = (await books).find(item =>
                `${item.title} ${item.author}`.toLocaleLowerCase('uk').includes(query)
            );
            if (book) window.location.href = new URL(`book.html?id=${book.id}`, siteUrl);
            else {
                input.setCustomValidity('Книгу не знайдено');
                input.reportValidity();
            }
        } catch (error) {
            console.error(error);
            input.setCustomValidity('Не вдалося завантажити каталог книг');
            input.reportValidity();
        }
    });
});
