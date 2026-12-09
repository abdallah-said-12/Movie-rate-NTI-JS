import { getUsers, saveUsers, getCurrentUser, saveCurrentUser, removeCurrentUser } from '../storage.js'

let currentUser = getCurrentUser()
let users = getUsers()
let user = null

if (currentUser) {
    user = users.find(u => u.email.toLowerCase() == currentUser.email.toLowerCase())
}

let defaultBio = document.getElementById('profileBio').textContent

function cleanText(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function showProfile() {
    let profileName = document.getElementById('profileName')
    let profileBio = document.getElementById('profileBio')
    let profileAvatar = document.getElementById('profileAvatar')
    let profileAvatarEmpty = document.getElementById('profileAvatarEmpty')
    let profileSince = document.getElementById('profileSince')
    let statWatched = document.getElementById('statWatched')
    let statRated = document.getElementById('statRated')
    let statWatchlist = document.getElementById('statWatchlist')

    let firstName = user.name.split(' ')[0]

    profileName.textContent = 'Hey, ' + firstName + '.'

    if (user.bio) {
        profileBio.textContent = user.bio
    } else {
        profileBio.textContent = defaultBio
    }

    if (user.avatar) {
        profileAvatar.src = user.avatar
        profileAvatar.hidden = false
        profileAvatarEmpty.style.display = 'none'
    } else {
        profileAvatar.hidden = true
        profileAvatarEmpty.style.display = 'flex'
    }

    if (user.joinedAt) {
        profileSince.textContent = new Date(user.joinedAt).getFullYear()
    }

    statWatched.textContent = user.watched ? user.watched.length : 0
    statRated.textContent = user.rated ? user.rated.length : 0
    statWatchlist.textContent = user.watchlist ? user.watchlist.length : 0

    let navAvatar = document.getElementById('navAvatar')
    let navAvatarEmpty = document.getElementById('navAvatarEmpty')
    let navName = document.getElementById('navName')

    if (navName) {
        navName.textContent = firstName
    }

    if (navAvatar && navAvatarEmpty) {
        if (user.avatar) {
            navAvatar.src = user.avatar
            navAvatar.style.display = 'block'
            navAvatarEmpty.style.display = 'none'
        } else {
            navAvatar.style.display = 'none'
            navAvatarEmpty.style.display = 'flex'
        }
    }

    showLastReviews()
}

function showLastReviews() {
    let lastReviews = document.getElementById('lastReviews')
    let reviews = user.reviews || []

    lastReviews.innerHTML = ''

    if (reviews.length == 0) {
        lastReviews.innerHTML = '<p class="reviews-empty">You have not reviewed any film yet.</p>'
        return
    }

    let latest = reviews.slice(-3).reverse()

    latest.forEach(function (review) {
        let stars = ''

        if (review.rating > 0) {
            stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating)
        }

        lastReviews.innerHTML += `
            <article class="review-card">
                <div class="review-head">
                    <a class="review-movie" href="../movie/movie.html?id=${review.movieId}">${cleanText(review.movieTitle)}</a>
                    <span class="review-stars">${stars}</span>
                </div>
                <p class="review-text">${cleanText(review.text)}</p>
                <small class="review-date">${review.date}</small>
            </article>
        `
    })
}

if (user) {
    showProfile()
} else {
    removeCurrentUser()
    window.location.href = '../login&register/login.html'
}

let editBtn = document.getElementById('editBtn')
let modal = new bootstrap.Modal(document.getElementById('editModal'))
let nameInput = document.getElementById('nameInput')
let bioInput = document.getElementById('bioInput')
let avatarPreview = document.getElementById('avatarPreview')
let avatarPreviewEmpty = document.getElementById('avatarPreviewEmpty')
let profileAvatar = document.getElementById('profileAvatar')
let nameError = document.getElementById('nameError')
let avatarError = document.getElementById('avatarError')
let newAvatar = ''

editBtn.addEventListener('click', function () {
    newAvatar = ''
    avatarError.textContent = ''
    nameError.textContent = ''

    nameInput.value = user.name
    bioInput.value = user.bio || ''
    if (user.avatar) {
        avatarPreview.src = user.avatar
        avatarPreview.hidden = false
        avatarPreviewEmpty.style.display = 'none'
    } else {
        avatarPreview.hidden = true
        avatarPreviewEmpty.style.display = 'flex'
    }

    modal.show()
})

let avatarInput = document.getElementById('avatarInput')

avatarInput.addEventListener('change', function () {
    avatarError.textContent = ''

    let file = avatarInput.files[0]

    if (!file) return

    if (file.size > 500000) {
        avatarError.textContent = 'Image must be less than 500KB'
        return
    }

    let reader = new FileReader()

    reader.onload = function () {
        newAvatar = reader.result
        avatarPreview.src = newAvatar
        avatarPreview.hidden = false
        avatarPreviewEmpty.style.display = 'none'
    }

    reader.readAsDataURL(file)
})

let editForm = document.getElementById('editForm')
let nameRegex = /^[A-Za-z]{3,}\s[A-Za-z]{3,}$/

editForm.addEventListener('submit', function (e) {
    e.preventDefault()

    let name = nameInput.value.trim()
    let bio = bioInput.value.trim()

    nameError.textContent = ''

    if (!nameRegex.test(name)) {
        nameError.textContent = 'Please enter a valid name'
        return
    }

    user.name = name
    user.bio = bio

    if (newAvatar != '') {
        user.avatar = newAvatar
    }

    saveUsers(users)

    currentUser.name = name
    currentUser.avatar = user.avatar || ''
    saveCurrentUser(currentUser)

    showProfile()
    modal.hide()
})

let logoutBtn = document.getElementById('logoutBtn')

logoutBtn.addEventListener('click', function () {
    removeCurrentUser()
    window.location.href = '../login&register/login.html'
})
