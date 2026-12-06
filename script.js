/* ==========================================
   KinoPortal - Main JavaScript
   Dynamic Movies, Search, Filter, Modal & Adsterra Direct Link Logic
   ========================================== */

// ==========================================
// 1. ADSTERRA DIRECT LINK CONFIGURATION
// ==========================================
// O'zingizning Adsterra Direct Link (Smart Link) manzilingizni shu yerga qo'ying:
const ADSTERRA_DIRECT_LINK = "https://www.profitablecpmrate.com/your_direct_link_here";

// Sesiyada bir marta reklama ochilishini ta'minlash uchun yordamchi funksiya
function triggerAdsterraDirectLink() {
    if (!ADSTERRA_DIRECT_LINK || ADSTERRA_DIRECT_LINK.includes("your_direct_link_here")) return;

    const hasShownAd = sessionStorage.getItem("adsterra_shown");
    if (!hasShownAd) {
        sessionStorage.setItem("adsterra_shown", "true");
        // Yangi oynada reklama ochish
        window.open(ADSTERRA_DIRECT_LINK, '_blank');
    }
}

// ==========================================
// 2. KINOLAR MA'LUMOTLAR BAZASI (JSON)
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
        watchType: "iframe",
        videoUrl: "https://www.youtube.com/embed/d9MyW72ELq0",
        telegramLink: "https://t.me/your_telegram_channel"
    },
    {
        id: 2,
        title: "O'rgimchak Odam: O'rgimchak olami bo'ylab",
        year: 2023,
        genre: "Fantastika",
        quality: "1080p",
        rating: 8.9,
        posterUrl: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
        description: "Mayls Morales multiolam bo'ylab o'rgimchak odamlar bilan to'qnash keladi va o'z taqdirini qayta yozishga majbur bo'ladi.",
        watchType: "iframe",
        videoUrl: "https://www.youtube.com/embed/cqGjhVJWtEg",
        telegramLink: "https://t.me/your_telegram_channel"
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
        watchType: "iframe",
        videoUrl: "https://www.youtube.com/embed/qEVUtrk8_B4",
        telegramLink: "https://t.me/your_telegram_channel"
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
        watchType: "iframe",
        videoUrl: "https://www.youtube.com/embed/uYPbbksJxIg",
        telegramLink: "https://t.me/your_telegram_channel"
    },
    {
        id: 5,
        title: "Qora Adam",
        year: 2022,
        genre: "Jangari",
        quality: "1080p",
        rating: 7.2,
        posterUrl: "https://image.tmdb.org/t/p/w500/pFlaoCINhoEjDydcAMfRFqpltGh.jpg",
        description: "Qadimiy qahramon Tet-Adam ming yillik uyqudan uyg'onib, zamonaviy dunyoda adolat o'rnatishga kirishadi.",
        watchType: "iframe",
        videoUrl: "https://www.youtube.com/embed/X0tOpBuYasI",
        telegramLink: "https://t.me/your_telegram_channel"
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
        watchType: "telegram",
        videoUrl: "",
        telegramLink: "https://t.me/your_telegram_channel"
    },
    {
        id: 7,
        title: "Barbi",
        year: 2023,
        genre: "Komediya",
        quality: "1080p",
        rating: 7.4,
        posterUrl: "https://image.tmdb.org/t/p/w500/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg",
        description: "Barbi va Ken mukammal Barbilenddan haqiqiy dunyoga yo'l olib, hayotning qiziqarli sinovlarini boshdan kechirishadi.",
        watchType: "iframe",
        videoUrl: "https://www.youtube.com/embed/pBk4NYhWNMM",
        telegramLink: "https://t.me/your_telegram_channel"
    },
    {
        id: 8,
        title: "Tubsizlik (Qo'rqinchli)",
        year: 2023,
        genre: "Qo'rqinchli",
        quality: "1080p",
        rating: 7.0,
        posterUrl: "https://image.tmdb.org/t/p/w500/5i6SjyMkndqriiaoi0KDRcdeUAc.jpg",
        description: "Sirli dahshatli mavjudotlar yashirinib yotgan qorong'u makonda omon qolish uchun umidsiz kurash.",
        watchType: "iframe",
        videoUrl: "https://www.youtube.com/embed/f55w63a_Dgw",
        telegramLink: "https://t.me/your_telegram_channel"
    },
    {
        id: 9,
        title: "Interstellar",
        year: 2014,
        genre: "Fantastika",
        quality: "4K",
        rating: 9.5,
        posterUrl: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
        description: "Yer yuzi halokat yoqasiga kelib qolganda, fazogirlar yangi sayyora topish uchun koinotdagi qurt teshigidan o'tadilar.",
        watchType: "iframe",
        videoUrl: "https://www.youtube.com/embed/zSWdZVtXT7E",
        telegramLink: "https://t.me/your_telegram_channel"
    },
    {
        id: 10,
        title: "Qamoqdan Qochish (Serial)",
        year: 2017,
        genre: "Seriallar",
        quality: "1080p",
        rating: 9.0,
        posterUrl: "https://image.tmdb.org/t/p/w500/Azyh0AvMpbUAliY5H0BwRz77N8E.jpg",
        description: "O'limga hukm qilingan akasini qamoqxonadan qutqarish uchun reja tuzgan dahogir muhandis haqida afsonaviy serial.",
        watchType: "telegram",
        videoUrl: "",
        telegramLink: "https://t.me/your_telegram_channel"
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
function filterAndSearchMovies() {
    let result = moviesData;

    // Janr bo'yicha filtr
    if (currentGenre !== "Barchasi") {
        result = result.filter(m => m.genre.toLowerCase() === currentGenre.toLowerCase());
    }

    // Qidiruv bo'yicha filtr
    if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase().trim();
        result = result.filter(m => m.title.toLowerCase().includes(query) || m.genre.toLowerCase().includes(query));
    }

    renderMovies(result);
}

// Janr tugmalari hodisasi
genreFilters.addEventListener("click", (e) => {
    if (e.target.classList.contains("genre-btn")) {
        document.querySelectorAll(".genre-btn").forEach(btn => btn.classList.remove("active"));
        e.target.classList.add("active");
        currentGenre = e.target.getAttribute("data-genre");
        filterAndSearchMovies();
    }
});

// Jonli qidiruv hodisasi
searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    filterAndSearchMovies();
});

// ==========================================
// 6. MODAL OYNA VA PLEYER
// ==========================================
function openMovieModal(movie) {
    let playerHtml = "";

    if (movie.watchType === "iframe" && movie.videoUrl) {
        playerHtml = `
            <div class="modal-player-wrap">
                <iframe src="${movie.videoUrl}" title="${movie.title}" allowfullscreen></iframe>
            </div>
        `;
    } else {
        playerHtml = `
            <div class="modal-player-wrap" style="display:flex; align-items:center; justify-content:center; background:#1c1c24; text-align:center; padding:20px;">
                <div>
                    <i class="fa-brands fa-telegram" style="font-size:48px; color:#0088cc; margin-bottom:12px;"></i>
                    <p style="color:#fff; font-size:14px; margin-bottom:12px;">Ushbu kino/serial to'g'ridan-to'g'ri Telegram kanalimizda joylashtirilgan.</p>
                </div>
            </div>
        `;
    }

    modalBody.innerHTML = `
        ${playerHtml}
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
                <a href="${movie.telegramLink}" target="_blank" class="btn-watch-tg" onclick="triggerAdsterraDirectLink()">
                    <i class="fa-brands fa-telegram"></i> Telegramda Ko'rish / Yuklab Olish
                </a>
            </div>
        </div>
    `;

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
