/* ==========================================
   KinoPortal - Main JavaScript
   Telegram Integration, Search, Filter, Modal & Adsterra Direct Link
   ========================================== */

// ==========================================
// 1. ADSTERRA DIRECT LINK CONFIGURATION
// ==========================================
const ADSTERRA_DIRECT_LINK = "https://directyp.org/4/69d1e1e4c7e7a2c32fa64dd862f817aa";

function triggerAdsterraDirectLink() {
    // Agar link hali sozlangan bo'lmasa yoki placeholder bo'lsa, hech qanday to'sqinlik qilinmaydi
    if (!ADSTERRA_DIRECT_LINK || ADSTERRA_DIRECT_LINK.trim() === "" || ADSTERRA_DIRECT_LINK.includes("your_direct_link_here")) {
        return;
    }

    const hasShownAd = sessionStorage.getItem("adsterra_shown");
    if (!hasShownAd) {
        sessionStorage.setItem("adsterra_shown", "true");
        window.open(ADSTERRA_DIRECT_LINK, '_blank');
    }
}

// ==========================================
// 2. KINOLAR BAZASI (TELEGRAM POST ID BILAN)
// ==========================================
const moviesData = [
    {
        id: 1,
        title: "Avatar 2: Suv Yo'li",
        year: 2022,
        genre: "Fantastika",
        quality: "4K",
        rating: 8.7,
        posterUrl: "https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
        description: "Jeyk Salli Na'vi xalqi bilan birgalikda Pandora okeanlari va yangi qabilalar bo'ylab hayajonli sarguzashtlarni boshdan kechiradi.",
        telegramPostId: "12"
    },
    {
        id: 2,
        title: "O'rgimchak Odam: Multiolam",
        year: 2023,
        genre: "Fantastika",
        quality: "1080p",
        rating: 8.9,
        posterUrl: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
        description: "Mayls Morales multiolam bo'ylab o'rgimchak odamlar bilan to'qnash keladi va o'z taqdirini qayta yozishga majbur bo'ladi.",
        telegramPostId: "11"
    },
    {
        id: 3,
        title: "Jon Uik 4",
        year: 2023,
        genre: "Jangari",
        quality: "4K",
        rating: 8.5,
        posterUrl: "https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg",
        description: "Jon Uik dunyo bo'ylab eng xavfli qotillarga qarshi kurashib, Yuqori Kengashni yengish uchun so'nggi jangiga kirishadi.",
        telegramPostId: "10"
    },
    {
        id: 4,
        title: "Oppengeymer",
        year: 2023,
        genre: "Drama",
        quality: "1080p",
        rating: 8.8,
        posterUrl: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
        description: "Fizik Robert Oppengeymer va uning jamoasi Manxettendan boshlangan atom bombasini yaratish tarixi va fojiasi.",
        telegramPostId: "9"
    },
    {
        id: 5,
        title: "Barbi",
        year: 2023,
        genre: "Komediya",
        quality: "1080p",
        rating: 7.4,
        posterUrl: "https://image.tmdb.org/t/p/w500/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg",
        description: "Barbi va Ken mukammal Barbilenddan haqiqiy dunyoga yo'l olib, hayotning qiziqarli sinovlarini boshdan kechirishadi.",
        telegramPostId: "8"
    },
    {
        id: 6,
        title: "Stranger Things (Serial)",
        year: 2022,
        genre: "Seriallar",
        quality: "4K",
        rating: 9.1,
        posterUrl: "https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
        description: "Kichik shaharchada g'oyib bo'lgan bola va sirli qobiliyatga ega qizaloqning boshqa o'lcham sirlari bilan kurashi.",
        telegramPostId: "7"
    },
    {
        id: 7,
        title: "Interstellar",
        year: 2014,
        genre: "Fantastika",
        quality: "4K",
        rating: 9.5,
        posterUrl: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
        description: "Yer yuzi halokat yoqasiga kelib qolganda, fazogirlar yangi sayyora topish uchun koinotdagi qurt teshigidan o'tadilar.",
        telegramPostId: "6"
    },
    {
        id: 8,
        title: "Qamoqdan Qochish (Serial)",
        year: 2017,
        genre: "Seriallar",
        quality: "1080p",
        rating: 9.0,
        posterUrl: "https://image.tmdb.org/t/p/w500/Azyh0AvMpbUAliY5H0BwRz77N8E.jpg",
        description: "O'limga hukm qilingan akasini qamoqxonadan qutqarish uchun reja tuzgan dahogir muhandis haqida afsonaviy serial.",
        telegramPostId: "5"
    }
];

// ==========================================
// 3. DOM ELEMENTLARI VA STATE
// ==========================================
const movieGrid = document.getElementById("movieGrid");
const searchInput = document.getElementById("searchInput");
const genreFilters = document.getElementById("genreFilters");
const movieCount = document.getElementById("movieCount");
const noResults = document.getElementById("noResults");
const movieModal = document.getElementById("movieModal");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");

let currentGenre = "Barchasi";
let searchQuery = "";

// ==========================================
// 4. KINOLARNI EKRANGA CHIQARISH (RENDER)
// ==========================================
function renderMovies(filteredMovies) {
    movieGrid.innerHTML = "";
    movieCount.textContent = `${filteredMovies.length} ta kino`;

    if (filteredMovies.length === 0) {
        noResults.style.display = "block";
        return;
    } else {
        noResults.style.display = "none";
    }

    filteredMovies.forEach(movie => {
        const card = document.createElement("div");
        card.className = "movie-card";
        card.innerHTML = `
            <div class="movie-poster-wrap">
                <div class="movie-badges">
                    <span class="badge badge-quality">${movie.quality}</span>
                    <span class="badge badge-rating"><i class="fa-solid fa-star"></i> ${movie.rating}</span>
                </div>
                <img src="${movie.posterUrl}" alt="${movie.title}" loading="lazy">
            </div>
            <div class="movie-info">
                <div>
                    <h3 class="movie-title">${movie.title}</h3>
                    <div class="movie-meta">
                        <span>${movie.year}</span>
                        <span class="movie-genre">${movie.genre}</span>
                    </div>
                </div>
            </div>
        `;

        card.addEventListener("click", () => {
            triggerAdsterraDirectLink();
            openMovieModal(movie);
        });

        movieGrid.appendChild(card);
    });
}

// ==========================================
// 5. FILTR VA QIDIRUV MANTIQI
// ==========================================
let currentFilteredMovies = moviesData;

function filterAndSearchMovies() {
    let result = moviesData;

    if (currentGenre !== "Barchasi") {
        result = result.filter(m => m.genre.toLowerCase() === currentGenre.toLowerCase());
    }

    if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase().trim();
        result = result.filter(m => m.title.toLowerCase().includes(query) || m.genre.toLowerCase().includes(query));
    }

    currentFilteredMovies = result;
    renderMovies(result);
}

genreFilters.addEventListener("click", (e) => {
    if (e.target.classList.contains("genre-btn")) {
        document.querySelectorAll(".genre-btn").forEach(btn => btn.classList.remove("active"));
        e.target.classList.add("active");
        currentGenre = e.target.getAttribute("data-genre");
        filterAndSearchMovies();
    }
});

searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    filterAndSearchMovies();
});

// ==========================================
// 6. MODAL OYNA VA TELEGRAM WIDGET PLEYER
// ==========================================
function openMovieModal(movie) {
    const telegramPostUrl = `https://t.me/bekmurodov_blog/${movie.telegramPostId}`;

    modalBody.innerHTML = `
        <div class="modal-player-wrap" id="telegramWidgetContainer">
            <div style="padding: 20px; text-align: center; color: #9ca3af;">
                <i class="fa-brands fa-telegram" style="font-size: 36px; color: #24A1DE; margin-bottom: 8px;"></i>
                <p>Telegram post yuklanmoqda...</p>
            </div>
        </div>
        <div class="modal-details">
            <h3>${movie.title}</h3>
            <div class="modal-tags">
                <span class="modal-tag"><i class="fa-solid fa-calendar"></i> ${movie.year}</span>
                <span class="modal-tag"><i class="fa-solid fa-film"></i> ${movie.genre}</span>
                <span class="modal-tag"><i class="fa-solid fa-star" style="color:var(--accent-gold)"></i> ${movie.rating}</span>
                <span class="modal-tag"><i class="fa-solid fa-video"></i> ${movie.quality}</span>
            </div>
            <p class="modal-desc">${movie.description}</p>
            <div class="modal-actions">
                <a href="${telegramPostUrl}" target="_blank" rel="noopener noreferrer" class="btn-watch-tg" id="tgWatchBtn">
                    <i class="fa-brands fa-telegram"></i> Telegramda Ochish / Yuklab Olish
                </a>
            </div>
        </div>
    `;

    // Dinamik ravishda Telegram widget script elementini yaratib qo'shish (innerHTML script ishlamagani uchun)
    const container = document.getElementById("telegramWidgetContainer");
    if (container) {
        container.innerHTML = "";
        const script = document.createElement("script");
        script.async = true;
        script.src = "https://telegram.org/js/telegram-widget.js?22";
        script.setAttribute("data-telegram-post", `bekmurodov_blog/${movie.telegramPostId}`);
        script.setAttribute("data-width", "100%");
        script.setAttribute("data-dark", "1");
        container.appendChild(script);
    }

    // Direct link click handler
    const tgWatchBtn = document.getElementById("tgWatchBtn");
    if (tgWatchBtn) {
        tgWatchBtn.addEventListener("click", () => {
            triggerAdsterraDirectLink();
        });
    }

    movieModal.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeMovieModal() {
    movieModal.classList.remove("active");
    modalBody.innerHTML = "";
    document.body.style.overflow = "auto";
}

modalClose.addEventListener("click", closeMovieModal);

movieModal.addEventListener("click", (e) => {
    if (e.target === movieModal) {
        closeMovieModal();
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && movieModal.classList.contains("active")) {
        closeMovieModal();
    }
});

// ==========================================
// 7. ISHGA TUSHIRISH (INIT)
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    renderMovies(moviesData);
});
