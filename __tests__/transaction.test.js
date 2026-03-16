const request = require("supertest")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server")

const app = require("../app")
const Transaction = require("../models/Transaction")

jest.setTimeout(30000)

let mongoServer

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create()
    const uri = mongoServer.getUri()
    await mongoose.connect(uri, { dbName: "test" })
})

afterAll(async () => {
    await mongoose.disconnect()
    if (mongoServer) await mongoServer.stop()
})

beforeEach(async () => {
    await Transaction.deleteMany({})
})

describe("Transaction API", () => {

    // ── POST ────────────────────────────────────────────
    test("POST - debe crear una transacción de compra", async () => {
        const nuevaTransaction = {
            tipo: "compra",
            ticker: "AAPL",
            companyName: "Apple Inc.",
            quantity: 10,
            price: 175.50
        }

        const resp = await request(app)
            .post("/api/transactions")
            .send(nuevaTransaction)
            .expect(200)

        expect(resp.body).toHaveProperty("_id")
        expect(resp.body.ticker).toBe("AAPL")
        expect(resp.body.tipo).toBe("compra")
        expect(resp.body.total).toBe(1755)

        const transactionEnDB = await Transaction.findById(resp.body._id)
        expect(transactionEnDB).not.toBeNull()
    })

    // ── GET ALL ─────────────────────────────────────────
    test("GET - debe retornar todas las transacciones con resumen", async () => {
        await Transaction.create({
            tipo: "compra",
            ticker: "MSFT",
            quantity: 5,
            price: 300.00
        })
        await Transaction.create({
            tipo: "venta",
            ticker: "MSFT",
            quantity: 2,
            price: 320.00
        })

        const resp = await request(app)
            .get("/api/transactions")
            .expect(200)

        expect(resp.body).toHaveProperty("resumen")
        expect(resp.body).toHaveProperty("transactions")
        expect(resp.body.transactions.length).toBe(2)
        expect(resp.body.resumen.totalCompras).toBe(1500)
        expect(resp.body.resumen.totalVentas).toBe(640)
    })

    // ── GET ONE ─────────────────────────────────────────
    test("GET /:id - debe retornar una transacción por ID", async () => {
        const transaction = await Transaction.create({
            tipo: "compra",
            ticker: "TSLA",
            quantity: 3,
            price: 200.00
        })

        const resp = await request(app)
            .get(`/api/transactions/${transaction._id}`)
            .expect(200)

        expect(resp.body.ticker).toBe("TSLA")
        expect(resp.body.tipo).toBe("compra")
    })

    test("GET /:id - debe retornar 404 si no existe", async () => {
        const idFalso = new mongoose.Types.ObjectId()

        await request(app)
            .get(`/api/transactions/${idFalso}`)
            .expect(404)
    })

    // ── PUT ─────────────────────────────────────────────
    test("PUT - debe actualizar una transacción", async () => {
        const transaction = await Transaction.create({
            tipo: "compra",
            ticker: "GOOGL",
            quantity: 2,
            price: 150.00
        })

        const resp = await request(app)
            .put(`/api/transactions/${transaction._id}`)
            .send({ tipo: "compra", ticker: "GOOGL", quantity: 5, price: 150.00 })
            .expect(200)

        expect(resp.body.quantity).toBe(5)
    })

    // ── DELETE ──────────────────────────────────────────
    test("DELETE - debe eliminar una transacción", async () => {
        const transaction = await Transaction.create({
            tipo: "venta",
            ticker: "AMZN",
            quantity: 1,
            price: 180.00
        })

        await request(app)
            .delete(`/api/transactions/${transaction._id}`)
            .expect(200)

        const eliminada = await Transaction.findById(transaction._id)
        expect(eliminada).toBeNull()
    })

})