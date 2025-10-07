import { initializeApp } from "https://www.gstatic.com/firebasejs/11.8.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.8.1/firebase-analytics.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  updateProfile    
} from "https://www.gstatic.com/firebasejs/11.8.1/firebase-auth.js";
const firebaseConfig = {
  apiKey: "AIzaSyDNO02SW6dM5eY2aAxuHupDlT2IId20Y08",
  authDomain: "egs-games-4544a.firebaseapp.com",
  projectId: "egs-games-4544a",
  storageBucket: "egs-games-4544a.firebasestorage.app",
  messagingSenderId: "578115200747",
  appId: "1:578115200747:web:3bf0872e6326ec4d3600ae",
  measurementId: "G-96Q2YFC7TJ"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

const MOCK_GAMES_DATA = {
    "rov001": { name: "Realms of Valor", image: "https://placehold.co/600x400/78909C/CFD8DC?text=Realms+of+Valor+Cover", description: "Un RPG de mundo abierto épico." },
    "na002": { name: "New Adventure", image: "https://placehold.co/600x400/546E7A/CFD8DC?text=New+Adventure+Cover", description: "Una aventura gráfica llena de misterios." }
};
let userLibrary = [];

const yearSpan = document.getElementById('currentYear');
const scrollElements = document.querySelectorAll('.scroll-reveal');
const torchLight = document.getElementById('torch');

const loginNavButton = document.getElementById('login-nav-button');
const loginModalOverlay = document.getElementById('login-modal-overlay');
const loginModalCloseBtn = document.getElementById('login-modal-close-btn');
const loginForm = document.getElementById('login-form');

const userAuthSection = document.getElementById('user-auth-section');
const userDropdownContainer = document.getElementById('user-dropdown-container');
const usernameDisplay = document.getElementById('username-display');
const logoutButton = document.getElementById('logout-button');
const navLibraryLink = document.getElementById('nav-library-link');
const librarySection = document.getElementById('library-section');
const libraryGridContent = document.getElementById('library-grid-content');
const emptyLibraryMessage = document.getElementById('empty-library-message');
const profileSection = document.getElementById('profile-section');
const profileUsername = document.getElementById('profile-username');
const profileJoinDate = document.getElementById('profile-join-date');
const profileGameCount = document.getElementById('profile-game-count');
const settingsSection = document.getElementById('settings-section');
const notificationModalOverlay = document.getElementById('notification-modal-overlay');
const notificationTitleElement = document.getElementById('notification-title');
const notificationMessageElement = document.getElementById('notification-message');
const notificationOkBtn = document.getElementById('notification-ok-btn');
const notificationModalCloseBtn = document.getElementById('notification-modal-close-btn');
const downloadButtons = document.querySelectorAll('.download-button');

const registerModalOverlay = document.getElementById('register-modal-overlay');
const registerModalCloseBtn = document.getElementById('register-modal-close-btn');
const registerButton = document.getElementById('register-button');
const registerForm = document.getElementById('register-form');

const changeThemeButton = document.getElementById('change-theme-button');
const changePasswordButton = document.getElementById('change-password-button');
const notificationsToggleButton = document.getElementById('notifications-toggle-button');
const deleteAccountButton = document.getElementById('delete-account-button');
const gameDifficultyButton = document.getElementById('game-difficulty-button');
const languageSettingsButton = document.getElementById('language-settings-button');
const resetProgressButton = document.getElementById('reset-progress-button');

if (yearSpan) yearSpan.textContent = new Date().getFullYear();

const elementInView = (el, dividend = 1) => {
    if (!el) return false;
    const elementTop = el.getBoundingClientRect().top;
    return elementTop <= (window.innerHeight || document.documentElement.clientHeight) / dividend;
};
const displayScrollElement = (element) => element?.classList.add('visible');
const handleScrollAnimation = () => scrollElements.forEach(el => {
    if (elementInView(el, 1.05)) displayScrollElement(el);
});
window.addEventListener('scroll', handleScrollAnimation);
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(handleScrollAnimation, 100);
});

if (torchLight) {
    document.addEventListener('mousemove', (e) => {
        torchLight.style.left = e.clientX - torchLight.offsetWidth / 2 + 'px';
        torchLight.style.top = e.clientY - torchLight.offsetHeight / 2 + 'px';
    });
}

function showNotificationModal(title, message) {
    if (notificationModalOverlay && notificationTitleElement && notificationMessageElement) {
        notificationTitleElement.textContent = title;
        notificationMessageElement.innerHTML = message;
        notificationModalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}
function closeNotificationModal() {
    if (notificationModalOverlay) {
        notificationModalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}
notificationOkBtn?.addEventListener('click', closeNotificationModal);
notificationModalCloseBtn?.addEventListener('click', closeNotificationModal);
notificationModalOverlay?.addEventListener('click', (e) => {
    if (e.target === notificationModalOverlay) closeNotificationModal();
});

downloadButtons.forEach(button => {
    button.addEventListener('click', function() {
        const gameName = this.dataset.gameName;
        const gameId = this.dataset.gameId;
        const currentUser = auth.currentUser;

        if (!currentUser) {
            showNotificationModal(
                "Acción Requerida",
                `Debes <a href="#" id="login-from-notification" class="text-[var(--color-primary-amber)] hover:underline focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-amber-bright)] rounded">iniciar sesión</a> para añadir "${gameName}" a tu biblioteca.`
            );
            const loginLinkInNotification = document.getElementById('login-from-notification');
            if (loginLinkInNotification) {
                loginLinkInNotification.addEventListener('click', (e) => {
                    e.preventDefault();
                    closeNotificationModal();
                    openLoginModal();
                });
            }
            return;
        }
        
        if (!userLibrary.includes(gameId)) {
            userLibrary.push(gameId);
            sessionStorage.setItem(`userLibrary_${currentUser.uid}`, JSON.stringify(userLibrary));
            updateLibraryDisplay();
            showNotificationModal(
                `¡${gameName} Añadido!`,
                `"<strong>${gameName}</strong>" ha sido añadido a tu biblioteca.`
            );
        } else {
            showNotificationModal(
                `Ya en tu Biblioteca`,
                `"<strong>${gameName}</strong>" ya se encuentra en tu biblioteca.`
            );
        }
        updateProfileStats(currentUser);
    });
});

function updateLibraryDisplay() {
    if (!libraryGridContent || !emptyLibraryMessage) return;
    libraryGridContent.innerHTML = ''; 
    if (userLibrary.length === 0) {
        libraryGridContent.appendChild(emptyLibraryMessage);
        emptyLibraryMessage.style.display = 'block';
    } else {
        emptyLibraryMessage.style.display = 'none';
        userLibrary.forEach(gameId => {
            const gameData = MOCK_GAMES_DATA[gameId];
            if (gameData) {
                const card = document.createElement('div');
                card.className = 'library-game-card scroll-reveal';
                card.innerHTML = `
                    <img src="${gameData.image}" alt="[Carátula de ${gameData.name}]" onerror="this.onerror=null;this.src='https://placehold.co/300x180/373737/E0E0E0?text=Error+Imagen';">
                    <div class="library-game-card-content">
                        <h4>${gameData.name}</h4>
                        <p>${gameData.description}</p>
                        <button class="btn-primary btn-sm w-full"><i class="fas fa-play"></i> Jugar (Simulado)</button>
                    </div>
                `;
                libraryGridContent.appendChild(card);
                setTimeout(() => card.classList.add('visible'), 50);
            }
        });
    }
}

function openLoginModal() {
    if (loginModalOverlay) {
        loginModalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    } else {
        console.error("loginModalOverlay no encontrado en el DOM.");
    }
}
function closeLoginModal() {
    if (loginModalOverlay) {
        loginModalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Ensure the login modal opens when the "Iniciar Sesión" button is clicked
if (loginNavButton) {
    loginNavButton.addEventListener('click', () => {
        if (loginModalOverlay) {
            loginModalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    });
}

// Ensure the login modal closes when the close button or overlay is clicked
if (loginModalCloseBtn) {
    loginModalCloseBtn.addEventListener('click', () => {
        if (loginModalOverlay) {
            loginModalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

if (loginModalOverlay) {
    loginModalOverlay.addEventListener('click', (e) => {
        if (e.target === loginModalOverlay) {
            loginModalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}


if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = loginForm.querySelector('#username'); 
        const passwordInput = loginForm.querySelector('#password');
        
        if (!emailInput || !passwordInput) {
            showNotificationModal("Error Interno", "No se pudieron encontrar los campos del formulario.");
            return;
        }

        const email = emailInput.value;
        const password = passwordInput.value;

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            closeLoginModal();
            showNotificationModal("¡Bienvenido de Nuevo!", `Has iniciado sesión como <strong>${userCredential.user.email}</strong>.`);
        } catch (error) {
            console.error("Error al iniciar sesión con Firebase:", error.code, error.message);
            showNotificationModal("Error de Inicio de Sesión", `Error: ${mapFirebaseAuthError(error.code)}`);
        }
    });
}

// Open the registration modal
if (registerButton) {
    registerButton.addEventListener('click', () => {
        if (loginModalOverlay) loginModalOverlay.classList.remove('active');
        if (registerModalOverlay) {
            registerModalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    });
}

// Close the registration modal
if (registerModalCloseBtn) {
    registerModalCloseBtn.addEventListener('click', () => {
        if (registerModalOverlay) {
            registerModalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

if (registerModalOverlay) {
    registerModalOverlay.addEventListener('click', (e) => {
        if (e.target === registerModalOverlay) {
            registerModalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// Handle registration form submission
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = registerForm.querySelector('#register-username').value;
        const email = registerForm.querySelector('#register-email').value;
        const password = registerForm.querySelector('#register-password').value;

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            await updateProfile(user, { displayName: username });

            // Show success notification
            showNotificationModal(
                "¡Registro Exitoso!",
                `Bienvenido, <strong>${username}</strong>. Tu cuenta ha sido creada exitosamente. ¡Prepárate para explorar un mundo lleno de aventuras!`
            );

            // Close the registration modal
            registerModalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        } catch (error) {
            console.error("Error al registrarse:", error);
            showNotificationModal("Error de Registro", `Error: ${mapFirebaseAuthError(error.code)}`);
        }
    });
}


onAuthStateChanged(auth, (user) => {
    if (user) {
        updateUIAfterFirebaseLogin(user);
        const storedLibrary = sessionStorage.getItem(`userLibrary_${user.uid}`);
        if (storedLibrary) {
            userLibrary = JSON.parse(storedLibrary);
        } else {
            userLibrary = [];
        }
        updateLibraryDisplay();
        updateProfileStats(user);
    } else {
        updateUIAfterFirebaseLogout();
        userLibrary = [];
        updateLibraryDisplay();
        updateProfileStats(null);
    }
    setTimeout(handleScrollAnimation, 150);
});

if (logoutButton) {
    logoutButton.addEventListener('click', async () => {
        try {
            await signOut(auth);
            showNotificationModal("Sesión Cerrada", "Has cerrado sesión exitosamente.");
        } catch (error) {
            console.error("Error al cerrar sesión con Firebase:", error);
            showNotificationModal("Error", `Error al cerrar sesión: ${error.message}`);
        }
    });
}


function updateUIAfterFirebaseLogin(user) {
    if (userAuthSection) userAuthSection.style.display = 'none';
    if (userDropdownContainer) userDropdownContainer.style.display = 'inline-block';
    if (usernameDisplay) usernameDisplay.textContent = user.displayName || user.email || "Usuario";
    if (navLibraryLink) navLibraryLink.style.display = 'inline-flex';
    if (librarySection) librarySection.style.display = 'block';
    if (profileSection) profileSection.style.display = 'block';
    if (settingsSection) settingsSection.style.display = 'block';
}

function updateUIAfterFirebaseLogout() {
    if (userAuthSection) userAuthSection.style.display = 'inline-block';
    if (userDropdownContainer) userDropdownContainer.style.display = 'none';
    if (navLibraryLink) navLibraryLink.style.display = 'none';
    if (librarySection) librarySection.style.display = 'none';
    if (profileSection) profileSection.style.display = 'none';
    if (settingsSection) settingsSection.style.display = 'none';
}

function updateProfileStats(user) {
    if (user) {
        if (profileUsername) {
            profileUsername.textContent = user.displayName || user.email || "Usuario";
        }
        if (profileJoinDate) {
            const creationDate = user.metadata.creationTime
                ? new Date(user.metadata.creationTime).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
                : "Fecha desconocida";
            profileJoinDate.textContent = creationDate;
        }
        if (profileGameCount) profileGameCount.textContent = userLibrary.length;
    } else {
        if (profileUsername) profileUsername.textContent = "Invitado";
        if (profileJoinDate) profileJoinDate.textContent = "N/A";
        if (profileGameCount) profileGameCount.textContent = 0;
    }
}

function mapFirebaseAuthError(errorCode) {
    switch (errorCode) {
        case 'auth/invalid-email':
            return 'El formato del correo electrónico no es válido.';
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
            return 'Correo electrónico o contraseña incorrectos.';
        case 'auth/email-already-in-use':
            return 'Este correo electrónico ya está registrado.';
        case 'auth/weak-password':
            return 'La contraseña es demasiado débil. Debe tener al menos 6 caracteres.';
        case 'auth/operation-not-allowed':
            return 'El inicio de sesión con correo y contraseña no está habilitado.';
        default:
            return 'Ha ocurrido un error inesperado. Por favor, inténtalo de nuevo.';
    }
}

const scrollLinks = document.querySelectorAll('.scroll-link');
const headerElem = document.querySelector('header');

scrollLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (!targetId || targetId === "#") return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const isTargetVisible = !!(targetElement.offsetWidth || targetElement.offsetHeight || targetElement.getClientRects().length);

            if (!isTargetVisible && targetId !== '#hero') {
                 if(targetId === '#library-section' || targetId === '#profile-section'){
                    const currentUser = auth.currentUser;
                    if (!currentUser) {
                        showNotificationModal("Acción Requerida", `Debes iniciar sesión para ver ${targetId === '#library-section' ? 'tu biblioteca' : 'tu perfil'}.`);
                    }
                }
                return;
            }

            scrollLinks.forEach(sl => sl.classList.remove('active'));
            this.classList.add('active');
            
            let headerOffset = headerElem?.offsetHeight || 70; 
            let elementPosition = targetElement.getBoundingClientRect().top;
            let offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        
            window.scrollTo({ top: offsetPosition, behavior: "smooth" });

            const parentDropdown = this.closest('.dropdown-content');
            if (parentDropdown) {
                parentDropdown.classList.remove('active');
            }
        }
    });
});

const sectionsForNav = document.querySelectorAll('section[id]');
function updateActiveNavLink() {
    if (!headerElem) return;
    let headerHeight = headerElem.offsetHeight;
    let scrollPosition = window.scrollY + headerHeight + 60; 

    sectionsForNav.forEach(section => {
        const isSectionVisible = !!(section.offsetWidth || section.offsetHeight || section.getClientRects().length);
        if (isSectionVisible) {
            const link = document.querySelector(`.scroll-link[href="#${section.id}"]`);
            if (link) {
                if (section.offsetTop <= scrollPosition && (section.offsetTop + section.offsetHeight) > scrollPosition) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            }
        } else { // Si la sección no está visible (ej. biblioteca sin login), quitar 'active'
            const link = document.querySelector(`.scroll-link[href="#${section.id}"]`);
            if(link) link.classList.remove('active');
        }
    });

    const heroSection = document.getElementById('hero');
    const heroLink = document.querySelector('.scroll-link[href="#hero"]');
    if (heroLink && heroSection) {
        const isHeroVisible = !!(heroSection.offsetWidth || heroSection.offsetHeight || heroSection.getClientRects().length);
        if (isHeroVisible && window.scrollY < (heroSection.offsetHeight - headerHeight - 60)) {
            let anyOtherActive = false;
            scrollLinks.forEach(sl => { if(sl !== heroLink && sl.classList.contains('active')) anyOtherActive = true; });
            if (!anyOtherActive) {
                 scrollLinks.forEach(sl => sl.classList.remove('active'));
                 heroLink.classList.add('active');
            }
        } else if (isHeroVisible && sectionsForNav.length > 0 && scrollPosition < (sectionsForNav[0]?.offsetTop || 0)) {
             scrollLinks.forEach(sl => sl.classList.remove('active'));
             heroLink.classList.add('active');
        }
    }
}
window.addEventListener('scroll', updateActiveNavLink);
document.addEventListener('DOMContentLoaded', updateActiveNavLink);

window.addEventListener('click', function(e) {
    const dropdownContainer = document.getElementById('user-dropdown-container');
    const dropdownContent = document.querySelector('.dropdown-content');
    if (dropdownContainer && dropdownContent && !dropdownContainer.contains(e.target)) {
        dropdownContent.classList.remove('active');
    }
});

const userNavButton = document.getElementById('user-nav-button');
if (userNavButton) {
    userNavButton.addEventListener('click', function(e){
        e.stopPropagation(); 
        const dropdownContent = this.nextElementSibling;
        if (dropdownContent && dropdownContent.classList.contains('dropdown-content')) {
            dropdownContent.classList.toggle('active');
        }
    });
}

const settingsLink = document.querySelector('.scroll-link[href="#settings-section"]');

if (settingsLink) {
    settingsLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (settingsSection) {
            const headerOffset = headerElem?.offsetHeight || 70;
            const elementPosition = settingsSection.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({ top: offsetPosition, behavior: "smooth" });
            scrollLinks.forEach(sl => sl.classList.remove('active'));
            settingsLink.classList.add('active');
        }
    });
}

if (changeThemeButton) {
    changeThemeButton.addEventListener('click', () => {
        const isDarkTheme = document.body.classList.toggle('dark-theme');
        if (isDarkTheme) {
            document.body.classList.remove('light-theme');
            showNotificationModal(
                "Tema Cambiado",
                "El tema oscuro ha sido activado."
            );
        } else {
            document.body.classList.add('light-theme');
            showNotificationModal(
                "Tema Cambiado",
                "El tema claro ha sido activado."
            );
        }
    });
}

if (changePasswordButton) {
    changePasswordButton.addEventListener('click', () => {
        showNotificationModal(
            "Cambiar Contraseña",
            "Esta funcionalidad estará disponible próximamente."
        );
    });
}

if (notificationsToggleButton) {
    notificationsToggleButton.addEventListener('click', () => {
        const notificationsEnabled = notificationsToggleButton.classList.toggle('active');
        showNotificationModal(
            "Notificaciones",
            notificationsEnabled
                ? "Las notificaciones han sido activadas."
                : "Las notificaciones han sido desactivadas."
        );
    });
}

if (deleteAccountButton) {
    deleteAccountButton.addEventListener('click', () => {
        if (confirm("¿Estás seguro de que deseas eliminar tu cuenta? Esta acción no se puede deshacer.")) {
            showNotificationModal(
                "Cuenta Eliminada",
                "Tu cuenta ha sido eliminada exitosamente. Gracias por usar EGS Games."
            );
            // Aquí se puede agregar la lógica para eliminar la cuenta.
        }
    });
}

if (gameDifficultyButton) {
    gameDifficultyButton.addEventListener('click', () => {
        showNotificationModal(
            "Cambiar Dificultad",
            "Esta funcionalidad estará disponible próximamente."
        );
    });
}

if (languageSettingsButton) {
    languageSettingsButton.addEventListener('click', () => {
        showNotificationModal(
            "Cambiar Idioma",
            "Esta funcionalidad estará disponible próximamente."
        );
    });
}

if (resetProgressButton) {
    resetProgressButton.addEventListener('click', () => {
        if (confirm("¿Estás seguro de que deseas reiniciar tu progreso? Esta acción no se puede deshacer.")) {
            showNotificationModal(
                "Progreso Reiniciado",
                "Tu progreso ha sido reiniciado exitosamente."
            );
            // Aquí se puede agregar la lógica para reiniciar el progreso.
        }
    });
}