const mongoose = require('mongoose');
const productModel = require('./product.model');
const { Schema } = mongoose;


const orderSchema = new Schema({
    product: { type: Schema.Types.ObjectId, ref: 'product' },
    productName : { type: String },        
    quantity: { type: Number },
    totalPrice: { type: Number }
}, {
    timestamps: true
}
);

module.exports = mongoose.model('order', orderSchema);