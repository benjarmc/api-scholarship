const express = require("express");
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const schoolRoutes = require('./routes/schoolRoutes');
const studentRoutes = require('./routes/studentRoutes');
const scholarshipRoutes = require('./routes/scholarshipRoutes');
const countryRoutes = require('./routes/countryRoutes');
const scholarshipApplicationsRoutes = require('./routes/scholarshipApplicationsRoutes');
const fileRoutes = require('./routes/fileRoutes');
const mailRoutes = require('./routes/mailRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const syncRoutes = require('./routes/syncRoutes');

const dotenv = require('dotenv');
//const cors = require('cors')
dotenv.config();

const app = express();
const port = process.env.X_ZOHO_CATALYST_LISTEN_PORT || 9000;
//app.use(cors())

app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/school', schoolRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/scholarship', scholarshipRoutes);
app.use('/api/country', countryRoutes);
app.use('/api/scholarshipApplications', scholarshipApplicationsRoutes);
app.use('/api/file', fileRoutes);
app.use('/api/mail', mailRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/sync', syncRoutes);






app.get('/', (req, res) => {
    res.send('Hello World!');
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
    console.log(`http://localhost:${port}/`);
});
