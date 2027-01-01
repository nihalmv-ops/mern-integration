const mongoose = require('mongoose');
const Customer = require('../models/Customer');

const ALLOWED_STATUSES = ['Lead', 'Active', 'Inactive'];
const ALLOWED_SORT_FIELDS = [
  'createdAt',
  'updatedAt',
  'name',
  'email',
  'company',
  'status',
];
const ALLOWED_UPDATE_FIELDS = [
  'name',
  'email',
  'phone',
  'company',
  'status',
  'notes',
];
const MAX_LIMIT = 100;

// Escape special regex characters in user search text to prevent regex errors or injection
// Search വാക്കുകളിലെ special characters സുരക്ഷിതമാക്കാൻ ഉപയോഗിക്കുന്നു
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Create a new customer owned by the logged-in user (req.user._id).
 * Route: POST /api/customers (Protected)
 * പുതിയ customer വിവരങ്ങൾ സേവ് ചെയ്യുന്നതിനുള്ള controller
 */
const createCustomer = async (req, res, next) => {
  try {
    const { name, email, phone, company, status, notes } = req.body || {};

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof phone !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !phone.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and phone are required',
      });
    }

    if (
      (company !== undefined && typeof company !== 'string') ||
      (status !== undefined && typeof status !== 'string') ||
      (notes !== undefined && typeof notes !== 'string')
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid field type in customer data',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Prevent duplicate customer email for the same logged-in user
    // ഒരേ ഉപയോക്താവിന് ഒരേ email-ൽ രണ്ട് customer records ഉണ്ടാക്കുന്നത് തടയുന്നു
    const existingCustomer = await Customer.findOne({
      createdBy: req.user._id,
      email: normalizedEmail,
    });

    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: 'A customer with this email already exists',
      });
    }

    const customerData = {
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      company: company !== undefined ? company.trim() : '',
      notes: notes !== undefined ? notes.trim() : '',
      // Always assign ownership from authenticated user; never trust req.body.createdBy
      createdBy: req.user._id,
    };

    if (status !== undefined && status.trim() !== '') {
      customerData.status = status.trim();
    }

    const customer = await Customer.create(customerData);

    return res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      customer,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Get all customers belonging to the logged-in user with search, status filter, sorting, and pagination.
 * Route: GET /api/customers (Protected)
 * ഉപയോക്താവിന്റെ customers-നെ search, filter, sort, pagination എന്നിവയോടെ നൽകുന്നു
 */
const getCustomers = async (req, res, next) => {
  try {
    const {
      search,
      status,
      sortBy = 'createdAt',
      order = 'desc',
      page = '1',
      limit = '10',
    } = req.query;

    // Restrict all queries to the authenticated user's records
    // നിലവിൽ login ചെയ്ത user-ന്റെ customers മാത്രം ലഭിക്കാൻ filter നൽകുന്നു
    const filter = { createdBy: req.user._id };

    if (typeof search === 'string' && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      const searchRegex = new RegExp(safeSearch, 'i');
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { company: searchRegex },
        { phone: searchRegex },
      ];
    }

    if (status !== undefined && status !== '') {
      if (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message:
            'Invalid status filter. Allowed values: Lead, Active, Inactive',
        });
      }
      filter.status = status;
    }

    if (
      typeof sortBy !== 'string' ||
      !ALLOWED_SORT_FIELDS.includes(sortBy)
    ) {
      return res.status(400).json({
        success: false,
        message: `Invalid sortBy field. Allowed values: ${ALLOWED_SORT_FIELDS.join(', ')}`,
      });
    }

    if (
      typeof order !== 'string' ||
      !['asc', 'desc'].includes(order.toLowerCase())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order value. Allowed values: asc, desc',
      });
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      return res.status(400).json({
        success: false,
        message: 'Page must be a positive integer',
      });
    }

    if (
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > MAX_LIMIT
    ) {
      return res.status(400).json({
        success: false,
        message: `Limit must be an integer between 1 and ${MAX_LIMIT}`,
      });
    }

    const sortOrder = order.toLowerCase() === 'asc' ? 1 : -1;
    const skip = (pageNumber - 1) * limitNumber;

    const total = await Customer.countDocuments(filter);
    const customers = await Customer.find(filter)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limitNumber);

    const totalPages = total === 0 ? 0 : Math.ceil(total / limitNumber);

    return res.status(200).json({
      success: true,
      count: customers.length,
      total,
      page: pageNumber,
      totalPages,
      customers,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Get a single customer by ID owned by the logged-in user.
 * Route: GET /api/customers/:id (Protected)
 * ഒരു customer-ന്റെ വിവരങ്ങൾ ID വഴി പരിശോധിക്കുന്നു
 */
const getCustomerById = async (req, res, next) => {
  try {
    const customerId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID format',
      });
    }

    const customer = await Customer.findOne({
      _id: customerId,
      createdBy: req.user._id,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    return res.status(200).json({
      success: true,
      customer,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Update an existing customer owned by the logged-in user.
 * Route: PUT /api/customers/:id (Protected)
 * നിലവിലുള്ള customer വിവരങ്ങൾ പുതുക്കുന്നതിനുള്ള controller
 */
const updateCustomer = async (req, res, next) => {
  try {
    const customerId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID format',
      });
    }

    const body = req.body || {};
    const suppliedFields = Object.keys(body);

    if (suppliedFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update',
      });
    }

    // Reject unknown or protected fields such as createdBy, _id, createdAt
    // createdBy പോലുള്ള സുരക്ഷിത fields മാറ്റാൻ ശ്രമിച്ചാൽ തടയുന്നു
    const disallowedFields = suppliedFields.filter(
      (field) => !ALLOWED_UPDATE_FIELDS.includes(field)
    );

    if (disallowedFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid or protected field(s): ${disallowedFields.join(', ')}`,
      });
    }

    const updateData = {};
    for (const field of suppliedFields) {
      if (typeof body[field] !== 'string') {
        return res.status(400).json({
          success: false,
          message: `Field '${field}' must be a string`,
        });
      }
      updateData[field] =
        field === 'email' ? body[field].trim().toLowerCase() : body[field].trim();
    }

    const customer = await Customer.findOneAndUpdate(
      { _id: customerId, createdBy: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      customer,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Delete an existing customer owned by the logged-in user.
 * Route: DELETE /api/customers/:id (Protected)
 * ഉപയോക്താവിന്റെ customer record ഡിലീറ്റ് ചെയ്യുന്നതിനുള്ള controller
 */
const deleteCustomer = async (req, res, next) => {
  try {
    const customerId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID format',
      });
    }

    const customer = await Customer.findOneAndDelete({
      _id: customerId,
      createdBy: req.user._id,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Get aggregate customer statistics, 6-month growth data, and 5 most recent customers
 * belonging strictly to the logged-in user.
 * Route: GET /api/customers/stats (Protected)
 * ഉപയോക്താവിന്റെ customer സ്ഥിതിവിവരക്കണക്കുകളും വളർച്ചാ ഗ്രാഫ് ഡാറ്റയും നൽകുന്നു
 */
const getCustomerStats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    // Aggregate counts by status for this user only
    const statusAggregation = await Customer.aggregate([
      { $match: { createdBy: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const statusMap = { Lead: 0, Active: 0, Inactive: 0 };
    for (const item of statusAggregation) {
      if (Object.hasOwn(statusMap, item._id)) {
        statusMap[item._id] = item.count;
      }
    }

    const total = statusMap.Lead + statusMap.Active + statusMap.Inactive;

    // Build chronological 6-month window ending in current month
    const now = new Date();
    const startMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1, 0, 0, 0, 0)
    );

    const priorCount = await Customer.countDocuments({
      createdBy: userId,
      createdAt: { $lt: startMonth },
    });

    const monthlyAggregation = await Customer.aggregate([
      {
        $match: {
          createdBy: userId,
          createdAt: { $gte: startMonth },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
    ]);

    const monthlyMap = new Map();
    for (const entry of monthlyAggregation) {
      const key = `${entry._id.year}-${String(entry._id.month).padStart(2, '0')}`;
      monthlyMap.set(key, entry.count);
    }

    const monthlyGrowth = [];
    let runningTotal = priorCount;
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1)
      );
      const year = d.getUTCFullYear();
      const month = d.getUTCMonth() + 1;
      const key = `${year}-${String(month).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
        timeZone: 'UTC',
      });
      const count = monthlyMap.get(key) || 0;
      runningTotal += count;
      monthlyGrowth.push({
        month: key,
        label,
        count,
        cumulative: runningTotal,
      });
    }

    // Latest 5 customers for this user
    const recentCustomers = await Customer.find({ createdBy: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email company status createdAt');

    return res.status(200).json({
      success: true,
      summary: {
        total,
        active: statusMap.Active,
        leads: statusMap.Lead,
        inactive: statusMap.Inactive,
      },
      statusDistribution: [
        { status: 'Active', count: statusMap.Active },
        { status: 'Lead', count: statusMap.Lead },
        { status: 'Inactive', count: statusMap.Inactive },
      ],
      monthlyGrowth,
      recentCustomers,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerStats,
};
