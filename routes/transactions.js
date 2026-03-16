const express = require("express")
const router = express.Router()
const {
    crearTransaction,
    obtenerTransactions,
    obtenerTransaction,
    actualizarTransaction,
    eliminarTransaction
} = require("../controllers/transactionController")

/**
 * @swagger
 * components:
 *   schemas:
 *     TransactionInput:
 *       type: object
 *       required:
 *         - tipo
 *         - ticker
 *         - quantity
 *         - price
 *       properties:
 *         tipo:
 *           type: string
 *           enum: [compra, venta]
 *           example: compra
 *         ticker:
 *           type: string
 *           example: AAPL
 *         companyName:
 *           type: string
 *           example: Apple Inc.
 *         quantity:
 *           type: number
 *           example: 10
 *         price:
 *           type: number
 *           example: 175.50
 *         notes:
 *           type: string
 *           example: Primera compra
 *
 *     TransactionResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 64b7f9e2c1234567890abcde
 *         tipo:
 *           type: string
 *           example: compra
 *         ticker:
 *           type: string
 *           example: AAPL
 *         companyName:
 *           type: string
 *           example: Apple Inc.
 *         quantity:
 *           type: number
 *           example: 10
 *         price:
 *           type: number
 *           example: 175.50
 *         total:
 *           type: number
 *           example: 1755.00
 *         fecha:
 *           type: string
 *           format: date
 */

/**
 * @swagger
 * /api/transactions:
 *   get:
 *     summary: Obtener todas las transacciones con resumen
 *     tags: [Transactions]
 *     responses:
 *       200:
 *         description: Lista de transacciones con resumen
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 resumen:
 *                   type: object
 *                 transactions:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TransactionResponse'
 */
router.get("/transactions", obtenerTransactions)

/**
 * @swagger
 * /api/transactions/{id}:
 *   get:
 *     summary: Obtener una transacción por ID
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Transacción encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TransactionResponse'
 *       404:
 *         description: Transacción no encontrada
 */
router.get("/transactions/:id", obtenerTransaction)

/**
 * @swagger
 * /api/transactions:
 *   post:
 *     summary: Crear una nueva transacción
 *     tags: [Transactions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionInput'
 *     responses:
 *       200:
 *         description: Transacción creada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TransactionResponse'
 *       500:
 *         description: Error al crear la transacción
 */
router.post("/transactions", crearTransaction)

/**
 * @swagger
 * /api/transactions/{id}:
 *   put:
 *     summary: Actualizar una transacción
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionInput'
 *     responses:
 *       200:
 *         description: Transacción actualizada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TransactionResponse'
 *       404:
 *         description: Transacción no encontrada
 */
router.put("/transactions/:id", actualizarTransaction)

/**
 * @swagger
 * /api/transactions/{id}:
 *   delete:
 *     summary: Eliminar una transacción
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Transacción eliminada correctamente
 *       404:
 *         description: Transacción no encontrada
 */
router.delete("/transactions/:id", eliminarTransaction)

module.exports = router