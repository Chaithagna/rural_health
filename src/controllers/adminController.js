const HealthAssessment = require('../models/HealthAssessment');
const User = require('../models/User');

// @desc    Get system statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = async (req, res, next) => {
  try {
    // Get total users
    const totalUsers = await User.countDocuments();

    // Get total assessments
    const totalAssessments = await HealthAssessment.countDocuments();

    // Get risk level distribution
    const riskDistribution = await HealthAssessment.aggregate([
      {
        $group: {
          _id: '$riskLevel',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get disease distribution
    const diseaseDistribution = await HealthAssessment.aggregate([
      {
        $group: {
          _id: '$predictedDisease',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Get daily assessments for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyAssessments = await HealthAssessment.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Get location-based statistics
    const locationStats = await HealthAssessment.aggregate([
      {
        $group: {
          _id: {
            district: '$location.district',
            state: '$location.state'
          },
          count: { $sum: 1 },
          avgRiskScore: { $avg: '$riskScore' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalAssessments,
          uniqueDiseases: diseaseDistribution.length
        },
        riskDistribution,
        diseaseDistribution,
        dailyAssessments,
        locationStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate, disease } = req.query;

    const matchStage = {};
    
    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) matchStage.createdAt.$gte = new Date(startDate);
      if (endDate) matchStage.createdAt.$lte = new Date(endDate);
    }
    
    if (disease) {
      matchStage.predictedDisease = disease;
    }

    const analytics = await HealthAssessment.aggregate([
      { $match: matchStage },
      {
        $facet: {
          riskStats: [
            {
              $group: {
                _id: null,
                avgRiskScore: { $avg: '$riskScore' },
                minRiskScore: { $min: '$riskScore' },
                maxRiskScore: { $max: '$riskScore' },
                stdDevRiskScore: { $stdDevPop: '$riskScore' }
              }
            }
          ],
          ageGroups: [
            {
              $bucket: {
                groupBy: '$age',
                boundaries: [0, 18, 35, 50, 65, 100],
                default: '65+',
                output: {
                  count: { $sum: 1 },
                  avgRisk: { $avg: '$riskScore' }
                }
              }
            }
          ],
          seasonalTrends: [
            {
              $group: {
                _id: { $month: '$createdAt' },
                count: { $sum: 1 },
                avgRisk: { $avg: '$riskScore' }
              }
            },
            { $sort: { '_id': 1 } }
          ]
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: analytics[0]
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
  getAnalytics
};