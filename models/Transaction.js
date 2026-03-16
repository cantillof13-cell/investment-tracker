const mongoose = require("mongoose");

const TransactionSchema = mongoose.Schema({
    fecha: {
        type: Date,
        default: Date.now
    },
    tipo: {
        type: String,
        required: true,
        enum: ["compra", "venta"]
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
    quantity: {
        type: Number,
        required: true,
        min: [0.0001, "La cantidad debe ser mayor a 0"]
    },
    price: {
        type: Number,
        required: true,
        min: [0.0001, "El precio debe ser mayor a 0"]
    },
    notes: {
        type: String,
        trim: true,
        default: ""
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
})

// total de la transaccion
TransactionSchema.virtual("total").get(function () {
    return parseFloat((this.quantity * this.price).toFixed(2))
})

module.exports = mongoose.model("Transaction", TransactionSchema)