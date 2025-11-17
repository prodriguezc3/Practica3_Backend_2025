//todo para los post y get de los productos y carritos

import { Router } from "express";
import {AuthRequest, verifyToken} from "../middleware/verifyToken";
import {getDb} from "../mongo";
import { ObjectId } from "mongodb";


const router = Router();




type Product = {
  _id?: ObjectId;
  name: string;
  description?: string;
  price: number;
  stock: number;
  createdAt: Date;
};



type Cart = {
  _id?: ObjectId;
  userId: ObjectId;
  items: {productId: ObjectId; quantity:number}[];
};


router.get("/products", async (req, res) => {
  const db = getDb();
  const productsCollection = db.collection<Product>("products");

  const products = await productsCollection.find().toArray();

  res.status(200).json(products);
});


//para postear un nuevo producto
router.post("/products", verifyToken, async (req: AuthRequest, res) => {
  const { name, description, price, stock } = req.body;

  // saber si hay campos faltatnes
  if (!name || price === undefined || stock === undefined) {
    return res.status(400).json({ message: "Debes completar todos los campos" });
  }


  const db = getDb();
  const productsCollection = db.collection<Product>("products");

  const nuevoProducto: Product = {
    name,
    description,
    price,
    stock,
    createdAt: new Date(),
  };

  const result = await productsCollection.insertOne(nuevoProducto);
  nuevoProducto._id = result.insertedId;

  res.status(201).json(nuevoProducto);
});

//para añadir al crrito
router.put("/cart/add", verifyToken, async (req: AuthRequest, res) => {
  const { productId, quantity } = req.body;


  const db = getDb();
  const products = db.collection<Product>("products");
  const carts = db.collection<Cart>("carts");

  const product = await products.findOne({ _id: new ObjectId(productId) });
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  //para ver si hay el error de stockk
  if (quantity > product.stock) {
    return res.status(400).json({ message: "Insufficient stock" });
  }

  const userPayload = req.user as any;
  const userId = new ObjectId(userPayload._id);

  
  const cart: Cart = {
    userId,
    items: [
      {
        productId: product._id!, // 
        quantity,
      },
    ],
  };

  
  await carts.updateOne({ userId }, { $set: cart }, { upsert: true });

  res.status(200).json(cart);
});


//para ver el carrito

router.get("/cart", verifyToken, async (req: AuthRequest, res) => {
  const db = getDb();
  const cartsCollection = db.collection<Cart>("carts");

  const userPayload = req.user as any;
  const userId = new ObjectId(userPayload._id);

  const cart = await cartsCollection.findOne({ userId });

  res.status(200).json(cart || { items: [] });
});













//Obtener user
router.get("/user", verifyToken, (req:AuthRequest, res) =>{

    res.json({message: "Acceso correcto",
        user:req.user
    });
    
});

export default router;


