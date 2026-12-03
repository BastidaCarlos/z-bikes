import mongoose from "mongoose";

const resultadoSchema = new mongoose.Schema(
    {
        number: {
            type: Number,
            required: [true, "Invalid number, the number doesn't match"]
        },
        name: {
            type: String,
            trim: true
        },
        club: {
            type: String,
            trim: true
        },
        gender: {
            type: String,
            enum: ['Varonil', 'Femenil'],
            trim: true
        },
        category: {
            type: String,
            enum: ['Niños', 'Juvenil', 'Master'],
            trim: true
        },
        status: {
            type: String, 
            required: true,
            enum: ['Terminado', 'DNF', 'DSQ', 'Sin registro', 'Sin lugar']
        },
        route: {
            type: String,
            enum: ['25 KM', '40 KM', '25km', '40km'],
            trim: true
        },
        age: {
            type: Number
        },
        time: {
            type: String,
            required: [function () { return this.status === 'Terminado'; }, 'mensaje'],
            trim: true
        },
        position: {
            type: Number,
            required: [function () { return this.status === 'Terminado'; }, 'mensaje'],
        },
        edition: {
            type: Number,
            default: new Date().getFullYear()
        },
        note: {
            type: String
        },
        tie: {
            type: Boolean
        },
        overallPosition: {
            type: Number
        },
        statusRank: {
            type: Number
        },
    }, { timestamps: true }
)

const Resultado = mongoose.model("Resultado", resultadoSchema);

export default Resultado;