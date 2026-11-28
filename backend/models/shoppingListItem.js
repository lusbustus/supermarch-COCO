import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import ShoppingList from "./shoppingList.js";
import Ingredient from "./ingredient.js";

class ShoppingListItem extends Model { }

ShoppingListItem.init({
    id: {
        type: DataTypes.STRING,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    quantity: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 1,
    },
    checked: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
}, {
    sequelize: connection,
});

// Un article appartient à une liste (supprimé avec elle)
ShoppingList.hasMany(ShoppingListItem, { as: "items", foreignKey: "shoppingListId", onDelete: "CASCADE" });
ShoppingListItem.belongsTo(ShoppingList, { foreignKey: "shoppingListId" });

// Un article correspond à un ingrédient du catalogue
Ingredient.hasMany(ShoppingListItem, { foreignKey: "ingredientId", onDelete: "CASCADE" });
ShoppingListItem.belongsTo(Ingredient, { foreignKey: "ingredientId" });

export default ShoppingListItem;
