const jwt = require("jsonwebtoken")
const User = require("../models/User")

const protegerRuta = async (req, res, next) => {
    try {
        let token

        // verificar que venga el token en los headers
        if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
            token = req.headers.authorization.split(" ")[1]
        }

        // si no hay token
        if (!token) {
            return res.status(401).json({ mensaje: "No autorizado, no hay token" })
        }

        // verificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // agregar el usuario al request
        req.usuario = await User.findById(decoded.id).select("-password")

        next()
    } catch (error) {
        console.log(error)
        res.status(401).json({ mensaje: "No autorizado, token inválido" })
    }
}

module.exports = { protegerRuta }