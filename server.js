require('dotenv').config();

const express=require('express');
const cors=require('cors');
const {Pool}=require('pg');
const mongoose=require('mongoose');

const swaggerUi=require('swagger-ui-express');
const swaggerJsdoc=require('swagger-jsdoc');

const app=express();

app.use(cors());
app.use(express.json());

const pool=new Pool({
connectionString:process.env.DATABASE_URL,
ssl:false
});

mongoose.connect(process.env.MONGO_URI);

const PokemonSchema=new mongoose.Schema({

nombre:String,
tipo:String

});

const Pokemon=mongoose.model(
'pokemonesMongo',
PokemonSchema
);

const options={

definition:{

openapi:'3.0.0',

info:{

title:'PokeAPI Cloud',
version:'1.0.0'

}

},

apis:['./server.js']

};

const specs=swaggerJsdoc(options);

app.use(
'/api-docs',
swaggerUi.serve,
swaggerUi.setup(specs)
);

/**
 * @swagger
 * /postgres:
 *   get:
 *     summary: Pokemones PostgreSQL
 */
app.get('/postgres',async(req,res)=>{

const result=
await pool.query(
'SELECT * FROM pokemones'
);

res.json(result.rows);

});

/**
 * @swagger
 * /mongo:
 *   get:
 *     summary: Pokemones MongoDB
 */
app.get('/mongo',async(req,res)=>{

const data=
await Pokemon.find();

res.json(data);

});

app.listen(
3000,
()=>{

console.log(
'Servidor activo'
);

});