import {beforeEach, describe, expect, jest, test} from '@jest/globals'

const employeeModel = {
    belongsToMany: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    destroy: jest.fn(),
    update: jest.fn()
}

const addressModel = {
    belongsToMany: jest.fn(),
    findByPk: jest.fn()
}

const sequelizeConnect = {
    query: jest.fn()
}

jest.unstable_mockModule('../entities/employee.js', () => ({
    default: employeeModel
}))

jest.unstable_mockModule('../entities/address.js', () => ({
    default: addressModel
}))

jest.unstable_mockModule('../config/db.config.js', () => ({
    configClassAndSequelize: {
        dbConfig: class {
            get sequelizeConnectDB() {
                return sequelizeConnect
            }
        },
        sequelize: {
            QueryTypes: {
                DELETE: 'DELETE'
            }
        }
    }
}))

jest.unstable_mockModule('../log/logging-v2.js', () => ({
    createLogger: jest.fn(() => ({
        info: jest.fn()
    }))
}))

const {default: EmployeeServiceCrud} = await import('../crud/employee.service.crud.js')

describe('EmployeeServiceCrud', () => {
    let service

    beforeEach(() => {
        jest.clearAllMocks()
        service = new EmployeeServiceCrud()
    })

    test('retrieves all employees with their addresses', async () => {
        const employees = [{eid: 'E001', firstname: 'Ada'}]
        employeeModel.findAll.mockResolvedValue(employees)

        await expect(service.retrieveAllEmployees()).resolves.toBe(employees)
        expect(employeeModel.findAll).toHaveBeenCalledWith({
            include: [
                {
                    model: addressModel,
                    as: 'addresses',
                    attributes: {exclude: ['aid']},
                    through: {attributes: []}
                }
            ]
        })
    })

    test('retrieves one employee with their addresses', async () => {
        const employee = {eid: 'E001', firstname: 'Ada'}
        employeeModel.findByPk.mockResolvedValue(employee)

        await expect(service.retrieveEmployee('E001')).resolves.toBe(employee)
        expect(employeeModel.findByPk).toHaveBeenCalledWith('E001', {
            include: [
                {
                    model: addressModel,
                    as: 'addresses',
                    attributes: {exclude: ['aid']},
                    through: {attributes: []}
                }
            ]
        })
    })

    test('adds an address association to an employee', async () => {
        const employee = {eid: 'E001'}
        const address = {aid: 'A001', addEmployee: jest.fn().mockResolvedValue({})}
        employeeModel.findByPk.mockResolvedValue(employee)
        addressModel.findByPk.mockResolvedValue(address)

        await expect(service.addAssociation('E001', 'A001')).resolves.toBe(true)
        expect(employeeModel.findByPk).toHaveBeenCalledWith('E001', expect.any(Object))
        expect(addressModel.findByPk).toHaveBeenCalledWith('A001')
        expect(address.addEmployee).toHaveBeenCalledWith(employee)
    })

    test('creates an employee', async () => {
        const employee = {
            eid: 'E001',
            firstname: 'Ada',
            lastname: 'Lovelace',
            position: 'Developer',
            active: true,
            salary: 50000
        }
        employeeModel.create.mockResolvedValue(employee)

        await expect(service.addEmployee(employee)).resolves.toBe(true)
        expect(employeeModel.create).toHaveBeenCalledWith(employee)
    })

    test('removes an employee and its address associations', async () => {
        const employee = {eid: 'E001'}
        employeeModel.findByPk.mockResolvedValue(employee)
        sequelizeConnect.query.mockResolvedValue([])
        employeeModel.destroy.mockResolvedValue(1)

        await expect(service.removeEmployee('E001')).resolves.toBe(true)
        expect(employeeModel.findByPk).toHaveBeenCalledWith('E001')
        expect(sequelizeConnect.query).toHaveBeenCalledWith(
            'delete from employees_addresses where eid = :eid',
            {
                replacements: {eid: 'E001'},
                type: 'DELETE'
            }
        )
        expect(employeeModel.destroy).toHaveBeenCalledWith({
            where: {eid: 'E001'}
        })
    })

    test('updates an employee', async () => {
        const employee = {
            eid: 'E001',
            firstname: 'Ada',
            lastname: 'Lovelace',
            position: 'Senior Developer',
            active: true,
            salary: 60000
        }
        const updateResult = [1]
        employeeModel.findByPk.mockResolvedValue(employee)
        employeeModel.update.mockResolvedValue(updateResult)

        await expect(service.editEmployee('E001', employee)).resolves.toBe(updateResult)
        expect(employeeModel.findByPk).toHaveBeenCalledWith('E001', expect.any(Object))
        expect(employeeModel.update).toHaveBeenCalledWith(
            {
                firstname: employee.firstname,
                lastname: employee.lastname,
                position: employee.position,
                active: employee.active,
                salary: employee.salary
            },
            {
                where: {eid: 'E001'}
            }
        )
    })
})