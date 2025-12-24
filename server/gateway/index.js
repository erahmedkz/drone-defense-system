// server/gateway/index.js
// Sensor Gateway module exports

export { sensorAuthMiddleware, registerSensor, revokeSensorKey, generateApiKey } from './sensorAuth.js';
export {
    parseAcousticData,
    parseVisualData,
    parseRFData,
    parseRadarData,
    createDetectionFromSensorData,
    SENSOR_FORMATS
} from './sensorParser.js';
export {
    receiveSensorData,
    createDirectDetection,
    sensorHeartbeat,
    getGatewayStatus,
    registerNewSensor,
} from './gatewayController.js';
