import { getUsers, saveUsers } from '../storage.js'


let registerform = document.getElementById('register')

let nameError = document.getElementById('nameError')
let emailError = document.getElementById('emailError')
let passwordError = document.getElementById('passwordError')
let cpasswordError = document.getElementById('cpasswordError')

let nameRegex = /^[A-Za-z]{3,}\s[A-Za-z]{3,}$/
let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
let passwordRegex = /^.{8,}$/

registerform.addEventListener('submit', function(e) {
    e.preventDefault()

    // Get input values

    let name = document.getElementById('name').value
    let email = document.getElementById('email').value
    let password = document.getElementById('password').value
    let cpassword = document.getElementById('cpassword').value

    // Reset errors
    nameError.textContent = ''
    emailError.textContent = ''
    passwordError.textContent = ''
    cpasswordError.textContent = ''

    let isValid = true

    // Name validation
    if (!nameRegex.test(name)) {
        nameError.textContent = 'Please enter a valid name'
        isValid = false
    }

    // Email validation
    if (!emailRegex.test(email)) {
        emailError.textContent = 'Please enter a valid email'
        isValid = false
    }

    // Password validation
    if (!passwordRegex.test(password)) {
        passwordError.textContent = 'Password must be at least 8 characters'
        isValid = false
    }

    // Confirm password validation
    if (password !== cpassword) {
        cpasswordError.textContent = 'Passwords do not match'
        isValid = false
    }

    if (!isValid) return;

    // Get existing users
    let users = getUsers()



    // Check if email already exists
    let existingUser = users.find(user => user.email.toLowerCase() == email.toLowerCase())

    if (existingUser) {
        emailError.textContent = 'Email already exists'
        return;
    }

    // Create new user
    let newUser = {
        name: name,
        email: email,
        password: password
    }

    // Save new user
    users.push(newUser)
    saveUsers(users)

    alert('Registration successful!')

    // Redirect to login
    window.location.href = 'login.html'

})