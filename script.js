const API_KEY = "9a45e63fefce745fa16aaed3d1eac752";
const IMG_URL = "https://image.tmdb.org/t/p/w500";
const HERO_IMG_URL = "https://image.tmdb.org/t/p/w1280";

let currentMood = "Happy";
let currentGenreId = 35;
let moviesList = [];

function showCards(list) {
  moviesList = list.slice(0, 4);
  const row = document.getElementById("cardsRow");
  row.innerHTML = "";

  moviesList.forEach((movie, i) => {
    const year = movie.release_date ? movie.release_date.slice(0, 4) : "2026";
    const rate = movie.vote_average ? movie.vote_average.toFixed(1) : "8.0";
    const match = Math.min(99, Math.round((movie.vote_average || 7.5) * 10));
    const poster = movie.poster_path
      ? IMG_URL + movie.poster_path
      : "./img/Afterglow group pick poster.jpg";
    const safeTitle = movie.title.replace(/"/g, "&quot;");

    row.innerHTML += `
      <div class="col-6 col-lg-3">
        <div class="poster-card mb-2" onclick="playMovie(${i})">
          <img src="${poster}" alt="${safeTitle}" />
          <span class="match-pill">${match}% match</span>
          <span class="play-badge">▶</span>
          <h4 class="poster-big-title">${movie.title.toUpperCase()}</h4>
        </div>
        <div class="fw-semibold small text-light text-truncate">${movie.title}</div>
        <div class="text-secondary" style="font-size: 12px;">★ ${rate} &nbsp; ${year}</div>
        <div class="text-secondary" style="font-size: 12px;">${currentMood}</div>
      </div>
    `;
  });
}

async function playMovie(i) {
  const movie = moviesList[i];
  if (!movie) return;

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "2026";
  const rate = movie.vote_average ? movie.vote_average.toFixed(1) : "8.0";

  document.getElementById("mTitle").textContent = movie.title;
  document.getElementById("mMeta").textContent = `★ ${rate} · ${year}`;
  document.getElementById("mOverview").textContent = movie.overview || "No description available.";
  document.getElementById("ytFallbackBtn").href =
    `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + " " + year + " official trailer")}`;

  const frame = document.getElementById("trailerFrame");
  frame.src = "";
  frame.style.display = "none";

  try {
    const res = await fetch(`https://api.themoviedb.org/3/movie/${movie.id}/videos?api_key=${API_KEY}`);
    const data = await res.json();
    const results = data.results || [];

    const video =
      results.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
      results.find((v) => v.site === "YouTube");

    if (video) {
      frame.style.display = "block";
      frame.src = `https://www.youtube.com/embed/${video.key}?autoplay=1`;
    }
  } catch (error) {
    console.error("Trailer fetch error:", error);
  }

  new bootstrap.Modal(document.getElementById("trailerModal")).show();
}

async function fetchRealMovies() {
  const sub = document.getElementById("gridSubtitle");
  sub.textContent = "Loading movies...";

  try {
    const url = `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&sort_by=popularity.desc&with_genres=${currentGenreId}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch movies");

    const data = await res.json();
    const list = (data.results || []).filter((m) => m.poster_path);

    showCards(list);

    if (list[0]) {
      document.getElementById("spotTitle").textContent = list[0].title;
      document.getElementById("spotSub").textContent =
        `${list[0].release_date ? list[0].release_date.slice(0, 4) : "2026"} · ${currentMood} · ★ ${list[0].vote_average ? list[0].vote_average.toFixed(1) : "8.0"}`;

      if (list[0].backdrop_path) {
        document.getElementById("heroImage").src = HERO_IMG_URL + list[0].backdrop_path;
      }
    }

    sub.textContent = `Click any film to watch its trailer (${currentMood}).`;
  } catch (error) {
    console.error(error);
    sub.textContent = "تعذر تحميل الأفلام حالياً.";
  }
}

function selectMood(btn, mood, genreId) {
  document.querySelectorAll("#moodsWrap .mood-pill").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentMood = mood;
  currentGenreId = genreId;
  fetchRealMovies();
}

document.getElementById("trailerModal").addEventListener("hidden.bs.modal", () => {
  document.getElementById("trailerFrame").src = "";
});

const currentUser = localStorage.getItem("currentUser");

if (currentUser) {
  fetchRealMovies();
} else {
  document.getElementById("cardsRow").innerHTML = `
    <div class="col-12 text-center py-5">
      <p class="text-light fs-5">لازم تسجل دخول الأول عشان تشوف الأفلام.</p>
      <a href="login.html" class="btn btn-danger px-4">تسجيل الدخول</a>
    </div>
  `;
  document.getElementById("gridSubtitle").textContent = "";
}