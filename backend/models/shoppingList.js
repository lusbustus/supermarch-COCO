import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import User from "./user.js";

class ShoppingList extends Model { }

ShoppingList.init({
    id: {
        type: DataTypes.STRING,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
}, {
    sequelize: connection,
});

// Une liste appartient à un utilisateur (ajoute la colonne userId)
User.hasMany(ShoppingList, { foreignKey: "userId", onDelete: "CASCADE" });
ShoppingList.belongsTo(User, { foreignKey: "userId" });

export default ShoppingList;
