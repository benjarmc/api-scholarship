const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();
const Joi = require('joi');
const jwt = require('jsonwebtoken');
const moment = require('moment-timezone')

exports.update = async (req, res) => {
    const schoolId = req.params.schoolId

    try {
        const catalystApp = catalyst.initialize(req)
        const school = await catalystApp.zcql().executeZCQLQuery("Select * from schools where ROWID = '" + schoolId + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the school" });
        })

        if (school.length > 0) {
            let queryString = "";

            for (let prop in req.body) {
                queryString = queryString + prop + "='" + req.body[prop] + "',"
            }

            const query = queryString.substring(0, queryString.length - 1)
            const uSchool = await catalystApp.zcql().executeZCQLQuery("Update schools set " + query + " where ROWID = '" + schoolId + "'").then(res => {
                return res
            }).catch(err => {

                return res.status(400).json({ error: "An error occurred while trying to update the record" });
            })

            if (uSchool.length > 0) {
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

exports.getAll = async (req, res) => {
    try {
        const catalystApp = catalyst.initialize(req)
        const schools = await catalystApp.zcql().executeZCQLQuery("Select * from schools").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the schools" });
        })

        if (schools.length > 0) {
            const mapSc = schools.map((sc) => {
                return sc.schools
            })
            return res.status(200).json(mapSc)
        } else {
            return res.status(200).json([]);
        }
    } catch (error) {

    }
}