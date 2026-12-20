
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

// Normalize and validate product variants
const normalizeVariants = (variants) => {
  if (!Array.isArray(variants)) {
    throw new Error("Variants must be an array.");
  }

  const seen = new Set();

  return variants.map((variant) => {
    const color = String(variant.color || "").trim();
    const size = String(variant.size || "").trim();
    const stock = Number(variant.stock);

    if (!color || !size) {
      throw new Error("Every variant must have a color and size.");
    }

    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error(
        "Variant stock must be a non-negative whole number."
      );
    }

    const combination = `${color.toLowerCase()}-${size.toLowerCase()}`;

    if (seen.has(combination)) {
      throw new Error(
        `Duplicate variant found: ${color} / ${size}`
      );
    }

    seen.add(combination);

    return { color, size, stock };
  });
};

// Normalize and validate images assigned to colours
const normalizeColorImages = (colorImages) => {
  if (!Array.isArray(colorImages)) {
    throw new Error("Color images must be an array.");
  }

  const seen = new Set();

  return colorImages.map((item) => {
    const color = String(item.color || "").trim();
    const image = String(item.image || "").trim();

    if (!color || !image) {
      throw new Error(
        "Every colour image must have a colour and image URL."
      );
    }

    const key = color.toLowerCase();

    if (seen.has(key)) {
      throw new Error(`Duplicate colour image found: ${color}`);
    }

    seen.add(key);

    return { color, image };
  });
};

// Ensure every variant colour has a corresponding image
const validateColorImageCoverage = (variants, colorImages) => {
  if (!variants || variants.length === 0) {
    return;
  }

  const variantColors = [
    ...new Set(variants.map((item) => item.color.toLowerCase())),
  ];

  const imageColors = new Set(
    colorImages.map((item) => item.color.toLowerCase())
  );

  const missingColors = variantColors.filter(
    (color) => !imageColors.has(color)
  );

  if (missingColors.length > 0) {
    throw new Error(
      `Please upload images for these colours: ${missingColors.join(", ")}`
    );
  }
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
      variants,
      colorImages,
    } = req.body;

    const productData = {
      name,
      category,
      price,
      image,
      description,
      sizes: normalizeArray(sizes),
      stock: Number(stock),
      colors: normalizeArray(colors),
      styles: normalizeArray(styles),
      occasions: normalizeArray(occasions),
      materials: normalizeArray(materials),
      gender: gender || "Unisex",
    };

    if (variants !== undefined) {
      productData.variants = normalizeVariants(variants);

      if (productData.variants.length > 0) {
        productData.sizes = [
          ...new Set(productData.variants.map((item) => item.size)),
        ];

        productData.colors = [
          ...new Set(productData.variants.map((item) => item.color)),
        ];
      }
    }

    if (colorImages !== undefined) {
      productData.colorImages = normalizeColorImages(colorImages);
    } else {
      productData.colorImages = [];
    }

    validateColorImageCoverage(
      productData.variants || [],
      productData.colorImages
    );

    const product = await Product.create(productData);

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
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const updates = { ...req.body };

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

    if (updates.variants !== undefined) {
      updates.variants = normalizeVariants(updates.variants);

      if (updates.variants.length > 0) {
        updates.sizes = [
          ...new Set(updates.variants.map((item) => item.size)),
        ];

        updates.colors = [
          ...new Set(updates.variants.map((item) => item.color)),
        ];

        updates.stock = updates.variants.reduce(
          (total, variant) => total + variant.stock,
          0
        );
      }
    }

    if (updates.colorImages !== undefined) {
      updates.colorImages = normalizeColorImages(updates.colorImages);
    }

    const finalVariants =
      updates.variants !== undefined
        ? updates.variants
        : product.variants;

    const finalColorImages =
      updates.colorImages !== undefined
        ? updates.colorImages
        : product.colorImages;

    validateColorImageCoverage(
      finalVariants || [],
      finalColorImages || []
    );

    if (
      updates.stock !== undefined &&
      (!Number.isInteger(Number(updates.stock)) ||
        Number(updates.stock) < 0)
    ) {
      return res.status(400).json({
        message: "Stock must be a valid non-negative whole number.",
      });
    }

    Object.keys(updates).forEach((key) => {
      product.set(key, updates[key]);
    });

    await product.save();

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
    const product = await Product.findByIdAndDelete(req.params.id);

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
