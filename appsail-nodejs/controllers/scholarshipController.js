const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();
const Joi = require('joi');
const jwt = require('jsonwebtoken');
const moment = require('moment-timezone')

const scholarshipSchema = Joi.object({
    schoolId: Joi.string().required().messages({
        'string.empty': 'The schoolId is required',
    }),
    name: Joi.string().required().messages({
        'string.empty': 'The name is required',
    }),
    description: Joi.string().messages({
    }),
    university: Joi.string().required().messages({
        'string.empty': 'The University is required',
    }),
    valueData: Joi.number().required().messages({
        'string.empty': 'The value is required',
    }),
    quantity: Joi.number().required().messages({
        'string.empty': 'The quantity is required',
    }),
    dueDate: Joi.string().required().messages({
        'string.empty': 'The due date is required',
    }),
    city: Joi.string().required().messages({
        'string.empty': 'The city is required',
    }),
    state: Joi.string().required().messages({
        'string.empty': 'The state is required',
    }),
    country: Joi.string().required().messages({
        'string.empty': 'The country is required',
    }),
});

exports.create = async (req, res) => {
    const { error, value } = scholarshipSchema.validate(req.body);

    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }

    try {
        let { schoolId, name, description, university, valueData, quantity, dueDate, city, state, country } = value

        const catalystApp = catalyst.initialize(req)

        const userEmail = await catalystApp.zcql().executeZCQLQuery("Select * from schools where ROWID = '" + schoolId + "'").then(res => {
            return res
        }).catch(err => {
            return err
        })

        if (userEmail.length == 0) {
            return res.status(400).json({ error: 'Schoolid does not exist' })
        }

        const newScholarship = await catalystApp.zcql().executeZCQLQuery("INSERT INTO scholarships (schoolId, name, description, university, value, quantity, dueDate, city, state, country) VALUES ('" + schoolId + "', '" + name + "', '" + description + "', '" + university + "', " + valueData + ", " + quantity + ", '" + dueDate + "', '" + city + "', '" + state + "', '" + country + "')").then(res => {
            return res
        }).catch(err => {
            console.log(err)
            res.status(400).json({ error: "An error occurred while registering scholarship" });
        })

        if (newScholarship.length > 0) {
            res.status(201).json({
                name: newScholarship[0].scholarships.name,
                description: newScholarship[0].scholarships.description,
                university: newScholarship[0].scholarships.university,
                value: newScholarship[0].scholarships.value,
                quantity: newScholarship[0].scholarships.quantity,
                dueDate: newScholarship[0].scholarships.dueDate,
                city: newScholarship[0].scholarships.city,
                state: newScholarship[0].scholarships.state,
                country: newScholarship[0].scholarships.country,
            });
        } else {
            res.status(400).json({ error: "An error occurred while registering scholarship" });
        }


    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Internal server error' });
    }
}

exports.update = async (req, res) => {
    const { error, value } = scholarshipSchema.validate(req.body);

    const scholarshipId = req.params.scholarshipId

    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }

    try {
        let { schoolId, name, description, university, valueData, quantity, dueDate, city, state, country } = value

        const catalystApp = catalyst.initialize(req)
        const scholarship = await catalystApp.zcql().executeZCQLQuery("Select * from scholarships where ROWID = '" + scholarshipId + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the scholarship" });
        })

        if (scholarship.length > 0) {
            const uScholarship = await catalystApp.zcql().executeZCQLQuery("Update scholarships set name = '" + name + "', description = '" + description + "', university = '" + university + "', value = " + valueData + ", quantity = " + quantity + ", dueDate = '" + dueDate + "', city = '" + city + "', state = '" + state + "', country = '" + country + "' where ROWID = '" + scholarshipId + "'").then(res => {
                return res
            }).catch(err => {
                return res.status(400).json({ error: "An error occurred while trying to update the record" });
            })

            if (uScholarship.length > 0) {
                return res.status(201).json({ message: "Record updated successfully" })
            } else {
                return res.status(400).json({ error: "An error occurred while trying to update the record" });
            }

        } else {
            return res.status(400).json({ error: 'The user does not exist' })
        }
    } catch (err) {
        console.error('Error en el servidor:', err);
        res.status(500).json({ message: 'Internal server error' });
    }


}

exports.getBySchoolId = async (req, res) => {
    const schoolId = req.params.schoolId

    try {
        const catalystApp = catalyst.initialize(req)
        const scholarships = await catalystApp.zcql().executeZCQLQuery("Select * from scholarships where schoolId = '" + schoolId + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the scholarship" });
        })

        if (scholarships.length > 0) {
            const mapSc = scholarships.map((sc) => {
                return sc.scholarships
            })
            return res.status(200).json(mapSc)
        } else {
            return res.status(200).json([]);
        }
    } catch (error) {

    }

}

exports.getById = async (req, res) => {
    const scholarshipId = req.params.scholarshipId

    try {
        const catalystApp = catalyst.initialize(req)
        const scholarships = await catalystApp.zcql().executeZCQLQuery("Select * from scholarships where ROWID = '" + scholarshipId + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the scholarship" });
        })

        if (scholarships.length > 0) {
            return res.status(201).json(scholarships)
        } else {
            return res.status(400).json({ error: "No scholarships were found with that scholarshipId" });
        }
    } catch (error) {

    }
}

exports.getCount = async (req, res) => {
    try {
        const padL = (nr, len = 2, chr = `0`) => `${nr}`.padStart(2, chr);

        //To date sin formatear
        const today = new Date(Date.now())
        //To date se formatea con el formato aceptado para la consulta
        const toDate = `${today.getFullYear()}-${(padL(today.getMonth() + 1))}-${padL(today.getDate())} ${padL(today.getHours())}:${padL(today.getMinutes())}:${padL(today.getSeconds())}`

        //From date sin formatear, se resta un mes a la fecha actual
        const dateMonth = new Date(moment(today).subtract(1, 'M').format())

        //From date se formatea con el formato aceptado para la consulta
        const fromDate = `${dateMonth.getFullYear()}-${(padL(dateMonth.getMonth() + 1))}-${padL(dateMonth.getDate())} ${padL(dateMonth.getHours())}:${padL(dateMonth.getMinutes())}:${padL(dateMonth.getSeconds())}`

        const catalystApp = catalyst.initialize(req)
        const scholarships = await catalystApp.zcql().executeZCQLQuery("Select * from scholarships where CREATEDTIME BETWEEN '" + fromDate + "' AND '" + toDate + "';").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the scholarship" });
        })

        if (scholarships.length > 0) {
            return res.status(201).json({ scholarships })
        } else {
            return res.status(201).json({ scholarships: [] })
        }
    } catch (err) {
        console.log(err)
    }
}

exports.search = async (req, res) => {
    try {
        let queryString = ''
        for (let prop in req.body) {
            if (prop == "value") {
                if (req.body[prop] < 25000) {
                    queryString = queryString + prop + " <= '" + req.body[prop] + "' AND "
                }
            } else if (prop == "country") {
                queryString = queryString + prop + " = '" + req.body[prop] + "' AND "
            } else if (prop == "dueDate") {
                queryString = queryString + prop + " >= '" + req.body[prop] + "' AND "
            }

        }
        let scholarships;
        if (queryString != '') {
            const query = queryString.substring(0, queryString.length - 4)

            const catalystApp = catalyst.initialize(req)
            scholarships = await catalystApp.zcql().executeZCQLQuery("Select * from scholarships WHERE " + query).then(res => {
                return res
            }).catch(err => {
                return res.status(400).json({ error: "An error occurred while trying to search for the scholarship" });
            })
        }


        if (scholarships.length > 0) {
            const mapSc = scholarships.map((sc) => {
                return sc.scholarships
            })
            return res.status(200).json(mapSc)
        } else {
            return res.status(200).json([]);
        }
    } catch (error) {

    }
}