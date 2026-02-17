import express from 'express';
import { dbAll } from '../database.js';
import { calculateRenewalProbability, getRiskLevel } from '../services/tenantService.js';
import { calculateMaintenanceRisk, getMaintenancePriority } from '../services/maintenanceService.js';
import { calculateRecommendedRent } from '../services/pricingService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    // Get tenants data
    const tenants = await dbAll('SELECT * FROM tenants');
    const tenantsWithPredictions = tenants.map(tenant => {
      const renewalProbability = calculateRenewalProbability(tenant);
      const renewalRiskLevel = getRiskLevel(renewalProbability);
      return { ...tenant, renewal_probability: renewalProbability, renewal_risk_level: renewalRiskLevel };
    });

    // Get maintenance data
    const maintenance = await dbAll('SELECT * FROM maintenance');
    const maintenanceWithRisk = maintenance.map(record => {
      const riskScore = calculateMaintenanceRisk(record);
      const priority = getMaintenancePriority(riskScore);
      return { ...record, maintenance_risk_score: riskScore, maintenance_priority: priority };
    });

    // Get pricing data
    const pricing = await dbAll('SELECT * FROM pricing');
    const pricingWithRecommendations = pricing.map(record => {
      const { recommendedRent, adjustmentPercentage } = calculateRecommendedRent(record);
      return { ...record, recommended_rent: recommendedRent, adjustment_percentage: adjustmentPercentage };
    });

    // Calculate dashboard metrics
    const avgRenewalProbability = tenantsWithPredictions.length > 0
      ? tenantsWithPredictions.reduce((sum, t) => sum + t.renewal_probability, 0) / tenantsWithPredictions.length
      : 0;

    const highRiskTenantsCount = tenantsWithPredictions.filter(t => t.renewal_risk_level === 'High').length;
    const mediumRiskTenantsCount = tenantsWithPredictions.filter(t => t.renewal_risk_level === 'Medium').length;
    const lowRiskTenantsCount = tenantsWithPredictions.filter(t => t.renewal_risk_level === 'Low').length;

    const highMaintenanceRiskUnits = maintenanceWithRisk.filter(m => m.maintenance_priority === 'High').length;

    const rentAdjustments = pricingWithRecommendations.map(p => ({
      unit_id: p.unit_id,
      current_rent: p.current_rent,
      recommended_rent: p.recommended_rent,
      adjustment_percentage: p.adjustment_percentage
    }));

    res.json({
      avg_renewal_probability: Math.round(avgRenewalProbability * 10) / 10,
      high_risk_tenants_count: highRiskTenantsCount,
      medium_risk_tenants_count: mediumRiskTenantsCount,
      low_risk_tenants_count: lowRiskTenantsCount,
      high_maintenance_risk_units: highMaintenanceRiskUnits,
      rent_adjustments: rentAdjustments,
      total_tenants: tenantsWithPredictions.length,
      total_units: maintenanceWithRisk.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
