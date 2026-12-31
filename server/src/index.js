import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import cookieParser from "cookie-parser";
import { randomUUID } from "node:crypto";

dotenv.config();
const app = express();
const PORT = Number(process.env.PORT || 5000);
const normalizeOrigin = (value) => {
  try {
    return new URL(value).origin;
  } catch {
    return "";
  }
};

const CLIENT_ORIGIN = [
  ...(
    process.env.CLIENT_ORIGIN ||
    "https://client-brown-ten-93.vercel.app"
  ).split(","),

  // CaterPro frontend
  "https://client-brown-ten-93.vercel.app",

  // SSLCommerz Sandbox
  "https://sandbox.sslcommerz.com",

  // SSLCommerz Live Gateway
  "https://securepay.sslcommerz.com",
]
  .map((origin) => normalizeOrigin(origin.trim()))
  .filter(Boolean);

app.set("trust proxy", 1);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || CLIENT_ORIGIN.includes(normalizeOrigin(origin))) {
        return callback(null, true);
      }

      console.error("Blocked CORS origin:", origin);
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

const AUTH_ISSUER = normalizeOrigin(
  process.env.BETTER_AUTH_URL ||
    process.env.CLIENT_ORIGIN?.split(",")[0] ||
    "https://client-brown-ten-93.vercel.app",
);
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  if (req.secure)
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  next();
});
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: [
        "Appetizer",
        "Main Course",
        "Dessert",
        "Beverage",
        "Sides",
        "Other",
      ],
      default: "Main Course",
    },
    image: { type: String, default: "" },
  },
  { _id: true },
);
const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    image: { type: String, default: "" },
    images: [String],
    pricePerPerson: { type: Number, required: true, min: 1 },
    minGuests: { type: Number, required: true, min: 1 },
    menuItems: [menuItemSchema],
    additionalInfo: { type: String, default: "" },
    managerId: { type: String, required: true, index: true },
    managerName: { type: String, default: "" },
    managerBusiness: { type: String, default: "" },
    published: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
const bookingSchema = new mongoose.Schema(
  {
    customerId: { type: String, required: true, index: true },
    customerName: String,
    customerEmail: String,
    managerId: { type: String, required: true, index: true },
    packageId: { type: mongoose.Schema.Types.ObjectId, required: true },
    packageSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    eventType: { type: String, required: true },
    eventDate: { type: Date, required: true },
    location: { type: String, required: true },
    guestCount: { type: Number, required: true, min: 1 },
    specialInstructions: String,
    pricePerPerson: Number,
    totalAmount: Number,
    bookingStatus: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Rejected",
        "Cancelled",
        "Preparation",
        "In Progress",
        "Completed",
      ],
      default: "Pending",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
      index: true,
    },
    statusHistory: [
      {
        status: String,
        note: String,
        changedBy: String,
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);
const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: String,
    image: String,
    icon: String,
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
const transactionSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, required: true },
    customerId: String,
    customerName: String,
    customerEmail: String,
    packageName: String,
    managerId: String,
    managerBusiness: String,
    managerName: String,
    amount: Number,
    currency: { type: String, default: "BDT" },
    gateway: String,
    transactionId: { type: String, unique: true },
    gatewaySessionId: String,
    status: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },
    rawVerification: mongoose.Schema.Types.Mixed,
    paidAt: Date,
  },
  { timestamps: true },
);
const notificationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    title: String,
    message: String,
    type: { type: String, default: "info" },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);
const reviewSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true,
    },
    packageId: mongoose.Schema.Types.ObjectId,
    customerId: String,
    customerName: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
  },
  { timestamps: true },
);
transactionSchema.index(
  { bookingId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["Pending", "Paid"] } },
  },
);
const Package = mongoose.model("CateringPackage", packageSchema);
const Booking = mongoose.model("Booking", bookingSchema);
const Category = mongoose.model("Category", categorySchema);
const Transaction = mongoose.model("Transaction", transactionSchema);
const Review = mongoose.model("Review", reviewSchema);
const Notification = mongoose.model("Notification", notificationSchema);

// Better Auth's JWT plugin publishes the public keys at /api/auth/jwks.
let jwksCache = { keys: [], expires: 0 };
async function getSigningKey(kid, forceRefresh = false) {
  if (
    forceRefresh ||
    jwksCache.expires < Date.now() ||
    !jwksCache.keys.length
  ) {
    const response = await fetch(`${AUTH_ISSUER}/api/auth/jwks`, {
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`JWKS request failed with status ${response.status}`);
    }

    const data = await response.json();

    jwksCache = {
      keys: data.keys || [],
      expires: Date.now() + 10 * 60 * 1000,
    };
  }

  let jwk = jwksCache.keys.find((key) => key.kid === kid);

  if (!jwk && !forceRefresh) {
    return getSigningKey(kid, true);
  }

  if (!jwk) {
    throw new Error("Unknown JWT signing key");
  }

  return crypto.createPublicKey({
    key: jwk,
    format: "jwk",
  });
}
async function authenticate(req, res, next) {
  try {
    const bearer = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : null;
    const token = bearer;
    if (!token)
      return res.status(401).json({ message: "Authentication required." });
    const decodedHeader = jwt.decode(token, { complete: true });
    if (!decodedHeader?.header?.kid || decodedHeader.header.alg !== "RS256")
      return res.status(401).json({ message: "Invalid authentication token." });
    const key = await getSigningKey(decodedHeader.header.kid);
    const payload = jwt.verify(token, key, {
      algorithms: ["RS256"],
      issuer: AUTH_ISSUER,
    });
    const userId = payload.sub || payload.userId;
    if (!userId)
      return res
        .status(401)
        .json({ message: "Invalid authentication subject." });
    const userFilter = mongoose.Types.ObjectId.isValid(userId)
      ? { $or: [{ _id: new mongoose.Types.ObjectId(userId) }, { _id: userId }] }
      : { _id: userId };
    const user = await mongoose.connection.db
      .collection("user")
      .findOne(userFilter)
      .catch(() => null);
    if (!user) return res.status(401).json({ message: "Account not found." });
    if (user.banned || user.isActive === false)
      return res.status(403).json({ message: "This account is inactive." });
    req.user = {
      id: String(user._id),
      name: user.name || "",
      email: user.email,
      role: user.role || "customer",
      image: user.image || "",
      businessName: user.businessName || "",
    };
    next();
  } catch (error) {
    console.error("Authentication verification failed:", {
      name: error?.name,
      message: error?.message,
      code: error?.code,
    });

    return res.status(401).json({
      message: "Your session is invalid or expired. Please sign in again.",
    });
  }
}
const allow =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user?.role)
      ? next()
      : res.status(403).json({
          message: "You do not have permission to perform this action.",
        });
const asyncRoute = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
const safeNumber = (value) =>
  Number.isFinite(Number(value)) ? Number(value) : NaN;
const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

app.get("/api/health", (req, res) =>
  res.json({
    status: "ok",
    service: "CaterPro API",
    timestamp: new Date().toISOString(),
  }),
);
app.get("/api/auth/me", authenticate, (req, res) =>
  res.json({ user: req.user }),
);
app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("better-auth.session_token", { path: "/" });
  res.json({ message: "Signed out." });
});

// Public package discovery. Search/filter/sort/pagination are executed by MongoDB.
app.get(
  "/api/packages",
  asyncRoute(async (req, res) => {
    const {
      search = "",
      category = "",
      minPrice,
      maxPrice,
      sort = "newest",
      page = 1,
      limit = 9,
      featured,
    } = req.query;
    const filter = { published: true, deletedAt: null };
    if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
    if (category && category !== "all") filter.category = category;
    if (featured === "true") filter.featured = true;
    const price = {};
    if (minPrice !== undefined && minPrice !== "") {
      const value = safeNumber(minPrice);
      if (!Number.isFinite(value) || value < 0)
        return res.status(400).json({
          message: "Minimum price must be a valid non-negative number.",
        });
      price.$gte = value;
    }
    if (maxPrice !== undefined && maxPrice !== "") {
      const value = safeNumber(maxPrice);
      if (!Number.isFinite(value) || value < 0)
        return res.status(400).json({
          message: "Maximum price must be a valid non-negative number.",
        });
      price.$lte = value;
    }
    if (
      price.$gte !== undefined &&
      price.$lte !== undefined &&
      price.$gte > price.$lte
    )
      return res
        .status(400)
        .json({ message: "Minimum price cannot exceed maximum price." });
    if (Object.keys(price).length) filter.pricePerPerson = price;
    const sortMap = {
      "price-asc": { pricePerPerson: 1 },
      "price-desc": { pricePerPerson: -1 },
      oldest: { createdAt: 1 },
      newest: { createdAt: -1 },
    };
    const p = Math.max(1, parseInt(page, 10) || 1);
    const l = Math.min(48, Math.max(1, parseInt(limit, 10) || 9));
    const [items, total] = await Promise.all([
      Package.find(filter)
        .sort(sortMap[sort] || sortMap.newest)
        .skip((p - 1) * l)
        .limit(l)
        .lean(),
      Package.countDocuments(filter),
    ]);
    res.json({
      items,
      pagination: { page: p, limit: l, total, pages: Math.ceil(total / l) },
    });
  }),
);
app.get(
  "/api/packages/:id",
  asyncRoute(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid package ID." });
    const item = await Package.findOne({
      _id: req.params.id,
      published: true,
      deletedAt: null,
    }).lean();
    app.get("/", (_req, res) => {
      res.status(200).json({
        status: "ok",
        service: "CaterPro API",
        message: "API is running successfully",
        timestamp: new Date().toISOString(),
      });
    });
    if (!item) return res.status(404).json({ message: "Package not found." });
    res.json({ item });
  }),
);
app.get(
  "/api/categories",
  asyncRoute(async (req, res) =>
    res.json({
      items: await Category.find({ active: true }).sort({ name: 1 }).lean(),
    }),
  ),
);
app.get(
  "/api/admin/categories",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) =>
    res.json({ items: await Category.find().sort({ name: 1 }).lean() }),
  ),
);
app.get(
  "/api/reviews",
  asyncRoute(async (req, res) =>
    res.json({
      items: await Review.find().sort({ createdAt: -1 }).limit(12).lean(),
    }),
  ),
);

// Package CRUD: a manager can only modify their own packages.
app.post(
  "/api/manager/packages",
  authenticate,
  allow("manager"),
  asyncRoute(async (req, res) => {
    const b = req.body;
    const price = safeNumber(b.pricePerPerson);
    const minGuests = safeNumber(b.minGuests);
    if (
      !b.name?.trim() ||
      !b.description?.trim() ||
      !b.category ||
      !(price > 0) ||
      !Number.isInteger(minGuests) ||
      !(minGuests > 0)
    )
      return res.status(400).json({
        message:
          "Name, description, category, valid price and whole-number minimum guests are required.",
      });
    if (
      !Array.isArray(b.menuItems) ||
      !b.menuItems.length ||
      b.menuItems.some((item) => !String(item?.name || "").trim())
    )
      return res
        .status(400)
        .json({ message: "Add at least one named menu item to the package." });
    const item = await Package.create({
      name: b.name.trim(),
      description: b.description.trim(),
      category: String(b.category).trim(),
      image: typeof b.image === "string" ? b.image.trim() : "",
      images: Array.isArray(b.images)
        ? b.images.filter((value) => typeof value === "string").slice(0, 8)
        : [],
      pricePerPerson: price,
      minGuests,
      menuItems: b.menuItems.map((item) => ({
        name: String(item.name).trim(),
        description: String(item.description || "").slice(0, 500),
        category: item.category || "Main Course",
        image: typeof item.image === "string" ? item.image : "",
      })),
      additionalInfo: String(b.additionalInfo || "").slice(0, 2000),
      managerId: req.user.id,
      managerName: req.user.name,
      managerBusiness: req.user.businessName || req.user.name,
      published: true,
      featured: false,
    });
    res.status(201).json({ item });
  }),
);
app.get(
  "/api/manager/packages",
  authenticate,
  allow("manager"),
  asyncRoute(async (req, res) =>
    res.json({
      items: await Package.find({ managerId: req.user.id, deletedAt: null })
        .sort({ createdAt: -1 })
        .lean(),
    }),
  ),
);
app.patch(
  "/api/manager/packages/:id",
  authenticate,
  allow("manager"),
  asyncRoute(async (req, res) => {
    const item = await Package.findOne({
      _id: req.params.id,
      managerId: req.user.id,
      deletedAt: null,
    });
    if (!item) return res.status(404).json({ message: "Package not found." });
    const allowed = [
      "name",
      "description",
      "category",
      "image",
      "images",
      "pricePerPerson",
      "minGuests",
      "menuItems",
      "additionalInfo",
      "featured",
      "published",
    ];
    if (
      req.body.pricePerPerson !== undefined &&
      !(safeNumber(req.body.pricePerPerson) > 0)
    )
      return res
        .status(400)
        .json({ message: "Price per person must be greater than zero." });
    if (
      req.body.minGuests !== undefined &&
      !(
        Number.isInteger(safeNumber(req.body.minGuests)) &&
        safeNumber(req.body.minGuests) > 0
      )
    )
      return res
        .status(400)
        .json({ message: "Minimum guests must be a positive whole number." });
    if (req.body.menuItems !== undefined && !Array.isArray(req.body.menuItems))
      return res.status(400).json({ message: "Menu items must be a list." });
    for (const key of allowed)
      if (req.body[key] !== undefined) item[key] = req.body[key];
    await item.save();
    res.json({ item });
  }),
);
app.delete(
  "/api/manager/packages/:id",
  authenticate,
  allow("manager"),
  asyncRoute(async (req, res) => {
    const item = await Package.findOne({
      _id: req.params.id,
      managerId: req.user.id,
      deletedAt: null,
    });
    if (!item) return res.status(404).json({ message: "Package not found." });
    const hasBookings = await Booking.exists({ packageId: item._id });
    if (hasBookings) {
      item.published = false;
      item.deletedAt = new Date();
      await item.save();
    } else await item.deleteOne();
    res.json({
      message: hasBookings
        ? "Package archived to preserve booking history."
        : "Package deleted.",
    });
  }),
);

// Customer booking creation calculates amount only from the saved package price.
app.post(
  "/api/bookings",
  authenticate,
  allow("customer"),
  asyncRoute(async (req, res) => {
    const {
      packageId,
      eventType,
      eventDate,
      location,
      guestCount,
      specialInstructions,
    } = req.body;
    if (
      !mongoose.isValidObjectId(packageId) ||
      !eventType?.trim() ||
      !location?.trim() ||
      !eventDate
    )
      return res
        .status(400)
        .json({ message: "Please complete all required event details." });
    const guests = safeNumber(guestCount);
    const date = new Date(eventDate);
    if (
      !Number.isInteger(guests) ||
      guests < 1 ||
      Number.isNaN(date.getTime()) ||
      date <= new Date()
    )
      return res.status(400).json({
        message: "Choose a future event date and a valid guest count.",
      });
    const pkg = await Package.findOne({
      _id: packageId,
      published: true,
      deletedAt: null,
    });
    if (!pkg)
      return res
        .status(404)
        .json({ message: "This package is no longer available." });
    if (guests < pkg.minGuests)
      return res.status(400).json({
        message: `This package requires at least ${pkg.minGuests} guests.`,
      });
    const totalAmount = pkg.pricePerPerson * guests;
    const booking = await Booking.create({
      customerId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      managerId: pkg.managerId,
      packageId: pkg._id,
      packageSnapshot: {
        name: pkg.name,
        description: pkg.description,
        category: pkg.category,
        image: pkg.image,
        pricePerPerson: pkg.pricePerPerson,
        menuItems: pkg.menuItems,
        managerName: pkg.managerName,
        managerBusiness: pkg.managerBusiness,
      },
      eventType: eventType.trim(),
      eventDate: date,
      location: location.trim(),
      guestCount: guests,
      specialInstructions: String(specialInstructions || "").slice(0, 2000),
      pricePerPerson: pkg.pricePerPerson,
      totalAmount,
      statusHistory: [
        {
          status: "Pending",
          note: "Booking request submitted",
          changedBy: req.user.id,
        },
      ],
    });
    await Notification.create({
      userId: pkg.managerId,
      title: "New booking request",
      message: `${req.user.name} requested ${pkg.name} for ${guests} guests.`,
      type: "booking",
    });
    res.status(201).json({ booking });
  }),
);
app.get(
  "/api/bookings/mine",
  authenticate,
  allow("customer"),
  asyncRoute(async (req, res) =>
    res.json({
      items: await Booking.find({ customerId: req.user.id })
        .sort({ createdAt: -1 })
        .lean(),
    }),
  ),
);
app.get(
  "/api/bookings/:id",
  authenticate,
  asyncRoute(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid booking ID." });
    const booking = await Booking.findById(req.params.id).lean();
    if (!booking)
      return res.status(404).json({ message: "Booking not found." });
    const permitted =
      req.user.role === "admin" ||
      (req.user.role === "customer" && booking.customerId === req.user.id) ||
      (req.user.role === "manager" && booking.managerId === req.user.id);
    if (!permitted)
      return res.status(403).json({ message: "You cannot view this booking." });
    res.json({ booking });
  }),
);
app.patch(
  "/api/bookings/:id/cancel",
  authenticate,
  allow("customer"),
  asyncRoute(async (req, res) => {
    const booking = await Booking.findOne({
      _id: req.params.id,
      customerId: req.user.id,
    });
    if (!booking)
      return res.status(404).json({ message: "Booking not found." });
    if (booking.bookingStatus !== "Pending")
      return res
        .status(409)
        .json({ message: "Only pending requests can be cancelled." });
    booking.bookingStatus = "Cancelled";
    booking.statusHistory.push({ status: "Cancelled", changedBy: req.user.id });
    await booking.save();
    await Notification.create({
      userId: booking.managerId,
      title: "Booking cancelled",
      message: `${booking.customerName} cancelled ${booking.packageSnapshot.name}.`,
      type: "booking",
    });
    res.json({ booking });
  }),
);
app.get(
  "/api/manager/bookings",
  authenticate,
  allow("manager"),
  asyncRoute(async (req, res) =>
    res.json({
      items: await Booking.find({ managerId: req.user.id })
        .sort({ eventDate: 1 })
        .lean(),
    }),
  ),
);
app.patch(
  "/api/manager/bookings/:id/status",
  authenticate,
  allow("manager"),
  asyncRoute(async (req, res) => {
    const { status } = req.body;
    const allowedStatuses = [
      "Confirmed",
      "Rejected",
      "Preparation",
      "In Progress",
      "Completed",
    ];
    if (!allowedStatuses.includes(status))
      return res.status(400).json({ message: "Invalid booking status." });
    const booking = await Booking.findOne({
      _id: req.params.id,
      managerId: req.user.id,
    });
    if (!booking)
      return res.status(404).json({ message: "Booking not found." });
    const transitions = {
      Pending: ["Confirmed", "Rejected"],
      Confirmed: ["Preparation"],
      Preparation: ["In Progress"],
      "In Progress": ["Completed"],
    };
    if (!(transitions[booking.bookingStatus] || []).includes(status))
      return res.status(409).json({
        message: `Cannot move booking from ${booking.bookingStatus} to ${status}.`,
      });
    booking.bookingStatus = status;
    booking.statusHistory.push({ status, changedBy: req.user.id });
    await booking.save();
    await Notification.create({
      userId: booking.customerId,
      title: `Booking ${status.toLowerCase()}`,
      message: `Your ${booking.packageSnapshot.name} booking is now ${status}.`,
      type: "booking",
    });
    res.json({ booking });
  }),
);

// Payment: full amount only, after completion. SSLCommerz credentials are server-only.
app.post(
  "/api/payments/initiate/:bookingId",
  authenticate,
  allow("customer"),
  asyncRoute(async (req, res) => {
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      customerId: req.user.id,
    });
    if (!booking)
      return res.status(404).json({ message: "Booking not found." });
    if (booking.bookingStatus !== "Completed")
      return res.status(409).json({
        message: "Payment is available only after service completion.",
      });
    if (
      booking.paymentStatus === "Paid" ||
      (await Transaction.exists({ bookingId: booking._id, status: "Paid" }))
    )
      return res
        .status(409)
        .json({ message: "This booking has already been paid." });
    await Transaction.updateMany(
      {
        bookingId: booking._id,
        status: "Pending",
        createdAt: { $lt: new Date(Date.now() - 30 * 60 * 1000) },
      },
      { $set: { status: "Failed" } },
    );
    if (await Transaction.exists({ bookingId: booking._id, status: "Pending" }))
      return res.status(409).json({
        message:
          "A payment session is already pending for this booking. Contact support if it has expired.",
      });
    if (
      !process.env.SSLCOMMERZ_STORE_ID ||
      !process.env.SSLCOMMERZ_STORE_PASSWORD ||
      !process.env.PAYMENT_SUCCESS_URL ||
      !process.env.PAYMENT_FAIL_URL ||
      !process.env.PAYMENT_CANCEL_URL
    )
      return res.status(503).json({
        message:
          "Online payment is not configured yet. Please contact support.",
      });
    const transactionId = `CP-${randomUUID()}`;
    const tx = await Transaction.create({
      bookingId: booking._id,
      customerId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      packageName: booking.packageSnapshot.name,
      managerId: booking.managerId,
      managerBusiness: booking.packageSnapshot.managerBusiness || "",
      managerName: booking.packageSnapshot.managerName || "",
      amount: booking.totalAmount,
      gateway: "SSLCommerz",
      transactionId,
      status: "Pending",
    });
    const params = new URLSearchParams({
      store_id: process.env.SSLCOMMERZ_STORE_ID,
      store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD,
      total_amount: String(booking.totalAmount),
      currency: "BDT",
      tran_id: transactionId,
      success_url: process.env.PAYMENT_SUCCESS_URL,
      fail_url: process.env.PAYMENT_FAIL_URL,
      cancel_url: process.env.PAYMENT_CANCEL_URL,
      product_name: booking.packageSnapshot.name,
      product_category: "Catering service",
      product_profile: "general",
      cus_name: req.user.name || "CaterPro Customer",
      cus_email: req.user.email,
      cus_add1: booking.location,
      cus_city: "Bangladesh",
      cus_country: "Bangladesh",
      cus_phone: process.env.PAYMENT_DEFAULT_PHONE || "01700000000",
      shipping_method: "NO",
      num_of_item: "1",
    });
    const endpoint =
      process.env.SSLCOMMERZ_IS_LIVE === "true"
        ? "https://securepay.sslcommerz.com/gwprocess/v4/api.php"
        : "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";
    const gatewayResponse = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    });
    const gatewayData = await gatewayResponse.json();
    if (!gatewayResponse.ok || !gatewayData.GatewayPageURL) {
      tx.status = "Failed";
      await tx.save();
      return res
        .status(502)
        .json({ message: "Unable to start payment session." });
    }
    tx.gatewaySessionId = gatewayData.sessionkey;
    await tx.save();
    res.json({ paymentUrl: gatewayData.GatewayPageURL, transactionId });
  }),
);
app.post(
  "/api/payments/sslcommerz/success",
  asyncRoute(async (req, res) => {
    const { tran_id, val_id } = req.body;
    const tx = await Transaction.findOne({
      transactionId: String(tran_id || ""),
    });
    const clientUrl = CLIENT_ORIGIN[0] || "http://localhost:3000";
    if (tx?.status === "Paid")
      return res.redirect(
        `${clientUrl}/dashboard/customer/bookings?payment=success`,
      );
    if (!tx || tx.status !== "Pending" || !val_id)
      return res.redirect(
        `${clientUrl}/dashboard/customer/bookings?payment=failed`,
      );
    const booking = await Booking.findOne({
      _id: tx.bookingId,
      bookingStatus: "Completed",
      paymentStatus: { $ne: "Paid" },
    });
    if (!booking) {
      tx.status = "Failed";
      tx.rawVerification = {
        reason: "Booking is no longer eligible for payment.",
      };
      await tx.save();
      return res.redirect(
        `${clientUrl}/dashboard/customer/bookings?payment=failed`,
      );
    }
    const endpoint =
      process.env.SSLCOMMERZ_IS_LIVE === "true"
        ? "https://securepay.sslcommerz.com/validator/api/validationserverAPI.php"
        : "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php";
    const query = new URLSearchParams({
      val_id: String(val_id),
      store_id: process.env.SSLCOMMERZ_STORE_ID || "",
      store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD || "",
      format: "json",
    });
    const validationResponse = await fetch(`${endpoint}?${query}`, {
      signal: AbortSignal.timeout(20000),
    });
    if (!validationResponse.ok)
      throw new Error("Payment verification service is unavailable.");
    const verification = await validationResponse.json();
    const valid =
      ["VALID", "VALIDATED"].includes(verification.status) &&
      verification.tran_id === tx.transactionId &&
      Number(verification.amount) === Number(tx.amount) &&
      verification.currency === "BDT";
    if (!valid) {
      tx.status = "Failed";
      tx.rawVerification = verification;
      await tx.save();
      return res.redirect(
        `${clientUrl}/dashboard/customer/bookings?payment=failed`,
      );
    }
    // Compare-and-set prevents duplicate callback delivery from recording a second successful payment.
    const paidTx = await Transaction.findOneAndUpdate(
      { _id: tx._id, status: "Pending" },
      {
        $set: {
          status: "Paid",
          rawVerification: verification,
          paidAt: new Date(),
        },
      },
      { new: true },
    );
    if (!paidTx)
      return res.redirect(
        `${clientUrl}/dashboard/customer/bookings?payment=success`,
      );
    const paidBooking = await Booking.findOneAndUpdate(
      {
        _id: tx.bookingId,
        bookingStatus: "Completed",
        paymentStatus: { $ne: "Paid" },
      },
      { $set: { paymentStatus: "Paid" } },
      { new: true },
    );
    if (!paidBooking) {
      paidTx.status = "Failed";
      paidTx.rawVerification = {
        ...verification,
        reason: "Booking payment state changed during verification.",
      };
      await paidTx.save();
      return res.redirect(
        `${clientUrl}/dashboard/customer/bookings?payment=failed`,
      );
    }
    await Notification.create([
      {
        userId: tx.customerId,
        title: "Payment successful",
        message: `Your payment of ৳${tx.amount} was verified.`,
        type: "payment",
      },
      {
        userId: tx.managerId,
        title: "Payment received",
        message: `A customer payment of ৳${tx.amount} was verified.`,
        type: "payment",
      },
    ]);
    return res.redirect(
      `${clientUrl}/dashboard/customer/bookings?payment=success`,
    );
  }),
);
app.post(
  "/api/payments/sslcommerz/fail",
  asyncRoute(async (req, res) => {
    await Transaction.updateOne(
      { transactionId: req.body.tran_id, status: "Pending" },
      { $set: { status: "Failed" } },
    );
    res.redirect(
      `${CLIENT_ORIGIN[0] || "http://localhost:3000"}/dashboard/customer/bookings?payment=failed`,
    );
  }),
);
app.post(
  "/api/payments/sslcommerz/cancel",
  asyncRoute(async (req, res) => {
    await Transaction.updateOne(
      { transactionId: req.body.tran_id, status: "Pending" },
      { $set: { status: "Failed" } },
    );
    res.redirect(
      `${CLIENT_ORIGIN[0] || "http://localhost:3000"}/dashboard/customer/bookings?payment=cancelled`,
    );
  }),
);
app.get(
  "/api/payments/mine",
  authenticate,
  allow("customer"),
  asyncRoute(async (req, res) =>
    res.json({
      items: await Transaction.find({ customerId: req.user.id })
        .sort({ createdAt: -1 })
        .lean(),
    }),
  ),
);
app.get(
  "/api/manager/payments",
  authenticate,
  allow("manager"),
  asyncRoute(async (req, res) => {
    const [transactions, awaiting] = await Promise.all([
      Transaction.find({ managerId: req.user.id })
        .sort({ createdAt: -1 })
        .lean(),
      Booking.find({
        managerId: req.user.id,
        bookingStatus: "Completed",
        paymentStatus: { $ne: "Paid" },
      })
        .sort({ eventDate: 1 })
        .lean(),
    ]);
    res.json({
      items: [
        ...transactions,
        ...awaiting.map((b) => ({
          _id: `awaiting-${b._id}`,
          customerName: b.customerName,
          packageSnapshot: b.packageSnapshot,
          amount: b.totalAmount,
          status: "Awaiting Payment",
          eventDate: b.eventDate,
          bookingId: b._id,
        })),
      ],
      awaiting,
    });
  }),
);

// AI assistant uses live published packages as grounded context. Provider key never leaves server.
app.post(
  "/api/assistant/chat",
  asyncRoute(async (req, res) => {
    const message = String(req.body.message || "").trim();
    if (!message)
      return res.status(400).json({ message: "Please enter a message." });
    if (message.length > 2000)
      return res
        .status(400)
        .json({ message: "Please keep your message under 2,000 characters." });
    if (!process.env.GEMINI_API_KEY)
      return res
        .status(503)
        .json({ message: "CaterPro Assistant is not configured yet." });
    const packages = await Package.find({ published: true, deletedAt: null })
      .select("name description category pricePerPerson minGuests menuItems")
      .limit(100)
      .lean();
    const prompt = `You are CaterPro Assistant. Recommend only from this actual package data. Never invent prices or availability. Explain that availability must be confirmed by the manager. Answer booking/payment FAQs using: customers submit requests, managers confirm, service is delivered, then customers pay the full amount.\nAVAILABLE PACKAGES JSON:\n${JSON.stringify(packages)}\nCUSTOMER MESSAGE:\n${message}`;
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-2.0-flash"}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.35, maxOutputTokens: 900 },
        }),
      },
    );
    const data = await response.json();
    if (!response.ok)
      return res
        .status(502)
        .json({ message: "The assistant is temporarily unavailable." });
    res.json({
      reply:
        data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("\n") ||
        "I could not generate a response. Please try again.",
    });
  }),
);

// Reviews can only be created by the customer for their paid, completed booking.
app.post(
  "/api/reviews",
  authenticate,
  allow("customer"),
  asyncRoute(async (req, res) => {
    const { bookingId, rating, comment } = req.body;
    const score = Number(rating);
    if (
      !mongoose.isValidObjectId(bookingId) ||
      !Number.isInteger(score) ||
      score < 1 ||
      score > 5
    )
      return res.status(400).json({ message: "Choose a rating from 1 to 5." });
    const booking = await Booking.findOne({
      _id: bookingId,
      customerId: req.user.id,
      bookingStatus: "Completed",
    });
    if (!booking)
      return res.status(400).json({
        message:
          "A review is available after the catering service is completed.",
      });
    const review = await Review.create({
      bookingId,
      packageId: booking.packageId,
      customerId: req.user.id,
      customerName: req.user.name,
      rating: score,
      comment: String(comment || "").slice(0, 1500),
    });
    res.status(201).json({ review });
  }),
);

app.get(
  "/api/notifications/mine",
  authenticate,
  asyncRoute(async (req, res) =>
    res.json({
      items: await Notification.find({ userId: req.user.id })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
    }),
  ),
);
app.patch(
  "/api/notifications/:id/read",
  authenticate,
  asyncRoute(async (req, res) => {
    const item = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { readAt: new Date() },
      { new: true },
    );
    if (!item)
      return res.status(404).json({ message: "Notification not found." });
    res.json({ item });
  }),
);

// Profile fields are updated through authenticated APIs, never by trusting a client-supplied role.
app.get(
  "/api/profile",
  authenticate,
  asyncRoute(async (req, res) => {
    const idFilter = mongoose.Types.ObjectId.isValid(req.user.id)
      ? {
          $or: [
            { _id: new mongoose.Types.ObjectId(req.user.id) },
            { _id: req.user.id },
          ],
        }
      : { _id: req.user.id };
    const user = await mongoose.connection.db
      .collection("user")
      .findOne(idFilter, { projection: { password: 0, emailVerified: 0 } });
    if (!user) return res.status(404).json({ message: "Profile not found." });
    res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || "",
        image: user.image || "",
        businessName: user.businessName || "",
        businessDescription: user.businessDescription || "",
        businessAddress: user.businessAddress || "",
        businessImage: user.businessImage || "",
      },
    });
  }),
);
app.patch(
  "/api/profile",
  authenticate,
  asyncRoute(async (req, res) => {
    const fields =
      req.user.role === "manager"
        ? [
            "name",
            "phone",
            "image",
            "businessName",
            "businessDescription",
            "businessAddress",
            "businessImage",
          ]
        : ["name", "phone", "image"];
    const update = {};
    for (const key of fields)
      if (req.body[key] !== undefined)
        update[key] = String(req.body[key]).slice(0, 1000);
    const profileIdFilter = mongoose.Types.ObjectId.isValid(req.user.id)
      ? {
          $or: [
            { _id: new mongoose.Types.ObjectId(req.user.id) },
            { _id: req.user.id },
          ],
        }
      : { _id: req.user.id };
    const result = await mongoose.connection.db
      .collection("user")
      .findOneAndUpdate(
        profileIdFilter,
        { $set: { ...update, updatedAt: new Date() } },
        { returnDocument: "after" },
      );
    const updatedUser = result?.value || result;
    if (!updatedUser)
      return res.status(404).json({ message: "Profile not found." });
    res.json({
      user: {
        id: String(updatedUser._id),
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        phone: updatedUser.phone,
        image: updatedUser.image,
        businessName: updatedUser.businessName,
        businessDescription: updatedUser.businessDescription,
        businessAddress: updatedUser.businessAddress,
        businessImage: updatedUser.businessImage,
      },
    });
  }),
);

// Dashboard analytics use MongoDB aggregation pipelines.
app.get(
  "/api/manager/analytics",
  authenticate,
  allow("manager"),
  asyncRoute(async (req, res) => {
    const [stats] = await Booking.aggregate([
      { $match: { managerId: req.user.id } },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          confirmed: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$bookingStatus",
                    ["Confirmed", "Preparation", "In Progress"],
                  ],
                },
                1,
                0,
              ],
            },
          },
          completed: {
            $sum: { $cond: [{ $eq: ["$bookingStatus", "Completed"] }, 1, 0] },
          },
          awaitingPayment: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$bookingStatus", "Completed"] },
                    { $ne: ["$paymentStatus", "Paid"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);
    const [revenue] = await Transaction.aggregate([
      { $match: { managerId: req.user.id, status: "Paid" } },
      {
        $group: {
          _id: null,
          totalRevenueReceived: { $sum: "$amount" },
          successfulTransactions: { $sum: 1 },
        },
      },
    ]);
    const monthlyRevenue = await Transaction.aggregate([
      {
        $match: {
          managerId: req.user.id,
          status: "Paid",
          paidAt: {
            $gte: new Date(
              new Date().getFullYear(),
              new Date().getMonth() - 5,
              1,
            ),
          },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } },
          revenue: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    const statusDistribution = await Booking.aggregate([
      { $match: { managerId: req.user.id } },
      { $group: { _id: "$bookingStatus", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const totalPackages = await Package.countDocuments({
      managerId: req.user.id,
      deletedAt: null,
    });
    res.json({
      stats: {
        ...(stats || {}),
        totalPackages,
        totalRevenueReceived: revenue?.totalRevenueReceived || 0,
        successfulTransactions: revenue?.successfulTransactions || 0,
      },
      monthlyRevenue,
      statusDistribution,
    });
  }),
);
app.get(
  "/api/admin/analytics",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const [customers, managers, packages, bookings, completed, revenue] =
      await Promise.all([
        mongoose.connection.db
          .collection("user")
          .countDocuments({ role: "customer" }),
        mongoose.connection.db
          .collection("user")
          .countDocuments({ role: "manager" }),
        Package.countDocuments({ deletedAt: null }),
        Booking.countDocuments(),
        Booking.countDocuments({ bookingStatus: "Completed" }),
        Transaction.aggregate([
          { $match: { status: "Paid" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
      ]);
    const statusDistribution = await Booking.aggregate([
      { $group: { _id: "$bookingStatus", count: { $sum: 1 } } },
    ]);
    const popularPackages = await Booking.aggregate([
      {
        $group: {
          _id: "$packageId",
          bookings: { $sum: 1 },
          name: { $first: "$packageSnapshot.name" },
        },
      },
      { $sort: { bookings: -1 } },
      { $limit: 5 },
    ]);
    const awaitingPayment = await Booking.countDocuments({
      bookingStatus: "Completed",
      paymentStatus: { $ne: "Paid" },
    });
    const monthlyRevenue = await Transaction.aggregate([
      {
        $match: {
          status: "Paid",
          paidAt: {
            $gte: new Date(
              new Date().getFullYear(),
              new Date().getMonth() - 5,
              1,
            ),
          },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } },
          revenue: { $sum: "$amount" },
          transactions: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    const managerBookings = await Booking.aggregate([
      {
        $group: {
          _id: "$managerId",
          bookingCount: { $sum: 1 },
          completedEvents: {
            $sum: { $cond: [{ $eq: ["$bookingStatus", "Completed"] }, 1, 0] },
          },
          revenueReceived: {
            $sum: {
              $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$totalAmount", 0],
            },
          },
          managerName: { $first: "$packageSnapshot.managerName" },
          businessName: { $first: "$packageSnapshot.managerBusiness" },
        },
      },
      { $sort: { bookingCount: -1 } },
      { $limit: 10 },
    ]);
    res.json({
      stats: {
        customers,
        managers,
        packages,
        bookings,
        completed,
        revenue: revenue[0]?.total || 0,
        awaitingPayment,
      },
      statusDistribution,
      popularPackages,
      monthlyRevenue,
      managerBookings,
    });
  }),
);
app.get(
  "/api/admin/users",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const q = String(req.query.search || "");
    const role = req.query.role;
    const filter = {};
    if (role) filter.role = role;
    if (q)
      filter.$or = [
        { name: { $regex: escapeRegex(q), $options: "i" } },
        { email: { $regex: escapeRegex(q), $options: "i" } },
      ];
    const users = await mongoose.connection.db
      .collection("user")
      .find(filter, {
        projection: {
          name: 1,
          email: 1,
          role: 1,
          image: 1,
          phone: 1,
          businessName: 1,
          businessDescription: 1,
          businessAddress: 1,
          businessImage: 1,
          createdAt: 1,
          banned: 1,
          isActive: 1,
        },
      })
      .limit(200)
      .toArray();
    res.json({ items: users });
  }),
);
app.patch(
  "/api/admin/users/:id/role",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const { role } = req.body;
    if (!["customer", "manager", "admin"].includes(role))
      return res.status(400).json({ message: "Invalid role." });
    if (String(req.user.id) === req.params.id && role !== "admin")
      return res
        .status(400)
        .json({ message: "You cannot remove your own admin role." });
    const targetIdFilter = mongoose.Types.ObjectId.isValid(req.params.id)
      ? {
          $or: [
            { _id: new mongoose.Types.ObjectId(req.params.id) },
            { _id: req.params.id },
          ],
        }
      : { _id: req.params.id };
    const result = await mongoose.connection.db
      .collection("user")
      .updateOne(targetIdFilter, { $set: { role, updatedAt: new Date() } });
    if (!result.matchedCount)
      return res.status(404).json({ message: "User not found." });
    res.json({ message: "User role updated." });
  }),
);
app.patch(
  "/api/admin/users/:id/active",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    if (typeof req.body.active !== "boolean")
      return res
        .status(400)
        .json({ message: "Account active status must be true or false." });
    const targetIdFilter = mongoose.Types.ObjectId.isValid(req.params.id)
      ? {
          $or: [
            { _id: new mongoose.Types.ObjectId(req.params.id) },
            { _id: req.params.id },
          ],
        }
      : { _id: req.params.id };
    const result = await mongoose.connection.db
      .collection("user")
      .updateOne(targetIdFilter, {
        $set: { isActive: Boolean(req.body.active), updatedAt: new Date() },
      });
    if (!result.matchedCount)
      return res.status(404).json({ message: "User not found." });
    res.json({ message: "Account status updated." });
  }),
);
app.get(
  "/api/admin/bookings",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const filter = {};
    const search = String(req.query.search || "").trim();
    if (search)
      filter.$or = [
        { customerName: { $regex: escapeRegex(search), $options: "i" } },
        { customerEmail: { $regex: escapeRegex(search), $options: "i" } },
        { eventType: { $regex: escapeRegex(search), $options: "i" } },
        {
          "packageSnapshot.name": {
            $regex: escapeRegex(search),
            $options: "i",
          },
        },
      ];
    if (req.query.managerId) filter.managerId = String(req.query.managerId);
    if (req.query.bookingStatus)
      filter.bookingStatus = String(req.query.bookingStatus);
    if (req.query.paymentStatus)
      filter.paymentStatus = String(req.query.paymentStatus);
    if (req.query.eventDate) {
      const start = new Date(String(req.query.eventDate));
      if (Number.isNaN(start.getTime()))
        return res.status(400).json({ message: "Invalid event date filter." });
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      filter.eventDate = { $gte: start, $lt: end };
    }
    res.json({
      items: await Booking.find(filter)
        .sort({ eventDate: -1 })
        .limit(500)
        .lean(),
    });
  }),
);
app.get(
  "/api/admin/transactions",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const filter = {};
    if (req.query.status && req.query.status !== "all")
      filter.status = String(req.query.status);
    if (req.query.search)
      filter.$or = [
        {
          transactionId: {
            $regex: escapeRegex(String(req.query.search)),
            $options: "i",
          },
        },
        {
          customerId: {
            $regex: escapeRegex(String(req.query.search)),
            $options: "i",
          },
        },
        {
          customerName: {
            $regex: escapeRegex(String(req.query.search)),
            $options: "i",
          },
        },
        {
          customerEmail: {
            $regex: escapeRegex(String(req.query.search)),
            $options: "i",
          },
        },
        {
          packageName: {
            $regex: escapeRegex(String(req.query.search)),
            $options: "i",
          },
        },
      ];
    res.json({
      items: await Transaction.find(filter)
        .sort({ createdAt: -1 })
        .limit(500)
        .lean(),
    });
  }),
);
app.get(
  "/api/admin/packages",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const filter = { deletedAt: null };
    if (req.query.search)
      filter.name = {
        $regex: escapeRegex(String(req.query.search)),
        $options: "i",
      };
    if (req.query.category && req.query.category !== "all")
      filter.category = String(req.query.category);
    if (req.query.managerId) filter.managerId = String(req.query.managerId);
    res.json({
      items: await Package.find(filter)
        .sort({ createdAt: -1 })
        .limit(500)
        .lean(),
    });
  }),
);
app.patch(
  "/api/admin/packages/:id",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const allowed = [
      "name",
      "description",
      "category",
      "image",
      "images",
      "pricePerPerson",
      "minGuests",
      "menuItems",
      "additionalInfo",
      "published",
      "featured",
    ];
    const update = {};
    for (const key of allowed)
      if (req.body[key] !== undefined) update[key] = req.body[key];
    if (
      update.pricePerPerson !== undefined &&
      !(safeNumber(update.pricePerPerson) > 0)
    )
      return res
        .status(400)
        .json({ message: "Price per person must be greater than zero." });
    const item = await Package.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Package not found." });
    res.json({ item });
  }),
);
app.patch(
  "/api/admin/packages/:id/visibility",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    if (typeof req.body.published !== "boolean")
      return res
        .status(400)
        .json({ message: "Published status must be true or false." });
    const item = await Package.findByIdAndUpdate(
      req.params.id,
      { published: req.body.published },
      { new: true },
    );
    if (!item) return res.status(404).json({ message: "Package not found." });
    res.json({ item });
  }),
);
app.delete(
  "/api/admin/packages/:id",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const item = await Package.findByIdAndUpdate(
      req.params.id,
      { published: false, deletedAt: new Date() },
      { new: true },
    );
    if (!item) return res.status(404).json({ message: "Package not found." });
    res.json({ message: "Package archived." });
  }),
);
app.post(
  "/api/admin/categories",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const name = String(req.body.name || "").trim();
    if (!name)
      return res.status(400).json({ message: "Category name is required." });
    const item = await Category.create({
      name: name.slice(0, 100),
      description: String(req.body.description || "").slice(0, 500),
      image: String(req.body.image || "").slice(0, 1000),
      icon: String(req.body.icon || "").slice(0, 80),
    });
    res.status(201).json({ item });
  }),
);
app.patch(
  "/api/admin/categories/:id",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const allowed = ["name", "description", "image", "icon", "active"];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] === undefined) continue;
      update[key] =
        key === "active"
          ? Boolean(req.body[key])
          : String(req.body[key])
              .trim()
              .slice(0, key === "name" ? 100 : 1000);
    }
    if (update.name !== undefined && !update.name)
      return res
        .status(400)
        .json({ message: "Category name cannot be empty." });
    const item = await Category.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Category not found." });
    res.json({ item });
  }),
);
app.delete(
  "/api/admin/categories/:id",
  authenticate,
  allow("admin"),
  asyncRoute(async (req, res) => {
    const item = await Category.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Category not found." });
    res.json({ message: "Category deleted." });
  }),
);

app.use((req, res) =>
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.path}` }),
);
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.message === "Origin not allowed by CORS")
    return res.status(403).json({
      message: "This website origin is not allowed to access the CaterPro API.",
    });
  console.error("API error:", error);
  if (error.code === 11000)
    return res
      .status(409)
      .json({ message: "A record with this information already exists." });
  res.status(500).json({ message: "An unexpected server error occurred." });
});

async function start() {
  if (!process.env.MONGODB_URI)
    throw new Error(
      "MONGODB_URI is required. Copy server/.env.example to server/.env and configure it.",
    );
  await mongoose.connect(process.env.MONGODB_URI);
  if (process.env.ADMIN_EMAIL) {
    await mongoose.connection.db
      .collection("user")
      .updateOne(
        { email: process.env.ADMIN_EMAIL.trim().toLowerCase() },
        { $set: { role: "admin", updatedAt: new Date() } },
      );
  }
  console.log("CaterPro connected to MongoDB");
  app.listen(PORT, () => console.log(`CaterPro API listening on port ${PORT}`));
}
start().catch((error) => {
  console.error("Startup failed:", error.message);
  process.exit(1);
});
