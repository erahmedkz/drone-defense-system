// server/mockData/generator.js

export class DroneDetectionGenerator {
  constructor(center = [51.1694, 71.4491]) {
    this.center = center;
    this.detectionCounter = 1;
    this.activeDetections = [];
  }

  generateDetection(threatLevel = null) {
    const types = ['quadcopter', 'hexacopter', 'fixed-wing', 'unknown'];
    const typeWeights = [0.7, 0.15, 0.1, 0.05];
    const type = this.weightedRandom(types, typeWeights);

    const threatLevels = ['low', 'moderate', 'high', 'critical'];
    const threatWeights = [0.6, 0.25, 0.12, 0.03];
    const selectedThreatLevel = threatLevel || this.weightedRandom(threatLevels, threatWeights);

    const detection = {
      id: `UAV-${String(this.detectionCounter).padStart(3, '0')}`,
      timestamp: new Date().toISOString(),
      station: this.randomStation(),
      classification: {
        type,
        model: this.getModelByType(type),
        confidence: 0.75 + Math.random() * 0.2,
      },
      threat_level: selectedThreatLevel,
      location: this.randomLocation(0.003), // ~300m radius - closer to station
      velocity: {
        speed: 5 + Math.random() * 20,
        heading: Math.floor(Math.random() * 360),
      },
      altitude: 20 + Math.random() * 180,
      detection_methods: this.randomMethods(),
      status: 'active',
      trail: [],
    };

    this.detectionCounter += 1;
    this.activeDetections.push(detection);
    return detection;
  }

  generateInitialDetections() {
    // Generate exactly 10 detections with specific threat level distribution
    // 4 critical, 3 moderate, 3 low
    const threatLevels = ['critical', 'critical', 'critical', 'critical', 'moderate', 'moderate', 'moderate', 'low', 'low', 'low'];
    const detections = [];
    for (const level of threatLevels) {
      detections.push(this.generateDetection(level));
    }
    return detections;
  }

  updateDetection(detection) {
    const distance = (detection.velocity.speed * 1) / 111000; // 1 sec in degrees
    const rad = (detection.velocity.heading * Math.PI) / 180;

    detection.location.lat += Math.cos(rad) * distance;
    detection.location.lon += Math.sin(rad) * distance;

    detection.trail.push({ ...detection.location });
    if (detection.trail.length > 20) detection.trail.shift();

    if (Math.random() < 0.1) {
      detection.velocity.heading += (Math.random() - 0.5) * 30;
      detection.velocity.heading = (detection.velocity.heading + 360) % 360;
    }

    return detection;
  }

  randomLocation(radius) {
    const r = radius * Math.sqrt(Math.random());
    const theta = Math.random() * 2 * Math.PI;
    return {
      lat: this.center[0] + r * Math.cos(theta),
      lon: this.center[1] + r * Math.sin(theta),
    };
  }

  randomStation() {
    const stations = ['ALPHA-01', 'BRAVO-02', 'CHARLIE-03', 'DELTA-04', 'ECHO-05'];
    return stations[Math.floor(Math.random() * stations.length)];
  }

  getModelByType(type) {
    const models = {
      quadcopter: ['DJI Phantom 4', 'DJI Mavic Pro', 'Parrot Anafi', 'Autel EVO'],
      'hexacopter': ['DJI Matrice 600', 'Freefly Alta X', 'Custom Hexacopter'],
      'fixed-wing': ['SenseFly eBee', 'Parrot Disco', 'Custom Fixed-Wing'],
      unknown: ['Unidentified'],
    };
    const list = models[type] || ['Unknown'];
    return list[Math.floor(Math.random() * list.length)];
  }

  randomMethods() {
    const methods = [];
    if (Math.random() > 0.2) methods.push('visual');
    if (Math.random() > 0.3) methods.push('acoustic');
    if (Math.random() > 0.4) methods.push('rf');
    return methods.length > 0 ? methods : ['visual'];
  }

  weightedRandom(items, weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    const random = Math.random() * total;
    let sum = 0;
    for (let i = 0; i < items.length; i += 1) {
      sum += weights[i];
      if (random < sum) return items[i];
    }
    return items[0];
  }

  generateSystemLog(type = 'info') {
    const messages = {
      info: [
        'Sensor network initialized',
        'Station ALPHA-01: Acoustic sensor calibrated',
        'System health check completed',
        'Data backup completed successfully',
      ],
      warning: [
        'RF interference detected on 2.4GHz band',
        'Station BRAVO-02: High CPU usage detected',
        'Network latency increased: 120ms',
      ],
      error: [
        'Station CHARLIE-03: Visual sensor disconnected',
        'Database connection timeout',
        'Failed to send notification',
      ],
      alert: [
        'Visual confirmation: Quadcopter class object',
        'Critical threat level detected',
        'Multiple UAVs detected simultaneously',
      ],
    };

    const msgList = messages[type] || messages.info;
    const message = msgList[Math.floor(Math.random() * msgList.length)];

    return {
      timestamp: new Date().toISOString(),
      type: type.toUpperCase(),
      message,
    };
  }
}
