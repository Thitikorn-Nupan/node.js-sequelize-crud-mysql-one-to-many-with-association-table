import Employee from "../entities/employee.js";
import Address from "../entities/address.js";
import {configClassAndSequelize} from "../config/db.config.js";
import path from "path";
import {fileURLToPath} from 'url';
import {createLogger} from "../log/logging-v2.js";

const __filename = fileURLToPath(import.meta.url);
const filename = path.basename(__filename);
const log = createLogger(filename);


// don't forget async&await before query by Sequelize
// we have to get sequelize connect db for Writing Row sql
const dbConfig = new configClassAndSequelize.dbConfig
const sequelizeConnect = dbConfig.sequelizeConnectDB
/*
   *****
   Sequelize provides four types of associations (belongsToMany , hasMany , ...)
   A.hasOne(B); // A HasOne B
   A.belongsTo(B); // A BelongsTo B
   A.hasMany(B); // A HasMany B
   A.belongsToMany(B, { through: 'C' }); // A BelongsToMany B through the junction table C
   *****
   If you are done to set up association
   So , you have to no need to set up it again (talk about this Actor , Movie)
*/
// N:M associations are not supported with hasMany. Use belongsToMany instead
// Should know One to many it does not need relation table
// If you have ?
// So this is not a correct way
// But it will work if you have relation table in one to many
// Use the same way for many to many
/**
 ** correct way i was building
 https://github.com/ttknpde-v/typescript-and-node.js-sequelize-crud-mysql-one-to-many
 https://github.com/ttknpde-v/node.js-sequelize-crud-postgres-one-to-many
 https://github.com/ttknpde-v/node.js-sequelize-crud-mysql-many-to-one-four-tables
 */
Employee.belongsToMany(Address, {
    through: "employees_addresses", // ** through (adv. ผ่าน) ** specify name relation table
    as: "addresses", // mapped to table
    foreignKey: "eid" // specify fk
})
Address.belongsToMany(Employee, {
    through: "employees_addresses", // ** through (adv. ผ่าน) ** specify name relation table
    as: "employees", // mapped to table
    foreignKey: "aid" // specify fk
})

class EmployeeServiceCrud {

    retrieveAllEmployees = async () => { // reads direct left join */
        return await Employee.findAll({
            include: [
                {
                    model: Address,
                    as: "addresses",
                    attributes: {exclude: ['aid']},
                    // not clear but it works for removing association table (actors_movies)
                    through: {
                        attributes: [],
                    }
                },
            ]
        }) // findAll
    }

    retrieveEmployee = async (eid) => { // reads direct left join
        return await Employee.findByPk(eid, {
            include: [
                {
                    model: Address,
                    as: "addresses",
                    attributes: {exclude: ['aid']},
                    through: { // not clear but it works for removing association table (actors_movies)
                        attributes: [],
                    }
                },
            ]
        }) // findByPk
    }

    addAssociation = async (eid, aid) => { // As you see anything work (Use the same logic from Many to many)
        return await this.retrieveEmployee(eid).then(async (employee) => {
            return await Address.findByPk(aid).then(async (address) => {
                // *** it's not show add<Your Entity Name>() function you have to know
                return await address.addEmployee(employee).then((response) => {
                    log.info(JSON.stringify(response))
                    return true
                }) // addAddress
            }) // findByPf
        }) // retrieveActor
    }

    addEmployee = async (employee) => {
        return await Employee.create({
            eid: employee.eid,
            firstname: employee.firstname,
            lastname: employee.lastname,
            position: employee.position,
            active: employee.active,
            salary: employee.salary
        }).then((response) => {
            log.info(JSON.stringify(response))
            return true
        })
    }

    removeEmployee = async (eid) => {
        return await Employee.findByPk(eid).then(async (employee) => { // first find entity
            // have to remove relation first then remove entity
            return await sequelizeConnect.query('delete from employees_addresses where eid = :eid', { // second remove relation in aid at all
                replacements: {eid: employee.eid},
                type: configClassAndSequelize.sequelize.QueryTypes.DELETE
            }).then(async () => { // third delete employee
                return await Employee.destroy({
                    where: {eid: employee.eid} // make sure, it exists
                }).then(() => { // done then return true
                    return true
                })
            })
        })
    }

    editEmployee = async (eid, employee) => {
        return await this.retrieveEmployee(eid).then(async () => {
            return await Employee.update({ // way to use update({values},{where})
                firstname: employee.firstname,
                lastname: employee.lastname,
                position: employee.position,
                active: employee.active,
                salary: employee.salary
            }, {
                where: {eid: eid}
            }).then((res) => {
                return res
            })
        }) // retrieveActor
    }
}

// Logging.winston.debug(JSON.stringify(await new EmployeeServiceCrud().addAssociation('E011','A002')))
// const employee = {
//     eid: 'E001',
//     firstname: 'LA',
//     lastname: 'Knights',
//     position: 'Spring & Spring Boot Developer',
//     active: false,
//     salary: 37500.00
// }
// Logging.winston.debug(JSON.stringify(await new EmployeeServiceCrud().removeEmployee('E000')))
// Logging.winston.debug(JSON.stringify(await new EmployeeServiceCrud().editEmployee(employee.eid,employee)))

export default EmployeeServiceCrud
