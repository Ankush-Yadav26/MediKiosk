class RedFlagEngine {
  evaluate(history, documents) {
    const flags = [];
    const h = JSON.stringify(history).toLowerCase();
    
    // Rule 1: Chest Pain + (Breathing/Sweating/Arm Radiation)
    if (h.includes('chest pain')) {
      if (h.includes('breath') || h.includes('sweat') || h.includes('arm')) {
        flags.push({
          type: 'cardiac',
          severity: 'critical',
          message: '🚨 Potential Red Flag Detected: Immediate clinical assessment recommended.'
        });
      }
    }

    // Rule 2: Stroke-like symptoms
    if (h.includes('weakness') && (h.includes('face') || h.includes('arm') || h.includes('leg'))) {
      if (h.includes('slurred speech') || h.includes('confusion')) {
        flags.push({
          type: 'neurological',
          severity: 'critical',
          message: '🚨 Potential Red Flag Detected: Stroke-like symptoms. Immediate clinical assessment recommended.'
        });
      }
    }

    // Rule 3: Severe breathing difficulty
    if (h.includes('severe difficulty breathing') || h.includes('gasping')) {
      flags.push({
        type: 'respiratory',
        severity: 'critical',
        message: '🚨 Potential Red Flag Detected: Severe respiratory distress. Immediate clinical assessment recommended.'
      });
    }

    return flags;
  }
}

module.exports = new RedFlagEngine();
