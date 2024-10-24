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
        console.log(res)
        return res
    }).catch(err => {
        return err
    })

    res.send(user)
}