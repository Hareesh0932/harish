export function calculateRenewalProbability(tenant) {
  // Input validation and null safety
  if (!tenant || typeof tenant !== 'object') {
    throw new Error('Invalid tenant data');
  }

  const paymentScore = Number(tenant.payment_history_score) || 50;
  const maintenanceRequests = Number(tenant.maintenance_requests) || 0;
  const satisfactionScore = Number(tenant.satisfaction_score) || 50;
  const leaseEndDate = tenant.lease_end_date;

  // Validate score ranges
  const validPaymentScore = Math.max(0, Math.min(100, paymentScore));
  const validMaintenanceRequests = Math.max(0, maintenanceRequests);
  const validSatisfactionScore = Math.max(0, Math.min(100, satisfactionScore));

  let score = 50; // Base score

  // Payment history impact (0-100)
  // Higher payment score = higher renewal probability
  score += (validPaymentScore - 50) * 0.3;

  // Maintenance requests impact
  // More requests = lower renewal probability
  if (validMaintenanceRequests === 0) {
    score += 15;
  } else if (validMaintenanceRequests <= 2) {
    score += 5;
  } else if (validMaintenanceRequests <= 5) {
    score -= 10;
  } else {
    score -= 25;
  }

  // Satisfaction impact
  score += (validSatisfactionScore - 50) * 0.2;

  // Lease end date proximity (closer to end = more uncertainty)
  if (leaseEndDate) {
    try {
      const today = new Date();
      const leaseEnd = new Date(leaseEndDate);
      
      if (!isNaN(leaseEnd.getTime())) {
        const daysUntilEnd = Math.floor((leaseEnd - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntilEnd < 30) {
          score -= 10; // Very close to end date
        } else if (daysUntilEnd < 60) {
          score -= 5;
        }
      }
    } catch (e) {
      // Invalid date, skip date-based adjustment
      console.warn('Invalid lease end date:', leaseEndDate);
    }
  }

  // Clamp between 0 and 100
  score = Math.max(0, Math.min(100, score));

  return Math.round(score);
}

export function getRiskLevel(probability) {
  if (probability >= 70) {
    return 'Low';
  } else if (probability >= 40) {
    return 'Medium';
  } else {
    return 'High';
  }
}

