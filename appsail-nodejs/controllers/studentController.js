const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();
const Joi = require('joi');
const jwt = require('jsonwebtoken');
const moment = require('moment-timezone')

exports.update = async (req, res) => {

    const studentId = req.params.studentId

    try {
        const catalystApp = catalyst.initialize(req)
        const student = await catalystApp.zcql().executeZCQLQuery("Select * from students where ROWID = '" + studentId + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the student" });
        })

        if (student.length > 0) {
            let queryString = "";

            for (let prop in req.body) {
                queryString = queryString + prop + "='" + req.body[prop] + "',"
            }

            const query = queryString.substring(0, queryString.length - 1)

            const uStudent = await catalystApp.zcql().executeZCQLQuery("Update students set " + query + " where ROWID = '" + studentId + "'").then(res => {
                return res
            }).catch(err => {
                return res.status(400).json({ error: "An error occurred while trying to update the record" });
            })

            if (uStudent.length > 0) {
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
        const students = await catalystApp.zcql().executeZCQLQuery("Select * from students where CREATEDTIME BETWEEN '" + fromDate + "' AND '" + toDate + "';").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the student" });
        })

        if (students.length > 0) {
            return res.status(201).json({ count: students.length })
        } else {
            return res.status(201).json({ count: 0 })
        }
    } catch (err) {
        console.log(err)
    }
}

exports.searchStudents = async (req, res) => {
    try {
        const catalystApp = catalyst.initialize(req)
        let queryString = "";
        for (let prop in req.body) {
            if (prop == "age") {
                let queryIn = req.body[prop].map((subject) => {
                    console.log(subject)
                    if (subject == 18) {
                        console.log("SIIIII")
                        return "'10', '11', '12', '13', '14', '15', '16', '17', '18'"
                    } else if (subject == 55) {
                        return "'55', '56', '57', '58', '59', '60', '61', '62', '63', '64', '65', '66', '67', '68', '69', '70', '71', '72', '73', '74', '75', '76', '77', '78', '79', '80', '81', '82', '83', '84', '85', '86', '87', '88', '89', '90'"
                    } else {
                        return "'" + subject + "'"
                    }

                })

                const queryInFormat = "(" + queryIn.toString() + ")"
                queryString = queryString + prop + " IN " + queryInFormat + " AND "

            } else {
                let queryIn = req.body[prop].map((subject) => {
                    return "'" + subject + "'"
                })

                const queryInFormat = "(" + queryIn.toString() + ")"
                queryString = queryString + prop + " IN " + queryInFormat + " AND "
            }
        }

        let students;
        if (queryString != '') {
            const query = queryString.substring(0, queryString.length - 4)
            console.log(query)
            const catalystApp = catalyst.initialize(req)
            students = await catalystApp.zcql().executeZCQLQuery("Select * from students WHERE " + query).then(response => {
                return res.status(200).json({ count: response.length })
            }).catch(err => {
                console.log(err)
                return res.status(200).json({ error: "An error occurred while trying to search for the students" });
            })
        } else {
            return res.status(200).json({ count: 0 })
        }



    } catch (err) {
        console.error('Error en el servidor:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
}