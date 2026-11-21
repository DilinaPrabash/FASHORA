
const Order = require("../models/Order");
const User = require("../models/User");

// Convert Sri Lankan date range into UTC dates

const getDateRange = (startDate, endDate) => {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

  const isValidDate = (date) => {
    if (!date || !dateRegex.test(date)) return false;

    const parsed = new Date(`${date}T00:00:00Z`);

    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === date
    );
  };

  if (
    (startDate && !isValidDate(startDate)) ||
    (endDate && !isValidDate(endDate))
  ) {
    throw new Error("Invalid date. Use YYYY-MM-DD.");
  }

  const range = {};

  if (startDate) {
    range.$gte = new Date(`${startDate}T00:00:00+05:30`);
  }

  if (endDate) {
    const end = new Date(`${endDate}T00:00:00+05:30`);

    // Include the complete end date
    end.setTime(end.getTime() + 24 * 60 * 60 * 1000);

    range.$lt = end;
  }

  if (startDate && endDate && range.$gte >= range.$lt) {
    throw new Error("End date must be after or equal to start date.");
  }

  return Object.keys(range).length ? range : null;
};


// GET /api/reports/admin/sales
const getSalesReport = async (req, res) => {
  try {
    const dateRange = getDateRange(
      req.query.startDate,
      req.query.endDate
    );

    const match = { status: "Delivered" };

    if (dateRange) {
      match.createdAt = dateRange;
    }

    const [salesData, monthlyData] = await Promise.all([
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            productRevenue: { $sum: "$itemsPrice" },
            shippingRevenue: { $sum: "$shippingFee" },
            totalRevenue: { $sum: "$totalPrice" },
          },
        },
      ]),

      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              year: {
                $year: {
                  date: "$createdAt",
                  timezone: "Asia/Colombo",
                },
              },
              month: {
                $month: {
                  date: "$createdAt",
                  timezone: "Asia/Colombo",
                },
              },
            },
            orders: { $sum: 1 },
            sales: { $sum: "$itemsPrice" },
            shipping: { $sum: "$shippingFee" },
            total: { $sum: "$totalPrice" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    const summary = salesData[0] || {
      totalOrders: 0,
      productRevenue: 0,
      shippingRevenue: 0,
      totalRevenue: 0,
    };

    return res.status(200).json({
      summary: {
        totalOrders: summary.totalOrders,
        productRevenue: summary.productRevenue,
        shippingRevenue: summary.shippingRevenue,
        totalRevenue: summary.totalRevenue,
      },
      monthlySales: monthlyData.map((item) => ({
        year: item._id.year,
        month: item._id.month,
        orders: item.orders,
        productRevenue: item.sales,
        shippingRevenue: item.shipping,
        totalRevenue: item.total,
      })),
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message || "Failed to generate sales report.",
    });
  }
};

// GET /api/reports/admin/orders
const getOrdersReport = async (req, res) => {
  try {
    const dateRange = getDateRange(
      req.query.startDate,
      req.query.endDate
    );

    const filter = {};

    if (dateRange) {
      filter.createdAt = dateRange;
    }

    const orders = await Order.find(filter)
      .select("-__v")
      .sort({ createdAt: -1 })
      .lean();

    const summary = {
      totalOrders: orders.length,
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };

    orders.forEach((order) => {
      const key = order.status.toLowerCase();

      if (Object.prototype.hasOwnProperty.call(summary, key)) {
        summary[key]++;
      }
    });

    return res.status(200).json({
      summary,
      orders,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message || "Failed to generate orders report.",
    });
  }
};

// GET /api/reports/admin/customers
const getCustomersReport = async (req, res) => {
  try {
    const dateRange = getDateRange(
      req.query.startDate,
      req.query.endDate
    );

    const filter = { role: "customer" };

    if (dateRange) {
      filter.createdAt = dateRange;
    }

    const customers = await User.find(filter)
      .select("-password -__v")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      totalCustomers: customers.length,
      customers,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message || "Failed to generate customers report.",
    });
  }
};

module.exports = {
  getSalesReport,
  getOrdersReport,
  getCustomersReport,
};
