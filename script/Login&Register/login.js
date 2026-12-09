import { getUsers, saveCurrentUser } from '../storage.js'

let loginForm = document.getElementById('login')

let emailError = document.getElementById('emailError')
let passwordError = document.getElementById('passwordError')

loginForm.addEventListener('submit', function (e) {
    e.preventDefault()

    let email = document.getElementById('email').value
    let password = document.getElementById('password').value

    emailError.textContent = ''
    passwordError.textContent = ''

    let isValid = true

    if (email == '') {
        emailError.textContent = 'Email is required'
        isValid = false
    }

    if (password == '') {
        passwordError.textContent = 'Password is required'
        isValid = false
    }

    if (!isValid) return

    let users = getUsers()

    let user = users.find(user =>
        user.email.toLowerCase() == email
    )

    if (!user) {
        emailError.textContent = "Email doesn't exist"
        return;
    }

    if (user.password !== password) {
        passwordError.textContent = 'Incorrect password'
        return;
    }

    let currentUser = {
        name: user.name,
        email: user.email,
        avatar: user.avatar || ''
    }

    saveCurrentUser(currentUser)

    alert(`Welcome back, ${user.name}!`)

    window.location.href = '../../pages/home/Home.html'
});