import {reserveStock} from '../service/stock.service.js';
const isPositiveInt = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value > 0;

export async function reserveStockController(req, res) {
    const {productSKUId, quantity}  =req.body ?? {};
    const userId = req.userId;

    if(!isPositiveInt(productSKUId)) {
        return res.status(400).json({
            message: 'productId and qunatity must be positive integer'
        });
    } 

    if(!isPositiveInt(quantity) || quantity < 1) return res.status(400).json({message: 'INVALID quantity!'});

    try {
        const reservation = await reserveStock(userId, productSKUId, quantity);
        return res.status(200).json(reservation);
    } catch(error) {
        console.error(error);
        return res.status(500).json({message: 'Could not reserve stock'});
    }
}