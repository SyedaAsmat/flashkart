import {reserveStock} from '../service/stock.service.js';
const isPositiveInt = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value > 0;

export async function reserveStockController(req, res) {
    const {productSKUId, quantity} = req.body ?? {};
    const userId = req.userId;

    // console.log(req.body, productSKUId, quantity);

    if(!productSKUId || !quantity) return res.status(400).json({message: "Required fields are missing, please check!"});

    if (typeof productSKUId !== 'string' || !productSKUId.trim()) {
        return res.status(400).json({
            message: 'Invalid product SKU'
        });
    }

    if(!isPositiveInt(quantity) || quantity < 1) return res.status(400).json({message: 'Quantity must be a positive integer'});

    try {
        const reservation = await reserveStock(userId, productSKUId.trim(), quantity);
        return res.status(200).json(reservation);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Could not reserve stock' });
    }
}