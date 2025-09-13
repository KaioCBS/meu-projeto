const express = require('express');
const cors = require('cors');
const YAML = require('yamljs');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const routes = require('./routes');

const app = express();
app.use(cors());
app.use(express.json());

const swaggerDocument = YAML.load('./docs/swagger.yml');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/', routes);

module.exports = app;
