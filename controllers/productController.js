import Product from "../model/ProductModel.js";

// ✅ Get all products
const getAllProducts = async (req, res) => {
  try {
    const group = String(req.query.group || "").trim();
    const category = String(req.query.category || "").trim();
    const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const groupNames = group.toLowerCase().replace(/[^a-z0-9]/g, "") === "trendingunstitchedsuits"
      ? [group, "Trading Unstitched"]
      : [group];
    const filter = group
      ? { $or: groupNames.map((name) => ({ group: { $regex: `^${escapeRegex(name)}$`, $options: "i" } })) }
      : category
        ? { category: { $regex: `^${escapeRegex(category)}$`, $options: "i" } }
        : {};
    const products = await Product.find(filter);

    if (!products || products.length === 0) {
      return res.status(200).json({ message: "No product found", products: [] });
    }

    res.status(200).json({
      message: "Products fetched successfully",
      products,
    });
  } catch (error) {
    console.error("❌ Error fetching product:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ✅ Get a product by ID
const getProductById = async (req, res) => {
  try {
    const id = req.params.id;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({
      message: "Product fetched successfully",
      product
    });
  } catch (error) {
    console.error("❌ Error fetching product:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Create New Product
const createProduct = async (req, res) => {
  try {
    const { title, price,purchase_price, description, category,group } = req.body;

    if (!title || !price || isNaN(Number(price))) {
      return res.status(400).json({
        message: "Product title and price are required and must be valid",
      });
    }
    const existingProduct = await Product.findOne({
      title
    });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "Product already exists",
      });
    }

    const newProduct = new Product({
      title: title.trim(),
      price: Number(price),
      purchase_price: Number(purchase_price),
      description: description?.trim() || "",
      category: category?.trim() || "",
      group:group?.trim() || "",
      image: req.fileUrl || null,
    });

    await newProduct.save();
    res.status(201).json({ message: "✅ Product created successfully", product: newProduct });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error", error: err.message });
  }
};

// ✅ Update a product by ID
const updateProduct = async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ message: "✅ Product updated successfully", updateProduct });
  } catch (error) {
    console.error("❌ Error updating product:", error.message);
    res.status(400).json({ message: error.message || "Invalid update data" });
  }
};

// ✅ Delete a product by ID
const deleteProductById = async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting product:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProductById,
};
