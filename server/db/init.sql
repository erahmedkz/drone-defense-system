-- Initialize database with sample data

-- Insert sample stations
INSERT INTO stations (id, name, status, location, uptime_seconds, sensors) VALUES
('ALPHA-01', 'Alpha Station', 'online', '{"lat": 51.1694, "lon": 71.4491}', 3600, '{"acoustic": true, "visual": true, "rf": true}'),
('BRAVO-02', 'Bravo Station', 'online', '{"lat": 51.1794, "lon": 71.4591}', 7200, '{"acoustic": true, "visual": false, "rf": true}'),
('CHARLIE-03', 'Charlie Station', 'warning', '{"lat": 51.1894, "lon": 71.4691}', 1800, '{"acoustic": true, "visual": true, "rf": false}'),
('DELTA-04', 'Delta Station', 'offline', '{"lat": 51.1994, "lon": 71.4791}', 0, '{"acoustic": false, "visual": true, "rf": true}'),
('ECHO-05', 'Echo Station', 'online', '{"lat": 51.2094, "lon": 71.4891}', 5400, '{"acoustic": true, "visual": true, "rf": true}')
ON CONFLICT (id) DO NOTHING;

-- Insert sample settings
INSERT INTO settings (id, value) VALUES
('system', '{"theme": "dark", "language": "en"}')
ON CONFLICT (id) DO NOTHING;