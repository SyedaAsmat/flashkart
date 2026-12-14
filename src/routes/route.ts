import express from 'express';
import { checkoutController } from '../controller/checkout.controller.js';
import { reserveStockController } from '../controller/stock.controller.js';
const router = express.Router();

router.post('/cart/reserve', reserveStockController);
router.post('/order/checkout', checkoutController);

export default router;