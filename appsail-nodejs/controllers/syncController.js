const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();
const Joi = require('joi');
const axios = require('axios')
const csv = require('csv-parser');
const streamifier = require('streamifier');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.createSchools = async (req, res) => {
    if (!req.file) {
        return res.status(200).send({ error: 'No se subió ningún archivo.' });
    }

    try {
        const buffer = req.file.buffer; // Obtener el buffer del archivo subido

        const data = await this.readCsv(buffer)

        if (data.length > 0) {
            for await (const element of data) {
                const splitU = element.university.split(' ')
                let sub = ''
                const emailSub = await splitU.map((string) => {
                    sub = string.substring(0, 3)
                    return sub
                })

                const emailString = emailSub.join("") + "@tempemail.com"

                const catalystApp = catalyst.initialize(req)

                const userEmail = await catalystApp.zcql().executeZCQLQuery("Select * from users where email = '" + emailString + "'").then(res => {
                    return res
                }).catch(err => {
                    return err
                })

                if (userEmail.length == 0) {
                    console.log("LO VA A CREAR")
                    const user = {
                        firstname: "School",
                        lastname: element.university.replace("'", ""),
                        password: 'tempPass',
                        email: emailString,
                        type: "school",
                        country: element.country
                    }

                    console.log(user)


                    let { firstname, lastname, password, email, type, country } = user

                    const catalystApp = catalyst.initialize(req)

                    const salt = await bcrypt.genSalt(10);
                    const ePass = await bcrypt.hash(password, salt);

                    const newUser = await catalystApp.zcql().executeZCQLQuery("INSERT INTO users (password, email, type, firstname, lastname) VALUES ('" + ePass + "', '" + email + "', '" + type + "', '" + firstname + "', '" + lastname + "')").then(res => {
                        return res
                    }).catch(err => {
                        console.log("ERR INSERT USER ", err)
                        return []
                    })

                    if (newUser.length > 0) {
                        let saveInfo;
                        if (type == "student") {
                            saveInfo = await catalystApp.zcql().executeZCQLQuery("INSERT INTO students (userId) VALUES (" + newUser[0].users.ROWID + ")").then(res => {
                                return res
                            }).catch(err => {
                                console.log("ERR INSERT STUDENT ", err)
                                return []
                            })
                        }
                        else {
                            saveInfo = await catalystApp.zcql().executeZCQLQuery("INSERT INTO schools (userId, country, university) VALUES (" + newUser[0].users.ROWID + ",'" + country + "'" + ",'" + lastname + "')").then(res => {
                                return res
                            }).catch(err => {
                                console.log("ERR INSERT SCHOOL ", err)
                                return []
                            })

                        }

                        if (saveInfo.length > 0) {
                            console.log("LO CREÓ")
                        } else {
                            console.log("HUBO ERROR")

                        }

                    }

                }
                this.delay(10000)
            }
        }
    } catch (error) {
        console.log(error)
    }
}

exports.createStudents = async (req, res) => {
    if (!req.file) {
        return res.status(200).send({ error: 'No se subió ningún archivo.' });
    }

    try {
        const buffer = req.file.buffer; // Obtener el buffer del archivo subido

        const data = await this.readCsv(buffer)
        console.log(data)

        if (data.length > 0) {
            for await (const element of data) {

                const catalystApp = catalyst.initialize(req)

                const userEmail = await catalystApp.zcql().executeZCQLQuery("Select * from users where email = '" + element.email + "'").then(res => {
                    return res
                }).catch(err => {
                    console.log(err)
                    return []
                })

                if (userEmail.length == 0) {
                    console.log("LO VA A CREAR")
                    const user = {
                        firstname: element.firstname,
                        lastname: element.lastname,
                        password: 'tempPass',
                        email: element.email,
                        type: "student",
                        country: element.country,
                        nickname: element.nickname,
                        phone: element.phone,
                        studyArea: element.studyArea,
                        studyLevel: element.studyLevel,
                        latestCompleted: element.latestCompleted,
                        planStudyArea: element.planStudyArea,
                        studyCountry: element.studyCountry,
                        gender: element.gender
                    }

                    let { firstname, lastname, password, email, type, country, nickname, phone, studyArea, studyLevel, latestCompleted, planStudyArea, studyCountry, gender } = user

                    const catalystApp = catalyst.initialize(req)

                    const salt = await bcrypt.genSalt(10);
                    const ePass = await bcrypt.hash(password, salt);

                    const newUser = await catalystApp.zcql().executeZCQLQuery("INSERT INTO users (password, email, type, firstname, lastname, phone) VALUES ('" + ePass + "', '" + email + "', '" + type + "', '" + firstname + "', '" + lastname + "', '" + phone + "')").then(res => {
                        return res
                    }).catch(err => {
                        console.log("ERR INSERT USER ", err)
                        return []
                    })

                    if (newUser.length > 0) {
                        let saveInfo;
                        if (type == "student") {
                            saveInfo = await catalystApp.zcql().executeZCQLQuery("INSERT INTO students (userId, nickname, studyArea, studyLevel, latestCompleted, planStudyArea, studyCountry, gender) VALUES (" + newUser[0].users.ROWID + ", '" + nickname + "', '" + studyArea + "', '" + studyLevel + "', '" + latestCompleted + "', '" + planStudyArea + "', '" + studyCountry + "', '" + gender + "')").then(res => {
                                return res
                            }).catch(err => {
                                console.log("ERR INSERT STUDENT ", err)
                                return []
                            })
                        }
                        else {
                            saveInfo = await catalystApp.zcql().executeZCQLQuery("INSERT INTO schools (userId, country, university) VALUES (" + newUser[0].users.ROWID + ",'" + country + "'" + ",'" + lastname + "')").then(res => {
                                return res
                            }).catch(err => {
                                console.log("ERR INSERT SCHOOL ", err)
                                return []
                            })

                        }

                        if (saveInfo.length > 0) {
                            console.log("LO CREÓ")
                        } else {
                            console.log("HUBO ERROR")

                        }

                    }

                }
                this.delay(10000)
            }
        }
    } catch (error) {
        console.log(error)
    }

}

exports.createScholarships = async (req, res) => {
    if (!req.file) {
        return res.status(200).send({ error: 'No se subió ningún archivo.' });
    }

    try {
        const buffer = req.file.buffer; // Obtener el buffer del archivo subido

        const data = await this.readCsv(buffer)

        if (data.length > 0) {
            for await (const element of data) {
                console.log(element)
                const schoolId = element.schoolId
                console.log(schoolId)
                const catalystApp = catalyst.initialize(req)
                const userEmail = await catalystApp.zcql().executeZCQLQuery("Select * from schools where ROWID = '" + schoolId + "'").then(res => {
                    return res
                }).catch(err => {
                    return []
                })

                if (userEmail.length > 0) {
                    let dataString = ''
                    let fieldsString = ''
                    const name = element.name
                    if (name != '') {
                        fieldsString = fieldsString + "name"
                        dataString = dataString + "'" + name + "'"

                    }
                    const description = element.description
                    if (description != '') {
                        fieldsString = fieldsString + ", description"
                        dataString = dataString + ", '" + description + "'"
                    }
                    const university = element.university
                    if (university != '') {
                        fieldsString = fieldsString + ", university"
                        dataString = dataString + ", '" + university + "'"
                    }
                    const valueData = element.value
                    if (valueData != '') {
                        fieldsString = fieldsString + ", value"
                        dataString = dataString + ", '" + valueData + "'"
                    } else {
                        fieldsString = fieldsString + ", value"
                        dataString = dataString + ", '" + 0 + "'"
                    }
                    const quantity = element.quantity
                    if (quantity != '') {
                        fieldsString = fieldsString + ", quantity"
                        dataString = dataString + ", '" + quantity + "'"
                    } else {
                        fieldsString = fieldsString + ", quantity"
                        dataString = dataString + ", '" + 0 + "'"
                    }
                    const dueDate = element.dueDate
                    if (dueDate != '') {
                        fieldsString = fieldsString + ", dueDate"
                        dataString = dataString + ", '" + dueDate + "'"
                    }
                    const city = element.city
                    if (city != '') {
                        fieldsString = fieldsString + ", city"
                        dataString = dataString + ", '" + city + "'"
                    }
                    const state = element.state
                    if (state != '') {
                        fieldsString = fieldsString + ", state"
                        dataString = dataString + ", '" + state + "'"
                    }
                    const country = element.country
                    if (country != '') {
                        fieldsString = fieldsString + ", country"
                        dataString = dataString + ", '" + country + "'"
                    }

                    const newScholarship = await catalystApp.zcql().executeZCQLQuery("INSERT INTO scholarships (schoolId, " + fieldsString + ") VALUES ('" + schoolId + "', " + dataString + ")").then(res => {
                        return res
                    }).catch(err => {
                        console.log(err)
                        return []
                    })

                    if (newScholarship.length > 0) {
                        console.log("LO CREÓ")
                    } else {
                        console.log("ERROR AL CREAR")
                    }

                } else {
                    console.log("NO LO CREA NO EXISTE")
                }
                this.delay(10000)
            }
        }
    } catch (err) {

    }
}

exports.readCsv = async (buffer) => {
    const results = []
    streamifier.createReadStream(buffer)
        .pipe(csv())
        .on('data', (data) => {
            results.push(data)
        })
        .on('error', (error) => {
            return []
        });

    return results
}

exports.delay = async (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));

}




