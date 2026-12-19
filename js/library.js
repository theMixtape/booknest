const storage = 'booknest_library';
const legacyStorage = 'booknest-library';
const form = document.getElementById('add-form');
const grid = document.getElementById('library-grid');
const empty = document.getElementById('library-empty');
const count = document.getElementById('library-count');
const message = document.getElementById('add-message');
const editDialog = document.getElementById('edit-dialog');
const editForm = document.getElementById('edit-form');
const editMessage = document.getElementById('edit-message');
let editingIndex;

function showMessage(text, success = false) {
    message.textContent = text;
    message.classList.toggle('is-success', success);
}

function getBooks() {
    try {
        const saved = localStorage.getItem(storage) ?? localStorage.getItem(legacyStorage);
        const books = JSON.parse(saved ?? '[]');
        return Array.isArray(books) ? books : [];
    } catch {
        return [];
    }
}

function saveBooks(books) {
    try {
        localStorage.setItem(storage, JSON.stringify(books));
        localStorage.removeItem(legacyStorage);
        return true;
    } catch (error) {
        console.error('Не вдалося зберегти бібліотеку', error);
        return false;
    }
}

function readCover(file, oldCover = '') {
    if (!file || !file.size) return Promise.resolve(oldCover);

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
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

        const actions = document.createElement('div');
        actions.className = 'lib-actions';

        if (book.sourceId == null) {
            const edit = document.createElement('button');
            edit.type = 'button';
            edit.className = 'lib-edit';
            edit.textContent = '✎';
            edit.setAttribute('aria-label', `Редагувати ${book.title}`);
            edit.addEventListener('click', () => openEditDialog(index));
            actions.append(edit);
        }

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'lib-remove';
        remove.textContent = '×';
        remove.setAttribute('aria-label', `Видалити ${book.title}`);
        remove.addEventListener('click', () => {
            const updatedBooks = getBooks().filter((_, bookIndex) => bookIndex !== index);
            if (!saveBooks(updatedBooks)) {
                showMessage('Не вдалося зберегти зміни.');
                return;
            }
            renderBooks();
        });

        actions.append(remove);
        item.append(cover, author, title, actions);
        grid.append(item);
    });
}

function openEditDialog(index) {
    const book = getBooks()[index];
    if (!book || book.sourceId != null) return;

    editingIndex = index;
    editForm.elements.namedItem('bookTitle').value = book.title ?? '';
    editForm.elements.namedItem('bookAuthor').value = book.author ?? '';
    editForm.elements.namedItem('bookGenre').value = book.genre ?? '';
    editForm.elements.namedItem('bookPages').value = book.pages ?? '';
    editForm.elements.namedItem('bookDesc').value = book.description ?? '';
    editDialog.showModal();
}

form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    const title = String(data.get('bookTitle') ?? '').trim();
    const author = String(data.get('bookAuthor') ?? '').trim();

    if (!title || !author) {
        showMessage('Заповніть назву та автора.');
        return;
    }

    let cover;
    try {
        cover = await readCover(data.get('bookCover'));
    } catch (error) {
        console.error('Не вдалося завантажити обкладинку', error);
        showMessage('Не вдалося завантажити обкладинку.');
        return;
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

    if (!saveBooks(books)) {
        showMessage('Не вдалося зберегти книгу.');
        return;
    }

    form.reset();
    showMessage('Книгу додано до бібліотеки.', true);
    renderBooks();
});

editForm.addEventListener('submit', async event => {
    event.preventDefault();
    const books = getBooks();
    const book = books[editingIndex];
    if (!book || book.sourceId != null) {
        editMessage.textContent = 'Цю книгу не можна редагувати.';
        return;
    }

    const data = new FormData(editForm);
    const title = String(data.get('bookTitle') ?? '').trim();
    const author = String(data.get('bookAuthor') ?? '').trim();
    if (!title || !author) {
        editMessage.textContent = 'Заповніть назву та автора.';
        return;
    }

    let cover;

    try {
        cover = await readCover(data.get('bookCover'), book.cover ?? '');
    } catch (error) {
        console.error('Не вдалося завантажити обкладинку', error);
        editMessage.textContent = 'Не вдалося завантажити обкладинку.';
        return;
    }

    books[editingIndex] = {
        ...book,
        title,
        author,
        genre: String(data.get('bookGenre') ?? '').trim(),
        pages: String(data.get('bookPages') ?? '').trim(),
        description: String(data.get('bookDesc') ?? '').trim(),
        cover
    };

    if (!saveBooks(books)) {
        editMessage.textContent = 'Не вдалося зберегти зміни.';
        return;
    }

    editDialog.close();
    showMessage('Зміни збережено.', true);
    renderBooks();
});

document.getElementById('edit-cancel').addEventListener('click', () => editDialog.close());
editDialog.addEventListener('close', () => {
    editForm.reset();
    editMessage.textContent = '';
    editingIndex = undefined;
});

renderBooks();
