import { getUsers, saveUsers, getCurrentUser, saveCurrentUser } from "../storage.js"

const API_KEY = "9a45e63fefce745fa16aaed3d1eac752"
const BASE_URL = "https://api.themoviedb.org/3"
const IMG_URL = "https://image.tmdb.org/t/p/w500"
const FALLBACK_POSTER = "../../images/Afterglow group pick poster.jpg"

let movieId = new URLSearchParams(location.search).get("id")

let movie = null
let currentUser = getCurrentUser()
let users = getUsers()
let user = null
let myRating = 0

if (currentUser) {
    user = users.find(item => item.email.toLowerCase() == currentUser.email.toLowerCase())
}

let stateLine = document.getElementById("stateLine")
let movieHead = document.getElementById("movieHead")
let poster = document.getElementById("poster")
let movieTitle = document.getElementById("movieTitle")
let movieMeta = document.getElementById("movieMeta")
let genres = document.getElementById("genres")
let overview = document.getElementById("overview")
let directorLine = document.getElementById("directorLine")
let producerLine = document.getElementById("producerLine")
let castLine = document.getElementById("castLine")
let ratePanel = document.getElementById("ratePanel")
let signInPanel = document.getElementById("signInPanel")
let starsBox = document.getElementById("stars")
let starButtons = document.querySelectorAll(".star")
let rateHint = document.getElementById("rateHint")
let watchedBtn = document.getElementById("watchedBtn")
let reviewInput = document.getElementById("reviewInput")
let reviewError = document.getElementById("reviewError")
let reviewBtn = document.getElementById("reviewBtn")
let reviewsList = document.getElementById("reviewsList")
let trailerBtn = document.getElementById("trailerBtn")
let trailerBox = document.getElementById("trailerBox")
let trailerClose = document.getElementById("trailerClose")
let trailerFrame = document.getElementById("trailerFrame")
let trailerId = ""

function cleanText(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")
}

function today() {
    let now = new Date()
    let day = String(now.getDate()).padStart(2, "0")
    let month = String(now.getMonth() + 1).padStart(2, "0")
    return day + "/" + month + "/" + now.getFullYear()
}

async function getMovie() {
    if (!movieId) {
        stateLine.textContent = "No movie selected. Go back to Discover and pick one."
        return
    }

    stateLine.textContent = "Loading movie..."

    try {
        let res = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&append_to_response=credits,videos`)

        if (!res.ok) {
            throw new Error("HTTP " + res.status)
        }

        movie = await res.json()
        stateLine.textContent = ""
        showMovie()
    } catch (err) {
        console.log(err)
        stateLine.textContent = "Could not load this movie. Please try again later."
    }
}

function showMovie() {
    document.title = movie.title + " | cinemood"

    poster.src = movie.poster_path ? IMG_URL + movie.poster_path : FALLBACK_POSTER
    poster.alt = movie.title

    movieTitle.textContent = movie.title

    let year = movie.release_date ? movie.release_date.slice(0, 4) : "—"
    let runtime = movie.runtime ? Math.floor(movie.runtime / 60) + "h " + movie.runtime % 60 + "m" : "—"
    movieMeta.textContent = year + " • " + runtime + " • ★ " + movie.vote_average.toFixed(1) + " (" + movie.vote_count + " votes)"

    genres.innerHTML = ""
    movie.genres.forEach(function (genre) {
        genres.innerHTML += `<span class="genre">${genre.name}</span>`
    })

    overview.textContent = movie.overview || "No description available."

    let directorMember = movie.credits.crew.find(member => member.job == "Director")
    let producerMember = movie.credits.crew.find(member => member.job == "Producer")

    directorLine.textContent = "Director: " + (directorMember ? directorMember.name : "Unknown")
    producerLine.textContent = "Producer: " + (producerMember ? producerMember.name : "Unknown")

    let castNames = movie.credits.cast.slice(0, 6).map(actor => actor.name)
    castLine.textContent = "Cast: " + (castNames.length ? castNames.join(", ") : "Unknown")

    let trailer = movie.videos ? movie.videos.results.find(video => video.site == "YouTube" && video.type == "Trailer") : null

    if (trailer) {
        trailerId = trailer.key
        trailerBtn.classList.remove("d-none")
    }

    movieHead.classList.remove("d-none")

    if (user) {
        showRatePanel()
    } else {
        signInPanel.classList.remove("d-none")
    }

    showReviews()
}

function paintStars(count) {
    starButtons.forEach(function (star, index) {
        if (index < count) {
            star.classList.add("on")
        } else {
            star.classList.remove("on")
        }
    })
}

function showRatePanel() {
    ratePanel.classList.remove("d-none")

    let oldRating = (user.rated || []).find(item => item.movieId == movie.id)

    if (oldRating) {
        myRating = oldRating.rating
        rateHint.textContent = "You rated this film " + myRating + " of 5."
    }

    paintStars(myRating)
    paintWatched()
}

function saveUser() {
    saveUsers(users)

    currentUser.rated = user.rated || []
    currentUser.reviews = user.reviews || []
    currentUser.watched = user.watched || []

    saveCurrentUser(currentUser)
}

function saveRating() {
    let rated = user.rated || []
    let oldRating = rated.find(item => item.movieId == movie.id)

    if (oldRating) {
        oldRating.rating = myRating
    } else {
        rated.push({ movieId: movie.id, rating: myRating })
    }

    user.rated = rated
    saveUser()

    rateHint.textContent = "You rated this film " + myRating + " of 5."
}

starButtons.forEach(function (star) {
    let value = Number(star.dataset.value)

    star.addEventListener("mouseenter", function () {
        paintStars(value)
    })

    star.addEventListener("click", function () {
        if (!user) return

        myRating = value
        paintStars(myRating)
        saveRating()
    })
})

starsBox.addEventListener("mouseleave", function () {
    paintStars(myRating)
})

function isWatched() {
    return (user.watched || []).includes(movie.id)
}

function paintWatched() {
    if (isWatched()) {
        watchedBtn.textContent = "✓ Watched"
        watchedBtn.classList.add("on")
    } else {
        watchedBtn.textContent = "☆ Mark as watched"
        watchedBtn.classList.remove("on")
    }
}

watchedBtn.addEventListener("click", function () {
    let watched = user.watched || []

    if (isWatched()) {
        user.watched = watched.filter(id => id != movie.id)
    } else {
        user.watched = watched.concat(movie.id)
    }

    saveUser()
    paintWatched()
})

reviewBtn.addEventListener("click", function () {
    let text = reviewInput.value.trim()
    reviewError.textContent = ""

    if (text == "") {
        reviewError.textContent = "Please write something first."
        return
    }

    let reviews = user.reviews || []
    let oldReview = reviews.find(item => item.movieId == movie.id)

    if (oldReview) {
        oldReview.text = text
        oldReview.rating = myRating
        oldReview.date = today()
    } else {
        reviews.push({
            movieId: movie.id,
            movieTitle: movie.title,
            rating: myRating,
            text: text,
            date: today()
        })
    }

    user.reviews = reviews
    saveUser()

    reviewInput.value = ""
    showReviews()
})

function showReviews() {
    reviewsList.innerHTML = ""
    let movieReviews = []

    users.forEach(function (item) {
        let reviews = item.reviews || []

        reviews.forEach(function (review) {
            if (review.movieId == movie.id) {
                movieReviews.push({ name: item.name, review: review })
            }
        })
    })

    if (movieReviews.length == 0) {
        reviewsList.innerHTML = `<p class="reviews-empty">No reviews yet. Be the first one to write about it.</p>`
        return
    }

    movieReviews.forEach(function (item) {
        let stars = ""

        if (item.review.rating > 0) {
            stars = "★".repeat(item.review.rating) + "☆".repeat(5 - item.review.rating)
        }

        reviewsList.innerHTML += `
            <article class="review-card">
                <div class="review-head">
                    <b>${cleanText(item.name)}</b>
                    <span class="review-stars">${stars}</span>
                </div>
                <p class="review-text">${cleanText(item.review.text)}</p>
                <small class="review-date">${item.review.date}</small>
            </article>
        `
    })
}

trailerBtn.addEventListener("click", function () {
    trailerFrame.src = "https://www.youtube.com/embed/" + trailerId + "?autoplay=1"
    trailerBox.classList.remove("d-none")
})

trailerClose.addEventListener("click", function () {
    trailerFrame.src = ""
    trailerBox.classList.add("d-none")
})

trailerBox.addEventListener("click", function (event) {
    if (event.target == trailerBox) {
        trailerFrame.src = ""
        trailerBox.classList.add("d-none")
    }
})

getMovie()
