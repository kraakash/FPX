const express = require('express');
const connectDB = require('./modalss/connection_db');
const path = require('path');

const app = express();
const PORT = 4000;
app.use(express.json());
app.use(express.urlencoded({extended:true}))

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*'); // * = sab allowed
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    next();
});


app.get('/', (req, res) => {
    res.send("App running");
});

const main = async () => {
    const mongoose = await connectDB();  // Wait for connection and get mongoose
    const user = mongoose.connection.db.collection('sch_emp_details');
    const u = await user.find({}).toArray();
    return u;
    
   // console.log(u);
};

app.get('/details', async (req,res)=>{
     const data = await main();
     res.json(data);
})

app.get('/dashboard',(req,res)=>{
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
})

app.get('/leave',(req,res)=>{
    res.sendFile(path.join(__dirname, 'public', 'Leaveform.html'));
})

 app.post('/submit-form',(req,res)=>{
    console.log('Form data received:', req.body);
    
    // Process the form data here
    const { empName, empId, approvalDate, leaveType, startDate, endDate } = req.body;
    
    // You can save to database here
    
    
    // Send success response
    res.json({ success: true, message: 'Leave request submitted successfully' });
 })

main();
app.use(express.static('public'))

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send("Internal server error");
});


app.listen(PORT,()=>{
    console.log(`app is running on ${PORT}`);
})


