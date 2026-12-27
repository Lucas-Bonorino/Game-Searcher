const nodemailer=require('nodemailer');

const sendEmail= async options =>{
    //Create transporter
    const transporter=nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: 2525,
        auth: {
            user: process.env.EMAIL_USERNAME,
            pass: process.env.EMAIL_PASSWORD
        }
    });

    const sender = {
        address: "hello@demomailtrap.com",
        name: "Game Searcher",
    };

    //define email options
    const emailOptions={
        from: sender,
        to: options.email,
        subject: options.subject,
        text: options.message
    }

    //Send email
    await transporter.sendMail(emailOptions)
}

module.exports={
    sendEmail
}