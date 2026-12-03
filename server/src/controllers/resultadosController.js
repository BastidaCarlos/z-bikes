import Resultado from "../models/Resultado.js";
import procesarCSVResultados from "../services/csvService.js";

const STATUS_RANK = { 'Terminado': 0, 'DNF': 1, 'DSQ': 2, 'Sin lugar': 3, 'Sin registro': 4 };
const aMs = (t) => { const [h, m, s] = t.split(':'); return ((+h * 60 + +m) * 60 + parseFloat(s)) * 1000; }

function calcularPosiciones(lista) {
    const porRuta = {};
    const porCategoria = {};
    for (const r of lista) {
        r.statusRank = STATUS_RANK[r.status] ?? 9;
        if (r.status !== 'Terminado' || !r.time) continue;
        (porRuta[r.route] ??= []).push(r);
        const clave = `${r.route}|${r.gender}|${r.category}|${r.position}`;
        (porCategoria[clave] ??= []).push(r);
    }
    for (const grupo of Object.values(porCategoria)) {
        if (grupo.length > 1) grupo.forEach(r => { r.tie = true; });
    }
    for (const grupo of  Object.values(porRuta)) {
        grupo.sort((a, b) => aMs(a.time) - aMs(b.time)); 
        grupo.forEach((r, i) => {
        const ant = grupo[i - 1];
        const empate = ant && r.tie && ant.tie
            && ant.gender === r.gender && ant.category === r.category
            && ant.position === r.position;
            r.overallPosition = empate ? ant.overallPosition : i + 1;
        });
    }
    return lista;
}

export const cargarResultados = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No se ha subido ningún archivo'})
        }
        const rutaTemporal = req.file.path

        const listaResultados = await procesarCSVResultados(rutaTemporal);
        calcularPosiciones(listaResultados);
        await Promise.all(listaResultados.map((r) => new Resultado(r).validate()));
        await Resultado.deleteMany({ edition: 2026 });
        const resultado = await Resultado.insertMany(listaResultados);

        res.status(201).json({
            message: 'Resultados subidos con éxito',
            totalResultados: resultado.length
        })
    } catch (error) {
        console.error("Detalle del error", error);
        next(error)
    }
}

export const obtenerResultados = async (req, res, next) => {
    const { route, category, edition, gender, q } = req.query
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const offset = (page -1) * limit;

    const filtro = {};

    if (route) filtro.route = route; 
    if (category) filtro.category = category; 
    if (gender) filtro.gender = gender;
    if (edition) filtro.edition = edition; 

    if (q) {
        const searchFilter = [];
        const qText = {
            name: {
                $regex: q,
                $options: 'i'
            }
        }
        searchFilter.push(qText);

        if (!isNaN(q) && q.trim() !== '') {
            const valueNumber = parseInt(q, 10);
            const qNumber = {
                number: valueNumber 
            };
            
            searchFilter.push(qNumber);
        }

        filtro.$or = searchFilter;
    }

    try {
        const hasCategory = Boolean(filtro.category && filtro.category !== 'all');
        const sortCriteria = hasCategory
            ? { route: 1, gender: 1, category: 1, statusRank: 1, position: 1, time: 1, number: 1 }
            : { route: 1, statusRank: 1, overallPosition: 1, time: 1, number: 1 }
        const matchResults = await Resultado.countDocuments(filtro)
        const results = await Resultado.find(filtro)
            .sort(sortCriteria)
            .skip(offset)
            .limit(limit)

        res.status(200).json({
            results,
            actualPage: page,
            limit: limit,
            totalDocuments: matchResults,
            totalPages: Math.ceil( matchResults / limit )
        })
    } catch (error) {
        next(error)
    }
}