var express = require('express');
var router = express.Router();
var productSchema = require('../models/product.model');
var orderSchema = require('../models/order.model');
const { Schema } = require('mongoose');

router.get('/', async function(req, res){
  try {
    const products = await productSchema.find({})
    if (!products) {
      return res.status(404).json({
        status: 404,
        message: "there is no procduct",
        data: products
      })
    }
    res.status(200).json({
        status: 200,
        message: "get all products successfully",
        data: products
      })
  } catch (error) {
    res.status(500).json({
        status: 500,
        message: error.message,
        data: error
      })
  }
})

router.get('/:id', async function(req, res) {
  try {
    const productId = req.params.id;
    const product = await productSchema.findById(productId);
    if (!product) {
      return res.status(404).json({
        status: 404,
        message: "product not found",
        data: product
      })
    }
    res.status(200).json({
      status: 200,
      message: "get product sucess",
      data: product
    })
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
      data: error
    })
  }
})

router.get('/:id/order', async function(req, res) {
  try {
    const productId = req.params.id;
    const product = await productSchema.findById(productId);
    if (!product) {
      return res.status(404).json({
        staus: 404,
        message: "product not found",
        data: product
      })
    }

    const orders = await orderSchema
      .find({ product: productId })
      .populate('product', 'name price');
    if (orders.length === 0) {
      return res.status(400).json({
        status: 400,
        message: "there is no order of this product",
        data: orders
      })
    }

    res.status(200).json({
      status: 200,
      message: `get order successfully, there are ${orders.length} order`,
      data: orders
    })

  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
      data: error
    })
  }
})

router.post('/', async function (req, res) {
  try {
    const { name, price, stock } = await req.body;
    const newProduct = new productSchema({ name, price, stock });
    if (!name || !price || !stock) {
      return res.status(400).json({
        status: 400,
        message: "name, price and stock are required",
        data: { name, price, stock }
      })
    }

    const excistProduct = await productSchema.findOne({ name });
    if (excistProduct) {
      return res.status(400).json({
        status: 400,
        message: "this product is already excist",
        data: excistProduct.name
      })
    }

    await newProduct.save();
    res.status(201).json({
      status: 201,
      message: "create product success",
      data: newProduct
    })
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
      data: error
    })
  }
})

router.post('/:id/order', async function(req, res){
  try {
    const productId = req.params.id;
    const { quantity } = req.body;
    if (!quantity) {
      return res.status(400).json({
        status: 400,
        message: "quantity are required",
        data: quantity
      })
    }

    const product = await productSchema.findById(productId);
    if (!product) {
      return res.status(404).json({
        status: 404,
        message: "product not found",
        data: product
      })
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        status: 400,
        message: `requested order of product is exceed the product's stock ${product.stock}`,
        data: quantity
      })
    }

    const totalPrice = quantity * product.price;
    const newOrder = new orderSchema({
      product: productId,
      productName: product.name,
      quantity: quantity,
      totalPrice: totalPrice
    })

    await newOrder.save();

    product.stock -= quantity;
    await product.save();

    res.status(201).json({
      status: 201,
      message: "order created successfully",
      data: newOrder
    })

  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
      data: error
    })
  }
})

router.put('/:id', async function (req, res) {
  try {
    const productId = req.params.id;
    const { name, price, stock } = req.body;

    if (!name || !price || !stock) {
      return res.status(400).json({
        status: 400,
        message: "name, price and stock are required",
        data: {name, price, stock}
      })
    }

    const product = await productSchema.findByIdAndUpdate(productId, { name, price, stock }, { new: true });
    if (!product) {
      return res.status(404).json({
        status: 404,
        message: "product not found",
        data: product
      })
    }

    res.status(200).json({
      status: 200,
      message: "product updated successfully",
      data: product
    })
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
      data: error
    })
  }
})

router.delete('/:id', async function(req, res) {
  try {
    const productId = req.params.id;
    const product = await productSchema.findByIdAndDelete(productId)
    if (!product) {
      return res.status(404).json({
        status: 404,
        message: "product not found",
        data: product
      })
    }

    res.status(200).json({
      status: 200,
      message: "product deleted",
      data: product
    })

  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
      data: error
    })
  }
})

module.exports = router;