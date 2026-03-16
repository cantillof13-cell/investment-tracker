const Transaction = require("../models/Transaction")

// ── CREATE ────────────────────────────────────────────
exports.crearTransaction = async (req, res) => {
    try {
        let nuevaTransaction = new Transaction(req.body)
        await nuevaTransaction.save()
        res.json(nuevaTransaction)
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al crear la transacción")
    }
}

// ── READ ALL ──────────────────────────────────────────
exports.obtenerTransactions = async (req, res) => {
    try {
        const todasLasTransactions = await Transaction.find().sort({ fecha: -1 })

        // resumen de transacciones
        const totalCompras = todasLasTransactions
            .filter(t => t.tipo === "compra")
            .reduce((sum, t) => sum + t.total, 0)

        const totalVentas = todasLasTransactions
            .filter(t => t.tipo === "venta")
            .reduce((sum, t) => sum + t.total, 0)

        res.json({
            resumen: {
                totalTransactions: todasLasTransactions.length,
                totalCompras: parseFloat(totalCompras.toFixed(2)),
                totalVentas: parseFloat(totalVentas.toFixed(2)),
                balance: parseFloat((totalVentas - totalCompras).toFixed(2))
            },
            transactions: todasLasTransactions
        })
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error en el servidor")
    }
}

// ── READ ONE ──────────────────────────────────────────
exports.obtenerTransaction = async (req, res) => {
    try {
        const transactionEncontrada = await Transaction.findById(req.params.id)
        if (!transactionEncontrada) {
            return res.status(404).send("No existe la transacción")
        }
        res.json(transactionEncontrada)
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error en el servidor")
    }
}

// ── UPDATE ────────────────────────────────────────────
exports.actualizarTransaction = async (req, res) => {
    try {
        const { tipo, ticker, companyName, quantity, price, notes } = req.body

        let transactionEncontrada = await Transaction.findById(req.params.id)
        if (!transactionEncontrada) {
            return res.status(404).send("No existe la transacción")
        }

        transactionEncontrada.tipo        = tipo        ?? transactionEncontrada.tipo
        transactionEncontrada.ticker      = ticker      ?? transactionEncontrada.ticker
        transactionEncontrada.companyName = companyName ?? transactionEncontrada.companyName
        transactionEncontrada.quantity    = quantity    ?? transactionEncontrada.quantity
        transactionEncontrada.price       = price       ?? transactionEncontrada.price
        transactionEncontrada.notes       = notes       ?? transactionEncontrada.notes

        await transactionEncontrada.save()
        res.json(transactionEncontrada)
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al actualizar la transacción")
    }
}

// ── DELETE ────────────────────────────────────────────
exports.eliminarTransaction = async (req, res) => {
    try {
        let transactionEncontrada = await Transaction.findById(req.params.id)
        if (!transactionEncontrada) {
            return res.status(404).send("No existe la transacción")
        }
        await Transaction.findByIdAndDelete(req.params.id)
        res.json({ mensaje: `Transacción de ${transactionEncontrada.ticker} eliminada correctamente` })
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al eliminar la transacción")
    }
}