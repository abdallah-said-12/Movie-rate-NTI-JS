import { getUsers, saveUsers, getCurrentUser, saveCurrentUser, removeCurrentUser } from './storage.js'

let currentUser = getCurrentUser()
let users = getUsers()

let navName = document.getElementById('navName')
let navAvatar = document.getElementById('navAvatar')
let profileName = document.getElementById('profileName')
let profileBio = document.getElementById('profileBio')
let profileAvatar = document.getElementById('profileAvatar')
let profileSince = document.getElementById('profileSince')
let editBtn = document.getElementById('editBtn')
let logoutBtn = document.getElementById('logoutBtn')

let modal = new bootstrap.Modal(document.getElementById('editModal'))
let editForm = document.getElementById('editForm')
let avatarPreview = document.getElementById('avatarPreview')
let avatarInput = document.getElementById('avatarInput')
let avatarError = document.getElementById('avatarError')
let nameInput = document.getElementById('nameInput')
let nameError = document.getElementById('nameError')
let bioInput = document.getElementById('bioInput')

let nameRegex = /^[A-Za-z]{3,}\s[A-Za-z]{3,}$/
let defaultBio = profileBio.textContent
let newAvatar = ''
let user = null

if (currentUser) {
    user = users.find(u => u.email.toLowerCase() == currentUser.email.toLowerCase())
}

function showProfile() {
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
}

if (user) {
    showProfile()
} else {
    removeCurrentUser()
    window.location.href = '../login&register/login.html'
}

editBtn.addEventListener('click', function () {
    newAvatar = ''
    avatarError.textContent = ''
    nameError.textContent = ''

    nameInput.value = user.name
    bioInput.value = user.bio || ''
    avatarPreview.src = profileAvatar.src

    modal.show()
})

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

logoutBtn.addEventListener('click', function () {
    removeCurrentUser()
    window.location.href = '../login&register/login.html'
})
