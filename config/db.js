const mongoose = require("mongoose");

const conectarDB = async () => {
    try {
        const dbUri = process.env.DB_mongo
        if (!dbUri) {
            throw new Error("La variable DB_mongo no está definida")
        }
        await mongoose.connect(dbUri, {})
        console.log("Conectado a MongoDB")
    } catch (error) {
        console.error("Error al conectar a MongoDB", error)
        process.exit(1)
    }
}

module.exports = conectarDB;
