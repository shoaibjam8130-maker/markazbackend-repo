import connectDB from "../lib/mongodb";
import User from "../models/User";
import bcrypt from "bcrypt";

async function seedAdmin() {
  await connectDB();

  const email = "admin@store.com";
  const password = "Admin123"; // Change after first login

  const existingAdmin = await User.findOne({ email });
  if (existingAdmin) {
    console.log("✅ Admin already exists:", existingAdmin.email);
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newAdmin = await User.create({
    name: "Super Admin",
    email,
    password: hashedPassword,
    role: "admin",
  });

  console.log("🎉 Admin created:", newAdmin.email);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error("❌ Error seeding admin:", err);
  process.exit(1);
});
