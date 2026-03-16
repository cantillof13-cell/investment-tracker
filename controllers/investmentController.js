
const Investment = require("../models/Investment");

exports.crearInvestment = async (req, res) => {
    try {
        let nuevaInversion = new Investment(req.body)
        await nuevaInversion.save()
        res.json(nuevaInversion)
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al crear la inversión")
    }
}

//análisis del portafolio
exports.obtenerInvestments = async (req, res) => {
    try {
        const todasLasInversiones = await Investment.find().sort({ fecha: -1 })

        // resumen del portafolio del cliente
        const totalCostBasis = todasLasInversiones.reduce((sum, inv) => sum + inv.costBasis, 0)

        const conPrecio = todasLasInversiones.filter(inv => inv.currentPrice !== null)
        const totalCurrentValue = conPrecio.reduce((sum, inv) => sum + inv.currentValue, 0)
        const totalGainLoss = conPrecio.reduce((sum, inv) => sum + inv.gainLoss, 0)
        const totalGainLossPercent = totalCostBasis > 0
            ? parseFloat(((totalGainLoss / totalCostBasis) * 100).toFixed(2))
            : null

        // Peso de cada activo en el portafolio
        const posiciones = todasLasInversiones.map(inv => ({
            ...inv.toJSON(),
            weightByCost: totalCostBasis > 0
                ? parseFloat(((inv.costBasis / totalCostBasis) * 100).toFixed(2))
                : 0
        }))

        // Concentración por sector
        const sectorMap = {}
        todasLasInversiones.forEach(inv => {
            if (!sectorMap[inv.sector]) sectorMap[inv.sector] = 0
            sectorMap[inv.sector] += inv.costBasis
        })
        const sectorAllocation = Object.entries(sectorMap).map(([sector, valor]) => ({
            sector,
            costBasis: parseFloat(valor.toFixed(2)),
            weight: parseFloat(((valor / totalCostBasis) * 100).toFixed(2))
        }))

        // Sugerencia de rebalanceo: si algun activo tiene un  peso mayor a 25%
        const rebalanceSuggestions = posiciones
            .filter(p => p.weightByCost > 25)
            .map(p => ({
                ticker: p.ticker,
                currentWeight: p.weightByCost,
                suggestion: `Considerar reducir posición en ${p.ticker} (${p.weightByCost}% del portafolio). Meta sugerida: ≤ 25%.`
            }))

        res.json({
            resumen: {
                totalPositions: todasLasInversiones.length,
                totalCostBasis: parseFloat(totalCostBasis.toFixed(2)),
                totalCurrentValue: parseFloat(totalCurrentValue.toFixed(2)),
                totalGainLoss: parseFloat(totalGainLoss.toFixed(2)),
                totalGainLossPercent
            },
            sectorAllocation,
            rebalanceSuggestions,
            posiciones
        })
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error en el servidor")
    }
}

exports.obtenerInvestment = async (req, res) => {
    try {
        const inversionEncontrada = await Investment.findById(req.params.id)
        if (!inversionEncontrada) {
            return res.status(404).send("No existe la inversión")
        }
        res.json(inversionEncontrada)
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error en el servidor")
    }
}
exports.actualizarInvestment = async (req, res) => {
    try {
        const { ticker, companyName, sector, quantity, purchasePrice, currentPrice, notes } = req.body

        let inversionEncontrada = await Investment.findById(req.params.id)
        if (!inversionEncontrada) {
            return res.status(404).send("No existe la inversión")
        }

        // Solo actualiza los campos que lleguen en el body
        inversionEncontrada.ticker = ticker ?? 
        inversionEncontrada.ticker
        inversionEncontrada.companyName = companyName ??
        inversionEncontrada.companyName
        inversionEncontrada.sector = sector ??
        inversionEncontrada.sector
        inversionEncontrada.quantity = quantity ?? 
        inversionEncontrada.quantity
        inversionEncontrada.purchasePrice = purchasePrice ?? inversionEncontrada.purchasePrice
        inversionEncontrada.currentPrice = currentPrice ?? inversionEncontrada.currentPrice
        inversionEncontrada.notes = notes ?? 
        inversionEncontrada.notes

        await inversionEncontrada.save()
        res.json(inversionEncontrada)
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al actualizar")
    }
}

exports.actualizarPrecio = async (req, res) => {
    try {
        const { currentPrice } = req.body

        if (currentPrice === undefined || currentPrice === null) {
            return res.status(400).send("Se requiere el campo currentPrice")
        }

        let inversionEncontrada = await Investment.findById(req.params.id)
        if (!inversionEncontrada) {
            return res.status(404).send("No existe la inversión")
        }

        inversionEncontrada.currentPrice = currentPrice
        await inversionEncontrada.save()
        res.json(inversionEncontrada)
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al actualizar el precio")
    }
}

exports.eliminarInvestment = async (req, res) => {
    try {
        let inversionEncontrada = await Investment.findById(req.params.id)
        if (!inversionEncontrada) {
            return res.status(404).send("No existe la inversión")
        }
        await Investment.findByIdAndDelete(req.params.id)
        res.json({ mensaje: `Inversión en ${inversionEncontrada.ticker} eliminada correctamente` })
    } catch (error) {
        console.log(error)
        res.status(500).send("Hubo un error al eliminar")
    }
}
