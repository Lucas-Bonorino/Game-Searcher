const nodemailer=require('nodemailer');

const sendEmail= async options =>{
    //Create transporter
    const transporter=nodemailer.createTransport({
        host: "live.smtp.mailtrap.io",
        port: 587,
        auth: {
            user: "api",
            pass: process.env.MAILTRAP_TOKEN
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