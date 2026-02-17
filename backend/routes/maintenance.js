import express from 'express';
import { dbAll } from '../database.js';
import { calculateMaintenanceRisk, getMaintenancePriority } from '../services/maintenanceService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const maintenance = await dbAll('SELECT * FROM maintenance');
    
    const maintenanceWithRisk = maintenance.map(record => {
      const riskScore = calculateMaintenanceRisk(record);
      const priority = getMaintenancePriority(riskScore);
      
      return {
        id: record.id,
        unit_id: record.unit_id,
        last_service_date: record.last_service_date,
        issue_count_last_6_months: record.issue_count_last_6_months,
        property_age: record.property_age,
        maintenance_risk_score: riskScore,
        maintenance_priority: priority
      };
    });

    res.json(maintenanceWithRisk);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
