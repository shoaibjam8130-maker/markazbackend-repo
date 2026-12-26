
import Admin from "../model/adminModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Validate MongoDB ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Remove password from admin responses
const formatAdmin = (admin) => {
  const obj = admin.toObject ? admin.toObject() : { ...admin };

  delete obj.password;

  return {
    ...obj,
    username: obj.username ?? obj.name ?? "",
  };
};

// GET ALL ADMINS
const getAllAdmin = async (req, res) => {
  try {
    const admins = await Admin.find().select("-password");

    return res.status(200).json({
      success: true,
      message: "Admins fetched successfully",
      admins,
    });
  } catch (error) {
    console.error("Get all admins error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ADMIN BY ID
// GET /admins/:id
const getAdminById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID",
      });
    }

    const admin = await Admin.findById(id).select("-password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Admin fetched successfully",
      admin: formatAdmin(admin),
    });
  } catch (error) {
    console.error("Get admin by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ADMIN LOGIN
const LogInAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    if (!password || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured");

      return res.status(500).json({
        success: false,
        message: "Server authentication is not configured",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id.toString(),
        username: admin.username ?? admin.name,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRE_IN || "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Admin logged in successfully",
      data: {
        token,
        admin: {
          id: admin._id,
          username: admin.username ?? admin.name ?? "",
          email: admin.email,
          role: admin.role,
          status: admin.status,
          profilePicture: admin.profilePicture || null,
          createdAt: admin.createdAt,
        },
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ADMIN SIGNUP
const SignUpAdmin = async (req, res) => {
  try {
    const { username, email, password, secretKey } = req.body;

    if (!process.env.Secret_Key) {
      console.error("Secret_Key is not configured");
      return res.status(500).json({
        success: false,
        message: "Admin signup is not configured",
      });
    }

    if (typeof secretKey !== "string" || secretKey !== process.env.Secret_Key) {
      return res.status(403).json({
        success: false,
        message: "Invalid secret key",
      });
    }

    if (
      !username ||
      typeof username !== "string" ||
      !username.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Username is required",
      });
    }

    if (
      !email ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    if (
      !password ||
      typeof password !== "string" ||
      password.length < 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newAdmin = await Admin.create({
      username: username.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
      status: "active",
      profilePicture: "default.jpg",
    });

    return res.status(201).json({
      success: true,
      message: "Admin created successfully",
      admin: formatAdmin(newAdmin),
    });
  } catch (error) {
    console.error("Admin signup error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// UPDATE ADMIN
// PUT /admins/updateAdmin/:id
const updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, password } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID",
      });
    }

    const admin = await Admin.findById(id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    // Update username if provided
    if (username !== undefined) {
      if (
        typeof username !== "string" ||
        !username.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Username cannot be empty",
        });
      }

      admin.username = username.trim();
    }

    // Update email if provided
    if (email !== undefined) {
      if (
        typeof email !== "string" ||
        !email.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid email is required",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const emailOwner = await Admin.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });

      if (emailOwner) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }

      admin.email = normalizedEmail;
    }

    // Hash the new password before saving
    if (password !== undefined && password !== "") {
      if (
        typeof password !== "string" ||
        password.length < 6
      ) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 6 characters",
        });
      }

      admin.password = await bcrypt.hash(password, 10);
    }

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Admin updated successfully",
      admin: formatAdmin(admin),
    });
  } catch (error) {
    console.error("Update admin error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update admin",
    });
  }
};

// DELETE ADMIN BY ID
const deleteAdminById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin ID",
      });
    }

    const deletedAdmin = await Admin.findByIdAndDelete(id);

    if (!deletedAdmin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Admin deleted successfully",
    });
  } catch (error) {
    console.error("Delete admin error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete admin",
    });
  }
};

// RESET ADMIN PASSWORD
const resetPassworddAdmin = async (req, res) => {
  try {
    const {
      email,
      oldPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    if (!email || !oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    const isMatch = await bcrypt.compare(
      oldPassword,
      admin.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Old password is incorrect",
      });
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      admin.password
    );

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must differ from the old password",
      });
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Reset admin password error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export {
  getAllAdmin,
  getAdminById,
  SignUpAdmin,
  LogInAdmin,
  updateAdmin,
  deleteAdminById,
  resetPassworddAdmin,
};
