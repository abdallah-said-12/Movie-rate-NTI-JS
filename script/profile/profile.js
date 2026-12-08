import { getUsers, saveUsers, getCurrentUser, saveCurrentUser, removeCurrentUser } from '../storage.js'

let currentUser = getCurrentUser()
let users = getUsers()
let user = null

if (currentUser) {
    user = users.find(u => u.email.toLowerCase() == currentUser.email.toLowerCase())
}

let defaultBio = document.getElementById('profileBio').textContent

function showProfile() {
    let navName = document.getElementById('navName')
    let navAvatar = document.getElementById('navAvatar')
    let profileName = document.getElementById('profileName')
    let profileBio = document.getElementById('profileBio')
    let profileAvatar = document.getElementById('profileAvatar')
    let profileSince = document.getElementById('profileSince')
    let statWatched = document.getElementById('statWatched')
    let statRated = document.getElementById('statRated')
    let statWatchlist = document.getElementById('statWatchlist')

    let firstName = user.name.split(' ')[0]

    navName.textContent = firstName
    profileName.textContent = 'Hey, ' + firstName + '.'

    if (user.bio) {
        profileBio.textContent = user.bio
    } else {
        profileBio.textContent = defaultBio
    }

    if (user.avatar) {
        navAvatar.src = user.avatar
        profileAvatar.src = user.avatar
    }

    if (user.joinedAt) {
        profileSince.textContent = new Date(user.joinedAt).getFullYear()
    }

    statWatched.textContent = user.watched ? user.watched.length : 0
    statRated.textContent = user.rated ? user.rated.length : 0
    statWatchlist.textContent = user.watchlist ? user.watchlist.length : 0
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
    avatarPreview.src = profileAvatar.src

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
    saveCurrentUser(currentUser)

    showProfile()
    modal.hide()
})

let logoutBtn = document.getElementById('logoutBtn')

logoutBtn.addEventListener('click', function () {
    removeCurrentUser()
    window.location.href = '../login&register/login.html'
})
