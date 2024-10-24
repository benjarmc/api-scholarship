const jwt = require('jsonwebtoken');
const catalyst = require('zcatalyst-sdk-node');
const express = require("express");
const app = express();

const authMiddleware = async (req, res, next) => {

    const catalystApp = catalyst.initialize(req)

    const isAuth = req.header('Authorization')
    if (!isAuth) {
        return res.status(401).json({ message: 'No hay token, autorización denegada' });
    }

    try {
        const token = req.header('Authorization').replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const accessToken = await catalystApp.zcql().executeZCQLQuery("Select * from tokens where userId = '" + decoded.id + "'" + "and token = '" + token + "'").then(res => {
            return res
        }).catch(err => {
            return err
        })

        if (accessToken.length == 0) {
            return res.status(401).json({ message: 'Token inválido o expirado' });
        }

        const user = await catalystApp.zcql().executeZCQLQuery("Select * from users where ROWID = '" + decoded.id + "'").then(res => {
            return res
        }).catch(err => {
            return err
        })

        if (user.length == 0) {
            return res.status(401).json({ message: 'Usuario no encontrado' });
        }

        req.user = user;
        next();
    } catch (err) {
        console.error(err);
        res.status(401).json({ message: 'Token no es válido' });
    }
};

module.exports = authMiddleware;