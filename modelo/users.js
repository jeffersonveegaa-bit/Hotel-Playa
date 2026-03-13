// MODEL — Usuarios (datos en memoria)
const UsersModel = {
    _users: [
        { id: 1, nombre: "Admin", email: "admin@hotel.com", password: "1234" }
    ],
    findByEmail(email) {
        return this._users.find(u => u.email === email) || null;
    },
    authenticate(email, password) {
        const u = this.findByEmail(email);
        return (u && u.password === password) ? u : null;
    },
    register(nombre, email, password) {
        if (this.findByEmail(email)) return { ok: false, msg: "El correo ya está registrado." };
        const u = { id: this._users.length + 1, nombre, email, password };
        this._users.push(u);
        return { ok: true, user: u };
    }
};
