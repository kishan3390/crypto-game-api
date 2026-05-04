const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const { database } = require("./config");
const { errorHandlers } = require("./middleware");
require('./utils/cron')
const path = require('path');


const app = express();

// ------------------------------------------------
// Use middlewares
// ------------------------------------------------
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));


app.use('/public', express.static(path.join(__dirname, 'public')));

// ----------------------------------
// Use routes
// ----------------------------------
app.use("/api", routes);

// ----------------------------------
// Error handling
// ----------------------------------
app.use(errorHandlers.notFound);
app.use("/", errorHandlers.errors);
app.use("/", errorHandlers.server);

// --------------------------------------------------
// Connect database
// --------------------------------------------------
database();


// --------------------------------------------------
// Run server
// --------------------------------------------------
const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Server running at port ${port}`);
});
