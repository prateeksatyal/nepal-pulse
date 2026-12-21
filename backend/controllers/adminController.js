const db = require('../config/db');
const userModel = require('../models/userModel');
const emailService = require('../services/emailService');
const { enrichWarrantyRecord } = require('../services/warrantyService');

// GET /api/admin/stats
// Admin Dashboard metrics
async function getAdminStats(req, res, next) {
  try {
    const [usersRes, productsRes, warrantiesRes, servicesRes, receiptsRes, docsRes, categoriesRes] =
      await Promise.all([
        db.query('SELECT COUNT(*) AS count FROM users'),
        db.query('SELECT COUNT(*) AS count FROM products'),
        db.query('SELECT w.*, p.name AS product_name FROM warranties w JOIN products p ON p.id = w.product_id'),
        db.query('SELECT COUNT(*) AS count FROM service_records'),
        db.query('SELECT COUNT(*) AS count FROM receipts'),
        db.query('SELECT COUNT(*) AS count FROM warranty_documents'),
        db.query(`
          SELECT c.id, c.name, COALESCE(p_counts.product_count, 0) AS product_count
          FROM categories c
          LEFT JOIN (
            SELECT category_id, COUNT(id) AS product_count
            FROM products
            GROUP BY category_id
          ) p_counts ON p_counts.category_id = c.id
          ORDER BY product_count DESC
        `),
      ]);

    const enrichedWarranties = warrantiesRes.rows.map(enrichWarrantyRecord);

    const activeCount = enrichedWarranties.filter((w) => w.is_active).length;
    const expiringSoonCount = enrichedWarranties.filter((w) => w.is_expiring_soon).length;
    const expiredCount = enrichedWarranties.filter((w) => w.is_expired).length;

    const totalDocuments =
      parseInt(receiptsRes.rows[0].count, 10) + parseInt(docsRes.rows[0].count, 10);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers: parseInt(usersRes.rows[0].count, 10),
        totalProducts: parseInt(productsRes.rows[0].count, 10),
        totalWarranties: enrichedWarranties.length,
        activeWarranties: activeCount,
        expiringSoonWarranties: expiringSoonCount,
        expiredWarranties: expiredCount,
        totalServices: parseInt(servicesRes.rows[0].count, 10),
        totalDocuments,
        categories: categoriesRes.rows,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/dashboard/stats
// Normal User Dashboard metrics
async function getUserDashboardStats(req, res, next) {
  try {
    const userId = req.user.id;

    const [productsRes, warrantiesRes, recentServicesRes] = await Promise.all([
      db.query('SELECT COUNT(*) AS count FROM products WHERE user_id = $1', [userId]),
      db.query(
        `SELECT w.*, p.name AS product_name, p.brand AS product_brand
         FROM warranties w
         JOIN products p ON p.id = w.product_id
         WHERE p.user_id = $1
         ORDER BY w.end_date ASC`,
        [userId]
      ),
      db.query(
        `SELECT sr.*, p.name AS product_name
         FROM service_records sr
         JOIN products p ON p.id = sr.product_id
         WHERE p.user_id = $1
         ORDER BY sr.service_date DESC
         LIMIT 5`,
        [userId]
      ),
    ]);

    const enrichedWarranties = warrantiesRes.rows.map(enrichWarrantyRecord);

    const activeCount = enrichedWarranties.filter((w) => w.is_active).length;
    const expiringSoonCount = enrichedWarranties.filter((w) => w.is_expiring_soon).length;
    const expiredCount = enrichedWarranties.filter((w) => w.is_expired).length;

    // Up to 5 upcoming expiries for immediate user action
    const upcomingExpiries = enrichedWarranties
      .filter((w) => !w.is_expired)
      .slice(0, 5);

    // Expiring soon section items
    const expiringSoonList = enrichedWarranties.filter((w) => w.is_expiring_soon);

    return res.status(200).json({
      success: true,
      stats: {
        totalProducts: parseInt(productsRes.rows[0].count, 10),
        totalWarranties: enrichedWarranties.length,
        activeWarranties: activeCount,
        expiringSoonWarranties: expiringSoonCount,
        expiredWarranties: expiredCount,
        upcomingExpiries,
        expiringSoonList,
        recentServices: recentServicesRes.rows,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/users
async function getUsers(req, res, next) {
  try {
    const users = await userModel.getAllUsers();
    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/admin/users/:id/role
async function updateUserRole(req, res, next) {
  try {
    const { id } = req.params;
    const { role, name } = req.body;

    if (role && !['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be either "user" or "admin".',
      });
    }

    if (parseInt(id, 10) === req.user.id && role === 'user') {
      return res.status(400).json({
        success: false,
        message: 'You cannot demote yourself from administrator.',
      });
    }

    const updated = await userModel.updateUser(id, { role, name });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/admin/users/:id
async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;

    if (parseInt(id, 10) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account.',
      });
    }

    const deleted = await userModel.deleteUser(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

async function dispatchExpiringReminders(daysWindow = 30) {
  const result = await db.query(
    `SELECT w.*, p.name AS product_name, p.id AS product_id,
            u.email AS owner_email, u.name AS owner_name
     FROM warranties w
     JOIN products p ON p.id = w.product_id
     JOIN users u ON u.id = p.user_id
     ORDER BY w.end_date ASC`
  );

  const enriched = result.rows.map(enrichWarrantyRecord);
  const expiring = enriched.filter(
    (w) => w.days_remaining >= 0 && w.days_remaining <= daysWindow
  );

  let sentCount = 0;
  let failedCount = 0;
  const results = [];

  for (const w of expiring) {
    try {
      const formattedEnd = new Date(w.end_date).toISOString().split('T')[0];
      const mailRes = await emailService.sendWarrantyReminder(
        w.owner_email,
        w.owner_name,
        {
          productName: w.product_name,
          provider: w.provider,
          endDate: formattedEnd,
          daysRemaining: w.days_remaining,
          productId: w.product_id,
          warrantyId: w.id,
        }
      );

      if (mailRes.success) {
        sentCount += 1;
        results.push({
          warrantyId: w.id,
          productName: w.product_name,
          recipient: w.owner_email,
          daysRemaining: w.days_remaining,
          status: 'sent',
          previewUrl: mailRes.previewUrl || null,
        });
      } else {
        failedCount += 1;
        results.push({
          warrantyId: w.id,
          productName: w.product_name,
          recipient: w.owner_email,
          status: 'failed',
          error: mailRes.error || 'Unknown error',
        });
      }
    } catch (err) {
      failedCount += 1;
      results.push({
        warrantyId: w.id,
        productName: w.product_name,
        recipient: w.owner_email,
        status: 'failed',
        error: err.message,
      });
    }
  }

  return {
    totalExpiring: expiring.length,
    sentCount,
    failedCount,
    results,
  };
}

// POST /api/admin/send-expiring-reminders
async function sendExpiringRemindersBatch(req, res, next) {
  try {
    const daysWindow = parseInt(req.body?.daysWindow, 10) || 30;
    const summary = await dispatchExpiringReminders(daysWindow);

    return res.status(200).json({
      success: true,
      message:
        summary.totalExpiring === 0
          ? 'No warranties expiring within 30 days.'
          : `Processed ${summary.totalExpiring} expiring warranties (${summary.sentCount} sent, ${summary.failedCount} failed).`,
      ...summary,
    });
  } catch (error) {
    next(error);
  }
}

// GET|POST /api/cron/reminders (Vercel Cron daily job)
async function runCronReminders(req, res, next) {
  try {
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret) {
      const authHeader = req.headers.authorization || '';
      const isVercelCron = req.headers['x-vercel-cron'] === '1';
      if (!isVercelCron && authHeader !== `Bearer ${cronSecret}`) {
        return res.status(401).json({ success: false, message: 'Unauthorized cron trigger.' });
      }
    }

    const summary = await dispatchExpiringReminders(30);
    return res.status(200).json({
      success: true,
      automated: true,
      timestamp: new Date().toISOString(),
      ...summary,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAdminStats,
  getUserDashboardStats,
  getUsers,
  updateUserRole,
  deleteUser,
  sendExpiringRemindersBatch,
  runCronReminders,
};
