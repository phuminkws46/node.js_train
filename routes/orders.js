var express = require('express');
var router = express.Router();
var orderSchema = require('../models/order.model');
const { Schema } = require('mongoose');

router.get('/', async function(req, res){
    try {
        const orders = await orderSchema.find({});
        if (!orders) {
            return res.status(404).json({
                status: 404,
                message: "there is no order",
                data: orders
            })
        }
        res.status(200).json({
            status: 200,
            message: "get all orders successfully",
            data: orders
        })
    } catch (error) {
        res.status(500).json({
            status: 500,
            message: error.message,
            data: orders
        })
    }
})

module.exports = router;