import employeeRouter from "./router/employee.router.js";
import express from "express";
import {fileURLToPath} from 'url';
import {createLogger} from "./log/logging-v2.js";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const filename = path.basename(__filename);
const log = createLogger(filename);

const application = express()
const port = 3000;

application.use('/api',employeeRouter)
application.listen(port,(error) => {
    if (error) throw error
    else log.info(`you are on port ${port}`)
})