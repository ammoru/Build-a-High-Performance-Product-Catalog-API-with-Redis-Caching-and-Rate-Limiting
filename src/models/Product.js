const mongoose = require('mongoose');
const { VALIDATION_MESSAGES } = require('../utils/constants');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, VALIDATION_MESSAGES.NAME_REQUIRED],
      trim: true,
      minlength: 1,
      maxlength: 255,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    price: {
      type: Number,
      required: [true, VALIDATION_MESSAGES.PRICE_REQUIRED],
      min: [0, VALIDATION_MESSAGES.PRICE_MIN],
      validate: {
        validator: Number.isFinite,
        message: VALIDATION_MESSAGES.PRICE_NUMBER,
      },
    },
    category: {
      type: String,
      required: [true, VALIDATION_MESSAGES.CATEGORY_REQUIRED],
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    sku: {
      type: String,
      required: [true, VALIDATION_MESSAGES.SKU_REQUIRED],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: 1,
      maxlength: 50,
    },
    stock: {
      type: Number,
      required: [true, VALIDATION_MESSAGES.STOCK_REQUIRED],
      min: [0, VALIDATION_MESSAGES.STOCK_MIN],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be an integer',
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for performance
productSchema.index({ sku: 1 });
productSchema.index({ category: 1 });
productSchema.index({ name: 'text' });
productSchema.index({ createdAt: -1 });

// Virtual for available status
productSchema.virtual('available').get(function () {
  return this.stock > 0;
});

// Pre-save hook to handle unique constraint errors
productSchema.pre('save', function (next) {
  if (this.isModified('name') && this.name) {
    this.name = this.name.trim();
  }
  next();
});

// Static method to check if SKU exists
productSchema.statics.skuExists = async function (sku, excludeId = null) {
  const query = { sku: sku.toUpperCase() };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  const product = await this.findOne(query);
  return !!product;
};

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
