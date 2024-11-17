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