const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();
const Joi = require('joi');
const jwt = require('jsonwebtoken');
const moment = require('moment-timezone')

const scholarshipApplicationSchema = Joi.object({
    studentId: Joi.string().required().messages({
        'string.empty': 'The userId is required',
    }),
    scholarshipId: Joi.string().required().messages({
        'string.empty': 'The scholarshipId is required',
    }),
});

exports.create = async (req, res) => {
    const { error, value } = scholarshipApplicationSchema.validate(req.body);

    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }

    try {
        let { studentId, scholarshipId } = value

        const catalystApp = catalyst.initialize(req)

        const student = await catalystApp.zcql().executeZCQLQuery("Select * from students where ROWID = '" + studentId + "'").then(res => {
            return res
        }).catch(err => {
            return err
        })

        if (student.length == 0) {
            return res.status(400).json({ error: 'Student with ID ' + studentId + ' does not exist' })
        }

        const newScholarshipApplication = await catalystApp.zcql().executeZCQLQuery("INSERT INTO scholarshipsApplications (studentId, scholarshipId, status) VALUES ('" + student[0].students.ROWID + "', '" + scholarshipId + "', 'Applied')").then(res => {
            return res
        }).catch(err => {
            res.status(400).json({ error: "An error occurred while registering scholarshipApplication" });
        })

        if (newScholarshipApplication.length > 0) {
            res.status(201).json({
                studentId: studentId,
                scholarshipId: scholarshipId,
                status: "Applied",
            });
        } else {
            res.status(400).json({ error: "An error occurred while registering scholarshipApplicatio" });
        }


    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Internal server error' });
    }
}

exports.getByStudentId = async (req, res) => {
    const studentId = req.params.studentId

    try {
        const catalystApp = catalyst.initialize(req)
        const scholarshipApplications = await catalystApp.zcql().executeZCQLQuery("Select * from scholarshipsApplications INNER JOIN scholarships ON scholarshipsApplications.scholarshipId = scholarships.ROWID where studentId = '" + studentId + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the scholarshipsApplications" });
        })

        if (scholarshipApplications.length > 0) {
            return res.status(201).json(scholarshipApplications)
        } else {
            return res.status(201).json([]);
        }
    } catch (error) {

    }
}

exports.validate = async (req, res) => {
    try {
        let queryString = ''
        for (let prop in req.body) {
            queryString = queryString + prop + " = '" + req.body[prop] + "' AND "
        }

        if (queryString != '') {
            const query = queryString.substring(0, queryString.length - 4)

            const catalystApp = catalyst.initialize(req)
            const scholarshipsApplications = await catalystApp.zcql().executeZCQLQuery("Select * from scholarshipsApplications WHERE " + query).then(res => {
                return res
            }).catch(err => {
                return res.status(400).json({ error: "An error occurred while trying to search for the scholarshipApplication" });
            })

            console.log(scholarshipsApplications)

            if (scholarshipsApplications.length > 0) {
                const mapSc = scholarshipsApplications.map((sc) => {
                    return sc.scholarshipsApplications
                })
                return res.status(200).json(mapSc)
            } else {
                return res.status(200).json([]);
            }
        } else {
            return res.status(200).json([]);
        }
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });

    }
}