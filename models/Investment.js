const mongoose = require("mongoose");

const InvestmentSchema = mongoose.Schema({
    fecha: {
        type: Date,
        default: Date.now
    },
    ticker: {
        type: String,
        required: true,
        uppercase: true,
        trim: true
    },
    companyName: {
        type: String,
        trim: true,
        default: ""
    },
    sector: {
        type: String,
        enum: [
            "Tecnología", "Salud", "Finanzas", "Energía",
            "Consumo", "Inmobiliario", "Materiales",
            "Industrial", "Utilities", "Comunicaciones", "Otro"
        ],
        default: "Otro"
    },
    quantity: {
        type: Number,
        required: true
    },
    purchasePrice: {
        type: Number,
        required: true
    },
    currentPrice: {
        type: Number,
        default: null
    },
    notes: {
        type: String,
        default: ""
    }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
})

// Virtuales: se calculan solos, no se guardan en la BD
InvestmentSchema.virtual("costBasis").get(function () {
    return parseFloat((this.quantity * this.purchasePrice).toFixed(2))
})

InvestmentSchema.virtual("currentValue").get(function () {
    if (this.currentPrice === null) return null
    return parseFloat((this.quantity * this.currentPrice).toFixed(2))
})

InvestmentSchema.virtual("gainLoss").get(function () {
    if (this.currentPrice === null) return null
    return parseFloat((this.quantity * (this.currentPrice - this.purchasePrice)).toFixed(2))
})

InvestmentSchema.virtual("gainLossPercent").get(function () {
    if (this.currentPrice === null) return null
    return parseFloat((((this.currentPrice - this.purchasePrice) / this.purchasePrice) * 100).toFixed(2))
})

module.exports = mongoose.model("Investment", InvestmentSchema)
