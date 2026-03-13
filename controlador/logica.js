// CONTROLLER — Login / Sesión

const Auth = {
    KEY: "hotel_user",
    getSession() {
        const d = sessionStorage.getItem(this.KEY);
        return d ? JSON.parse(d) : null;
    },
    isLoggedIn() { return !!this.getSession(); },
    login(email, password) {
        const u = UsersModel.authenticate(email, password);
        if (u) {
            sessionStorage.setItem(this.KEY, JSON.stringify({ nombre: u.nombre, email: u.email }));
            return { ok: true, user: u };
        }
        return { ok: false, msg: "Correo o contraseña incorrectos." };
    },
    register(nombre, email, password) {
        const r = UsersModel.register(nombre, email, password);
        if (r.ok) sessionStorage.setItem(this.KEY, JSON.stringify({ nombre: r.user.nombre, email: r.user.email }));
        return r;
    },
    logout() {
        sessionStorage.removeItem(this.KEY);
        location.reload();
    }
};

// Actualiza el botón de login/logout en el nav
function updateAuthNav() {
    const user = Auth.getSession();
    const btnLogin  = document.getElementById("btn-login");
    const btnLogout = document.getElementById("btn-logout");
    const userLabel = document.getElementById("user-label");
    if (user) {
        btnLogin.style.display  = "none";
        btnLogout.style.display = "inline-block";
        userLabel.textContent   = user.nombre;
    } else {
        btnLogin.style.display  = "inline-block";
        btnLogout.style.display = "none";
        userLabel.textContent   = "";
    }
}

// Abre el modal de login. Si viene de un botón Reservar, guarda la intención.
function abrirLogin(origen) {
    if (origen) sessionStorage.setItem("reserva_pendiente", origen);
    document.getElementById("modal-login").style.display = "flex";
}

function cerrarLogin() {
    document.getElementById("modal-login").style.display = "none";
    document.getElementById("login-error").textContent = "";
    document.getElementById("reg-error").textContent   = "";
}


function reservar(nombreHabitacion) {
    if (Auth.isLoggedIn()) {
        mostrarToast("¡" + nombreHabitacion + "!");
        // Agregar la reservacion aqui 
    } else {
        abrirLogin(nombreHabitacion);
    }
}

function mostrarToast(msg) {
    const toast = document.createElement("div");
    toast.textContent = msg;
    toast.style.cssText = "position:fixed;bottom:30px;left:50%;transform:translateX(-50%);" +
        "background:#264653;color:white;padding:14px 24px;border-radius:10px;" +
        "font-family:'Poppins',sans-serif;font-size:0.9rem;box-shadow:0 6px 20px rgba(0,0,0,0.25);" +
        "z-index:99999;opacity:0;transition:opacity 0.3s;max-width:90%;text-align:center;";
    document.body.appendChild(toast);
    setTimeout(() => toast.style.opacity = "1", 10);
    setTimeout(() => { toast.style.opacity = "0"; setTimeout(() => toast.remove(), 400); }, 3500);
}

document.addEventListener("DOMContentLoaded", function () {
    updateAuthNav();

    // Cerrar modal al hacer clic fuera
    document.getElementById("modal-login").addEventListener("click", function (e) {
        if (e.target === this) cerrarLogin();
    });

    // Tabs login / registro
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
            document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
        });
    });

    // Submit login
    document.getElementById("form-login").addEventListener("submit", function (e) {
        e.preventDefault();
        const r = Auth.login(
            document.getElementById("l-email").value,
            document.getElementById("l-pass").value
        );
        if (r.ok) {
            cerrarLogin();
            updateAuthNav();
            const pendiente = sessionStorage.getItem("reserva_pendiente");
            if (pendiente) {
                sessionStorage.removeItem("reserva_pendiente");
                mostrarToast("✅ ¡Reserva recibida para " + pendiente + "! Nos pondremos en contacto pronto.");
            }
        } else {
            document.getElementById("login-error").textContent = r.msg;
        }
    });

    // Submit registro
    document.getElementById("form-reg").addEventListener("submit", function (e) {
        e.preventDefault();
        const r = Auth.register(
            document.getElementById("r-nombre").value,
            document.getElementById("r-email").value,
            document.getElementById("r-pass").value
        );
        if (r.ok) {
            cerrarLogin();
            updateAuthNav();
        } else {
            document.getElementById("reg-error").textContent = r.msg;
        }
    });
});
