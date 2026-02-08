require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const routes = require("./routes/index");
const cors = require("cors");
const app = express();

app.use(cors());

app.use(bodyParser.json());
app.use("/api", routes);

module.exports = app;
