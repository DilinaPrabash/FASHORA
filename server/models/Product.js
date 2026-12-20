
const mongoose = require("mongoose");

// Individual size + colour combination
const variantSchema = new mongoose.Schema(
  {
    color: {
      type: String,
      required: true,
      trim: true,
    },

    size: {
      type: String,
      required: true,
      trim: true,
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    _id: true,
  }
);

// One image for each colour
const colorImageSchema = new mongoose.Schema(
  {
    color: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["Women", "Men", "Shoes", "Accessories"],
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Main product image (fallback)
    image: {
      type: String,
      required: true,
    },

    // Images assigned to individual colours
    colorImages: {
      type: [colorImageSchema],
      default: [],
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    // AI Fashion Stylist attributes
    colors: {
      type: [String],
      default: [],
    },

    styles: {
      type: [String],
      default: [],
    },

    occasions: {
      type: [String],
      default: [],
    },

    materials: {
      type: [String],
      default: [],
    },

    gender: {
      type: String,
      enum: ["Women", "Men", "Unisex"],
      default: "Unisex",
    },

    sizes: {
      type: [String],
      default: [],
    },

    // Size + Colour based inventory
    variants: {
      type: [variantSchema],
      default: [],
    },

    // Total stock across all variants
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Automatically calculate total stock from variants
productSchema.pre("save", function () {
  if (this.variants && this.variants.length > 0) {
    this.stock = this.variants.reduce(
      (total, variant) => total + variant.stock,
      0
    );
  }

  this.isAvailable = this.stock > 0;
});

module.exports = mongoose.model("Product", productSchema);
