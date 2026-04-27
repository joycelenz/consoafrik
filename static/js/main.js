// Navigation mobile
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('ouvert');
    });
}

// Fermer le menu en cliquant ailleurs
document.addEventListener('click', (e) => {
    if (navLinks && !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
        navLinks.classList.remove('ouvert');
    }
});
