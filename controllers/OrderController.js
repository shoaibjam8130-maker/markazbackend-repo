
import mongoose from "mongoose";
import Order from "../model/OrderModel.js";

// Generate order number
const generateOrderNumber = () => {
  return `MKZ-${Date.now()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
};

// ======================================
// CREATE ORDER
// POST /api/orders
// ======================================

export const createOrder = async (req, res) => {
  try {
    const {
      customer,
      products,
      paymentMethod,
    } = req.body;

    // Validate customer
    if (
      !customer?.fullName?.trim() ||
      !customer?.whatsapp ||
      !customer?.address?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete customer information.",
      });
    }

    // Validate WhatsApp
    const whatsappPattern = /^03\d{2}-\d{7}$/;

    if (!whatsappPattern.test(customer.whatsapp)) {
      return res.status(400).json({
        success: false,
        message: "Invalid WhatsApp number. Use 0300-1234567.",
      });
    }

    // Validate products
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please add products to your order.",
      });
    }

    // Calculate product totals
    let subtotal = 0;

    const orderProducts = products.map((product) => {
      const price = Number(product.price);
      const quantity = Number(product.quantity || 1);

      if (
        !mongoose.Types.ObjectId.isValid(product.productId || product._id) ||
        !Number.isFinite(price) ||
        price < 0 ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !product.title
      ) {
        throw new Error("Invalid product information.");
      }

      const productTotal = price * quantity;

      subtotal += productTotal;

      return {
        productId: product.productId || product._id,
        title: product.title,
        image:
          typeof product.image === "string"
            ? product.image
            : product.image?.url ||
              product.image?.secure_url ||
              "",
        price,
        quantity,
        total: productTotal,
      };
    });

    // Delivery charges
    const deliveryCharges = 200;

    // Grand total
    const total = subtotal + deliveryCharges;

    // Create order
    const order = await Order.create({
      orderNumber: generateOrderNumber(),

      customer: {
        fullName: customer.fullName.trim(),
        whatsapp: customer.whatsapp,
        address: customer.address.trim(),
      },

      products: orderProducts,

      subtotal,
      deliveryCharges,
      total,

      paymentMethod: paymentMethod || "Cash on Delivery",
      paymentStatus: "Unpaid",
      orderStatus: "Pending",
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
    });

  } catch (error) {
    console.error("Create Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to create order.",
    });
  }
};

// ======================================
// GET ALL ORDERS
// GET /api/orders
// ======================================

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Get Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

// ======================================
// GET SINGLE ORDER
// GET /api/orders/:id
// ======================================

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });

  } catch (error) {
    console.error("Get Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order.",
    });
  }
};

// ======================================
// UPDATE ORDER STATUS
// PATCH /api/orders/:id/status
// ======================================

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order,
    });

  } catch (error) {
    console.error("Update Order Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  }
};

// ======================================
// UPDATE PAYMENT STATUS
// PATCH /api/orders/:id/payment
// ======================================

export const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    const allowedStatuses = [
      "Unpaid",
      "Paid",
      "Refunded",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { paymentStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment status updated successfully.",
      order,
    });

  } catch (error) {
    console.error("Update Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update payment status.",
    });
  }
};

// ======================================
// DELETE ORDER
// DELETE /api/orders/:id
// ======================================

export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findByIdAndDelete(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete order.",
    });
  }
};
