// server/db/database.js

import pkg from 'pg';
import { config } from 'dotenv';
const { Pool } = pkg;

// Load environment variables from .env file
config();

// Validate required environment variables in production
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.DB_PASSWORD) {
  console.error('❌ FATAL: DB_PASSWORD environment variable is required in production');
  console.error('Please set DB_PASSWORD in your .env file or environment');
  process.exit(1);
}

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'drone-defense-system',
  user: process.env.DB_USER || 'postgres',
  // In development, fallback to default; in production, require explicit password
  password: process.env.DB_PASSWORD || (isProduction ? undefined : '12345'),
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

export default pool;

// Database query functions
export const db = {
  pool,
  // Stations
  async getStations() {
    const result = await pool.query('SELECT * FROM stations ORDER BY id');
    return result.rows;
  },

  async updateStationStatus(id, status, uptimeSeconds) {
    const result = await pool.query(
      'UPDATE stations SET status = $1, uptime_seconds = $2, updated_at = NOW() WHERE id = $3 RETURNING *',
      [status, uptimeSeconds, id]
    );
    return result.rows[0];
  },

  // Detections
  async getDetections() {
    const result = await pool.query(`
      SELECT d.*,
             COALESCE(ds.status, d.status) as status
      FROM detections d
      LEFT JOIN detection_status ds ON d.id = ds.detection_id
      ORDER BY d.timestamp DESC
    `);
    return result.rows;
  },

  async getActiveDetections() {
    const result = await pool.query(`
      SELECT d.*,
             COALESCE(ds.status, d.status) as status
      FROM detections d
      LEFT JOIN detection_status ds ON d.id = ds.detection_id
      WHERE COALESCE(ds.status, d.status) = $1
      ORDER BY d.timestamp DESC
    `, ['active']);
    return result.rows;
  },

  async insertDetection(detection) {
    const { id, timestamp, station, classification, threat_level, location, velocity, altitude, detection_methods, status, trail } = detection;
    const result = await pool.query(
      `INSERT INTO detections (id, timestamp, station, classification, threat_level, location, velocity, altitude, detection_methods, status, trail)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (id) DO UPDATE SET
         timestamp = EXCLUDED.timestamp,
         station = EXCLUDED.station,
         classification = EXCLUDED.classification,
         threat_level = EXCLUDED.threat_level,
         location = EXCLUDED.location,
         velocity = EXCLUDED.velocity,
         altitude = EXCLUDED.altitude,
         detection_methods = EXCLUDED.detection_methods,
         status = EXCLUDED.status,
         trail = EXCLUDED.trail,
         updated_at = NOW()
       RETURNING *`,
      [id, timestamp, station, JSON.stringify(classification), threat_level, JSON.stringify(location), JSON.stringify(velocity), altitude, JSON.stringify(detection_methods), status, JSON.stringify(trail)]
    );
    return result.rows[0];
  },

  async updateDetection(id, updates) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updates).forEach(key => {
      if (key === 'location' || key === 'velocity' || key === 'classification' || key === 'detection_methods' || key === 'trail') {
        fields.push(`${key} = $${paramIndex}`);
        values.push(JSON.stringify(updates[key]));
      } else if (key !== 'status') {
        fields.push(`${key} = $${paramIndex}`);
        values.push(updates[key]);
      }
      paramIndex++;
    });

    fields.push('updated_at = NOW()');
    values.push(id);

    const query = `UPDATE detections SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    // Get the detection with correct status
    return await this.getDetectionById(id);
  },

  async getDetectionById(id) {
    const result = await pool.query(`
      SELECT d.*,
             COALESCE(ds.status, d.status) as status
      FROM detections d
      LEFT JOIN detection_status ds ON d.id = ds.detection_id
      WHERE d.id = $1
    `, [id]);
    return result.rows[0];
  },

  async updateDetectionStatus(id, status) {
    // Insert or update status in detection_status table
    const result = await pool.query(
      'INSERT INTO detection_status (detection_id, status) VALUES ($1, $2) ON CONFLICT (detection_id) DO UPDATE SET status = EXCLUDED.status, updated_at = NOW() RETURNING *',
      [id, status]
    );
    return result.rows[0];
  },

  // System logs
  async insertSystemLog(log) {
    const { timestamp, type, message } = log;
    const result = await pool.query(
      'INSERT INTO system_logs (timestamp, type, message) VALUES ($1, $2, $3) RETURNING *',
      [timestamp, type, message]
    );
    return result.rows[0];
  },

  async getSystemLogs(limit = 100) {
    const result = await pool.query('SELECT * FROM system_logs ORDER BY timestamp DESC LIMIT $1', [limit]);
    return result.rows;
  },

  // Alerts
  async insertAlert(alert) {
    const { timestamp, severity, title, details, stationId, detectionId, status = 'active' } = alert;
    const result = await pool.query(
      'INSERT INTO alerts (timestamp, severity, title, details, station_id, detection_id, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [timestamp, severity, title, details, stationId, detectionId, status]
    );
    return result.rows[0];
  },

  async getAlerts(limit = 50) {
    const result = await pool.query('SELECT * FROM alerts WHERE status = $1 ORDER BY timestamp DESC LIMIT $2', ['active', limit]);
    return result.rows;
  },

  async updateAlertStatus(id, status) {
    const result = await pool.query(
      'UPDATE alerts SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );
    return result.rows[0];
  },

  // Settings
  async getSettings() {
    const result = await pool.query('SELECT * FROM settings');
    return result.rows.reduce((acc, row) => {
      acc[row.id] = row.value;
      return acc;
    }, {});
  },

  async updateSetting(id, value) {
    const result = await pool.query(
      'INSERT INTO settings (id, value, updated_at) VALUES ($1, $2, NOW()) ON CONFLICT (id) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW() RETURNING *',
      [id, JSON.stringify(value)]
    );
    return result.rows[0];
  },

  // =============================================
  // Incidents CRUD
  // =============================================

  async getIncidents(filters = {}) {
    let query = 'SELECT * FROM incidents WHERE 1=1';
    const values = [];
    let paramIndex = 1;

    if (filters.status) {
      query += ` AND status = $${paramIndex}`;
      values.push(filters.status);
      paramIndex++;
    }
    if (filters.severity) {
      query += ` AND severity = $${paramIndex}`;
      values.push(filters.severity);
      paramIndex++;
    }

    query += ' ORDER BY created_at DESC';

    if (filters.limit) {
      query += ` LIMIT $${paramIndex}`;
      values.push(filters.limit);
    }

    const result = await pool.query(query, values);
    return result.rows;
  },

  async getIncidentById(id) {
    const result = await pool.query('SELECT * FROM incidents WHERE id = $1', [id]);
    return result.rows[0];
  },

  async createIncident(incident) {
    const { id, type, severity, location, detectionId, description, assignedTo } = incident;
    const result = await pool.query(
      `INSERT INTO incidents (id, type, severity, location, detection_id, description, assigned_to)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [id, type, severity, JSON.stringify(location), detectionId, description, assignedTo]
    );
    return result.rows[0];
  },

  async updateIncident(id, updates) {
    const allowedFields = ['type', 'severity', 'status', 'description', 'notes', 'assigned_to', 'resolution'];
    const fields = [];
    const values = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        if (key === 'location') {
          fields.push(`${key} = $${paramIndex}`);
          values.push(JSON.stringify(value));
        } else {
          fields.push(`${key} = $${paramIndex}`);
          values.push(value);
        }
        paramIndex++;
      }
    }

    if (updates.status === 'resolved' || updates.status === 'closed') {
      fields.push(`resolved_at = NOW()`);
    }

    fields.push('updated_at = NOW()');
    values.push(id);

    const query = `UPDATE incidents SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async deleteIncident(id) {
    const result = await pool.query('DELETE FROM incidents WHERE id = $1 RETURNING *', [id]);
    return result.rows[0];
  },

  // =============================================
  // Trajectory Points
  // =============================================

  async addTrajectoryPoint(detectionId, point) {
    const { lat, lon, altitude, speed, heading } = point;
    const result = await pool.query(
      `INSERT INTO trajectory_points (detection_id, timestamp, latitude, longitude, altitude, speed, heading)
       VALUES ($1, NOW(), $2, $3, $4, $5, $6) RETURNING *`,
      [detectionId, lat, lon, altitude || null, speed || null, heading || null]
    );
    return result.rows[0];
  },

  async getTrajectory(detectionId, limit = 100) {
    const result = await pool.query(
      'SELECT * FROM trajectory_points WHERE detection_id = $1 ORDER BY timestamp DESC LIMIT $2',
      [detectionId, limit]
    );
    return result.rows.reverse(); // Return in chronological order
  },

  async getFullTrajectory(detectionId) {
    const result = await pool.query(
      'SELECT latitude, longitude, altitude, timestamp FROM trajectory_points WHERE detection_id = $1 ORDER BY timestamp ASC',
      [detectionId]
    );
    return result.rows;
  },

  // =============================================
  // Analytics & Statistics
  // =============================================

  async getDetectionStats(startDate, endDate, stationId = null) {
    let query = `
      SELECT 
        DATE(timestamp) as date,
        COUNT(*) as total,
        SUM(CASE WHEN threat_level = 'critical' THEN 1 ELSE 0 END) as critical,
        SUM(CASE WHEN threat_level = 'high' THEN 1 ELSE 0 END) as high,
        SUM(CASE WHEN threat_level = 'moderate' THEN 1 ELSE 0 END) as moderate,
        SUM(CASE WHEN threat_level = 'low' THEN 1 ELSE 0 END) as low
      FROM detections
      WHERE timestamp >= $1 AND timestamp <= $2
    `;
    const values = [startDate, endDate];

    if (stationId) {
      query += ' AND station = $3';
      values.push(stationId);
    }

    query += ' GROUP BY DATE(timestamp) ORDER BY date ASC';

    const result = await pool.query(query, values);
    return result.rows;
  },

  async getHourlyStats(date) {
    const result = await pool.query(`
      SELECT 
        EXTRACT(HOUR FROM timestamp) as hour,
        COUNT(*) as count,
        AVG(altitude) as avg_altitude
      FROM detections
      WHERE DATE(timestamp) = $1
      GROUP BY EXTRACT(HOUR FROM timestamp)
      ORDER BY hour ASC
    `, [date]);
    return result.rows;
  },

  async getStationStats(startDate, endDate) {
    const result = await pool.query(`
      SELECT 
        station,
        COUNT(*) as total_detections,
        SUM(CASE WHEN threat_level IN ('critical', 'high') THEN 1 ELSE 0 END) as high_threats
      FROM detections
      WHERE timestamp >= $1 AND timestamp <= $2
      GROUP BY station
      ORDER BY total_detections DESC
    `, [startDate, endDate]);
    return result.rows;
  },

  async getThreatDistribution(days = 30) {
    const result = await pool.query(`
      SELECT 
        threat_level,
        COUNT(*) as count
      FROM detections
      WHERE timestamp >= NOW() - INTERVAL '${days} days'
      GROUP BY threat_level
    `);
    return result.rows;
  },

  async getHeatmapData(startDate, endDate) {
    const result = await pool.query(`
      SELECT 
        location->>'lat' as lat,
        location->>'lon' as lon,
        COUNT(*) as intensity
      FROM detections
      WHERE timestamp >= $1 AND timestamp <= $2
      GROUP BY location->>'lat', location->>'lon'
    `, [startDate, endDate]);
    return result.rows.map(row => ({
      lat: parseFloat(row.lat),
      lon: parseFloat(row.lon),
      intensity: parseInt(row.intensity)
    }));
  },

  async getClassificationStats(days = 30) {
    const result = await pool.query(`
      SELECT 
        classification->>'type' as type,
        classification->>'model' as model,
        COUNT(*) as count
      FROM detections
      WHERE timestamp >= NOW() - INTERVAL '${days} days'
      GROUP BY classification->>'type', classification->>'model'
      ORDER BY count DESC
    `);
    return result.rows;
  },

  // Initialize database
  async init() {
    try {
      // Create tables
      await pool.query(`
        CREATE TABLE IF NOT EXISTS stations (
          id VARCHAR(20) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          status VARCHAR(20) NOT NULL DEFAULT 'offline',
          location JSONB NOT NULL,
          uptime_seconds INTEGER NOT NULL DEFAULT 0,
          sensors JSONB NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS detections (
          id VARCHAR(20) PRIMARY KEY,
          timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
          station VARCHAR(20) NOT NULL REFERENCES stations(id),
          classification JSONB NOT NULL,
          threat_level VARCHAR(20) NOT NULL,
          location JSONB NOT NULL,
          velocity JSONB NOT NULL,
          altitude DECIMAL(8,2) NOT NULL,
          detection_methods JSONB NOT NULL,
          status VARCHAR(20) NOT NULL DEFAULT 'active',
          trail JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS system_logs (
          id SERIAL PRIMARY KEY,
          timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
          type VARCHAR(20) NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS alerts (
          id SERIAL PRIMARY KEY,
          timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
          severity VARCHAR(20) NOT NULL,
          title VARCHAR(255) NOT NULL,
          details TEXT,
          station_id VARCHAR(20) REFERENCES stations(id),
          detection_id VARCHAR(20) REFERENCES detections(id),
          status VARCHAR(20) NOT NULL DEFAULT 'active',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        -- Add columns if they don't exist (for existing databases)
        ALTER TABLE alerts ADD COLUMN IF NOT EXISTS detection_id VARCHAR(20) REFERENCES detections(id);
        ALTER TABLE alerts ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'active';
        ALTER TABLE alerts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

        CREATE TABLE IF NOT EXISTS detection_status (
          id SERIAL PRIMARY KEY,
          detection_id VARCHAR(20) NOT NULL REFERENCES detections(id) ON DELETE CASCADE,
          status VARCHAR(20) NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(detection_id)
        );

        CREATE TABLE IF NOT EXISTS settings (
          id VARCHAR(50) PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        -- Users table for authentication
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          name VARCHAR(100),
          role VARCHAR(20) NOT NULL DEFAULT 'operator',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          last_login TIMESTAMP WITH TIME ZONE
        );

        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
        CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

        -- Sensor API Keys for IoT device authentication
        CREATE TABLE IF NOT EXISTS sensor_api_keys (
          id SERIAL PRIMARY KEY,
          station_id VARCHAR(20) NOT NULL REFERENCES stations(id),
          sensor_name VARCHAR(100) NOT NULL,
          sensor_type VARCHAR(20) NOT NULL,
          key_hash VARCHAR(64) NOT NULL UNIQUE,
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          last_used TIMESTAMP WITH TIME ZONE
        );

        CREATE INDEX IF NOT EXISTS idx_sensor_api_keys_hash ON sensor_api_keys(key_hash);
        CREATE INDEX IF NOT EXISTS idx_sensor_api_keys_station ON sensor_api_keys(station_id);

        -- Incidents table for incident management
        CREATE TABLE IF NOT EXISTS incidents (
          id VARCHAR(30) PRIMARY KEY,
          type VARCHAR(50) NOT NULL,
          severity VARCHAR(20) NOT NULL,
          status VARCHAR(20) NOT NULL DEFAULT 'open',
          location JSONB NOT NULL,
          detection_id VARCHAR(20) REFERENCES detections(id),
          description TEXT,
          notes TEXT,
          assigned_to VARCHAR(100),
          resolution TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          resolved_at TIMESTAMP WITH TIME ZONE
        );

        -- Trajectory points for persistent trail storage
        CREATE TABLE IF NOT EXISTS trajectory_points (
          id SERIAL PRIMARY KEY,
          detection_id VARCHAR(20) NOT NULL REFERENCES detections(id) ON DELETE CASCADE,
          timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
          latitude DECIMAL(10, 6) NOT NULL,
          longitude DECIMAL(10, 6) NOT NULL,
          altitude DECIMAL(8, 2),
          speed DECIMAL(8, 2),
          heading DECIMAL(6, 2),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        -- Analytics aggregation table for faster queries
        CREATE TABLE IF NOT EXISTS detection_stats (
          id SERIAL PRIMARY KEY,
          date DATE NOT NULL,
          station_id VARCHAR(20) REFERENCES stations(id),
          total_detections INTEGER DEFAULT 0,
          active_detections INTEGER DEFAULT 0,
          critical_threats INTEGER DEFAULT 0,
          high_threats INTEGER DEFAULT 0,
          moderate_threats INTEGER DEFAULT 0,
          low_threats INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(date, station_id)
        );

        CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
        CREATE INDEX IF NOT EXISTS idx_incidents_severity ON incidents(severity);
        CREATE INDEX IF NOT EXISTS idx_incidents_created ON incidents(created_at);
        CREATE INDEX IF NOT EXISTS idx_trajectory_detection ON trajectory_points(detection_id);
        CREATE INDEX IF NOT EXISTS idx_trajectory_timestamp ON trajectory_points(timestamp);
        CREATE INDEX IF NOT EXISTS idx_detection_stats_date ON detection_stats(date);

        CREATE INDEX IF NOT EXISTS idx_detections_timestamp ON detections(timestamp);
        CREATE INDEX IF NOT EXISTS idx_detections_status ON detections(status);
        CREATE INDEX IF NOT EXISTS idx_detections_station ON detections(station);
        CREATE INDEX IF NOT EXISTS idx_detection_status_detection_id ON detection_status(detection_id);
        CREATE INDEX IF NOT EXISTS idx_system_logs_timestamp ON system_logs(timestamp);
        CREATE INDEX IF NOT EXISTS idx_alerts_timestamp ON alerts(timestamp);
      `);

      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }
};