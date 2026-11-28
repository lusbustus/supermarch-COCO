import { Model, DataTypes } from "sequelize";
import connection from "./db.js";

class Ingredient extends Model { }

Ingredient.init({
    id: {
        type: DataTypes.STRING,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
    },
    unit: {
        type: DataTypes.ENUM("g", "ml", "kg", "l", "pièce"),
        allowNull: false,
    },
}, {
    sequelize: connection,
});

export default Ingredient;