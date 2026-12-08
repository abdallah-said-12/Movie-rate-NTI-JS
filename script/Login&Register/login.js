import { getUsers, saveCurrentUser } from '../storage.js'

let loginForm = document.getElementById('login')

let emailError = document.getElementById('emailError')
let passwordError = document.getElementById('passwordError')

loginForm.addEventListener('submit', function (e) {
    e.preventDefault()

    let email = document.getElementById('email').value
    let password = document.getElementById('password').value

    // Reset errors
    emailError.textContent = ''
    passwordError.textContent = ''

    let isValid = true

    // Check empty inputs
    if (email == '') {
        emailError.textContent = 'Email is required'
        isValid = false
    }

    if (password == '') {
        passwordError.textContent = 'Password is required'
        isValid = false
    }

    if (!isValid) return

    // Get users from LocalStorage
    let users = getUsers()

    // Find user by email
    let user = users.find(user =>
        user.email.toLowerCase() == email
    )

    if (!user) {
        emailError.textContent = "Email doesn't exist"
        return;
    }

    // Check password
    if (user.password !== password) {
        passwordError.textContent = 'Incorrect password'
        return;
    }

    // Save current user
    let currentUser = {
        name: user.name,
        email: user.email
    }

    saveCurrentUser(currentUser)

    alert(`Welcome back, ${user.name}!`)

    // Redirect to Home
    window.location.href = '../../pages/home/Home.html'
});