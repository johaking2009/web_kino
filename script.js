/* ==========================================
   KinoPortal - Main JavaScript
   Backend API Integration, Search, Filter, Modal & Adsterra Direct Link
   ========================================== */

// Backend API URL
const BACKEND_API_URL = "https://kino-portal-backend.onrender.com/api/movies";
const BOT_USERNAME = "Kino_portali_bot";

// ==========================================
// 1. ADSTERRA DIRECT LINK CONFIGURATION
// ==========================================
const ADSTERRA_DIRECT_LINK = "https://directyp.org/4/69d1e1e4c7e7a2c32fa64dd862f817aa";

function triggerAdsterraDirectLink() {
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
// 2. OFFLINE FALLBACK KINOLAR BAZASI
// ==========================================
const fallbackMovies = [
    {
        code: "101",
        title: "Avatar 2: Suv Yo'li",
        genre: "Fantastika",
        language: "O'zbekcha",
        country: "AQSH",
        quality: "4K",
        rating: 8.7,
        year: 2022,
        part: "2",
        imageUrl: "https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
        description: "Jeyk Salli Na'vi xalqi bilan birgalikda Pandora okeanlari va yangi qabilalar bo'ylab hayajonli sarguzashtlarni boshdan kechiradi.",
        downloadUrl: "https://t.me/kino_portal_uz",
        playerUrl: "https://www.youtube.com/embed/d9MyW72ELq0"
    },
    {
        code: "102",
        title: "O'rgimchak Odam: Multiolam",
        genre: "Fantastika",
        language: "O'zbekcha",
        country: "AQSH",
        quality: "1080p",
        rating: 8.9,
        year: 2023,
        part: "1",
        imageUrl: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
        description: "Mayls Morales multiolam bo'ylab o'rgimchak odamlar bilan to'qnash keladi va o'z taqdirini qayta yozishga majbur bo'ladi.",
        downloadUrl: "https://t.me/kino_portal_uz",
        playerUrl: "https://www.youtube.com/embed/cqGjhVJWtEg"
    },
    {
        code: "103",
        title: "Jon Uik 4",
        genre: "Jangari",
        language: "O'zbekcha",
        country: "AQSH",
        quality: "4K",
        rating: 8.5,
        year: 2023,
        part: "",
        imageUrl: "https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg",
        description: "Jon Uik dunyo bo'ylab eng xavfli qotillarga qarshi kurashib, Yuqori Kengashni yengish uchun so'nggi jangiga kirishadi.",
        downloadUrl: "https://t.me/kino_portal_uz",
        playerUrl: "https://www.youtube.com/embed/qEVUtrk8_B4"
    }
];

// State
let loadedMovies = [];
let currentGenre = "Barchasi";
let searchQuery = "";

// DOM Elements
const movieGrid = document.getElementById("movieGrid");
const searchInput = document.getElementById("searchInput");
const genreFilters = document.getElementById("genreFilters");
const movieCount = document.getElementById("movieCount");
const noResults = document.getElementById("noResults");
const movieModal = document.getElementById("movieModal");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");

// ==========================================
// 3. BACKEND API'DAN KINOLARNI YUKLASH (FETCH)
// ==========================================
async function fetchMoviesFromApi(query = "", isSilent = false) {
    try {
        if (!isSilent && loadedMovies.length === 0) {
            movieGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align:center; padding: 40px 0; color: var(--text-muted);">
                    <i class="fa-solid fa-spinner fa-spin" style="font-size: 32px; color: var(--accent-red); margin-bottom: 12px;"></i>
                    <p>Kinolar yuklanmoqda...</p>
                </div>
            `;
        }

        let url = BACKEND_API_URL;
        if (query.trim() !== "") {
            url += `?q=${encodeURIComponent(query.trim())}`;
        }

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Server xatosi: ${response.status}`);
        }

        const data = await response.json();
        if (Array.isArray(data)) {
            loadedMovies = data.length > 0 ? data : [];
        } else {
            loadedMovies = fallbackMovies;
        }
    } catch (error) {
        console.warn("Backend API yuklashda xatolik, fallback ishlatilmoqda:", error);
        if (loadedMovies.length === 0) {
            loadedMovies = fallbackMovies;
        }
    }

    filterAndRenderMovies();
}

// ==========================================
// 4. KINOLARNI EKRANGA CHIQARISH (RENDER)
// ==========================================
function renderMovies(movies) {
    movieGrid.innerHTML = "";
    movieCount.textContent = `${movies.length} ta kino`;

    if (movies.length === 0) {
        noResults.style.display = "block";
        return;
    } else {
        noResults.style.display = "none";
    }

    movies.forEach(movie => {
        const card = document.createElement("div");
        card.className = "movie-card";

        const movieCode = movie.code || "101";
        const codeBadge = movie.code ? `#${movie.code}` : "#000";
        const qualityText = movie.quality || "HD";
        const ratingText = movie.rating || "8.5";
        const fallbackPoster = "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500";

        // 1. Avval backend image endpoint: /api/movies/${movie.code}/image
        const primaryPoster = movie.code ? `https://kino-portal-backend.onrender.com/api/movies/${movie.code}/image` : (movie.imageUrl || fallbackPoster);
        // 2. Ikkinchi navbatda movie.imageUrl
        const secondaryPoster = (movie.imageUrl && movie.imageUrl.trim() !== "") ? movie.imageUrl : fallbackPoster;

        const genre = movie.genre || "Kino";
        const year = movie.year || "2023";
        const partText = (movie.part && movie.part.toString().trim() !== "") ? `${movie.part}-qism` : "";

        const hasPlayerUrl = movie.playerUrl && movie.playerUrl.trim() !== "";
        const downloadLink = (movie.downloadUrl && movie.downloadUrl.trim() !== "")
            ? movie.downloadUrl
            : `https://t.me/${BOT_USERNAME}?start=${movieCode}`;

        card.innerHTML = `
            <div class="movie-poster-wrap">
                <div class="movie-badges">
                    <span class="badge badge-quality">${qualityText}</span>
                    ${partText ? `<span class="badge" style="background-color: var(--telegram-blue); color: #fff;">${partText}</span>` : ''}
                    <span class="badge badge-rating"><i class="fa-solid fa-star"></i> ${ratingText}</span>
                </div>
                <img src="${primaryPoster}" alt="${movie.title}" loading="lazy" onerror="if(this.dataset.triedSecondary === 'true') { this.src='${fallbackPoster}'; } else { this.dataset.triedSecondary = 'true'; this.src='${secondaryPoster}'; }">
            </div>
            <div class="movie-info">
                <div>
                    <span style="font-size: 10px; color: var(--accent-red); font-weight: 700;">${codeBadge}</span>
                    <h3 class="movie-title">${movie.title || "Nomsiz kino"}</h3>
                    <div class="movie-meta">
                        <span>${year}</span>
                        <span class="movie-genre">${genre}</span>
                    </div>
                </div>
                <div class="card-actions">
                    ${hasPlayerUrl ? `
                        <button class="card-btn card-btn-watch" type="button">
                            <i class="fa-solid fa-play"></i> Online ko'rish
                        </button>
                    ` : ''}
                    <a href="${downloadLink}" target="_blank" rel="noopener noreferrer" class="card-btn card-btn-download">
                        <i class="fa-brands fa-telegram"></i> Telegramda yuklab olish
                    </a>
                </div>
            </div>
        `;

        // Online ko'rish tugmasi hodisasi
        const watchBtn = card.querySelector(".card-btn-watch");
        if (watchBtn) {
            watchBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                triggerAdsterraDirectLink();
                openMovieModal(movie);
            });
        }

        // Telegramda yuklab olish tugmasi hodisasi
        const downloadBtn = card.querySelector(".card-btn-download");
        if (downloadBtn) {
            downloadBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                triggerAdsterraDirectLink();
            });
        }

        // Kartochkaning o'zini bosganda modal ochish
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
function filterAndRenderMovies() {
    let result = loadedMovies;

    if (currentGenre !== "Barchasi") {
        result = result.filter(m => m.genre && m.genre.toLowerCase().includes(currentGenre.toLowerCase()));
    }

    renderMovies(result);
}

genreFilters.addEventListener("click", (e) => {
    if (e.target.classList.contains("genre-btn")) {
        document.querySelectorAll(".genre-btn").forEach(btn => btn.classList.remove("active"));
        e.target.classList.add("active");
        currentGenre = e.target.getAttribute("data-genre");
        filterAndRenderMovies();
    }
});

let searchTimeout;
searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        fetchMoviesFromApi(searchQuery);
    }, 400);
});

// ==========================================
// 6. MODAL OYNA VA PLEYER / BOT LINK
// ==========================================
function parseTelegramPost(url) {
    if (!url) return null;
    const match = url.match(/(?:t\.me|telegram\.me)\/([a-zA-Z0-9_]+)\/(\d+)/i);
    if (match) {
        return `${match[1]}/${match[2]}`;
    }
    return null;
}

function openMovieModal(movie) {
    const movieCode = movie.code || "101";
    const downloadLink = (movie.downloadUrl && movie.downloadUrl.trim() !== "")
        ? movie.downloadUrl
        : `https://t.me/${BOT_USERNAME}?start=${movieCode}`;
    const partText = (movie.part && movie.part.toString().trim() !== "") ? `${movie.part}-qism` : "";

    let playerHtml = "";
    if (movie.playerUrl && movie.playerUrl.trim() !== "") {
        playerHtml = `
            <div class="modal-player-wrap" style="aspect-ratio:16/9; background:#000;">
                <iframe src="${movie.playerUrl}" title="${movie.title}" style="width:100%; height:100%; border:none;" allowfullscreen></iframe>
            </div>
        `;
    } else {
        playerHtml = `
            <div class="modal-player-wrap" id="telegramWidgetContainer">
                <div style="padding: 20px; text-align: center; color: #9ca3af;">
                    <i class="fa-brands fa-telegram" style="font-size: 36px; color: #24A1DE; margin-bottom: 8px;"></i>
                    <p>Telegram post yuklanmoqda...</p>
                </div>
            </div>
        `;
    }

    modalBody.innerHTML = `
        ${playerHtml}
        <div class="modal-details">
            <h3>${movie.title || "Nomsiz kino"} <span style="color:var(--accent-red); font-size:14px;">(#${movieCode})</span></h3>
            <div class="modal-tags">
                <span class="modal-tag"><i class="fa-solid fa-film"></i> ${movie.genre || "Kino"}</span>
                ${partText ? `<span class="modal-tag"><i class="fa-solid fa-puzzle-piece"></i> ${partText}</span>` : ''}
                <span class="modal-tag"><i class="fa-solid fa-language"></i> ${movie.language || "O'zbekcha"}</span>
                <span class="modal-tag"><i class="fa-solid fa-globe"></i> ${movie.country || "Xalqaro"}</span>
                <span class="modal-tag"><i class="fa-solid fa-star" style="color:var(--accent-gold)"></i> ${movie.rating || "8.5"}</span>
            </div>
            <p class="modal-desc">${movie.description || "Tavsif mavjud emas."}</p>
            <div class="modal-actions">
                <a href="${downloadLink}" target="_blank" rel="noopener noreferrer" class="btn-watch-tg" id="tgBotBtn">
                    <i class="fa-brands fa-telegram"></i> Botdan Yuklab Olish (@${BOT_USERNAME})
                </a>
            </div>
        </div>
    `;

    // Telegram Widget
    if (!movie.playerUrl || movie.playerUrl.trim() === "") {
        const container = document.getElementById("telegramWidgetContainer");
        if (container) {
            container.innerHTML = "";
            let tgPostPath = `kino_portal_uz/${movieCode}`;
            const parsed = parseTelegramPost(movie.downloadUrl);
            if (parsed) {
                tgPostPath = parsed;
            }

            const script = document.createElement("script");
            script.async = true;
            script.src = "https://telegram.org/js/telegram-widget.js?22";
            script.setAttribute("data-telegram-post", tgPostPath);
            script.setAttribute("data-width", "100%");
            script.setAttribute("data-dark", "1");
            container.appendChild(script);
        }
    }

    // Direct Link handler
    const tgBotBtn = document.getElementById("tgBotBtn");
    if (tgBotBtn) {
        tgBotBtn.addEventListener("click", () => {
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
// 7. REKLAMA BANNERINI AVTOMATIK ANIQLASH VA KO'RSATISH
// ==========================================
function observeAdBanner() {
    const adContainer = document.querySelector(".ad-container-top");
    const adPlaceholder = document.getElementById("adBannerTop");
    if (!adContainer || !adPlaceholder) return;

    // Agar placeholder kodi o'zgartirilmagan bo'lsa derhol yashiramiz
    const isPlaceholderKey = adPlaceholder.innerHTML.includes("YOUR_BANNER_KEY_HERE");
    if (isPlaceholderKey) {
        adContainer.style.display = "none";
        return;
    }

    const checkAndToggle = () => {
        const hasIframeOrContent = adPlaceholder.querySelector("iframe") || adPlaceholder.querySelector("img");
        if (hasIframeOrContent) {
            adContainer.style.display = "flex";
            return true;
        }
        return false;
    };

    if (checkAndToggle()) return;

    // Mutatsiya kuzatuvchisi (Adsterra skripti iframe qo'shishi bilan avtomatik ko'rsatadi)
    const observer = new MutationObserver((mutations, obs) => {
        if (checkAndToggle()) {
            obs.disconnect();
        }
    });

    observer.observe(adPlaceholder, { childList: true, subtree: true });

    // Fallback: 3 sekunddan so'ng ham iframe chiqmasa yashirin qoldirish
    setTimeout(() => {
        if (!checkAndToggle()) {
            adContainer.style.display = "none";
        }
    }, 3000);
}

// ==========================================
// 8. ISHGA TUSHIRISH VA POLLING (30 SONIYA)
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    // Dastlabki yuklash
    fetchMoviesFromApi();

    // Reklama bannerini kuzatish va ko'rsatish
    observeAdBanner();

    // Har 30 soniyada fonda avtomatik yangilash (polling)
    setInterval(() => {
        fetchMoviesFromApi(searchQuery, true);
    }, 30000);
});
