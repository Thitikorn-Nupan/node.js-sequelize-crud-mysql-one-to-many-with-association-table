import {info} from "./info.db.js";
import sequelize from 'sequelize' // if you use it to connect mysql have to install mysql2 package manually
import {fileURLToPath} from 'url';
import path from "path";
import {createLogger} from "../log/logging-v2.js";

const __filename = fileURLToPath(import.meta.url);
const filename = path.basename(__filename);
const log = createLogger(filename);

// Logging.winston.info(`${info.database} , ${info.username} , ${info.password}`)
class DbConfig {
    get sequelizeConnectDB() {
        return new sequelize(
            info.database,
            info.username,
            info.password,
            {
                dialect: 'mysql',
                host: info.host,
                port: info.port,
                pool: {
                    max: 5,
                    min: 0,
                    acquire: 30000,
                    idle: 10000
                }
            }
        )
    }
}
/**
// check to config. it was gonna good or bad
new DbConfig().sequelizeConnectDB.authenticate().then(() => {
    log.info('connected successfully!!')
}).catch((error) => {
    log.debug('failed connect!!')
    throw error
})*/

export const configClassAndSequelize = {
    sequelize: sequelize,
    dbConfig: DbConfig
}