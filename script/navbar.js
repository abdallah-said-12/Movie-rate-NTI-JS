
let navUser = JSON.parse(localStorage.getItem("currentUser"))

let navAvatar = document.getElementById("navAvatar")
let navAvatarEmpty = document.getElementById("navAvatarEmpty")
let navName = document.getElementById("navName")

if (navUser) {
    if (navUser.avatar) {
        navAvatar.src = navUser.avatar
        navAvatar.style.display = "block"
        navAvatarEmpty.style.display = "none"
    } else {
        navAvatar.style.display = "none"
        navAvatarEmpty.style.display = "flex"
    }

    let firstName = navUser.name.split(" ")[0]
    navName.textContent = firstName
} else {
    navName.textContent = "Sign in"
    navAvatarEmpty.style.display = "flex"
}
