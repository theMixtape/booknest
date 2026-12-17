const storage = 'booknest_library';
const legacyStorage = 'booknest-library';
const form = document.getElementById('add-form');
const grid = document.getElementById('library-grid');
const empty = document.getElementById('library-empty');
const count = document.getElementById('library-count');
const message = document.getElementById('add-message');

function getBooks() {
    try {
        const storedBooks = localStorage.getItem(storage);
        const legacyBooks = localStorage.getItem(legacyStorage);
        const books = JSON.parse(storedBooks ?? legacyBooks ?? '[]');

        if (!Array.isArray(books)) {
            return [];
        }

        if (storedBooks === null && legacyBooks !== null) {
            localStorage.setItem(storage, JSON.stringify(books));
            localStorage.removeItem(legacyStorage);
        }

        return books;
    } catch {
        return [];
    }
}

function saveBooks(books) {
    if (!Array.isArray(books)) {
        throw new TypeError("books має бути масивом")
    }
    try {
        localStorage.setItem(storage, JSON.stringify(books));
        return true;
    } catch (error) {
        console.error("Не вдалося зберегти масив", error)
        return false
    }
}

function renderBooks() {
    const books = getBooks();
    grid.replaceChildren();

    count.textContent = `${books.length} ${books.length === 1 ? 'книга' : 'книг'} у бібліотеці`;
    empty.hidden = books.length !== 0;

    books.forEach((book, index) => {
        const item = document.createElement('article');
        item.className = 'lib-item';

        const cover = document.createElement('img');
        cover.src = book.cover || 'images/logoheader.png';
        cover.alt = book.title;
        cover.className = 'lib-cover';

        const author = document.createElement('p');
        author.className = 'book-author';
        author.textContent = book.author;

        const title = document.createElement('h3');
        title.className = 'book-title';
        title.textContent = book.title;

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'lib-remove';
        remove.textContent = '×';
        remove.setAttribute('aria-label', `Видалити ${book.title}`);
        remove.addEventListener('click', () => {
            saveBooks(getBooks().filter((_, bookIndex) => bookIndex !== index));
            renderBooks();
        });

        item.append(cover, author, title, remove);
        grid.append(item);
    });
}

form.addEventListener('submit', async event => {
    event.preventDefault();

    const data = new FormData(form);
    const title = String(data.get('bookTitle') ?? '').trim();
    const author = String(data.get('bookAuthor') ?? '').trim();

    if (!title || !author) {
        message.textContent = 'Заповніть назву та автора.';
        return;
    }

    const coverFile = data.get('bookCover');
    let cover = '';
    if (coverFile instanceof File && coverFile.size) {
        cover = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = reject;
            reader.readAsDataURL(coverFile);
        });
    }

    const books = getBooks();
    books.push({
        title,
        author,
        genre: String(data.get('bookGenre') ?? '').trim(),
        pages: String(data.get('bookPages') ?? '').trim(),
        description: String(data.get('bookDesc') ?? '').trim(),
        cover
    });

    saveBooks(books);
    form.reset();
    message.textContent = 'Книгу додано до бібліотеки.';
    renderBooks();
});

renderBooks();
