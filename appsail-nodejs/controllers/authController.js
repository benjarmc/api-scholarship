const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();
const Joi = require('joi');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const moment = require('moment-timezone')
const axios = require('axios')

const userSchema = Joi.object({
    firstname: Joi.string().required().messages({
        'string.empty': 'The firstname is required',
    }),
    lastname: Joi.string().required().messages({
        'string.empty': 'The lastname is required',
    }),
    email: Joi.string().email().required().messages({
        'string.empty': 'The email is required',
        'string.email': 'The email must be a valid email address',
    }),
    password: Joi.string().min(6).required().messages({
        'string.empty': 'The password is required',
        'string.min': 'Password must be at least {#limit} characters',
    }),
    type: Joi.string().required().messages({
        'string.empty': 'The user type is required',
    }),
});

exports.signIn = async (req, res) => {
    const { email, password } = req.body;

    try {
        const catalystApp = catalyst.initialize(req)
        const userEmail = await catalystApp.zcql().executeZCQLQuery("Select * from users where email = '" + email + "'").then(res => {
            return res
        }).catch(err => {
            return err
        })
        if (userEmail.length == 0) {
            return res.status(400).json({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, userEmail[0].users.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect password' });
        }

        let detailUser;

        if (userEmail[0].users.type == "student") {
            detailUser = await catalystApp.zcql().executeZCQLQuery("Select * from students where userId = '" + userEmail[0].users.ROWID + "'").then(res => {
                return res[0].students
            }).catch(err => {
                return err
            })
        } else {
            detailUser = await catalystApp.zcql().executeZCQLQuery("Select * from schools where userId = '" + userEmail[0].users.ROWID + "'").then(res => {
                return res[0].schools
            }).catch(err => {
                return err
            })
        }

        const token = jwt.sign({ id: userEmail[0].users.ROWID }, process.env.JWT_SECRET, { expiresIn: '1h' });

        const today = new Date(Date.now() + 3600000)
        const padL = (nr, len = 2, chr = `0`) => `${nr}`.padStart(2, chr);
        const expires = `${today.getFullYear()}-${(padL(today.getMonth() + 1))}-${padL(today.getDate())} ${padL(today.getHours())}:${padL(today.getMinutes())}:${padL(today.getSeconds())}`

        const sToken = await catalystApp.zcql().executeZCQLQuery("INSERT INTO tokens VALUES (" + userEmail[0].users.ROWID + ", '" + token + "', '" + expires + "')").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while registering the token" });
        })
        const responseData = {
            token,
            userId: userEmail[0].users.ROWID,
            detailId: detailUser.ROWID,
            email: userEmail[0].users.email,
            firstname: userEmail[0].users.firstname,
            lastname: userEmail[0].users.lastname,
            type: userEmail[0].users.type,
        }

        if (userEmail[0].users.type == "school") {
            responseData["schoolName"] = detailUser.university
        }
        res.json(responseData);
    } catch (err) {
        console.error('Error en el servidor:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
}

exports.signUp = async (req, res) => {
    const { error, value } = userSchema.validate(req.body);

    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }

    try {
        let { firstname, lastname, password, email, type } = value

        const catalystApp = catalyst.initialize(req)

        const userEmail = await catalystApp.zcql().executeZCQLQuery("Select * from users where email = '" + email + "'").then(res => {
            return res
        }).catch(err => {
            return err
        })

        if (userEmail.length > 0) {
            return res.status(400).json({ error: 'Email is already in use' })
        }

        const salt = await bcrypt.genSalt(10);
        const ePass = await bcrypt.hash(password, salt);

        const newUser = await catalystApp.zcql().executeZCQLQuery("INSERT INTO users (password, email, type, firstname, lastname) VALUES ('" + ePass + "', '" + email + "', '" + type + "', '" + firstname + "', '" + lastname + "')").then(res => {
            return res
        }).catch(err => {
            return res.status(400).json({ error: "An error occurred while registering user" });
        })

        if (newUser.length > 0) {

            let saveInfo;
            if (type == "student") {
                saveInfo = await catalystApp.zcql().executeZCQLQuery("INSERT INTO students (userId) VALUES (" + newUser[0].users.ROWID + ")").then(res => {
                    return res
                }).catch(err => {
                    return res.status(400).json({ error: "An error occurred while registering a student" });
                })
            }
            else {
                saveInfo = await catalystApp.zcql().executeZCQLQuery("INSERT INTO schools (userId) VALUES (" + newUser[0].users.ROWID + ")").then(res => {
                    return res
                }).catch(err => {
                    return res.status(400).json({ error: "An error occurred while registering a school" });
                })

            }

            if (saveInfo.length > 0) {
                const token = await jwt.sign({ id: newUser[0].users.ROWID }, process.env.JWT_SECRET, { expiresIn: '1h' });
                const today = new Date(Date.now() + 3600000)
                const padL = (nr, len = 2, chr = `0`) => `${nr}`.padStart(2, chr);
                const expires = `${today.getFullYear()}-${(padL(today.getMonth() + 1))}-${padL(today.getDate())} ${padL(today.getHours())}:${padL(today.getMinutes())}:${padL(today.getSeconds())}`

                const sToken = await catalystApp.zcql().executeZCQLQuery("INSERT INTO tokens VALUES (" + newUser[0].users.ROWID + ", '" + token + "', '" + expires + "')").then(res => {
                    return res
                }).catch(err => {
                    res.status(400).json({ error: "An error occurred while registering the token" });
                })

                return res.status(201).json({
                    token,
                    email: newUser[0].users.email,
                    firstname: newUser[0].users.firstname,
                    lastname: newUser[0].users.lastname,
                    type: newUser[0].users.type,
                });
            } else {
                res.status(400).json({ error: "An error occurred while registering the user" });
            }
        }


    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
}

exports.validateUser = async (req, res) => {
    const email = req.body.email
    try {
        const catalystApp = catalyst.initialize(req)
        const userEmail = await catalystApp.zcql().executeZCQLQuery("Select * from users where email = '" + email + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(200).json({ error: "An error occurred while trying to search for the user" });
        })

        if (userEmail.length > 0) {
            return res.status(200).json({ message: "Successful validation" });
        } else {
            return res.status(200).json({ error: "There is no user with that email" });
        }
    } catch (error) {
        return res.status(200).json({ error: "An error occurred while trying to search for the user" });
    }

}

exports.changePassword = async (req, res) => {
    const { email, password } = req.body

    try {
        const catalystApp = catalyst.initialize(req)

        const userEmail = await catalystApp.zcql().executeZCQLQuery("Select * from users where email = '" + email + "'").then(res => {
            return res
        }).catch(err => {
            return res.status(200).json({ error: 'User not found' });
        })

        if (userEmail.length > 0) {
            const salt = await bcrypt.genSalt(10);
            const ePass = await bcrypt.hash(password, salt);

            const uUser = await catalystApp.zcql().executeZCQLQuery("Update users set password = '" + ePass + "' where ROWID = '" + userEmail[0].users.ROWID + "'").then(res => {
                return res
            }).catch(err => {
                console.log(err)
                return res.status(200).json({ error: "An error occurred while trying to update the pass" });
            })

            if (uUser.length > 0) {
                return res.status(201).json({ message: "Password updated successfully" })
            } else {
                return res.status(400).json({ error: "An error occurred while trying to update the pass" });
            }

        } else {
            return res.status(200).json({ error: 'User not found' });
        }
    } catch (error) {
        return res.status(200).json({ error: "An error occurred while trying to update the pass" });

    }


}

exports.test = async (req, res) => {

    const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Access-Control-Allow-Origin': '*' };

    await axios.get(`http://battuta.medunes.net/api/country/all/?key=00000000000000000000000000000000`, { headers })
        .then(response => {
            return res.status(201).json(response.data); // Maneja la respuesta aquí
        })
        .catch(error => {
            return res.status(400).json({ error })
            console.error('Hubo un problema con la solicitud axios:', error); // Maneja el error aquí
        });

}

