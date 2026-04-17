const mongoose = require('mongoose');

const activoSchema = new mongoose.Schema({
    tgcs: String,
    record: Number,
    id_num: { type: String, alias: 'ID#' },
    ubicacion: String,
    cantidad: Number,
    descripcion: String,
    status: String,
    ubicacion_tienda: String,
    modelo: String,
    fabricante: String,
    serie: String
});

module.exports = mongoose.model('Activo', activoSchema);