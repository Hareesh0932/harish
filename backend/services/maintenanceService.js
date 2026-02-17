export function calculateMaintenanceRisk(maintenance) {
  // Input validation and null safety
  if (!maintenance || typeof maintenance !== 'object') {
    throw new Error('Invalid maintenance data');
  }

  const issueCount = Number(maintenance.issue_count_last_6_months) || 0;
  const propertyAge = Number(maintenance.property_age) || 0;
  const lastServiceDate = maintenance.last_service_date;

  // Validate ranges
  const validIssueCount = Math.max(0, issueCount);
  const validPropertyAge = Math.max(0, propertyAge);

  let riskScore = 0;

  // Issue count impact (0-100 scale)
  // More issues = higher risk
  if (validIssueCount === 0) {
    riskScore = 10;
  } else if (validIssueCount <= 2) {
    riskScore = 30;
  } else if (validIssueCount <= 5) {
    riskScore = 60;
  } else {
    riskScore = 90;
  }

  // Property age impact
  // Older properties = higher risk
  if (validPropertyAge > 15) {
    riskScore += 20;
  } else if (validPropertyAge > 10) {
    riskScore += 10;
  } else if (validPropertyAge > 5) {
    riskScore += 5;
  }

  // Last service date impact
  if (lastServiceDate) {
    try {
      const today = new Date();
      const lastService = new Date(lastServiceDate);
      
      if (!isNaN(lastService.getTime())) {
        const daysSinceService = Math.floor((today - lastService) / (1000 * 60 * 60 * 24));
        
        if (daysSinceService > 180) {
          riskScore += 15; // More than 6 months
        } else if (daysSinceService > 120) {
          riskScore += 10; // More than 4 months
        } else if (daysSinceService > 90) {
          riskScore += 5; // More than 3 months
        }
      }
    } catch (e) {
      // Invalid date, skip date-based adjustment
      console.warn('Invalid last service date:', lastServiceDate);
    }
  }

  // Clamp between 0 and 100
  riskScore = Math.max(0, Math.min(100, riskScore));

  return Math.round(riskScore);
}

export function getMaintenancePriority(riskScore) {
  if (riskScore >= 70) {
    return 'High';
  } else if (riskScore >= 40) {
    return 'Medium';
  } else {
    return 'Low';
  }
}

