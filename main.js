const API_KEY = "9a45e63fefce745fa16aaed3d1eac752";
const IMG_URL = "https://image.tmdb.org/t/p/w780";

const genreIds = {
  "Sci-Fi": 878,
  Adventure: 12,
  Comedy: 35,
  Drama: 18,
  Thriller: 53,
  Fantasy: 14,
};

let crew = [];
let activePersonIndex = -1;
let movies = [];
let idx = 0;

function addPerson() {
  const input = document.getElementById("personName");
  const name = input.value.trim();
  if (!name) return;

  crew.push({ name, genres: [] });
  activePersonIndex = crew.length - 1;
  input.value = "";
  renderCrew();
}

function selectPerson(i) {
  activePersonIndex = i;
  renderCrew();
}

function removePerson(i) {
  crew.splice(i, 1);
  activePersonIndex = crew.length > 0 ? 0 : -1;
  renderCrew();
}

function renderCrew() {
  const box = document.getElementById("crewList");
  const turnText = document.getElementById("currentTurnText");
  box.innerHTML = "";

  if (crew.length === 0) {
    turnText.textContent = "Add a person first to pick genres";
    updateGenreButtons([]);
    return;
  }

  crew.forEach((person, i) => {
    const active = i === activePersonIndex;
    const text = person.genres.length > 0 ? person.genres.join(", ") : "No genres yet";
    const borderColor = active ? "#f5b942" : "#262b3d";

    box.innerHTML += `
      <div onclick="selectPerson(${i})" class="d-flex justify-content-between align-items-center p-2 mb-2 rounded" style="cursor:pointer; background:#0d0f17; border: 1px solid ${borderColor};">
        <div>
          <strong class="small">${person.name}</strong>
          <div class="text-secondary" style="font-size:11px;">${text}</div>
        </div>
        <button class="btn btn-sm text-secondary" onclick="event.stopPropagation(); removePerson(${i})">✕</button>
      </div>
    `;
  });

  turnText.textContent = `Picking genres for: ${crew[activePersonIndex].name}`;
  updateGenreButtons(crew[activePersonIndex].genres);
}

function toggleGenre(btn, genre) {
  if (activePersonIndex === -1) return;

  const list = crew[activePersonIndex].genres;
  const pos = list.indexOf(genre);

  if (pos === -1) list.push(genre);
  else list.splice(pos, 1);

  renderCrew();
}

function updateGenreButtons(selected) {
  document.querySelectorAll("#genreButtons .genre-btn").forEach((btn) => {
    btn.classList.toggle("active", selected.includes(btn.textContent.trim()));
  });
}

async function findBestMovie(nextOne = false) {
  if (nextOne && movies.length > 1) {
    idx = (idx + 1) % movies.length;
    showMovie(movies[idx]);
    return;
  }

  const picked = [];
  crew.forEach((p) => {
    p.genres.forEach((g) => {
      if (!picked.includes(g)) picked.push(g);
    });
  });

  const ids = picked.length > 0 ? picked.map((g) => genreIds[g]).join("|") : "878,12";

  try {
    const url = `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&sort_by=popularity.desc&with_genres=${ids}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch movies");

    const data = await res.json();
    movies = (data.results || []).filter((m) => m.backdrop_path || m.poster_path);

    idx = 0;
    if (movies.length > 0) showMovie(movies[0]);
  } catch (error) {
    console.error(error);
  }
}

function showMovie(movie) {
  const match = Math.min(99, Math.max(78, Math.round((movie.vote_average || 8) * 10)));
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "2026";
  const rate = movie.vote_average ? movie.vote_average.toFixed(1) : "8.0";

  document.getElementById("movieImg").src = IMG_URL + (movie.backdrop_path || movie.poster_path);
  document.getElementById("matchScore").textContent = `${match}% group match`;
  document.getElementById("movieTitle").textContent = movie.title.toUpperCase();
  document.getElementById("movieGenres").textContent = `${movie.title} • ${year} • ★ ${rate}`;
  document.getElementById("movieDesc").textContent = movie.overview || "A great movie pick for the whole crew.";
}

function watchMovie() {
  const title = movies[idx] ? movies[idx].title : "Afterglow";
  window.open(
    `https://www.youtube.com/results?search_query=${encodeURIComponent(title + " official trailer")}`,
    "_blank"
  );
}

function copyInviteLink() {
  navigator.clipboard.writeText(window.location.href);
  alert("Invite link copied!");
}