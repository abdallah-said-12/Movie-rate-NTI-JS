const API_KEY = '364ec6a84d9b4aa951803ba61c2a8391';
const Youtube_API_KEY = 'AIzaSyCj9-Npl0kKmzZtwpWChiFT13cSbbXnMBc';
const BASE = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p';

let movieId = new URLSearchParams(location.search).get('id');

let movieTitle = document.getElementById("movieTitle");
let hero = document.getElementById("hero");
let movieDetails = document.getElementById("movieDetails");
let overview = document.getElementById("overview");
let genres = document.getElementById("genres");
let tagline = document.getElementById("tagline");
let director = document.getElementById("director");
let cast = document.getElementById("cast");
let score = document.getElementById("score");
let avgStars = document.getElementById("avgStars");
let communityQuote = document.getElementById("communityQuote");
let ratingCount = document.getElementById("ratingCount");
let r1Name = document.getElementById("r1Name");
let r1Stars = document.getElementById("r1Stars");
let r1Text = document.getElementById("r1Text");
let r1Meta = document.getElementById("r1Meta");
let r2Name = document.getElementById("r2Name");
let r2Stars = document.getElementById("r2Stars");
let r2Text = document.getElementById("r2Text");
let r2Meta = document.getElementById("r2Meta");
let trailerFrame = document.getElementById("trailerFrame");
let trailerInfo = document.getElementById("trailerInfo");
let trailerModal = document.getElementById("trailerModal");
let trailerModalLabel = document.getElementById("trailerModalLabel");
let spoilerSwitch = document.getElementById("spoilerSwitch");
let spoilerWarning = document.getElementById("spoilerWarning");

async function getMovieDetails(id) {
    try {

        const res = await fetch(
            `${BASE}/movie/${id}?api_key=${API_KEY}&append_to_response=videos,credits,release_dates,reviews`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        renderMoviePage(await res.json());
    } catch (err) {
        console.log(err);
        movieTitle.textContent = "Error fetching movie details";
    }
}
function renderMoviePage(movie) {
    document.title = `${movie.title} · cinemood`;
    movieTitle.textContent = movie.title;
    trailerModalLabel.textContent = `${movie.title} - Trailer`;
    tagline.textContent = movie.tagline;
    overview.textContent = movie.overview;
    let year = movie.release_date.split('-')[0];
    let length = `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`;
    let certification = movie.release_dates.results.find((country) => country.iso_3166_1 === "US").release_dates[0].certification;
    movieDetails.textContent = `${year} • ${certification} • ${length} `;
    let genreList = movie.genres.map((genre) => genre.name);
    genres.innerHTML = genreList.map((genre) => `<span class="genre">${genre}</span>`).join('');
    let directorname = movie.credits.crew.find((member) => member.job === "Director").name;
    director.textContent = `Director: ${directorname}`;
    let castList = movie.credits.cast.slice(0, 5).map((actor) => actor.name);
    cast.textContent = `Cast: ${castList.join(', ')}`;
    let rating = movie.vote_average.toFixed(1);
    score.textContent = rating;
    const filled = Math.round(movie.vote_average / 2);
    avgStars.textContent = '★'.repeat(filled) + '☆'.repeat(5 - filled);
    ratingCount.textContent = `(${movie.vote_count} ratings)`;
    function getReview(rating) {
        if (rating >= 8) return 'Loved by almost everyone who watched it.';
        if (rating >= 7) return 'Well liked, a safe pick for movie night.';
        if (rating >= 6) return 'Mixed feelings, but worth a try.';
        if (rating > 0) return 'Divisive. Not everyone enjoyed this one.';
        return 'Not enough ratings yet.';
    }
    communityQuote.textContent = getReview(movie.vote_average);

    if (movie.backdrop_path) {
        hero.style.setProperty('--poster', `url(${IMG}/w1280${movie.backdrop_path})`);
    }

    getReviewDetails(movie.reviews.results);
    let trailer = movie.videos.results.find((video) => video.type === "Trailer" && video.site === "YouTube");
    if (trailer) {
        getTrailerDuration(trailer.key).then((duration) => {
            if (duration) trailerInfo.textContent = `Trailer · ${duration}`;
        });
    }
    trailerModal.addEventListener('show.bs.modal', () => {
        if (trailer) {
            trailerFrame.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1`;
        }
    });
    trailerModal.addEventListener('hidden.bs.modal', () => {
        if (trailer) {
            trailerFrame.src = '';
        }
    });

}
function getReviewDetails(review) {
    let [review1, review2] = review;
    if (review1) {
        r1Name.textContent = review1.author;
        r1Stars.textContent = '★'.repeat(Math.round(review1.author_details.rating / 2)) + '☆'.repeat(5 - Math.round(review1.author_details.rating / 2));
        r1Text.textContent = review1.content.slice(0,500).trim()+'...';
        r1Meta.textContent = `${review1.author_details.rating}/10 • ${review1.created_at.slice(0, 10)}`;
    }
    if (review2) {
        r2Name.textContent = review2.author;
        r2Stars.textContent = '★'.repeat(Math.round(review2.author_details.rating / 2)) + '☆'.repeat(5 - Math.round(review2.author_details.rating / 2));
        r2Text.textContent = review2.content.slice(0,500).trim()+'...';
        r2Meta.textContent = `${review2.author_details.rating}/10 • ${review2.created_at.slice(0, 10)}`;
    }
}
function toggleSpoiler() {
    let spoiler = spoilerSwitch.checked;
    spoilerWarning.classList.toggle('d-none', !spoiler);
    r2Text.classList.toggle('d-none', spoiler);
}
document.getElementById('revealBtn').addEventListener('click', () => {
    spoilerSwitch.checked = false;
    toggleSpoiler();
});
spoilerSwitch.addEventListener('change', toggleSpoiler);


async function getTrailerDuration(videoId) {
    try {
        const res = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoId}&key=${Youtube_API_KEY}`
        );
        if (!res.ok) return '';
        const data = await res.json();
        const iso = data.items?.[0]?.contentDetails.duration; // "PT2M34S"
        if (!iso) return '';
        const [, h = 0, m = 0, s = 0] =
            iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || [];
        const mins = Number(h) * 60 + Number(m);
        return `${mins}:${String(s).padStart(2, '0')}`;
    } catch (err) {
        console.log(err);
        return '';
    }
}


getMovieDetails(movieId);