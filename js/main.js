
// point d'entrée

import { getRecipes } from "./api/recipesApi.js";
import { recipesCard } from "./affichage/recipesUI.js";
import { searchRecipes } from "./api/recipesApi.js";
import { checkform } from "./validation/recipeValidation.js";
import { addRecipe } from "./api/recipesApi.js";
import {deleteRecipe} from "./api/recipesApi.js";
let recipesList = [];
const loading = document.getElementById("loading");

async function init() {
    loading.classList.remove("hidden");

    try {
        recipesList = await getRecipes();
        recipesCard(recipesList, supprimerRecette);

    } catch (error) {
        console.error("Erreur :", error);

    } finally {
        loading.classList.add("hidden");
    }
}

init();
const searchInput = document.getElementById("search-input");
const searchForm = document.getElementById("search-form");
searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = searchInput.value.trim().toLowerCase();

    if (!query) {
        recipesCard(recipesList, supprimerRecette);
        return;
    }
loading.classList.remove("hidden");
    try {
        const localRecipes = recipesList.filter(recipe =>
            recipe.name.toLowerCase().includes(query) ||
            recipe.cuisine.toLowerCase().includes(query)
        );

        const apiRecipes = await searchRecipes(query);

        const combinedRecipes = [
            ...localRecipes,
            ...apiRecipes.filter(apiRecipe =>
                !localRecipes.some(localRecipe =>
                    localRecipe.id === apiRecipe.id
                )
            )
        ];

        recipesCard(combinedRecipes, supprimerRecette);

    } catch (error) {
        console.error("Erreur de recherche :", error);
    }
    finally {
    loading.classList.add("hidden");
}
});
const recipeName = document.getElementById("recipe-name");
const recipeCuisine = document.getElementById("recipe-cuisine");
const recipeDifficulty = document.getElementById("recipe-difficulty");
const recipeTime = document.getElementById("recipe-time");
const test = document.getElementById("recipes-container")
let form = document.getElementById("recipe-form");
let  button = form.querySelector('button[type ="submit"]');
form.addEventListener("submit",async(event)=>{
 event.preventDefault();

 
 if(!checkform()){
    return;

}
button.disabled = true;
loading.classList.remove("hidden");
 let recette = {
 name : recipeName.value,
cuisine : recipeCuisine.value,
difficulty : recipeDifficulty.value,
prepTimeMinutes : Number(recipeTime.value),

 } 

try
{ 
    const result = await addRecipe(recette);
    console.log("Resultat API:",result);
    
      recipesList.unshift({...result, isNew: true});
    recipesCard(recipesList , supprimerRecette);
let successMessage = document.getElementById("success-message");
 successMessage.textContent = "Recette ajoutée avec succès !";

successMessage.classList.remove("hidden");


 form.reset();
}catch(error){
console.error("Erreur :" , error);
console.log("status ; ", error.responde?.status);
console.log("Message :" , error.message);


}finally{


   button.disabled = false;
    loading.classList.add("hidden");

}
})
async function supprimerRecette(id) {
    const recette = recipesList.find(recipe => recipe.id === id);

    try {
        if (!recette.isNew) {
            await deleteRecipe(id);
        }

        recipesList = recipesList.filter(recipe => recipe.id !== id);

        recipesCard(recipesList, supprimerRecette);

        const deleteMessage = document.getElementById("delete-message");
        deleteMessage.textContent = "Recette supprimée avec succès !";
        deleteMessage.classList.remove("hidden");

    } catch (error) {
        console.error("Erreur lors de la suppression :", error);
        alert("Impossible de supprimer cette recette !");
    }
}