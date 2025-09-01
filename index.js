// Szükséges csomagok importálása
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path'); // Új: A fájlrendszer útvonalak kezeléséhez
require('dotenv').config(); // Környezeti változók betöltése a .env fájlból

// Express alkalmazás létrehozása
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware-ek beállítása
app.use(cors()); // Engedélyezi a böngészőből érkező kéréseket
app.use(express.json()); // A bejövő JSON adatok feldolgozása
app.use(express.urlencoded({ extended: true })); // URL-kódolt adatok feldolgozása

// === ÚJ: Statikus fájlok kiszolgálása ===
// Ez a sor megmondja az Expressnek, hogy a projekt gyökérmappájában lévő
// fájlokat (index.html, style.css, script.js) tegye elérhetővé.
app.use(express.static(path.join(__dirname, '/')));

// API végpont az e-mail küldéshez
app.post('/send-email', async (req, res) => {
    // Az űrlapról érkező adatok kinyerése
    const { name, email, phone, service, message } = req.body;

    // Alapvető validáció: ellenőrizzük, hogy minden szükséges adat megérkezett-e
    if (!name || !email || !phone || !service || !message) {
        return res.status(400).json({ success: false, message: 'Minden mező kitöltése kötelező.' });
    }

    // Nodemailer "transporter" létrehozása a .env fájlban megadott adatokkal
    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: process.env.EMAIL_PORT == 465,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    // Az e-mail tartalmának összeállítása
    const mailOptions = {
        from: `"${name}" <${process.env.EMAIL_USER}>`,
        to: process.env.RECIPIENT_EMAIL,
        replyTo: email,
        subject: `Új ajánlatkérés: ${service}`,
        html: `
            <h2>Új ajánlatkérés érkezett a weboldalról</h2>
            <p><strong>Név:</strong> ${name}</p>
            <p><strong>E-mail:</strong> ${email}</p>
            <p><strong>Telefonszám:</strong> ${phone}</p>
            <p><strong>Szolgáltatás:</strong> ${service}</p>
            <hr>
            <h3>Üzenet:</h3>
            <p>${message.replace(/\n/g, '<br>')}</p>
        `
    };

    try {
        // E-mail küldésének megkísérlése
        await transporter.sendMail(mailOptions);
        console.log('E-mail sikeresen elküldve.');
        res.status(200).json({ success: true, message: 'Üzenet sikeresen elküldve!' });
    } catch (error) {
        console.error('Hiba az e-mail küldése során:', error);
        res.status(500).json({ success: false, message: 'Hiba történt az üzenet küldése közben.' });
    }
});

// A szerver elindítása a megadott porton
app.listen(PORT, () => {
    console.log(`Szerver fut a http://localhost:${PORT} porton`);
});
