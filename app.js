require("dotenv").config();
const express = require("express");
const router = require("./routes/investments");
const authRouter = require("./routes/auth");
const swaggerUI = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors());

// rutas
app.use("/api", router);
app.use("/api/auth", authRouter);
app.use("/api", require("./routes/transactions"));

// swagger
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec));

app.get("/", (req, res) => {
    res.send("Hola, bienvenido al servidor de Investment Tracker");
});

module.exports = app;

