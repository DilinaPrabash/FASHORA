
const Product = require("../models/Product");

// Convert comma-separated values or arrays into clean arrays
const normalizeArray = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

// Get available products (Customer)
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isAvailable: true,
    }).sort({ createdAt: -1 });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

// Get all products (Admin)
const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

// Get single product
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(400).json({
      message: "Invalid product ID",
    });
  }
};

// Create product (Admin)
const createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      image,
      description,
      sizes,
      stock,
      colors,
      styles,
      occasions,
      materials,
      gender,
    } = req.body;

    const product = await Product.create({
      name,
      category,
      price,
      image,
      description,
      sizes: normalizeArray(sizes),
      stock,
      colors: normalizeArray(colors),
      styles: normalizeArray(styles),
      occasions: normalizeArray(occasions),
      materials: normalizeArray(materials),
      gender: gender || "Unisex",
      isAvailable: Number(stock) > 0,
    });

    res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to create product",
      error: error.message,
    });
  }
};

// Update product (Admin)
const updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };

    // Normalize array fields only when provided
    const arrayFields = [
      "sizes",
      "colors",
      "styles",
      "occasions",
      "materials",
    ];

    arrayFields.forEach((field) => {
      if (updates[field] !== undefined) {
        updates[field] = normalizeArray(updates[field]);
      }
    });

    // Update stock availability
    if (updates.stock !== undefined) {
      updates.stock = Number(updates.stock);

      if (!Number.isFinite(updates.stock) || updates.stock < 0) {
        return res.status(400).json({
          message: "Stock must be a valid non-negative number.",
        });
      }

      updates.isAvailable = updates.stock > 0;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update product",
      error: error.message,
    });
  }
};

// Delete product (Admin)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to delete product",
      error: error.message,
    });
  }
};

module.exports = {
  getProducts,
  getAdminProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
