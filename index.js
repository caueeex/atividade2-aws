const awsIot = require('aws-iot-device-sdk');
const mysql = require('mysql2');

const dbConfig = {
  host: 'db-prod.internal',
  user: 'app_user',
  password: 'S3cureP@ss!',
  database: 'iot_messages',
  connectTimeout: 10000
};

const mqttConfig = {
  keyPath: './certs/device.key',
  certPath: './certs/device.crt',
  caPath: './certs/rootCA.pem',
  clientId: 'device-001',
  host: 'b1example-ats.iot.us-west-2.amazonaws.com'
};

const pool = mysql.createPool(dbConfig);

pool.getConnection((err, conn) => {
  if (err) {
    console.error('MYSQL ERROR:', err);
    return;
  }
  console.log('MySQL connected');
  conn.release();
});

function saveMessage(topic, message) {
  pool.query(
    'INSERT INTO messages (topic, message) VALUES (?, ?)',
    [topic, message],
    (err) => {
      if (err) {
        console.error('INSERT ERROR:', err);
      } else {
        console.log('Saved');
      }
    }
  );
}

const device = awsIot.device(mqttConfig);

device.on('connect', () => {
  console.log('MQTT connected');
  device.subscribe('devices/data');
});

device.on('error', (error) => {
  console.error('MQTT ERROR:', error);
});

device.on('message', (topic, payload) => {
  const message = payload.toString();
  console.log('Received:', message);
  saveMessage(topic, message);
});