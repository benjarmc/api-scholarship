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
            return res.status(201).json({ students })
        } else {
            return res.status(201).json({ students: [] })
        }
    } catch (err) {
        console.log(err)
    }
}

exports.searchStudents = async (req, res) => {
    try {
        const catalystApp = catalyst.initialize(req)

        let queryString = "";
        console.log(req.body.length)
        for (let prop in req.body) {
            queryString = queryString + prop + "='" + req.body[prop] + "',"
        }

        const query = queryString.substring(0, queryString.length - 1)

        /*if (uStudent.length > 0) {
            return res.status(201).json({ message: "Record updated successfully" })
        } else {
            return res.status(400).json({ error: "An error occurred while trying to update the record" });
        }*/

        const student = await catalystApp.zcql().executeZCQLQuery("Select * from students where ROWID = '" + studentId + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the student" });
        })



    } catch (err) {
        console.error('Error en el servidor:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
}