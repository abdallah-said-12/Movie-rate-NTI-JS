
const API_KEY = "9a45e63fefce745fa16aaed3d1eac752"
const BASE_URL = "https://api.themoviedb.org/3"
const IMG_URL = "https://image.tmdb.org/t/p/w500"
const FALLBACK_POSTER = "../../images/Afterglow group pick poster.jpg"

let currentGenre = 0
let currentQuery = ""
let currentPage = 1
let totalPages = 1
let searchTimer = null
let lastRequest = 0

let moviesRow = document.getElementById("moviesRow")
let stateBox = document.getElementById("stateBox")
let resultLine = document.getElementById("resultLine")
let moreWrap = document.getElementById("moreWrap")
let searchInput = document.getElementById("searchInput")
let genrePills = document.querySelectorAll(".genre-pill")

function cleanText(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")
}

function buildUrl(page) {
    if (currentQuery != "") {
        return `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(currentQuery)}&include_adult=false&page=${page}`
    }

    let url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&sort_by=popularity.desc&include_adult=false&page=${page}`

    if (currentGenre != 0) {
        url = url + `&with_genres=${currentGenre}`
    }

    return url
}

function filterByGenre(list) {
    if (currentGenre == 0) {
        return list
    }

    return list.filter(function (movie) {
        return movie.genre_ids.includes(currentGenre)
    })
}

function movieCard(movie) {
    let title = cleanText(movie.title)
    let year = movie.release_date ? movie.release_date.slice(0, 4) : "—"
    let rate = movie.vote_average ? `★ ${movie.vote_average.toFixed(1)}` : "New"
    let poster = movie.poster_path ? IMG_URL + movie.poster_path : FALLBACK_POSTER

    return `
        <div class="col-6 col-md-4 col-lg-3">
            <a class="poster-card" href="../movie/movie.html?id=${movie.id}">
                <img src="${poster}" alt="${title}" loading="lazy" />
                <span class="poster-rate">${rate}</span>
                <h4 class="poster-name">${title.toUpperCase()}</h4>
            </a>
            <div class="card-info">
                <div class="card-title text-truncate">${title}</div>
                <div class="card-meta">${rate} &nbsp; ${year}</div>
            </div>
        </div>
    `
}

function showLoading() {
    moviesRow.innerHTML = ""
    resultLine.textContent = ""
    moreWrap.style.display = "none"
    stateBox.innerHTML = `
        <div class="state-box">
            <div class="loader"></div>
            <p class="state-text">Loading movies...</p>
        </div>
    `
}

function showEmpty() {
    resultLine.textContent = ""
    moreWrap.style.display = "none"
    stateBox.innerHTML = `
        <div class="state-box">
            <div class="state-icon">🎬</div>
            <p class="state-title">No movies found</p>
            <p class="state-text">Try another name or pick a different genre.</p>
        </div>
    `
}

function showError() {
    resultLine.textContent = ""
    moreWrap.style.display = "none"
    stateBox.innerHTML = `
        <div class="state-box">
            <div class="state-icon">⚠️</div>
            <p class="state-title">Could not load movies</p>
            <p class="state-text">Check your internet connection and try again.</p>
        </div>
    `
}

function updateResultLine() {
    let count = moviesRow.children.length
    let genreName = document.querySelector(".genre-pill.active").textContent
    let text = `${count} films`

    if (currentQuery != "") {
        text = `${count} films for "${currentQuery}"`
    }

    if (currentGenre != 0) {
        text = text + ` · ${genreName}`
    }

    resultLine.textContent = text
}

async function loadMovies(append) {
    if (append == true) {
        currentPage = currentPage + 1
    } else {
        currentPage = 1
        showLoading()
    }

    lastRequest = lastRequest + 1
    let myRequest = lastRequest

    try {
        let res = await fetch(buildUrl(currentPage))

        if (!res.ok) {
            throw new Error("Failed to fetch movies")
        }

        let data = await res.json()

        if (myRequest != lastRequest) {
            return
        }

        totalPages = data.total_pages || 1

        let list = filterByGenre(data.results || [])
        list = list.filter(function (movie) {
            return movie.poster_path
        })

        if (list.length == 0 && append != true) {
            showEmpty()
            return
        }

        stateBox.innerHTML = ""

        let cards = list.map(movieCard).join("")

        if (append == true) {
            moviesRow.innerHTML = moviesRow.innerHTML + cards
        } else {
            moviesRow.innerHTML = cards
        }

        updateResultLine()

        if (currentPage < totalPages) {
            moreWrap.style.display = "block"
        } else {
            moreWrap.style.display = "none"
        }
    } catch (error) {
        console.error(error)
        showError()
    }
}

searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer)

    searchTimer = setTimeout(function () {
        currentQuery = searchInput.value.trim()
        loadMovies(false)
    }, 400)
})

genrePills.forEach(function (pill) {
    pill.addEventListener("click", function () {
        genrePills.forEach(function (item) {
            item.classList.remove("active")
        })

        pill.classList.add("active")
        currentGenre = Number(pill.dataset.genre)
        loadMovies(false)
    })
})

document.getElementById("moreBtn").addEventListener("click", function () {
    loadMovies(true)
})

loadMovies(false)
