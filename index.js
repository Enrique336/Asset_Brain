require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const Activo = require('./Activo'); // Asegúrate de haber creado Activo.js

const CSV_FILE = path.join(__dirname, 'inventario.csv');
const JSON_OUTPUT = path.join(__dirname, 'activos.json');

// 1. Conexión a MongoDB usando la variable de entorno
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Conectado exitosamente a MongoDB Atlas'))
    .catch(err => console.error('❌ Error de conexión a Mongo:', err));

function procesarYCargar() {
    const resultados = [];

    if (!fs.existsSync(CSV_FILE)) {
        console.error(`❌ Error: No se encuentra el archivo "inventario.csv"`);
        return;
    }

    console.log('⏳ Procesando archivo y conectando con la nube...');

    fs.createReadStream(CSV_FILE)
        .pipe(csv())
        .on('data', (row) => {
            // Guardamos los datos limpiándolos un poco
            resultados.push({
                tgcs: row['TGCS'],
                record: parseInt(row['Record']) || 0,
                id_num: row['ID#'],
                ubicacion: row['Ubicación'],
                cantidad: parseInt(row['Cantidad']) || 0,
                descripcion: row['Descripción del equipo'],
                status: row['Status'],
                ubicacion_tienda: row['Ubicación en Tienda'],
                modelo: row['Modelo (Completo)'],
                fabricante: row['Fabricante'],
                serie: row['No. Serie']
            });
        })
        .on('end', async () => {
            try {
                // A. Crear el respaldo JSON local
                fs.writeFileSync(JSON_OUTPUT, JSON.stringify(resultados, null, 2));
                console.log(`📂 Respaldo JSON creado en: ${JSON_OUTPUT}`);

                // B. Subir a MongoDB
                // Borramos lo anterior para evitar duplicados en cada reinicio de nodemon
                await Activo.deleteMany({});
                await Activo.insertMany(resultados);

                console.log(`🚀 ¡Éxito! ${resultados.length} registros sincronizados en MongoDB Atlas.`);
                
            } catch (err) {
                console.error('❌ Error en la carga de datos:', err);
            }
        })
        .on('error', (err) => {
            console.error('❌ Error leyendo el CSV:', err.message);
        });
}

procesarYCargar();