"use strict";

// ===================================
// DIET PLANNER APPLICATION
// ===================================

const form = document.getElementById("diet-form");
const resultSection = document.getElementById("result");
const errorMessage = document.getElementById("error-message");
const mealPlanContainer = document.getElementById("meal-plan");
const summaryContainer = document.getElementById("summary");
const savedContainer = document.getElementById("saved-plans");

let currentPlan = null;

// Activity multipliers
const activityFactors = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725
};

// Meal templates
const mealTemplates = {

    vegetarian: [
        {
            name: "🌅 Breakfast",
            foods: [
                ["Vegetable Poha", "1 bowl", 250],
                ["Milk", "1 glass", 120],
                ["Banana", "1 medium", 105]
            ]
        },
        {
            name: "🍎 Morning Snack",
            foods: [
                ["Apple", "1 medium", 95],
                ["Almonds", "10 pieces", 70]
            ]
        },
        {
            name: "🍛 Lunch",
            foods: [
                ["Whole Wheat Roti", "2 pieces", 220],
                ["Dal", "1 bowl", 180],
                ["Mixed Vegetables", "1 bowl", 120],
                ["Salad", "1 bowl", 40]
            ]
        },
        {
            name: "☕ Evening Snack",
            foods: [
                ["Roasted Chana", "1 handful", 120],
                ["Buttermilk", "1 glass", 60]
            ]
        },
        {
            name: "🌙 Dinner",
            foods: [
                ["Paneer", "100 g", 265],
                ["Roti", "2 pieces", 220],
                ["Vegetables", "1 bowl", 100]
            ]
        }
    ],

    nonveg: [
        {
            name: "🌅 Breakfast",
            foods: [
                ["Boiled Eggs", "2 pieces", 150],
                ["Whole Wheat Toast", "2 slices", 160],
                ["Banana", "1 medium", 105]
            ]
        },
        {
            name: "🍎 Morning Snack",
            foods: [
                ["Apple", "1 medium", 95],
                ["Almonds", "10 pieces", 70]
            ]
        },
        {
            name: "🍛 Lunch",
            foods: [
                ["Roti", "2 pieces", 220],
                ["Chicken Curry", "1 serving", 250],
                ["Salad", "1 bowl", 40]
            ]
        },
        {
            name: "☕ Evening Snack",
            foods: [
                ["Yogurt", "1 bowl", 120],
                ["Roasted Chana", "1 handful", 120]
            ]
        },
        {
            name: "🌙 Dinner",
            foods: [
                ["Grilled Fish", "120 g", 220],
                ["Rice", "1 cup", 205],
                ["Vegetables", "1 bowl", 100]
            ]
        }
    ],

    vegan: [
        {
            name: "🌅 Breakfast",
            foods: [
                ["Oats with Soy Milk", "1 bowl", 300],
                ["Banana", "1 medium", 105]
            ]
        },
        {
            name: "🍎 Morning Snack",
            foods: [
                ["Apple", "1 medium", 95],
                ["Peanuts", "1 handful", 100]
            ]
        },
        {
            name: "🍛 Lunch",
            foods: [
                ["Roti", "2 pieces", 220],
                ["Chickpea Curry", "1 bowl", 240],
                ["Salad", "1 bowl", 50]
            ]
        },
        {
            name: "☕ Evening Snack",
            foods: [
                ["Roasted Chana", "1 handful", 120],
                ["Coconut Water", "1 glass", 45]
            ]
        },
        {
            name: "🌙 Dinner",
            foods: [
                ["Tofu", "120 g", 145],
                ["Rice", "1 cup", 205],
                ["Vegetables", "1 bowl", 100]
            ]
        }
    ]
};

// ===================================
// CALCULATIONS
// ===================================

function calculateBMR(gender, weight, height, age) {

    const base = (10 * weight) +
                 (6.25 * height) -
                 (5 * age);

    if (gender === "male") {
        return base + 5;
    }

    if (gender === "female") {
        return base - 161;
    }

    return base - 78;
}

function calculateBMI(weight, height) {
    const heightMeters = height / 100;
    return weight / (heightMeters * heightMeters);
}

function getBMICategory(bmi) {

    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Normal";
    if (bmi < 30) return "Overweight";

    return "Obesity range";
}

function calculateTargetCalories(tdee, goal) {

    if (goal === "lose") {
        return tdee * 0.85;
    }

    if (goal === "gain") {
        return tdee * 1.10;
    }

    return tdee;
}

// ===================================
// MEAL PLAN GENERATION
// ===================================

function generateMeals(diet, targetCalories) {

    const template = mealTemplates[diet];

    const originalTotal = template.reduce((total, meal) => {

        return total + meal.foods.reduce((sum, food) => {
            return sum + food[2];
        }, 0);

    }, 0);

    const scale = targetCalories / originalTotal;

    return template.map(meal => {

        return {
            name: meal.name,

            foods: meal.foods.map(food => {

                return {
                    name: food[0],
                    portion: food[1],
                    calories: Math.round(food[2] * scale)
                };

            })
        };

    });
}

// ===================================
// SAFE HTML
// ===================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}

// ===================================
// DISPLAY DIET PLAN
// ===================================

function displayPlan(plan) {

    document.getElementById("welcome").textContent =
        "Hello " + plan.name + "! Here is your daily meal plan.";

    summaryContainer.innerHTML = `

        <div class="summary-card">
            <p>Daily Calories</p>
            <h3>${plan.targetCalories}</h3>
            <small>kcal/day</small>
        </div>

        <div class="summary-card">
            <p>BMR</p>
            <h3>${plan.bmr}</h3>
            <small>kcal/day</small>
        </div>

        <div class="summary-card">
            <p>TDEE</p>
            <h3>${plan.tdee}</h3>
            <small>kcal/day</small>
        </div>

        <div class="summary-card">
            <p>BMI</p>
            <h3>${plan.bmi}</h3>
            <small>${plan.bmiCategory}</small>
        </div>

    `;

    mealPlanContainer.innerHTML = "";

    plan.meals.forEach(meal => {

        const total = meal.foods.reduce(
            (sum, food) => sum + food.calories, 0
        );

        const card = document.createElement("div");
        card.className = "meal-card";

        card.innerHTML = `
            <h3>${escapeHTML(meal.name)}</h3>
            <p><strong>Total: ${total} kcal</strong></p>
            <hr>
            ${meal.foods.map(food => `
                <div class="food-item">
                    <div>
                        <strong>${escapeHTML(food.name)}</strong>
                        <br>
                        <small>${escapeHTML(food.portion)}</small>
                    </div>

                    <span class="food-calories">
                        ${food.calories} kcal
                    </span>
                </div>
            `).join("")}
        `;

        mealPlanContainer.appendChild(card);
    });

    resultSection.classList.remove("hidden");
}

// ===================================
// FORM SUBMISSION
// ===================================

form.addEventListener("submit", function(event) {

    // IMPORTANT: Stops page reload/back
    event.preventDefault();
    event.stopPropagation();

    errorMessage.textContent = "";

    const name = document.getElementById("name").value.trim();
    const age = Number(document.getElementById("age").value);
    const gender = document.getElementById("gender").value;
    const height = Number(document.getElementById("height").value);
    const weight = Number(document.getElementById("weight").value);
    const activity = document.getElementById("activity").value;
    const goal = document.getElementById("goal").value;
    const diet = document.getElementById("diet").value;

    // Validate fields
    if (
        !name ||
        !gender ||
        !activity ||
        !goal ||
        !diet ||
        !Number.isFinite(age) ||
        !Number.isFinite(height) ||
        !Number.isFinite(weight)
    ) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (age < 18 || age > 100) {
        errorMessage.textContent = "Age must be between 18 and 100.";
        return;
    }

    if (height < 100 || height > 250) {
        errorMessage.textContent = "Please enter a valid height.";
        return;
    }

    if (weight < 30 || weight > 300) {
        errorMessage.textContent = "Please enter a valid weight.";
        return;
    }

    // Calculate
    const bmr = calculateBMR(gender, weight, height, age);

    const tdee = bmr * activityFactors[activity];

    const targetCalories = calculateTargetCalories(tdee, goal);

    const bmi = calculateBMI(weight, height);

    // Generate meals
    const meals = generateMeals(diet, targetCalories);

    // Create plan
    currentPlan = {
        id: Date.now().toString(),
        name: name,
        age: age,
        gender: gender,
        height: height,
        weight: weight,
        goal: goal,
        diet: diet,
        bmr: Math.round(bmr),
        tdee: Math.round(tdee),
        targetCalories: Math.round(targetCalories),
        bmi: bmi.toFixed(1),
        bmiCategory: getBMICategory(bmi),
        meals: meals,
        createdAt: new Date().toLocaleDateString()
    };

    // Show result
    displayPlan(currentPlan);

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});

// ===================================
// LOCAL STORAGE
// ===================================

function getSavedPlans() {

    try {

        const data = localStorage.getItem("dietPlannerPlans");

        return data ? JSON.parse(data) : [];

    } catch (error) {

        return [];

    }
}

// Save plan
document.getElementById("save-btn").addEventListener("click", function() {

    if (!currentPlan) {
        alert("Please generate a diet plan first.");
        return;
    }

    const plans = getSavedPlans();

    plans.unshift(currentPlan);

    try {

        localStorage.setItem(
            "dietPlannerPlans",
            JSON.stringify(plans)
        );

        alert("Diet plan saved successfully!");

        displaySavedPlans();

    } catch (error) {

        alert("Could not save plan. Browser storage may be unavailable.");

    }

});

// ===================================
// DISPLAY SAVED PLANS
// ===================================

function displaySavedPlans() {

    const plans = getSavedPlans();

    savedContainer.innerHTML = "";

    if (plans.length === 0) {

        savedContainer.innerHTML =
            '<p class="empty">No saved plans yet.</p>';

        return;
    }

    plans.forEach(plan => {

        const card = document.createElement("div");
        card.className = "saved-card";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = plan.name;

        const info = document.createElement("p");
        info.textContent =
            plan.targetCalories + " kcal/day | " + plan.createdAt;

        details.appendChild(title);
        details.appendChild(info);

        const actions = document.createElement("div");
        actions.className = "saved-actions";

        const viewButton = document.createElement("button");
        viewButton.className = "view-btn";
        viewButton.textContent = "View";

        viewButton.addEventListener("click", function() {

            currentPlan = plan;

            displayPlan(plan);

            resultSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            if (!confirm("Delete this saved plan?")) {
                return;
            }

            const updatedPlans = getSavedPlans().filter(
                item => item.id !== plan.id
            );

            localStorage.setItem(
                "dietPlannerPlans",
                JSON.stringify(updatedPlans)
            );

            displaySavedPlans();

        });

        actions.appendChild(viewButton);
        actions.appendChild(deleteButton);

        card.appendChild(details);
        card.appendChild(actions);

        savedContainer.appendChild(card);

    });

}

// ===================================
// INITIALIZE APPLICATION
// ===================================

displaySavedPlans();

console.log("DietPlanner application loaded successfully!");
