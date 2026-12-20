
import { useEffect, useState } from "react";
import {
  Search,
  Package,
  Trash2,
  RefreshCw,
  Plus,
  X,
  ImagePlus,
  Pencil,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const initialForm = {
  name: "",
  category: "Women",
  price: "",
  description: "",
  sizes: "S, M, L, XL",
  stock: "",
  colors: "",
  styles: "",
  occasions: "",
  materials: "",
  gender: "Unisex",
};

const parseCommaSeparated = (value) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const createEmptyVariant = () => ({
  color: "",
  size: "",
  stock: 0,
});

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  // Variant inventory
  const [manageVariants, setManageVariants] = useState(false);
  const [variantRows, setVariantRows] = useState([]);

  // Colour-specific images
  const [colorImageRows, setColorImageRows] = useState([]);

  const totalVariantStock = variantRows.reduce(
    (total, variant) =>
      total + (Number(variant.stock) || 0),
    0
  );

  // Fetch all admin products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/products/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load products"
        );
      }

      setProducts(
        Array.isArray(data) ? data : data.products || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Synchronize image rows with unique variant colours
  useEffect(() => {
    const uniqueColors = [
      ...new Map(
        variantRows
          .map((variant) => variant.color.trim())
          .filter(Boolean)
          .map((color) => [color.toLowerCase(), color])
      ).values(),
    ];

    setColorImageRows((previous) => {
      return uniqueColors.map((color) => {
        const existing = previous.find(
          (item) =>
            item.color.toLowerCase() === color.toLowerCase()
        );

        return (
          existing || {
            color,
            image: "",
            file: null,
            previewUrl: "",
          }
        );
      });
    });
  }, [variantRows]);

  // Clear main image preview
  const clearImagePreview = () => {
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl("");
    setSelectedImage(null);
  };

  // Clear colour image previews
  const clearColorImagePreviews = () => {
    colorImageRows.forEach((item) => {
      if (item.previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(item.previewUrl);
      }
    });

    setColorImageRows([]);
  };

  // Open Add Product Modal
  const openAddModal = () => {
    clearImagePreview();
    clearColorImagePreviews();

    setEditingProduct(null);
    setFormData(initialForm);
    setVariantRows([]);
    setManageVariants(false);
    setFormError("");
    setShowModal(true);
  };

  // Open Edit Product Modal
  const openEditModal = (product) => {
    clearImagePreview();
    clearColorImagePreviews();

    const existingVariants = Array.isArray(product.variants)
      ? product.variants
      : [];

    setEditingProduct(product);

    setFormData({
      name: product.name || "",
      category: product.category || "Women",
      price: product.price ?? "",
      description: product.description || "",
      sizes: Array.isArray(product.sizes)
        ? product.sizes.join(", ")
        : "",
      stock: product.stock ?? 0,
      colors: Array.isArray(product.colors)
        ? product.colors.join(", ")
        : "",
      styles: Array.isArray(product.styles)
        ? product.styles.join(", ")
        : "",
      occasions: Array.isArray(product.occasions)
        ? product.occasions.join(", ")
        : "",
      materials: Array.isArray(product.materials)
        ? product.materials.join(", ")
        : "",
      gender: product.gender || "Unisex",
    });

    setVariantRows(
      existingVariants.map((variant) => ({
        color: variant.color || "",
        size: variant.size || "",
        stock: variant.stock ?? 0,
      }))
    );

    // Load existing colour images
    setColorImageRows(
      (product.colorImages || []).map((item) => ({
        color: item.color,
        image: item.image,
        file: null,
        previewUrl: item.image,
      }))
    );

    setManageVariants(existingVariants.length > 0);

    setPreviewUrl(product.image || "");
    setFormError("");
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    if (saving) return;

    clearImagePreview();
    clearColorImagePreviews();

    setEditingProduct(null);
    setFormData(initialForm);
    setVariantRows([]);
    setManageVariants(false);
    setFormError("");
    setShowModal(false);
  };

  // Delete product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/products/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete product"
        );
      }

      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle form changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Enable variant inventory
  const enableVariantInventory = () => {
    setManageVariants(true);
    setVariantRows([createEmptyVariant()]);
    setFormError("");
  };

  // Add another variant
  const addVariantRow = () => {
    setVariantRows((prev) => [
      ...prev,
      createEmptyVariant(),
    ]);

    setFormError("");
  };

  // Update a variant
  const updateVariant = (index, field, value) => {
    setVariantRows((prev) =>
      prev.map((variant, i) =>
        i === index
          ? { ...variant, [field]: value }
          : variant
      )
    );
  };

  // Remove a variant
  const removeVariant = (index) => {
    setVariantRows((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Handle main image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setFormError("");

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  // Handle colour image selection
  const handleColorImageChange = (color, file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid colour image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError(
        "Colour image size must be less than 5MB."
      );
      return;
    }

    setFormError("");

    setColorImageRows((previous) =>
      previous.map((item) => {
        if (
          item.color.toLowerCase() !== color.toLowerCase()
        ) {
          return item;
        }

        if (item.previewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(item.previewUrl);
        }

        return {
          ...item,
          file,
          previewUrl: URL.createObjectURL(file),
        };
      })
    );
  };

  // Upload a single image to Supabase
  const uploadSingleImage = async (file, token) => {
    const imageFormData = new FormData();

    imageFormData.append("image", file);

    const response = await fetch(
      `${API_URL}/products/upload-image`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: imageFormData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Image upload failed"
      );
    }

    if (!data.imageUrl) {
      throw new Error(
        "Image URL was not returned by the server."
      );
    }

    return data.imageUrl;
  };

  // Validate variants
  const validateVariants = () => {
    if (!manageVariants) return true;

    if (variantRows.length === 0) {
      setFormError(
        "Please add at least one product variant."
      );
      return false;
    }

    const combinations = new Set();

    for (let i = 0; i < variantRows.length; i++) {
      const variant = variantRows[i];

      if (
        !variant.color.trim() ||
        !variant.size.trim()
      ) {
        setFormError(
          `Please enter both colour and size for variant ${i + 1}.`
        );
        return false;
      }

      const stock = Number(variant.stock);

      if (!Number.isInteger(stock) || stock < 0) {
        setFormError(
          `Variant ${i + 1} stock must be a whole number of 0 or more.`
        );
        return false;
      }

      const combination =
        `${variant.color.trim().toLowerCase()}-${variant.size.trim().toLowerCase()}`;

      if (combinations.has(combination)) {
        setFormError(
          `Duplicate variant found: ${variant.color} / ${variant.size}.`
        );
        return false;
      }

      combinations.add(combination);
    }

    return true;
  };

  // Validate colour images
  const validateColorImages = () => {
    if (!manageVariants) return true;

    const uniqueColors = [
      ...new Map(
        variantRows
          .map((variant) => variant.color.trim())
          .filter(Boolean)
          .map((color) => [color.toLowerCase(), color])
      ).values(),
    ];

    for (const color of uniqueColors) {
      const imageRow = colorImageRows.find(
        (item) =>
          item.color.toLowerCase() === color.toLowerCase()
      );

      if (!imageRow || (!imageRow.image && !imageRow.file)) {
        setFormError(
          `Please upload an image for ${color}.`
        );
        return false;
      }
    }

    return true;
  };

  // Add or Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editingProduct && !selectedImage) {
      setFormError("Please select a product image.");
      return;
    }

    if (editingProduct && !previewUrl) {
      setFormError("Please select a product image.");
      return;
    }

    if (!validateVariants()) return;

    if (!validateColorImages()) return;

    if (!manageVariants) {
      const stock = Number(formData.stock);

      if (!Number.isInteger(stock) || stock < 0) {
        setFormError(
          "Stock must be a whole number of 0 or more."
        );
        return;
      }
    }

    if (
      !formData.name.trim() ||
      !formData.description.trim() ||
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) < 0
    ) {
      setFormError(
        "Please enter valid product details."
      );
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login as an admin.");
      }

      setUploadingImage(true);

      // Main product image
      let imageUrl = editingProduct
        ? editingProduct.image
        : null;

      if (selectedImage) {
        imageUrl = await uploadSingleImage(
          selectedImage,
          token
        );
      }

      // Upload colour-specific images
      const uploadedColorImages = [];

      if (manageVariants) {
        const uniqueColors = [
          ...new Map(
            variantRows
              .map((variant) => variant.color.trim())
              .filter(Boolean)
              .map((color) => [color.toLowerCase(), color])
          ).values(),
        ];

        for (const color of uniqueColors) {
          const imageRow = colorImageRows.find(
            (item) =>
              item.color.toLowerCase() === color.toLowerCase()
          );

          if (!imageRow) {
            throw new Error(
              `Please upload an image for ${color}.`
            );
          }

          let colorImageUrl = imageRow.image;

          if (imageRow.file) {
            colorImageUrl = await uploadSingleImage(
              imageRow.file,
              token
            );
          }

          if (!colorImageUrl) {
            throw new Error(
              `Please upload an image for ${color}.`
            );
          }

          uploadedColorImages.push({
            color,
            image: colorImageUrl,
          });
        }
      }

      setUploadingImage(false);

      const productData = {
        name: formData.name.trim(),
        category: formData.category,
        price: Number(formData.price),
        image: imageUrl,
        description: formData.description.trim(),

        sizes: parseCommaSeparated(formData.sizes),

        stock: manageVariants
          ? totalVariantStock
          : Number(formData.stock),

        colors: parseCommaSeparated(formData.colors),
        styles: parseCommaSeparated(formData.styles),
        occasions: parseCommaSeparated(formData.occasions),
        materials: parseCommaSeparated(formData.materials),

        gender: formData.gender,
      };

      // Send variants and colour images when enabled
      if (manageVariants) {
        productData.variants = variantRows.map(
          (variant) => ({
            color: variant.color.trim(),
            size: variant.size.trim(),
            stock: Number(variant.stock),
          })
        );

        productData.colorImages = uploadedColorImages;
      }

      const isEditing = Boolean(editingProduct);

      const url = isEditing
        ? `${API_URL}/products/${editingProduct._id}`
        : `${API_URL}/products`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (isEditing
              ? "Failed to update product"
              : "Failed to add product")
        );
      }

      clearImagePreview();
      clearColorImagePreviews();

      setFormData(initialForm);
      setVariantRows([]);
      setManageVariants(false);
      setColorImageRows([]);
      setEditingProduct(null);
      setShowModal(false);

      await fetchProducts();

      alert(
        isEditing
          ? "Product updated successfully!"
          : "Product added successfully!"
      );
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
      setUploadingImage(false);
    }
  };

  // Filter products
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatPrice = (price) =>
    `Rs. ${Number(price).toLocaleString("en-LK")}`;

  return (
    <div className="text-white">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">
            Product Management
          </h1>

          <p className="mt-2 text-gray-400">
            Manage your store products and inventory.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#d6bd91] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#c5a875]"
          >
            <Plus size={18} />
            Add Product
          </button>

          <button
            onClick={fetchProducts}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-[#d6bd91]/40 px-5 py-3 text-sm text-[#d6bd91] hover:bg-[#d6bd91] hover:text-black disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-6 rounded-xl border border-white/10 bg-[#151515] p-5">
        <div className="flex items-center gap-4">
          <div className="rounded-lg bg-[#d6bd91]/10 p-3 text-[#d6bd91]">
            <Package size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-400">
              Total Products
            </p>

            <h2 className="text-2xl font-bold">
              {products.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 flex items-center gap-3 rounded-lg border border-white/10 bg-[#151515] px-4 py-3">
        <Search size={19} className="text-gray-400" />

        <input
          type="text"
          placeholder="Search products by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-48 items-center justify-center gap-3 text-gray-400">
          <RefreshCw size={20} className="animate-spin" />
          Loading products...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-5 text-center">
          <p className="mb-3 text-red-400">{error}</p>

          <button
            onClick={fetchProducts}
            className="rounded bg-[#d6bd91] px-5 py-2 font-medium text-black"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filteredProducts.length === 0 && (
        <div className="rounded-xl border border-white/10 bg-[#151515] p-12 text-center">
          <Package
            size={40}
            className="mx-auto mb-4 text-gray-500"
          />

          <h3 className="text-lg font-semibold">
            No Products Found
          </h3>

          <p className="mt-2 text-sm text-gray-400">
            No products match your search.
          </p>
        </div>
      )}

      {/* Products Table */}
      {!loading && !error && filteredProducts.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#151515]">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-white/10 bg-[#1c1c1c] text-gray-400">
              <tr>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Stock</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr
                  key={product._id}
                  className="border-b border-white/5 transition hover:bg-white/[0.03]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-14 w-12 rounded object-cover"
                      />

                      <span className="font-medium">
                        {product.name}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-gray-300">
                    {product.category}
                  </td>

                  <td className="px-5 py-4 text-[#d6bd91]">
                    {formatPrice(product.price)}
                  </td>

                  <td className="px-5 py-4">
                    {product.stock}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        product.isAvailable
                          ? "bg-green-500/10 text-green-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {product.isAvailable
                        ? "Available"
                        : "Out of Stock"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEditModal(product)}
                        className="rounded-lg p-2 text-[#d6bd91] transition hover:bg-[#d6bd91]/10"
                        title="Edit Product"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => handleDelete(product._id)}
                        className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10"
                        title="Delete Product"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4">
          <div className="my-auto w-full max-w-2xl rounded-xl border border-white/10 bg-[#151515] shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div>
                <h2 className="text-xl font-bold">
                  {editingProduct
                    ? "Edit Product"
                    : "Add New Product"}
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  {editingProduct
                    ? "Update the product information."
                    : "Enter the product details below."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <X size={22} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="max-h-[75vh] space-y-5 overflow-y-auto p-5"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Product Name */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-gray-300">
                    Product Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    maxLength={100}
                    placeholder="Elegant Summer Dress"
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91]"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Category *
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91]"
                  >
                    <option value="Women">Women</option>
                    <option value="Men">Men</option>
                    <option value="Shoes">Shoes</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>

                {/* Gender */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Gender *
                  </label>

                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91]"
                  >
                    <option value="Women">Women</option>
                    <option value="Men">Men</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Price (LKR) *
                  </label>

                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="8500"
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91]"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    {manageVariants
                      ? "Total Variant Stock"
                      : "Stock Quantity *"}
                  </label>

                  <input
                    type="number"
                    name="stock"
                    value={
                      manageVariants
                        ? totalVariantStock
                        : formData.stock
                    }
                    onChange={handleInputChange}
                    required={!manageVariants}
                    disabled={manageVariants}
                    min="0"
                    step="1"
                    placeholder="20"
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91] disabled:cursor-not-allowed disabled:opacity-70"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    {manageVariants
                      ? "Automatically calculated from all variant quantities."
                      : "Enter the total available quantity."}
                  </p>
                </div>

                {/* Product Image */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-gray-300">
                    Product Image *
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-white/20 bg-[#0b0b0b] p-6 transition hover:border-[#d6bd91]">
                    <ImagePlus
                      size={32}
                      className="mb-3 text-[#d6bd91]"
                    />

                    <span className="text-sm font-medium text-white">
                      {editingProduct
                        ? "Choose New Image (Optional)"
                        : "Choose Product Image"}
                    </span>

                    <span className="mt-1 text-xs text-gray-500">
                      JPG, PNG or WEBP (Maximum 5MB)
                    </span>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      disabled={saving}
                      className="hidden"
                    />
                  </label>

                  {previewUrl && (
                    <div className="mt-4">
                      <p className="mb-2 text-sm text-gray-400">
                        {selectedImage
                          ? "New Image Preview"
                          : "Current Product Image"}
                      </p>

                      <div className="relative inline-block">
                        <img
                          src={previewUrl}
                          alt="Product preview"
                          className="h-40 w-32 rounded-lg border border-white/10 object-cover"
                        />

                        <button
                          type="button"
                          disabled={saving}
                          onClick={clearImagePreview}
                          className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white disabled:opacity-50"
                          title="Remove image"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      {selectedImage && (
                        <p className="mt-2 text-xs text-gray-400">
                          {selectedImage.name}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-gray-300">
                    Description *
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    maxLength={2000}
                    placeholder="Write a description for this product..."
                    className="w-full resize-y rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91]"
                  />
                </div>

                {/* Sizes */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Available Sizes
                  </label>

                  <input
                    type="text"
                    name="sizes"
                    value={formData.sizes}
                    onChange={handleInputChange}
                    placeholder="S, M, L, XL"
                    disabled={manageVariants}
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91] disabled:opacity-50"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Separate sizes using commas.
                    {manageVariants && " Derived from variants."}
                  </p>
                </div>

                {/* Colors */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Colors
                  </label>

                  <input
                    type="text"
                    name="colors"
                    value={formData.colors}
                    onChange={handleInputChange}
                    placeholder="Beige, Black, Burgundy"
                    disabled={manageVariants}
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91] disabled:opacity-50"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Separate colors using commas.
                    {manageVariants && " Derived from variants."}
                  </p>
                </div>

                {/* Styles */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Styles
                  </label>

                  <input
                    type="text"
                    name="styles"
                    value={formData.styles}
                    onChange={handleInputChange}
                    placeholder="Casual, Formal, Minimalist"
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91]"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Separate styles using commas.
                  </p>
                </div>

                {/* Occasions */}
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Occasions
                  </label>

                  <input
                    type="text"
                    name="occasions"
                    value={formData.occasions}
                    onChange={handleInputChange}
                    placeholder="Office, Party, Date Night"
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91]"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Separate occasions using commas.
                  </p>
                </div>

                {/* Materials */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm text-gray-300">
                    Materials
                  </label>

                  <input
                    type="text"
                    name="materials"
                    value={formData.materials}
                    onChange={handleInputChange}
                    placeholder="Cotton, Linen, Denim"
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-4 py-3 text-white outline-none focus:border-[#d6bd91]"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Separate materials using commas.
                  </p>
                </div>
              </div>

              {/* Variant Inventory */}
              <div className="rounded-xl border border-[#d6bd91]/30 bg-[#0b0b0b] p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-semibold text-[#d6bd91]">
                      Size & Colour Inventory
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      Manage stock separately for each colour and size.
                    </p>
                  </div>

                  {!manageVariants && (
                    <button
                      type="button"
                      onClick={enableVariantInventory}
                      className="flex items-center justify-center gap-2 rounded-lg border border-[#d6bd91]/50 px-4 py-2 text-sm text-[#d6bd91] transition hover:bg-[#d6bd91] hover:text-black"
                    >
                      <Plus size={16} />
                      Enable Variant Inventory
                    </button>
                  )}
                </div>

                {!manageVariants && (
                  <p className="mt-3 rounded-lg bg-white/5 p-3 text-xs leading-5 text-gray-400">
                    This product currently uses one total stock quantity.
                    Enable variant inventory when you are ready to manage
                    individual size and colour quantities. Existing stock
                    will not be automatically redistributed.
                  </p>
                )}

                {manageVariants && (
                  <div className="mt-4 space-y-3">
                    {variantRows.map((variant, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-1 items-end gap-3 rounded-lg border border-white/10 bg-[#151515] p-3 sm:grid-cols-[1fr_1fr_100px_40px]"
                      >
                        <div>
                          <label className="mb-1 block text-xs text-gray-400">
                            Colour
                          </label>

                          <input
                            type="text"
                            value={variant.color}
                            onChange={(e) =>
                              updateVariant(
                                index,
                                "color",
                                e.target.value
                              )
                            }
                            required
                            placeholder="Black"
                            className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-3 py-2 text-sm text-white outline-none focus:border-[#d6bd91]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-gray-400">
                            Size
                          </label>

                          <input
                            type="text"
                            value={variant.size}
                            onChange={(e) =>
                              updateVariant(
                                index,
                                "size",
                                e.target.value
                              )
                            }
                            required
                            placeholder="M"
                            className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-3 py-2 text-sm text-white outline-none focus:border-[#d6bd91]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs text-gray-400">
                            Quantity
                          </label>

                          <input
                            type="number"
                            value={variant.stock}
                            onChange={(e) =>
                              updateVariant(
                                index,
                                "stock",
                                e.target.value
                              )
                            }
                            required
                            min="0"
                            step="1"
                            className="w-full rounded-lg border border-white/10 bg-[#0b0b0b] px-3 py-2 text-sm text-white outline-none focus:border-[#d6bd91]"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="flex h-10 items-center justify-center rounded-lg text-red-400 transition hover:bg-red-500/10"
                          title="Remove variant"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addVariantRow}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 py-3 text-sm text-gray-300 transition hover:border-[#d6bd91] hover:text-[#d6bd91]"
                    >
                      <Plus size={17} />
                      Add Another Variant
                    </button>

                    <div className="flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-sm text-gray-400">
                        Total Variant Stock
                      </span>

                      <span className="text-lg font-semibold text-[#d6bd91]">
                        {totalVariantStock}
                      </span>
                    </div>

                    {/* Colour Images */}
                    <div className="mt-5 border-t border-white/10 pt-5">
                      <h4 className="mb-2 font-semibold text-[#d6bd91]">
                        Colour Images
                      </h4>

                      <p className="mb-4 text-xs leading-5 text-gray-400">
                        Upload one image for each colour. All sizes
                        of the same colour will use this image.
                      </p>

                      {colorImageRows.length === 0 && (
                        <p className="rounded-lg bg-white/5 p-3 text-xs text-gray-400">
                          Add a colour to your variants first.
                        </p>
                      )}

                      <div className="grid gap-4 sm:grid-cols-2">
                        {colorImageRows.map((item) => (
                          <div
                            key={item.color.toLowerCase()}
                            className="rounded-lg border border-white/10 bg-[#151515] p-4"
                          >
                            <p className="mb-3 font-medium text-white">
                              {item.color}
                            </p>

                            {item.previewUrl ? (
                              <img
                                src={item.previewUrl}
                                alt={`${item.color} product`}
                                className="mb-3 h-36 w-full rounded-lg object-cover"
                              />
                            ) : (
                              <div className="mb-3 flex h-36 items-center justify-center rounded-lg border border-dashed border-white/20 bg-[#0b0b0b]">
                                <ImagePlus
                                  size={32}
                                  className="text-gray-500"
                                />
                              </div>
                            )}

                            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#d6bd91]/40 px-3 py-2 text-sm text-[#d6bd91] transition hover:bg-[#d6bd91] hover:text-black">
                              <ImagePlus size={16} />

                              {item.previewUrl
                                ? "Change Image"
                                : "Upload Image"}

                              <input
                                type="file"
                                accept="image/*"
                                disabled={saving}
                                className="hidden"
                                onChange={(e) => {
                                  handleColorImageChange(
                                    item.color,
                                    e.target.files?.[0]
                                  );

                                  e.target.value = "";
                                }}
                              />
                            </label>

                            <p className="mt-2 text-center text-xs text-gray-500">
                              JPG, PNG or WEBP · Maximum 5MB
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Form Error */}
              {formError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                  {formError}
                </div>
              )}

              {/* Upload Status */}
              {uploadingImage && (
                <div className="flex items-center gap-3 rounded-lg border border-[#d6bd91]/30 bg-[#d6bd91]/10 p-3 text-sm text-[#d6bd91]">
                  <RefreshCw
                    size={18}
                    className="animate-spin"
                  />
                  Uploading images to Supabase...
                </div>
              )}

              {/* Buttons */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-white/10 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-white/20 px-6 py-3 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#d6bd91] px-6 py-3 text-sm font-semibold text-black hover:bg-[#c5a875] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? uploadingImage
                      ? "Uploading Images..."
                      : editingProduct
                        ? "Updating Product..."
                        : "Saving Product..."
                    : editingProduct
                      ? "Update Product"
                      : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
