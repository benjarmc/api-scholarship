const express = require("express");
const app = express();
const axios = require('axios')


exports.getToken = async (req, res) => {
    const tokenZh = global.tokenZoho
    const tokenExpZh = global.tokenExpZoho
    const currentTime = new Date().getTime();
    const expirationTime = 30 * 60 * 1000;
    if (tokenZh != undefined && currentTime < tokenExpZh) {
        return tokenZh
    } else {
        const token = await axios.post("https://accounts.zoho.com/oauth/v2/token", null, {
            params: {
                refresh_token: "1000.2e0c9eb554c46665e4b8ffb2975b3494.0ec7197ca5fe29397dc397c774d685b7",
                client_id: "1000.4FT4JFBMV70VZEE4URXCZERZYN83GD",
                client_secret: "4612f38d66cb86c02920bcf469885666aa84b8f87f",
                grant_type: "refresh_token",
            }
        })
            .then((res) => {
                global.tokenZoho = res.data.access_token
                global.tokenExpZoho = currentTime + expirationTime

                return res.data.access_token
            }).catch((err) => {
                console.log(err)
            })
        return token

    }
}
