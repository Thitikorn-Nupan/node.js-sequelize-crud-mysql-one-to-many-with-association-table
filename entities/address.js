import {configClassAndSequelize} from "../config/db.config.js";

const {DataTypes} = configClassAndSequelize.sequelize
const dbConfig = new configClassAndSequelize.dbConfig // init/create object ConfigDB class then store to variable
const Address = dbConfig.sequelizeConnectDB.define(
    'addresses', {
        aid: {
            type: DataTypes.STRING,
            primaryKey: true
        },
        country: {
            type: DataTypes.STRING,
        },
        city: {
            type: DataTypes.STRING,
        },
        details: {
            type: DataTypes.STRING,
        }
    }
    ,
    {
        // freeze name table not using *s on name
        freezeTableName: true,
        // don't add the timestamp attributes (updatedAt, createdAt)
        timestamps: false,
        // If don't want createdAt
        createdAt: false,
        // If don't want updatedAt
        updatedAt: false
    }
)

export default Address