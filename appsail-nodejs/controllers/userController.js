const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();
const Joi = require('joi');

exports.getUsers = async (req, res) => {
    const catalystApp = catalyst.initialize(req)
    const users = await catalystApp.zcql().executeZCQLQuery("Select * from users").then(queryResponse => {
        console.log(queryResponse)
        return queryResponse
    }).catch(err => {
        return err;
    })


    res.send(users)
}

exports.getUserById = async (req, res) => {
    const catalystApp = catalyst.initialize(req)

    const userParams = req.params;

    const user = await catalystApp.zcql().executeZCQLQuery("Select * from users where ROWID = '" + userParams.id + "'").then(res => {
        return res
    }).catch(err => {
        return res.status(400).json({ error: "An error occurred while trying to search for the user" });
    })
    let dataResponse = {}
    if (user.length > 0) {
        const userData = user[0].users;
        dataResponse = {
            firstname: userData.firstname,
            lastname: userData.lastname,
            email: userData.email,
            phone: userData.phone
        }

        if (userData.type == "school") {
            const school = await catalystApp.zcql().executeZCQLQuery("Select * from schools where userId = '" + userData.ROWID + "'").then(res => {
                return res
            }).catch(err => {
                return res.status(400).json({ error: "An error occurred while trying to search for the user" });
            })

            if (school.length > 0) {
                const schoolData = school[0].schools
                dataResponse["country"] = schoolData.country
                dataResponse["cvv"] = schoolData.cvv
                dataResponse["university"] = schoolData.university
                dataResponse["cardNumber"] = schoolData.cardNumber
                dataResponse["expirationDate"] = schoolData.expirationDate


            }
        } else {
            const student = await catalystApp.zcql().executeZCQLQuery("Select * from students where userId = '" + userData.ROWID + "'").then(res => {
                return res
            }).catch(err => {
                return res.status(400).json({ error: "An error occurred while trying to search for the user" });
            })

            if (student.length > 0) {
                const studentData = student[0].students
                dataResponse["birthdate"] = studentData.birthdate
                dataResponse["country"] = studentData.country
                dataResponse["gender"] = studentData.gender
                dataResponse["fundingSource"] = studentData.fundingSource
                dataResponse["age"] = studentData.age
                dataResponse["studyArea"] = studentData.studyArea
                dataResponse["grades"] = studentData.grades
                dataResponse["studyLevel"] = studentData.studyLevel
                dataResponse["studyState"] = studentData.studyState
                dataResponse["studyCountry"] = studentData.studyCountry
                dataResponse["nickname"] = studentData.nickname
                dataResponse["latestCompleted"] = studentData.latestCompleted
                dataResponse["english"] = studentData.english
                dataResponse["testScore"] = studentData.testScore
                dataResponse["major"] = studentData.major
                dataResponse["studyState"] = studentData.studyState
                dataResponse["firstSchool"] = studentData.firstSchool
                dataResponse["secondSchool"] = studentData.secondSchool
                dataResponse["thirdSchool"] = studentData.thirdSchool


            }
        }
    }



    res.send(dataResponse)
}

exports.update = async (req, res) => {
    const userId = req.params.id

    try {
        const catalystApp = catalyst.initialize(req)
        const user = await catalystApp.zcql().executeZCQLQuery("Select * from users where ROWID = '" + userId + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while trying to search for the user" });
        })

        if (user.length > 0) {
            let queryString = "";

            for (let prop in req.body) {
                queryString = queryString + prop + "='" + req.body[prop] + "',"
            }

            const query = queryString.substring(0, queryString.length - 1)

            const uUser = await catalystApp.zcql().executeZCQLQuery("Update users set " + query + " where ROWID = '" + userId + "'").then(res => {
                return res
            }).catch(err => {
                return res.status(400).json({ error: "An error occurred while trying to update the record" });
            })

            if (uUser.length > 0) {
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