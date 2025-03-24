const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();
const Joi = require('joi');
const jwt = require('jsonwebtoken');
const moment = require('moment-timezone')
const FormData = require('form-data')
const tokenController = require('./tokenController');
const paymentController = require('./paymentController');

const axios = require('axios')

exports.getBySchoolId = async (req, res) => {
    const schoolId = req.params.schoolId

    try {
        const catalystApp = catalyst.initialize(req)
        const files = await catalystApp.zcql().executeZCQLQuery("Select * from files where schoolId = '" + schoolId + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(200).json({ error: "An error occurred while trying to search for the file list" });
        })

        if (files.length > 0) {
            const mapSc = files.map((sc) => {
                return sc.files
            })
            return res.status(200).json(mapSc)
        } else {
            return res.status(200).json([]);
        }
    } catch (error) {

    }

}

exports.createFile = async (req, res) => {
    try {
        const schoolId = req.params.schoolId

        const paymentId = req.params.paymentId

        const catalystApp = catalyst.initialize(req)

        const school = await catalystApp.zcql().executeZCQLQuery("Select * from schools WHERE ROWID = " + schoolId).then(response => {
            if (response.length > 0) {
                return response[0].schools
            } else {
                return res.status(200).json({ error: "An error occurred while trying to search for the school" });
            }
        }).catch(err => {
            return res.status(200).json({ error: "An error occurred while trying to search for the school" });
        })

        let queryString = "";
        for (let prop in req.body) {
            if (prop == "age") {
                let queryIn = req.body[prop].map((subject) => {
                    console.log(subject)
                    if (subject == 18) {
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
            const catalystApp = catalyst.initialize(req)
            students = await catalystApp.zcql().executeZCQLQuery("Select * from students INNER JOIN users ON students.userId = users.ROWID WHERE " + query).then(response => {
                return response
            }).catch(err => {
                return res.status(200).json({ error: "An error occurred while trying to search for the students" });
            })

            if (students.length > 0) {
                const dataFormated = students.map((student) => {
                    return {
                        "name": student.users.firstname + " " + student.users.lastname,
                        "email": student.users.email,
                        "phone": student.users.phone,
                        "age": student.students.age,
                        "gender": student.students.gender,
                        "country": student.students.country,
                        "studyState": student.students.studyState,
                        "studyCountry": student.students.studyCountry,
                        "studyArea": student.students.studyArea,
                        "studyLevel": student.students.studyLevel,
                        "grades": student.students.grades,
                        "latestCompleted": student.students.latestCompleted,
                    }
                })

                const csvBuffer = await this.createCsv(dataFormated)

                const saveFile = await this.saveFile(csvBuffer, schoolId)

                const receiptUrl = await paymentController.receiptUrl(paymentId)

                if (!saveFile.hasOwnProperty('error')) {
                    const sFila = await catalystApp.zcql().executeZCQLQuery("INSERT INTO files (schoolId, fileId, fileName, receiptUrl) VALUES ('" + schoolId + "', '" + saveFile.id + "', '" + school.university + ".csv', '" + receiptUrl + "')").then(save => {
                        return res.status(200).send(csvBuffer);
                    }).catch(err => {
                        console.log(err)
                        return res.status(200).json({ error: "An error occurred while trying to save the file" });
                    })
                } else {
                    return res.status(200).json({ error: saveFile.error })
                }



            }
        } else {
            return res.status(200).json({ error: "An error occurred while trying to search for the students" })
        }



    } catch (err) {
        res.status(200).json({ error: 'Internal server error' });
    }
}

exports.createCsv = async (dataFormated) => {
    const header = Object.keys(dataFormated[0]).join(','); // Encabezado
    const rows = dataFormated.map((item) => Object.values(item).join(',')); // Filas
    const csvContent = [header, ...rows].join('\n'); // Unir encabezado y filas

    const csvBuffer = Buffer.from(csvContent, 'utf-8');

    return csvBuffer;
}

exports.saveFile = async (csvBuffer, schoolId) => {
    const token = await tokenController.getToken()

    const formData = new FormData();
    formData.append('code', csvBuffer, schoolId + ".csv");

    const url = 'https://api.catalyst.zoho.com/baas/v1/project/27625000000009004/folder/27625000000179838/file';
    const headers = {
        'Authorization': 'Zoho-oauthtoken ' + token,
        'Accept': 'application/vnd.catalyst.v2+json',
        ...(process.env.ENVIRONMENT && process.env.ENVIRONMENT !== 'development' && {
            'Environment': process.env.ENVIRONMENT
        })
    };

    const response = await axios.post(`${url}`, formData, { headers })
        .then(save => {
            return save.data.data; // Maneja la respuesta aquí
        })
        .catch(error => {
            return { error: "An error occurred while trying to save the file" }
        });

    return response
}

exports.getFile = async (req, res) => {
    const fileId = req.params.fileId
    const catalystApp = catalyst.initialize(req)

    const fileExist = await catalystApp.zcql().executeZCQLQuery("Select * from files where fileId = '" + fileId + "'").then(res => {
        return res
    }).catch(err => {
        return res.status(400).json({ error: "An error occurred while trying to search for the user" });
    })

    if (fileExist.length > 0) {
        const file = await this.downloadFile(req, fileId)
        if (file instanceof Buffer) {
            return res.status(200).send(file)
        } else {
            return res.status(200).json({ error: "An error occurred while obtaining the file" })
        }

    } else {
        return res.status(200).json({ message: "Does not have this file" })
    }

}


exports.downloadFile = async (req, fileId) => {
    const catalystApp = catalyst.initialize(req)

    const fileStore = catalystApp.filestore()
    const folder = fileStore.folder("27625000000179838")

    const downLoadFile = folder.downloadFile(fileId).then((response) => {
        console.log(response)
        return response
    }).catch((err) => {
        console.log(err)

        return { error: "An error occurred while obtaining the image" }
    })

    return downLoadFile

}



