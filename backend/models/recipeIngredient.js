import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import Recipe from "./recipe.js";
import Ingredient from "./ingredient.js";

// Table de liaison : quels ingrédients dans quelle recette, et en quelle quantité
class RecipeIngredient extends Model { }

RecipeIngredient.init({
    quantity: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: { min: 0.01 },
    },
}, {
    sequelize: connection,
});

// Plusieurs-à-plusieurs : une recette a plusieurs ingrédients, un ingrédient est dans plusieurs recettes
Recipe.belongsToMany(Ingredient, {
    through: RecipeIngredient,
    as: "ingredients",
    foreignKey: "recipeId",
    otherKey: "ingredientId",
});
Ingredient.belongsToMany(Recipe, {
    through: RecipeIngredient,
    as: "recipes",
    foreignKey: "ingredientId",
    otherKey: "recipeId",
});

export default RecipeIngredient;
