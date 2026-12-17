async function loadBook() {
    const id = Number(new URLSearchParams(location.search).get('id'));
    const page = document.getElementById('book-page');

    const res = await fetch('books.json');
    const data = await res.json();
    const book = Object.values(data).flat().find(b => b.id === id);

    if (!book) {
        window.location.replace('info/404.html');
        return;
    }

    document.title = `${book.title} — BookNest`;

    const chapters = book.chapters ?? [];
    const comments = book.comments ?? [];

    page.innerHTML = `
        <nav class="crumbs">
            <a href="index.html">BookNest</a><span>›</span>
            <span>${book.genre ?? 'Книги'}</span><span>›</span>
            <b>${book.title}</b>
        </nav>

        <div class="book-main">
            <div class="book-left">
                <img class="book-cover" src="${book.cover}" alt="${book.title}"
                     onerror="this.src='images/logo.png'">
                <p class="book-views">👁 ${book.views ?? 0}</p>
            </div>

            <div class="book-info">
                <h1>${book.title}</h1>
                <p class="book-genre">${book.genre ?? ''}</p>
                <p class="book-author-line">
                    <img class="avatar" src="${book.avatar ?? 'images/covers/author.png'}" alt="${book.author}">
                    <b>${book.author}</b> · автор
                </p>
                <p class="book-status">
                    <svg class="success" viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M3 8.5l3.2 3.2L13 4.8"/>
                    </svg>
                    <b>Повний текст</b> · ${book.pages ?? '—'} стор.
                </p>

                <div class="book-actions">
                    <button class="pill" id="like-btn">
                        <svg class="heart" viewBox="0 0 18 18" aria-hidden="true">
                            <path d="M9 15.5C9 15.5 2 11.2 2 6.6C2 4.6 3.5 3 5.4 3C6.9 3 8.2 3.8 9 5C9.8 3.8 11.1 3 12.6 3C14.5 3 16 4.6 16 6.6C16 11.2 9 15.5 9 15.5Z"/>
                        </svg>
                        <span id="like-count">${book.likes ?? 0}</span>
                    </button>
                    <button class="pill" id="library-btn" type="button">
                        <img class="icon" src="images/library.png" alt="">
                        <span id="library-btn-text">До бібліотеки</span>
                    </button>
                </div>

                <div class="book-actions">
                    <a class="btn btn-main" href="#">
    <svg class="icon-read" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 6.5C10.5 5.2 8.3 4.5 5.5 4.5H3.5V17.5H5.5C8.3 17.5 10.5 18.2 12 19.5C13.5 18.2 15.7 17.5 18.5 17.5H20.5V4.5H18.5C15.7 4.5 13.5 5.2 12 6.5Z"/>
        <path d="M12 6.5V19.5"/>
    </svg>
    Читати
</a>    
                    ${book.price ? `<a class="btn" href="#">Купити ${book.price} грн</a>` : ''}
                </div>
            </div>
        </div>

        <div class="tabs">
            <button class="tab active" data-tab="desc">Опис</button>
            <button class="tab" data-tab="toc">Зміст книги</button>
            <button class="tab" data-tab="comments">Коментарі · ${comments.length}</button>
        </div>

        <div class="tab-panel active" id="tab-desc">
            <p>${book.description ?? 'Опис поки відсутній.'}</p>
        </div>
        <div class="tab-panel" id="tab-toc">
            ${chapters.length
                ? `<ol>${chapters.map(c => `<li>${c}</li>`).join('')}</ol>`
                : '<p>Зміст поки відсутній.</p>'}
        </div>
        <div class="tab-panel" id="tab-comments">
            ${comments.length
                ? comments.map(c => `
                    <div class="comment">
                        <b>${c.user}</b>
                        <p>${c.text}</p>
                    </div>`).join('')
                : '<p>Коментарів поки немає.</p>'}
        </div>`;

    initTabs();
    initLike();
    initLibrary(book);
}

function initLibrary(book) {
    const button = document.getElementById('library-btn');
    const buttonText = document.getElementById('library-btn-text');
    const storageKey = 'booknest_library';
    const legacyStorageKey = 'booknest-library';

    function getLibrary() {
        try {
            const storedLibrary = localStorage.getItem(storageKey);
            const legacyLibrary = localStorage.getItem(legacyStorageKey);
            const library = JSON.parse(storedLibrary ?? legacyLibrary ?? '[]');

            if (!Array.isArray(library)) {
                return [];
            }

            if (storedLibrary === null && legacyLibrary !== null) {
                localStorage.setItem(storageKey, JSON.stringify(library));
                localStorage.removeItem(legacyStorageKey);
            }

            return library;
        } catch {
            return [];
        }
    }

    function saveLibrary(library) {
        localStorage.setItem(storageKey, JSON.stringify(library));
    }

    const library = getLibrary();
    const exists = library.some(item =>
        item.sourceId === book.id ||
        (item.title === book.title && item.author === book.author)
    );

    function updateButton(added) {
        button.classList.toggle('added', added);
        button.setAttribute('aria-pressed', String(added));
        buttonText.textContent = added ? 'У бібліотеці' : 'До бібліотеки';
    }

    updateButton(exists);

    button.addEventListener('click', () => {
        const currentLibrary = getLibrary();
        const index = currentLibrary.findIndex(item =>
            item.sourceId === book.id ||
            (item.title === book.title && item.author === book.author)
        );

        if (index >= 0) {
            currentLibrary.splice(index, 1);
            saveLibrary(currentLibrary);
            updateButton(false);
        } else {
            currentLibrary.push({
                sourceId: book.id,
                title: book.title,
                author: book.author,
                genre: book.genre ?? '',
                pages: String(book.pages ?? ''),
                description: book.description ?? '',
                cover: book.cover ?? ''
            });
            saveLibrary(currentLibrary);
            updateButton(true);
        }
    });
}

function initTabs() {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab, .tab-panel')
                .forEach(el => el.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
        });
    });
}

function initLike() {
    const btn = document.getElementById('like-btn');
    const count = document.getElementById('like-count');
    btn.addEventListener('click', () => {
        const liked = btn.classList.toggle('liked');
        count.textContent = Number(count.textContent) + (liked ? 1 : -1);
    });
}

loadBook();