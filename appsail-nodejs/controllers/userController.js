const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();
const Joi = require('joi');
const axios = require('axios')
const tokenController = require('./tokenController');

const FormData = require('form-data')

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
                dataResponse["planStudyArea"] = studentData.planStudyArea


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

exports.saveProfileImage = async (req, res) => {
    const token = await tokenController.getToken()
    console.log(token)
    const userId = req.params.id
    if (!req.file) {
        return res.status(200).send({ error: 'No se subió ningún archivo.' });
    }
    const catalystApp = catalyst.initialize(req)

    try {

        const formData = new FormData();
        formData.append('code', req.file.buffer, req.file.originalname);
        const url = 'https://api.catalyst.zoho.com/baas/v1/project/27625000000009004/folder/27625000000169149/file';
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
                return { error }
            });

        if (response.hasOwnProperty("id")) {
            const fileId = response.id
            const imageExist = await catalystApp.zcql().executeZCQLQuery("Select * from images where userId = '" + userId + "'").then(res => {
                return res
            }).catch(err => {
                return res.status(400).json({ error: "An error occurred while trying to search for the user" });
            })
            if (imageExist.length > 0) {
                const uImage = await catalystApp.zcql().executeZCQLQuery("Update images set fileId = '" + fileId + "' where userId = '" + userId + "'").then(save => {
                    return res.status(200).send({ message: 'Image saved successfully' });
                }).catch(err => {
                    console.log(err)
                    return res.status(400).json({ error: "An error occurred while trying to update the record" });
                })
                this.deleteFile(imageExist[0].images.fileId)
            } else {
                const uImage = await catalystApp.zcql().executeZCQLQuery("INSERT INTO images (userId, fileId) VALUES ('" + userId + "', '" + fileId + "')").then(save => {
                    return res.status(200).send({ message: 'Image saved successfully' });
                }).catch(err => {
                    return res.status(400).json({ error: "An error occurred while trying to update the record" });
                })

            }
        } else {

        }

    } catch (error) {
        console.log(error)
    }
}

exports.searchImage = async (req, res) => {
    const userId = req.params.id

    const catalystApp = catalyst.initialize(req)

    const imageExist = await catalystApp.zcql().executeZCQLQuery("Select * from images where userId = '" + userId + "'").then(res => {
        return res
    }).catch(err => {
        return res.status(400).json({ error: "An error occurred while trying to search for the user" });
    })

    if (imageExist.length > 0) {
        const fileId = imageExist[0].images.fileId
        const file = await this.downloadFile(req, fileId)
        if (file instanceof Buffer) {
            return res.status(200).send(file)
        } else {
            return res.status(200).json({ error: "An error occurred while obtaining the image" })
        }

    } else {
        return res.status(200).json({ message: "Does not have a profile image" })
    }
}

exports.deleteFile = async (fileId) => {
    const token = await tokenController.getToken()
    const url = 'https://api.catalyst.zoho.com/baas/v1/project/27625000000009004/folder/27625000000169149/file/' + fileId;
    const headers = {
        'Authorization': 'Zoho-oauthtoken ' + token,
        ...(process.env.ENVIRONMENT && process.env.ENVIRONMENT !== 'development' && {
            'Environment': process.env.ENVIRONMENT
        })
    };

    const response = await axios.delete(`${url}`, { headers })
        .then(response => {
            console.log("ARCHIVO ELIMINADO")
            return response.data.data; // Maneja la respuesta aquí
        })
        .catch(error => {
            return { error }
        });
}

exports.downloadFile = async (req, fileId) => {
    const catalystApp = catalyst.initialize(req)

    const fileStore = catalystApp.filestore()
    const folder = fileStore.folder("27625000000169149")

    const downLoadFile = folder.downloadFile(fileId).then((response) => {
        return response
    }).catch((err) => {
        return { error: "An error occurred while obtaining the image" }
    })

    return downLoadFile

}


