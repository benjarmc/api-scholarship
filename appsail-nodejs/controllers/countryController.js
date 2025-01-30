const express = require("express");
const axios = require('axios')

exports.getCountries = async (req, res) => {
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

exports.getStates = async (req, res) => {
    const countryCode = req.params.countryCode
    const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Access-Control-Allow-Origin': '*' };

    await axios.get(`http://battuta.medunes.net/api/region/${countryCode}/all/?key=00000000000000000000000000000000`, { headers })
        .then(response => {
            return res.status(201).json(response.data); // Maneja la respuesta aquí
        })
        .catch(error => {
            return res.status(400).json({ error })
            console.error('Hubo un problema con la solicitud axios:', error); // Maneja el error aquí
        });

}

exports.getCities = async (req, res) => {
    const countryCode = req.params.countryCode
    const regionCode = req.params.regionCode

    const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Access-Control-Allow-Origin': '*' };

    await axios.get(`http://battuta.medunes.net/api/city/${countryCode}/search/?region=${regionCode}&key=00000000000000000000000000000000`, { headers })
        .then(response => {
            console.log(response)
            return res.status(201).json(response.data); // Maneja la respuesta aquí
        })
        .catch(error => {
            console.log(error)
            return res.status(400).json({ error })
            console.error('Hubo un problema con la solicitud axios:', error); // Maneja el error aquí
        });

}