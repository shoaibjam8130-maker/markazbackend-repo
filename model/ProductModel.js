
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },

    description: {
      type: String,
      trim: true,
    },
    purchase_price: {
      type: Number,
      required: [true, "Product purchase price is required"],
      min: [0, "Price cannot be negative"],
    },


    category: {
      type: String,
      trim: true,
    },

    group: {
      type: String,
      trim: true,
    },

    image: {
      type: String,
      trim: true,
    },

    rating: {
      rate: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Products =
  mongoose.models.Products ||
  mongoose.model("Products", productSchema);

export default Products;
