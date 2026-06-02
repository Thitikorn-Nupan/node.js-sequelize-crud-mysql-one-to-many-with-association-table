import Logging from "./log/logging.js";
import employeeRouter from "./router/employee.router.js";
import express from "express";

const application = express()
const port = 3000;

application.use('/api',employeeRouter)
application.listen(port,(error) => {
    if (error) throw error
    else Logging.winston.info(`you are on port ${port}`)
})