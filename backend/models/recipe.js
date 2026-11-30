import { Model, DataTypes } from "sequelize";
import connection from "./db.js";
import User from "./user.js";

class Recipe extends Model { }

Recipe.init({
    id: {
        type: DataTypes.STRING,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    title: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: { notEmpty: true, len: [1, 100] },
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
        validate: { len: [0, 1000] },
    },
    instructions: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: { notEmpty: true, len: [1, 10000] },
    },
    // Privée par défaut : on ne publie jamais une recette sans le vouloir
    isPublic: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
}, {
    sequelize: connection,
});

// Une recette appartient à un utilisateur (ajoute la colonne userId)
User.hasMany(Recipe, { foreignKey: { name: "userId", allowNull: false }, onDelete: "CASCADE" });
Recipe.belongsTo(User, { as: "author", foreignKey: { name: "userId", allowNull: false } });

export default Recipe;
