import { getCurrentUser, removeCurrentUser } from "./storage.js";
const API_KEY = '4c0c3ba876fcb43aa5bbcf4a36a00b4d';
const BASE = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p';
const movieId = new URLSearchParams(location.search).get('id');
const trailerModal = document.getElementById('trailerModal');
const trailerFrame = document.getElementById('trailerFrame');
const trailerTitle = document.getElementById('trailerTitle');
const trailerInfo = document.getElementById('trailerInfo');
const movieTitle = document.getElementById('movieTitle');
const movieDetails = document.getElementById('movieDetails');
const genres = document.getElementById('genres');
const tagline = document.getElementById('tagline');
const overview = document.getElementById('overview');
const director = document.getElementById('director');
const cast = document.getElementById('cast');
const score = document.getElementById('score');
const avgStars = document.getElementById('avgStars');
const ratingCount = document.getElementById('ratingCount');
const communityQuote = document.getElementById('communityQuote');

trailerModal.addEventListener('shown.bs.modal', () => {
    trailerFrame.src = trailerFrame.dataset.src;
});
trailerModal.addEventListener('hide.bs.modal', () => {
    trailerFrame.removeAttribute('src');
});

const spoilerSwitch = document.getElementById('spoilerSwitch');
const revealBtn = document.getElementById('revealBtn');

function showSpoiler(show) {
    document.getElementById('spoilerWarning').classList.toggle('d-none', show);
    document.getElementById('spoilerText').classList.toggle('d-none', !show);
}


revealBtn.addEventListener('click', () => showSpoiler(true));
spoilerSwitch.addEventListener('change', () => showSpoiler(!spoilerSwitch.checked));

// const $ = (id) => document.getElementById(id);
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

async function loadMovie(id) {
    try {
        const [detailsRes, videosRes, creditsRes, reviewsRes, datesRes] = await Promise.all([
            fetch(`${BASE}/movie/${id}?api_key=${API_KEY}&language=en-US`),
            fetch(`${BASE}/movie/${id}/videos?api_key=${API_KEY}&language=en-US`),
            fetch(`${BASE}/movie/${id}/credits?api_key=${API_KEY}&language=en-US`),
            fetch(`${BASE}/movie/${id}/reviews?api_key=${API_KEY}&language=en-US`),
            fetch(`${BASE}/movie/${id}/release_dates?api_key=${API_KEY}`),
        ]);

        if (!detailsRes.ok) throw new Error(`HTTP ${detailsRes.status}`);

        const details = await detailsRes.json();
        const videos = await videosRes.json();
        const credits = await creditsRes.json();
        const reviews = await reviewsRes.json();
        const releaseDates = await datesRes.json();

        renderMovie({ ...details, videos, credits, reviews, release_dates: releaseDates });
    } catch (err) {
        console.error(err);
        movieTitle.textContent = 'Could not load this movie';
    }
}

function renderMovie(movie) {
    // console.log(movie);
    document.title = `${movie.title} · Cinemood`;
    movieTitle.textContent = movie.title;

    const year = movie.release_date?.slice(0, 4);
    const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : '';
    const cert = movie.release_dates?.results.find((r) => r.iso_3166_1 === 'US')?.release_dates.find((d) => d.certification)?.certification;
    movieDetails.textContent = [year, cert, runtime].filter(Boolean).join(' · ');

    genres.replaceChildren(
        ...movie.genres.map((g) => {
            const s = document.createElement('span');
            s.className = 'genre';
            s.textContent = g.name;
            return s;
        })
    );

    tagline.textContent = movie.tagline || '';
    overview.textContent = movie.overview;

    const directorData = movie.credits.crew.find((p) => p.job === 'Director');
    director.textContent = `Director\u00A0\u00A0${directorData ? directorData.name : '—'}`;
    cast.textContent = 'Starring\u00A0\u00A0' + movie.credits.cast.slice(0, 3).map((p) => p.name).join(', ');

    const avg5 = movie.vote_average / 2;
    score.textContent = avg5.toFixed(1);
    avgStars.textContent = stars(Math.round(avg5));
    ratingCount.textContent =
        'from ' + new Intl.NumberFormat('en', { notation: 'compact' }).format(movie.vote_count) + ' ratings';
    communityQuote.textContent = movie.tagline ? `“${movie.tagline}”` : '';

    if (movie.backdrop_path) {
        document.querySelector('.hero').style.setProperty('--poster', `url(${IMG}/w1280${movie.backdrop_path})`);
    }

    const trailer =
        movie.videos.results.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
        movie.videos.results.find((v) => v.site === 'YouTube' && v.type === 'Trailer');
    if (trailer) {
        trailerFrame.dataset.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`;
        trailerFrame.title = `${movie.title} trailer`;
        trailerTitle.textContent = `${movie.title} · Official trailer`;
        trailerInfo.textContent = 'Official trailer';
    } else {
        document.querySelector('.play-btn').disabled = true;
        trailerInfo.textContent = 'No trailer available';
    }

    renderReviews(movie.reviews.results);
}

function renderReviews(reviews) {
    const short = (t) => (t.length > 180 ? t.slice(0, 180).trim() + '…' : t);

    const formatDate = (d) =>
        new Date(d).toLocaleDateString('en', {
            year: 'numeric', month: 'short', day: 'numeric',
        });

    const [a, b] = reviews;

    if (a) {
        const rating = a.author_details?.rating;
        document.getElementById('r1Name').textContent = a.author;
        document.getElementById('r1Stars').textContent = rating ? stars(Math.round(rating / 2)) : '';
        document.getElementById('r1Meta').textContent = formatDate(a.created_at);
        document.getElementById('r1Title').textContent = '';
        document.getElementById('r1Text').textContent = short(a.content);
    }

    if (b) {
        const rating = b.author_details?.rating;
        document.getElementById('r2Name').textContent = b.author;
        document.getElementById('r2Stars').textContent = rating ? stars(Math.round(rating / 2)) : '';
        document.getElementById('r2Meta').textContent = formatDate(b.created_at);
        document.getElementById('spoilerText').textContent = short(b.content);
    }
}

const currentUser = getCurrentUser();
const userName = document.getElementById('userName');
const userAvatar = document.getElementById('userAvatar');
const logoutBtn = document.getElementById('logoutBtn');
const loginLink = document.getElementById('loginLink');

if (currentUser) {
    // مسجّل دخول: الاسم وصورته
    userName.textContent = currentUser.name;
    userAvatar.alt = currentUser.name;
    if (currentUser.avatar) userAvatar.src = currentUser.avatar;

    loginLink.classList.add('d-none');

    logoutBtn.addEventListener('click', () => {
        removeCurrentUser();
        location.reload();
    });
} else {
    userAvatar.alt = 'Guest';
    userName.classList.add('d-none');
    logoutBtn.classList.add('d-none');
}
