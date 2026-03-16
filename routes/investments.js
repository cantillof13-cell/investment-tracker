const express = require("express");
const router = express.Router();
const {
    crearInvestment,
    obtenerInvestments,
    obtenerInvestment,
    actualizarInvestment,
    actualizarPrecio,
    eliminarInvestment
} = require("../controllers/investmentController");

/**
 * @swagger
 * components:
 *   schemas:
 *     InvestmentInput:
 *       type: object
 *       required:
 *         - ticker
 *         - quantity
 *         - purchasePrice
 *       properties:
 *         ticker:
 *           type: string
 *         companyName:
 *           type: string
 *         sector:
 *           type: string
 *         quantity:
 *           type: number
 *         purchasePrice:
 *           type: number
 *         currentPrice:
 *           type: number
 *         notes:
 *           type: string
 *
 *     InvestmentResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         ticker:
 *           type: string
 *         companyName:
 *           type: string
 *         sector:
 *           type: string
 *         quantity:
 *           type: number
 *         purchasePrice:
 *           type: number
 *         currentPrice:
 *           type: number
 *         notes:
 *           type: string
 *         fecha:
 *           type: string
 *           format: date
 *         costBasis:
 *           type: number
 *         currentValue:
 *           type: number
 *         gainLoss:
 *           type: number
 *         gainLossPercent:
 *           type: number
 */

/**
 * @swagger
 * /api/investments:
 *   get:
 *     summary: Obtener portafolio completo con análisis de riesgo
 *     tags: [Investments]
 *     responses:
 *       200:
 *         description: Portafolio con resumen, sectores y posiciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 resumen:
 *                   type: object
 *                 sectorAllocation:
 *                   type: array
 *                 rebalanceSuggestions:
 *                   type: array
 *                 posiciones:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/InvestmentResponse'
 */
router.get("/investments", obtenerInvestments);

/**
 * @swagger
 * /api/investments/{id}:
 *   get:
 *     summary: Obtener una inversión por ID
 *     tags: [Investments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Inversión encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InvestmentResponse'
 *       404:
 *         description: Inversión no encontrada
 */
router.get("/investments/:id", obtenerInvestment);

/**
 * @swagger
 * /api/investments:
 *   post:
 *     summary: Crear una nueva inversión
 *     tags: [Investments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/InvestmentInput'
 *     responses:
 *       200:
 *         description: Inversión creada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InvestmentResponse'
 *       500:
 *         description: Error al crear la inversión
 */
router.post("/investments", crearInvestment);

/**
 * @swagger
 * /api/investments/{id}:
 *   put:
 *     summary: Actualizar una inversión completa
 *     tags: [Investments]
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
 *             $ref: '#/components/schemas/InvestmentInput'
 *     responses:
 *       200:
 *         description: Inversión actualizada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InvestmentResponse'
 *       404:
 *         description: Inversión no encontrada
 */
router.put("/investments/:id", actualizarInvestment);

/**
 * @swagger
 * /api/investments/{id}/price:
 *   patch:
 *     summary: Actualizar solo el precio actual de una inversión
 *     tags: [Investments]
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
 *             type: object
 *             required:
 *               - currentPrice
 *             properties:
 *               currentPrice:
 *                 type: number
 *                 example: 192.35
 *     responses:
 *       200:
 *         description: Precio actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InvestmentResponse'
 *       404:
 *         description: Inversión no encontrada
 */
router.patch("/investments/:id/price", actualizarPrecio);

/**
 * @swagger
 * /api/investments/{id}:
 *   delete:
 *     summary: Eliminar una inversión
 *     tags: [Investments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Inversión eliminada correctamente
 *       404:
 *         description: Inversión no encontrada
 */
router.delete("/investments/:id", eliminarInvestment);

module.exports = router;