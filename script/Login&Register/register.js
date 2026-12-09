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


    let name = document.getElementById('name').value
    let email = document.getElementById('email').value
    let password = document.getElementById('password').value
    let cpassword = document.getElementById('cpassword').value

    nameError.textContent = ''
    emailError.textContent = ''
    passwordError.textContent = ''
    cpasswordError.textContent = ''

    let isValid = true

    if (!nameRegex.test(name)) {
        nameError.textContent = 'Please enter a valid name'
        isValid = false
    }

    if (!emailRegex.test(email)) {
        emailError.textContent = 'Please enter a valid email'
        isValid = false
    }

    if (!passwordRegex.test(password)) {
        passwordError.textContent = 'Password must be at least 8 characters'
        isValid = false
    }

    if (password !== cpassword) {
        cpasswordError.textContent = 'Passwords do not match'
        isValid = false
    }

    if (!isValid) return;

    let users = getUsers()



    let existingUser = users.find(user => user.email.toLowerCase() == email.toLowerCase())

    if (existingUser) {
        emailError.textContent = 'Email already exists'
        return;
    }

    let newUser = {
        name: name,
        email: email,
        password: password
    }

    users.push(newUser)
    saveUsers(users)

    alert('Registration successful!')

    window.location.href = 'login.html'

})