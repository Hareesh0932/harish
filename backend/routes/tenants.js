import express from 'express';
import { dbAll } from '../database.js';
import { calculateRenewalProbability, getRiskLevel } from '../services/tenantService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const tenants = await dbAll('SELECT * FROM tenants');
    
    const tenantsWithPredictions = tenants.map(tenant => {
      const renewalProbability = calculateRenewalProbability(tenant);
      const renewalRiskLevel = getRiskLevel(renewalProbability);
      
      return {
        id: tenant.id,
        name: tenant.name,
        lease_end_date: tenant.lease_end_date,
        payment_history_score: tenant.payment_history_score,
        maintenance_requests: tenant.maintenance_requests,
        satisfaction_score: tenant.satisfaction_score,
        renewal_probability: renewalProbability,
        renewal_risk_level: renewalRiskLevel
      };
    });

    res.json(tenantsWithPredictions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
