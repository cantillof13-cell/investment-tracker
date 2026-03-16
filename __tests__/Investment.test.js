const request = require("supertest")
const mongoose = require("mongoose")
const { MongoMemoryServer } = require("mongodb-memory-server")

const app = require("../app")
const Investment = require("../models/Investment")

jest.setTimeout(30000)

let mongoServer


beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create()
    const uri = mongoServer.getUri()
    await mongoose.connect(uri, { dbName: "test" })
})
//conectar la base
afterAll(async () => {
    await mongoose.disconnect()
    if (mongoServer) await mongoServer.stop()
})


beforeEach(async () => {
    await Investment.deleteMany({})
})

describe("Investment API", () => {


    test("POST-debe crear una inversión", async () => {
        const nuevaInversion = {
            ticker: "AAPL",
            companyName: "Apple Inc.",
            sector: "Tecnología",
            quantity: 10,
            purchasePrice: 175.50,
            currentPrice: 185.00
        }

        const resp = await request(app)
            .post("/api/investments")
            .send(nuevaInversion)
            .expect(200)

        expect(resp.body).toHaveProperty("_id")
        expect(resp.body.ticker).toBe("AAPL")
        expect(resp.body.quantity).toBe(10)
        expect(resp.body.purchasePrice).toBe(175.50)

        // verificar que se guardo en la base
        const inversionEnDB = await Investment.findById(resp.body._id)
        expect(inversionEnDB).not.toBeNull()
    })


    test("GET-Posicciones en el portafolio", async () => {
        await Investment.create({
            ticker: "MSFT",
            companyName: "Microsoft",
            sector: "Tecnología",
            quantity: 5,
            purchasePrice: 300.00,
            currentPrice: 320.00
        })

        const resp = await request(app)
            .get("/api/investments")
            .expect(200)

        expect(resp.body).toHaveProperty("posiciones")
        expect(resp.body).toHaveProperty("resumen")
        expect(resp.body.posiciones.length).toBe(1)
        expect(resp.body.posiciones[0].ticker).toBe("MSFT")
    })
// Verifico la inversion segun el id que le corresponde
    test("GET/ ID: Buscar una inversion por Id", async () => {
        const inversion = await Investment.create({
            ticker: "TSLA",
            companyName: "Tesla",
            sector: "Industrial",
            quantity: 3,
            purchasePrice: 200.00
        })

        const resp = await request(app)
            .get(`/api/investments/${inversion._id}`)
            .expect(200)

        expect(resp.body.ticker).toBe("TSLA")
        expect(resp.body.quantity).toBe(3)
    })

    test("SI no exixste da un 404", async () => {
        const idFalso = new mongoose.Types.ObjectId()

        await request(app)
            .get(`/api/investments/${idFalso}`)
            .expect(404)
    })

    test("PUT-debe actualizar una inversión", async () => {
        const inversion = await Investment.create({
            ticker: "GOOGL",
            companyName: "Google",
            sector: "Tecnología",
            quantity: 2,
            purchasePrice: 150.00
        })

        const resp = await request(app)
            .put(`/api/investments/${inversion._id}`)
            .send({ ticker: "GOOGL", quantity: 5, purchasePrice: 150.00 })
            .expect(200)

        expect(resp.body.quantity).toBe(5)
    })
// actualiza elprecio de la accion
    test("PATCH-debe actualizar solo el precio actual", async () => {
        const inversion = await Investment.create({
            ticker: "NVDA",
            companyName: "NVIDIA",
            sector: "Tecnología",
            quantity: 4,
            purchasePrice: 800.00,
            currentPrice: 820.00
        })

        const resp = await request(app)
            .patch(`/api/investments/${inversion._id}/price`)
            .send({ currentPrice: 875.00 })
            .expect(200)

        expect(resp.body.currentPrice).toBe(875.00)
        expect(resp.body.ticker).toBe("NVDA")
    })

// si se desea eliminar una accion del portafolio
    test("DELETE-debe eliminar una inversion", async () => {
        const inversion = await Investment.create({
            ticker: "AMZN",
            companyName: "Amazon",
            sector: "Consumo",
            quantity: 1,
            purchasePrice: 180.00
        })

        await request(app)
            .delete(`/api/investments/${inversion._id}`)
            .expect(200)
// confirmamos si de verdad se elimino de la base de datos :3
        const eliminada = await Investment.findById(inversion._id)
        expect(eliminada).toBeNull()
    })

})