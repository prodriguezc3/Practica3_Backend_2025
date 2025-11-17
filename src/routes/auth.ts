import { Router } from "express";
import { connectMongoDB, getDb } from "../mongo";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

const router = Router(); 

dotenv.config();

const SECRET = process.env.SECRET;


type User = {

    _id?: ObjectId;
    username: string;
    email:string;
    password:string;
}


type JwtPayload= {
    id: string;
    email:string;
}

const coleccion = () => getDb().collection<User>("UsuariosP3");

router.post("/register", async (req, res) => {

    try{

        const {username, email, password} = req.body as {username:string, email:string, password:string}; //esto es para guardarlas
        const users = coleccion();

        const exists= await users.findOne({email});
        if(exists){

            return res.status(409).json({message: "Email ya existente"})
        };

        const passEscripta = await bcrypt.hash(password, 10); //escripta constraseña
        await users.insertOne({username, email, password: passEscripta});

        res.status(201).json({message: "User created"});

    }catch(err){

        res.status(500).json({message:err});
    }
})


router.post("/login", async (req, res)=>{

    try{

        const {email, password} = req.body as {email:string, password:string}; //esto para ver si las tenemos

        const users = coleccion();
        const user = await users.findOne({email});
        if(!user) return res.status(400).json({message: "email incorrecto"});

        //para confirmar que la contraseña es correcta
        const validPass = await bcrypt.compare(password, user.password); //boleana
        if(!validPass)return res.status(400).json({message: "contraseña incorrecta"});


        const token = jwt.sign({id:user._id?.toString(), email: user.email} as JwtPayload, SECRET as string,{expiresIn: "1h"} );


        res.status(200).json({message: "Log in correcto", token});

    }catch(err){

        res.status(500).json({message:err});
    }


})








router.get("/", async(req, res)=> {
    res.send("Se ha conectado a la ruta auth");
})

export default router;