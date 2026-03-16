const User = require("../models/User")
const jwt = require("jsonwebtoken")

// función para generar el token
const generarToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: "30d"
    })
}

// ── REGISTRO ──────────────────────────────────────────
exports.registro = async (req, res) => {
    try {
        const { nombre, email, password } = req.body

        if (!nombre || !email || !password) {
            return res.status(400).json({ mensaje: "Todos los campos son obligatorios" })
        }

        const usuarioExiste = await User.findOne({ email })
        if (usuarioExiste) {
            return res.status(400).json({ mensaje: "El email ya está registrado" })
        }

        const usuario = new User({ nombre, email, password })
        await usuario.save()

        res.status(201).json({
            _id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            token: generarToken(usuario._id)
        })
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al registrar el usuario")
    }
}

// ── LOGIN ─────────────────────────────────────────────
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ mensaje: "Email y password son obligatorios" })
        }

        const usuario = await User.findOne({ email })
        if (!usuario) {
            return res.status(401).json({ mensaje: "Credenciales inválidas" })
        }

        const passwordCorrecta = await usuario.compararPassword(password)
        if (!passwordCorrecta) {
            return res.status(401).json({ mensaje: "Credenciales inválidas" })
        }

        res.json({
            _id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            token: generarToken(usuario._id)
        })
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al iniciar sesión")
    }
}

// ── PERFIL ────────────────────────────────────────────
exports.perfil = async (req, res) => {
    try {
        const usuario = await User.findById(req.usuario._id).select("-password")
        res.json(usuario)
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al obtener el perfil")
    }
}

// ── ACTUALIZAR PERFIL ─────────────────────────────────
exports.actualizarPerfil = async (req, res) => {
    try {
        const { nombre, email, password } = req.body

        let usuarioEncontrado = await User.findById(req.usuario._id)
        if (!usuarioEncontrado) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" })
        }

        // si cambia el email verificar que no exista
        if (email && email !== usuarioEncontrado.email) {
            const emailExiste = await User.findOne({ email })
            if (emailExiste) {
                return res.status(400).json({ mensaje: "El email ya está en uso" })
            }
        }

        usuarioEncontrado.nombre = nombre ?? usuarioEncontrado.nombre
        usuarioEncontrado.email  = email  ?? usuarioEncontrado.email

        // si manda nueva password la actualiza (se encripta sola en el modelo)
        if (password) {
            usuarioEncontrado.password = password
        }

        await usuarioEncontrado.save()

        res.json({
            _id: usuarioEncontrado._id,
            nombre: usuarioEncontrado.nombre,
            email: usuarioEncontrado.email,
            token: generarToken(usuarioEncontrado._id)
        })
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al actualizar el perfil")
    }
}

// ── ELIMINAR CUENTA ───────────────────────────────────
exports.eliminarCuenta = async (req, res) => {
    try {
        const usuarioEncontrado = await User.findById(req.usuario.id)
        if (!usuarioEncontrado) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" })
        }

        await User.findByIdAndDelete(req.usuario.id)
        res.json({ mensaje: "Cuenta eliminada correctamente" })
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al eliminar la cuenta")
    }
}