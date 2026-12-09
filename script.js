/* ==========================================
   KinoPortal - Main JavaScript
   Advanced Multi-Part Grouping, Search, Sorting, Quick Filters,
   LocalStorage Favorites, Copy Code, Polling, & Adsterra Integration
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
        code: "1",
        title: "Killer Bot",
        genre: "Fantastika, Jangari, Komediya",
        language: "O'zbekcha",
        country: "AQSH",
        quality: "HD",
        rating: 8.8,
        year: 2024,
        part: "1-qism",
        downloads: 1450,
        imageUrl: "killer_bot.jpg",
        description: "Killer Bot - eng so'nggi fantastik jangari komediya filmi (1-qism).",
        downloadUrl: "https://t.me/kino_portal_uz",
        playerUrl: ""
    },
    {
        code: "2",
        title: "Killer Bot",
        genre: "Fantastika, Jangari",
        language: "O'zbekcha",
        country: "AQSH",
        quality: "HD",
        rating: 8.6,
        year: 2024,
        part: "2-qism",
        downloads: 980,
        imageUrl: "killer_bot.jpg",
        description: "Killer Bot - 2-qism davomi, hayajonli sarguzashtlar.",
        downloadUrl: "https://t.me/kino_portal_uz",
        playerUrl: ""
    },
    {
        code: "3",
        title: "Killer Bot",
        genre: "Fantastika, Jangari",
        language: "O'zbekcha",
        country: "AQSH",
        quality: "HD",
        rating: 8.7,
        year: 2024,
        part: "3-qism",
        downloads: 1200,
        imageUrl: "killer_bot.jpg",
        description: "Killer Bot - 3-qism so'nggi hal qiluvchi qism.",
        downloadUrl: "https://t.me/kino_portal_uz",
        playerUrl: ""
    }
];

// State
let loadedMovies = [];
let currentGenre = "Barchasi";
let currentQuickFilter = "all";
let currentSort = "latest";
let searchQuery = "";
let showFavoritesOnly = false;

// DOM Elements
const movieGrid = document.getElementById("movieGrid");
const searchInput = document.getElementById("searchInput");
const genreFilters = document.getElementById("genreFilters");
const quickFilters = document.getElementById("quickFilters");
const sortSelect = document.getElementById("sortSelect");
const movieCount = document.getElementById("movieCount");
const noResults = document.getElementById("noResults");
const movieModal = document.getElementById("movieModal");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");
const favoritesToggleBtn = document.getElementById("favoritesToggleBtn");
const homeLogoBtn = document.getElementById("homeLogoBtn");
const sectionHeading = document.getElementById("sectionHeading");
const toastNotification = document.getElementById("toastNotification");

// ==========================================
// 3. HELPERS: PART CLEANUP & FAVORITES & COPY
// ==========================================
function cleanPartLabel(partInput, fallbackIdx = 1) {
    if (!partInput || partInput.toString().trim() === "") {
        return `${fallbackIdx}-qism`;
    }
    let raw = partInput.toString().replace(/qism/gi, "").trim();
    const match = raw.match(/\d+/);
    if (match) {
        return `${match[0]}-qism`;
    }
    let cleanStr = raw.replace(/[-_\s]+/g, " ").trim();
    if (!cleanStr) {
        return `${fallbackIdx}-qism`;
    }
    return `${cleanStr}-qism`;
}

function getFavorites() {
    try {
        return JSON.parse(localStorage.getItem("kino_favorites")) || [];
    } catch (e) {
        return [];
    }
}

function isFavorite(movieCode) {
    return getFavorites().includes(movieCode);
}

function toggleFavorite(movieCode) {
    let favs = getFavorites();
    if (favs.includes(movieCode)) {
        favs = favs.filter(c => c !== movieCode);
        showToast("Saqlanganlardan olib tashlandi");
    } else {
        favs.push(movieCode);
        showToast("Saqlanganlarga qo'shildi! ⭐");
    }
    localStorage.setItem("kino_favorites", JSON.stringify(favs));
    updateFavCount();
    filterAndRenderMovies();
}

function updateFavCount() {
    const favs = getFavorites();
    const favCountEl = document.getElementById("favCount");
    if (favCountEl) favCountEl.textContent = favs.length;
}

function copyToClipboard(text, message) {
    navigator.clipboard.writeText(text).then(() => {
        showToast(message || "Nusxalandi!");
    }).catch(err => {
        console.error("Nusxalashda xatolik:", err);
    });
}

function showToast(msg) {
    if (!toastNotification) return;
    toastNotification.textContent = msg;
    toastNotification.classList.add("show");
    setTimeout(() => {
        toastNotification.classList.remove("show");
    }, 2500);
}

// ==========================================
// 4. MULTI-PART GROUPING
// ==========================================
function normalizeTitle(title) {
    if (!title) return "";
    return title.toLowerCase()
        .replace(/[\(\[\{].*?[\)\]\}]/g, "")
        .replace(/\b(\d+)\s*[-]?\s*qism\b/gi, "")
        .replace(/\bpart\s*(\d+)\b/gi, "")
        .replace(/\bsezon\s*(\d+)\b/gi, "")
        .trim() || title.toLowerCase().trim();
}

function groupMovies(movies) {
    const groups = {};
    movies.forEach(movie => {
        const key = normalizeTitle(movie.title);
        if (!groups[key]) {
            groups[key] = {
                ...movie,
                parts: []
            };
        }
        groups[key].parts.push(movie);
    });

    // Sort parts by part number
    Object.values(groups).forEach(group => {
        group.parts.sort((a, b) => {
            const pa = parseInt(a.part) || 0;
            const pb = parseInt(b.part) || 0;
            return pa - pb;
        });
    });

    return Object.values(groups);
}

// ==========================================
// 5. BACKEND API'DAN KINOLARNI YUKLASH (FETCH)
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
// 6. KINOLARNI EKRANGA CHIQARISH (RENDER)
// ==========================================
function renderMovies(movieGroups) {
    movieGrid.innerHTML = "";
    movieCount.textContent = `${movieGroups.length} ta guruh / kino`;

    if (movieGroups.length === 0) {
        noResults.style.display = "block";
        return;
    } else {
        noResults.style.display = "none";
    }

    movieGroups.forEach((group, index) => {
        const card = document.createElement("div");
        card.className = "movie-card";

        // AOS Animation
        card.setAttribute("data-aos", "fade-up");
        card.setAttribute("data-aos-duration", "600");
        card.setAttribute("data-aos-delay", (index % 4) * 50);

        // Represent main card using the first part or default part
        const activePart = group.parts[0] || group;
        const movieCode = activePart.code || "101";
        const codeBadge = activePart.code ? `#${activePart.code}` : "#000";
        const qualityText = activePart.quality || "HD";
        const ratingText = activePart.rating || "8.5";
        const fallbackPoster = "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500";

        const primaryPoster = activePart.code ? `https://kino-portal-backend.onrender.com/api/movies/${activePart.code}/image` : (activePart.imageUrl || fallbackPoster);
        const secondaryPoster = (activePart.imageUrl && activePart.imageUrl.trim() !== "") ? activePart.imageUrl : fallbackPoster;

        const genre = activePart.genre || "Kino";
        const year = activePart.year || "2024";
        const partDisplay = group.parts.length > 1 ? `${group.parts.length} qism` : cleanPartLabel(activePart.part, 1);

        const hasPlayerUrl = activePart.playerUrl && activePart.playerUrl.trim() !== "";
        const downloadLink = `https://t.me/${BOT_USERNAME}?start=${movieCode}`;
        const isFav = isFavorite(movieCode);

        card.innerHTML = `
            <div class="movie-poster-wrap">
                <div class="movie-badges">
                    <span class="badge badge-quality">${qualityText}</span>
                    ${partDisplay ? `<span class="badge" style="background-color: var(--telegram-blue); color: #fff;">${partDisplay}</span>` : ''}
                    <span class="badge badge-rating"><i class="fa-solid fa-star"></i> ${ratingText}</span>
                </div>
                <button class="card-fav-btn ${isFav ? 'active' : ''}" title="Saqlash">
                    <i class="fa-solid fa-bookmark"></i>
                </button>
                <img src="${primaryPoster}" alt="${group.title}" loading="lazy" onerror="if(this.dataset.triedSecondary === 'true') { this.src='${fallbackPoster}'; } else { this.dataset.triedSecondary = 'true'; this.src='${secondaryPoster}'; }">
            </div>
            <div class="movie-info">
                <div>
                    <span style="font-size: 10px; color: var(--accent-red); font-weight: 700;">${codeBadge}</span>
                    <h3 class="movie-title">${group.title || "Nomsiz kino"}</h3>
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

        // Favorite button click
        const favBtn = card.querySelector(".card-fav-btn");
        if (favBtn) {
            favBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                toggleFavorite(movieCode);
            });
        }

        // Watch button click
        const watchBtn = card.querySelector(".card-btn-watch");
        if (watchBtn) {
            watchBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                triggerAdsterraDirectLink();
                openMovieModal(group, activePart);
            });
        }

        // Download button click
        const downloadBtn = card.querySelector(".card-btn-download");
        if (downloadBtn) {
            downloadBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                triggerAdsterraDirectLink();
            });
        }

        // Card click
        card.addEventListener("click", () => {
            triggerAdsterraDirectLink();
            openMovieModal(group, activePart);
        });

        movieGrid.appendChild(card);
    });

    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

// ==========================================
// 7. SEARCH, SORT & QUICK FILTERS
// ==========================================
function filterAndRenderMovies() {
    let result = loadedMovies;

    // Favorites filter mode
    if (showFavoritesOnly) {
        const favs = getFavorites();
        result = result.filter(m => favs.includes(m.code));
    }

    // Genre filter
    if (currentGenre !== "Barchasi") {
        result = result.filter(m => m.genre && m.genre.toLowerCase().includes(currentGenre.toLowerCase()));
    }

    // Quick filter (Language / Quality)
    if (currentQuickFilter === "uzbek") {
        result = result.filter(m => m.language && m.language.toLowerCase().includes("o'zbek"));
    } else if (currentQuickFilter === "russian") {
        result = result.filter(m => m.language && m.language.toLowerCase().includes("rus"));
    } else if (currentQuickFilter === "hd") {
        result = result.filter(m => m.quality && (m.quality.toUpperCase().includes("HD") || m.quality.toUpperCase().includes("4K")));
    }

    // Search query with code priority
    if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase().trim();
        result = result.sort((a, b) => {
            const aMatch = a.code && a.code.toString().toLowerCase() === query ? 2 : 0;
            const bMatch = b.code && b.code.toString().toLowerCase() === query ? 2 : 0;
            return bMatch - aMatch;
        });

        result = result.filter(m =>
            (m.title && m.title.toLowerCase().includes(query)) ||
            (m.code && m.code.toString().toLowerCase().includes(query)) ||
            (m.genre && m.genre.toLowerCase().includes(query))
        );
    }

    // Sorting
    result.sort((a, b) => {
        if (currentSort === "latest") {
            const ya = a.year || 2024;
            const yb = b.year || 2024;
            if (yb !== ya) return yb - ya;
            return (b.code || "").localeCompare(a.code || "");
        } else if (currentSort === "downloads") {
            const da = a.downloads || 0;
            const db = b.downloads || 0;
            return db - da;
        } else if (currentSort === "rating") {
            const ra = a.rating || 0;
            const rb = b.rating || 0;
            return rb - ra;
        }
        return 0;
    });

    const groups = groupMovies(result);
    renderMovies(groups);
}

// Event Listeners for Filters & Search
genreFilters.addEventListener("click", (e) => {
    if (e.target.classList.contains("genre-btn")) {
        document.querySelectorAll(".genre-btn").forEach(btn => btn.classList.remove("active"));
        e.target.classList.add("active");
        currentGenre = e.target.getAttribute("data-genre");
        showFavoritesOnly = false;
        if (favoritesToggleBtn) favoritesToggleBtn.classList.remove("active");
        if (sectionHeading) sectionHeading.innerHTML = `<i class="fa-solid fa-fire text-accent"></i> ${currentGenre === "Barchasi" ? "Ommabop Kinolar va Seriallar" : currentGenre + " Kinolar"}`;
        filterAndRenderMovies();
    }
});

quickFilters.addEventListener("click", (e) => {
    if (e.target.classList.contains("quick-btn")) {
        document.querySelectorAll(".quick-btn").forEach(btn => btn.classList.remove("active"));
        e.target.classList.add("active");
        currentQuickFilter = e.target.getAttribute("data-filter");
        filterAndRenderMovies();
    }
});

sortSelect.addEventListener("change", (e) => {
    currentSort = e.target.value;
    filterAndRenderMovies();
});

let searchTimeout;
searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        fetchMoviesFromApi(searchQuery);
    }, 300);
});

favoritesToggleBtn.addEventListener("click", () => {
    showFavoritesOnly = !showFavoritesOnly;
    favoritesToggleBtn.classList.toggle("active", showFavoritesOnly);
    if (sectionHeading) {
        sectionHeading.innerHTML = showFavoritesOnly
            ? `<i class="fa-solid fa-bookmark text-accent"></i> Saqlangan Kinolar`
            : `<i class="fa-solid fa-fire text-accent"></i> Ommabop Kinolar va Seriallar`;
    }
    filterAndRenderMovies();
});

homeLogoBtn.addEventListener("click", (e) => {
    e.preventDefault();
    showFavoritesOnly = false;
    searchQuery = "";
    searchInput.value = "";
    currentGenre = "Barchasi";
    document.querySelectorAll(".genre-btn").forEach(btn => btn.classList.remove("active"));
    document.querySelector('.genre-btn[data-genre="Barchasi"]').classList.add("active");
    if (sectionHeading) sectionHeading.innerHTML = `<i class="fa-solid fa-fire text-accent"></i> Ommabop Kinolar va Seriallar`;
    if (favoritesToggleBtn) favoritesToggleBtn.classList.remove("active");
    fetchMoviesFromApi();
});

// ==========================================
// 8. MODAL OYNA VA MULTI-PART SWITCHER
// ==========================================
function openMovieModal(group, selectedPart) {
    let activePart = selectedPart || group.parts[0] || group;

    const updateModalContent = (part) => {
        const movieCode = part.code || "101";
        // Har doim bot Deep Link havolasi: https://t.me/Kino_portali_bot?start=KOD
        const downloadLink = `https://t.me/${BOT_USERNAME}?start=${movieCode}`;

        // Faol qism matni va dinamik yuklab olish tugma nomi
        const partLabel = cleanPartLabel(part.part, 1);
        const downloadBtnText = (group.parts && group.parts.length > 1 && partLabel)
            ? `${partLabel}ni Telegramda yuklab olish (@${BOT_USERNAME})`
            : `Telegramda yuklab olish (@${BOT_USERNAME})`;

        const fallbackPoster = "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500";
        const primaryPoster = part.code ? `https://kino-portal-backend.onrender.com/api/movies/${part.code}/image` : (part.imageUrl || fallbackPoster);
        const secondaryPoster = (part.imageUrl && part.imageUrl.trim() !== "") ? part.imageUrl : fallbackPoster;

        let mediaHtml = "";
        if (part.playerUrl && part.playerUrl.trim() !== "") {
            mediaHtml = `
                <div class="modal-player-wrap" style="aspect-ratio:16/9; background:#000;">
                    <iframe src="${part.playerUrl}" title="${group.title}" style="width:100%; height:100%; border:none;" allowfullscreen></iframe>
                </div>
            `;
        } else {
            // Modal ichida Telegram widget EMAS, faqat kinoning poster rasmi ko'rsatiladi!
            mediaHtml = `
                <div style="width:100%; max-height:380px; overflow:hidden; border-radius:var(--radius-md); background:#141418; display:flex; justify-content:center; align-items:center; margin-bottom:16px;">
                    <img src="${primaryPoster}" alt="${group.title}" style="width:100%; height:auto; max-height:380px; object-fit:contain;" onerror="if(this.dataset.triedSecondary === 'true') { this.src='${fallbackPoster}'; } else { this.dataset.triedSecondary = 'true'; this.src='${secondaryPoster}'; }">
                </div>
            `;
        }

        // Multi-part buttons html
        let multipartHtml = "";
        if (group.parts && group.parts.length > 1) {
            multipartHtml = `
                <div class="multipart-section">
                    <span class="multipart-label"><i class="fa-solid fa-list-ul"></i> Qismlar:</span>
                    <div class="multipart-grid">
                        ${group.parts.map((p, idx) => `
                            <button class="multipart-btn ${p.code === part.code ? 'active' : ''}" data-code="${p.code}">
                                ${cleanPartLabel(p.part, idx + 1)}
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        modalBody.innerHTML = `
            ${mediaHtml}
            <div class="modal-details">
                <div class="code-copy-row">
                    <h3>${group.title || "Nomsiz kino"}</h3>
                    <button class="copy-code-btn" id="copyCodeBtn" data-code="${movieCode}">
                        <i class="fa-solid fa-copy"></i> #${movieCode} nusxalash
                    </button>
                </div>
                ${multipartHtml}
                <div class="modal-tags">
                    <span class="modal-tag"><i class="fa-solid fa-film"></i> ${part.genre || "Kino"}</span>
                    ${partLabel ? `<span class="modal-tag" style="background-color: var(--telegram-blue); color: #fff;"><i class="fa-solid fa-puzzle-piece"></i> ${partLabel}</span>` : ''}
                    <span class="modal-tag"><i class="fa-solid fa-language"></i> ${part.language || "O'zbekcha"}</span>
                    <span class="modal-tag"><i class="fa-solid fa-globe"></i> ${part.country || "Xalqaro"}</span>
                    <span class="modal-tag"><i class="fa-solid fa-star" style="color:var(--accent-gold)"></i> ${part.rating || "8.5"}</span>
                </div>
                <p class="modal-desc">${part.description || group.description || "Tavsif mavjud emas."}</p>
                <div class="modal-actions">
                    <a href="${downloadLink}" target="_blank" rel="noopener noreferrer" class="btn-watch-tg" id="tgBotBtn">
                        <i class="fa-brands fa-telegram"></i> ${downloadBtnText}
                    </a>
                </div>
            </div>
        `;

        // Bind part switcher buttons
        const multipartBtns = modalBody.querySelectorAll(".multipart-btn");
        multipartBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const code = btn.getAttribute("data-code");
                const nextPart = group.parts.find(p => p.code === code);
                if (nextPart) {
                    updateModalContent(nextPart);
                }
            });
        });

        // Bind copy code button
        const copyBtn = document.getElementById("copyCodeBtn");
        if (copyBtn) {
            copyBtn.addEventListener("click", () => {
                const codeToCopy = copyBtn.getAttribute("data-code");
                copyToClipboard(codeToCopy, `#${codeToCopy} kodi nusxalandi!`);
            });
        }

        // Direct Link handler
        const tgBotBtn = document.getElementById("tgBotBtn");
        if (tgBotBtn) {
            tgBotBtn.addEventListener("click", () => {
                triggerAdsterraDirectLink();
            });
        }
    };

    updateModalContent(activePart);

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
// 9. REKLAMA BANNERINI AVTOMATIK ANIQLASH VA KO'RSATISH
// ==========================================
function observeAdBanner() {
    const adContainer = document.querySelector(".ad-container-top");
    const adPlaceholder = document.getElementById("adBannerTop");
    if (!adContainer || !adPlaceholder) return;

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

    const observer = new MutationObserver((mutations, obs) => {
        if (checkAndToggle()) {
            obs.disconnect();
        }
    });

    observer.observe(adPlaceholder, { childList: true, subtree: true });

    setTimeout(() => {
        if (!checkAndToggle()) {
            adContainer.style.display = "none";
        }
    }, 3000);
}

// ==========================================
// 10. ISHGA TUSHIRISH VA POLLING (30 SONIYA)
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 600,
            easing: 'ease-out-cubic',
            once: true,
            offset: 40
        });
    }

    updateFavCount();
    fetchMoviesFromApi();
    observeAdBanner();

    // Har 30 soniyada fonda avtomatik yangilash (polling)
    setInterval(() => {
        fetchMoviesFromApi(searchQuery, true);
    }, 30000);
});
