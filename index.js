require('dotenv').config()
const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;




//middle ware
app.use(cors());
app.use(express.json());

// console.log(process.env.DB_USER, process.env.DB_PASS);

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.bwnojnb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        // await client.connect();

        const servicesCollection = client.db('serviceDB').collection('services');
        const reviewsCollection = client.db('serviceDB').collection('reviews');
        const usersCollection = client.db('serviceDB').collection('users');


        //---------------
        // make api start
        //---------------

        app.get('/services', async (req, res) => {
            // console.log('on services');
            const result = await servicesCollection.find().toArray();
            res.send(result);
        })

        // for get Myservice by user email
        app.get('/services/myService', async (req, res) => {
            const email = req.query.email;
            const query = {};
            if (email) {
                query.userEmail = email;
            }
            // console.log(query);

            if (!email) {
                return res.status(403).send({ access: 'forbidden' });
            }


            const result = await servicesCollection.find(query).toArray();
            res.send(result);

        })

        app.get('/services/featured', async (req, res) => {
            const result = await servicesCollection.find().sort({ _id: -1 }).limit(4).toArray();
            res.send(result);
        })

        app.get('/services/:id', async (req, res) => {
            // console.log(req.params.id);
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }

            const result = await servicesCollection.findOne(query);
            res.send(result);
        })

        // add service
        app.post('/services', async (req, res) => {
            const newService = req.body;
            // console.log(newService);
            const result = await servicesCollection.insertOne(newService);
            res.send(result);
        })

        // update myservice by id
        app.patch('/services/:id', async (req, res) => {
            const id = req.params.id;
            // console.log(id);
            const updatedService = req.body;
            const filter = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: updatedService
            }

            const result = await servicesCollection.updateOne(filter, updateDoc);
            res.send(result);
        })

        // delete one service by id
        app.delete('/services/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const result = await servicesCollection.deleteOne(query);
            res.send(result);
        })


        // ----------------
        // review api start
        // ----------------

        app.get('/summary', async (req, res) => {
            const totalServices = await servicesCollection.countDocuments();
            const totalReviews = await reviewsCollection.countDocuments();
            const totalUsers = await usersCollection.countDocuments();
            res.send({ totalServices, totalReviews, totalUsers });
        });


        // get reviews using user user email (myreviews)
        app.get('/reviews/myReviews', async (req, res) => {
            const email = req.query.email;
            // console.log(email);
            const query = {};
            if (email) {
                query.reviewerEmail = email;
            }

            // console.log(query);

            const result = await reviewsCollection.find(query).sort({ _id: -1 }).toArray();
            res.send(result);
        })

        // get reviews for service
        app.get('/reviews/:id', async (req, res) => {
            const id = req.params.id;
            // console.log(id);
            const query = { serviceId: id }
            const result = await reviewsCollection.find(query).sort({ _id: -1 }).toArray();
            res.send(result);

        })

        app.delete('/reviews/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const result = await reviewsCollection.deleteOne(query);
            res.send(result);
        })

        app.patch('/reviews/:id', async (req, res) => {
            const id = req.params.id;
            // console.log(id);
            const updatedReview = req.body;
            const filter = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: updatedReview
            }

            const result = await reviewsCollection.updateOne(filter, updateDoc);
            res.send(result);

        })

        // add review
        app.post('/reviews', async (req, res) => {
            const newReview = req.body;
            // console.log(newReview);
            const result = await reviewsCollection.insertOne(newReview);
            res.send(result);
        })


        // user api

        app.post('/users', async (req, res) => {
            const newUser = req.body;
            //find email already exists
            const existingUser = await usersCollection.findOne({ email: newUser.email });

            if (existingUser) {
                //if User already exists
                return res.status(200).send({ message: 'User already exists', user: existingUser });
            }
            const result = await usersCollection.insertOne(newUser);
            res.send(result);
        })



        //---------------
        // make api end
        //---------------

        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        // console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('welcome to service server working')
})

app.listen(port, () => {
    console.log(`service server running on port ${port}`)
})
