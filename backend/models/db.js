import "dotenv/config";
import { Sequelize } from "sequelize";

const connection = new Sequelize(process.env.DATABASE_URL);

connection.authenticate()
    .then(() => console.log("Database connected"))
    .catch((err) => console.error(err))

export default connection;