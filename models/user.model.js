const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { Schema } = mongoose;

const userSchema = new Schema({
    name: { type: String },
    age: { type: Number },
    password: { type: String },
    email: { type: String },
    phone: { type: String },
    approvalStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    }
}, {
    timestamps: true
}
);

module.exports = mongoose.model('user', userSchema);