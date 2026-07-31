import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const user = await prisma.user.upsert({
    where: { email: "chef@example.com" },
    update: {},
    create: {
      name: "Sample Chef",
      email: "chef@example.com",
      password: passwordHash,
    },
  });

  const categoryNames = ["Breakfast", "Lunch", "Dinner", "Dessert", "Snack", "Vegan"];
  const categories: Record<string, string> = {};
  for (const name of categoryNames) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    categories[name] = category.id;
  }

  const recipes = [
    {
      title: "Classic Pancakes",
      description: "Fluffy homemade pancakes perfect for a weekend breakfast.",
      instructions:
        "1. Whisk flour, sugar, baking powder, and salt.\n2. Mix in milk, egg, and melted butter.\n3. Pour batter onto a hot griddle.\n4. Cook until golden on both sides.\n5. Serve with maple syrup.",
      prepTime: 10,
      cookTime: 15,
      servings: 4,
      difficulty: "Easy",
      imageUrl: "https://images.unsplash.com/photo-1528207776546-365bb710ee93",
      categoryId: categories["Breakfast"],
      ingredients: [
        { name: "All-purpose flour", quantity: "1.5 cups" },
        { name: "Sugar", quantity: "2 tbsp" },
        { name: "Baking powder", quantity: "2 tsp" },
        { name: "Milk", quantity: "1.25 cups" },
        { name: "Egg", quantity: "1" },
        { name: "Melted butter", quantity: "3 tbsp" },
      ],
    },
    {
      title: "Spaghetti Aglio e Olio",
      description: "A simple Italian pasta with garlic, olive oil, and chili flakes.",
      instructions:
        "1. Cook spaghetti until al dente.\n2. Gently fry sliced garlic in olive oil until golden.\n3. Add chili flakes and cooked pasta.\n4. Toss with parsley and parmesan, season, and serve.",
      prepTime: 10,
      cookTime: 15,
      servings: 2,
      difficulty: "Easy",
      imageUrl: "https://images.unsplash.com/photo-1608219992759-8d74ed8d76eb",
      categoryId: categories["Dinner"],
      ingredients: [
        { name: "Spaghetti", quantity: "200g" },
        { name: "Garlic cloves", quantity: "4, sliced" },
        { name: "Olive oil", quantity: "4 tbsp" },
        { name: "Chili flakes", quantity: "1 tsp" },
        { name: "Parsley", quantity: "2 tbsp, chopped" },
        { name: "Parmesan", quantity: "to taste" },
      ],
    },
    {
      title: "Grilled Chicken Caesar Salad",
      description: "A hearty salad with grilled chicken, crisp romaine, and creamy dressing.",
      instructions:
        "1. Season and grill chicken breast until cooked through.\n2. Chop romaine lettuce.\n3. Toss lettuce with Caesar dressing, croutons, and parmesan.\n4. Slice chicken and place on top.",
      prepTime: 15,
      cookTime: 15,
      servings: 2,
      difficulty: "Medium",
      imageUrl: "https://images.unsplash.com/photo-1546793665-c74683f339c1",
      categoryId: categories["Lunch"],
      ingredients: [
        { name: "Chicken breast", quantity: "2" },
        { name: "Romaine lettuce", quantity: "1 head" },
        { name: "Caesar dressing", quantity: "1/4 cup" },
        { name: "Croutons", quantity: "1 cup" },
        { name: "Parmesan", quantity: "1/4 cup, shaved" },
      ],
    },
    {
      title: "Chocolate Lava Cake",
      description: "Rich chocolate cake with a molten center, ready in under 30 minutes.",
      instructions:
        "1. Melt chocolate and butter together.\n2. Whisk in sugar, eggs, and flour.\n3. Pour into greased ramekins.\n4. Bake at 220C for 10-12 minutes.\n5. Let rest briefly, then invert onto plates and serve.",
      prepTime: 10,
      cookTime: 12,
      servings: 4,
      difficulty: "Medium",
      imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c",
      categoryId: categories["Dessert"],
      ingredients: [
        { name: "Dark chocolate", quantity: "200g" },
        { name: "Butter", quantity: "150g" },
        { name: "Sugar", quantity: "150g" },
        { name: "Eggs", quantity: "4" },
        { name: "Flour", quantity: "50g" },
      ],
    },
    {
      title: "Vegan Buddha Bowl",
      description: "A colorful, nutrient-packed bowl with roasted vegetables and tahini dressing.",
      instructions:
        "1. Roast sweet potato, chickpeas, and broccoli with olive oil and spices.\n2. Cook quinoa according to package instructions.\n3. Assemble bowl with quinoa, roasted vegetables, and fresh greens.\n4. Drizzle with tahini dressing.",
      prepTime: 15,
      cookTime: 25,
      servings: 2,
      difficulty: "Easy",
      imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
      categoryId: categories["Vegan"],
      ingredients: [
        { name: "Quinoa", quantity: "1 cup" },
        { name: "Sweet potato", quantity: "1, cubed" },
        { name: "Chickpeas", quantity: "1 can" },
        { name: "Broccoli", quantity: "1 head" },
        { name: "Tahini", quantity: "3 tbsp" },
        { name: "Lemon juice", quantity: "1 tbsp" },
      ],
    },
    {
      title: "Homemade Guacamole",
      description: "A quick, fresh guacamole perfect for snacking or parties.",
      instructions:
        "1. Mash ripe avocados in a bowl.\n2. Mix in diced onion, tomato, cilantro, and jalapeno.\n3. Add lime juice and salt to taste.\n4. Serve with tortilla chips.",
      prepTime: 10,
      cookTime: 0,
      servings: 4,
      difficulty: "Easy",
      imageUrl: "https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c",
      categoryId: categories["Snack"],
      ingredients: [
        { name: "Ripe avocados", quantity: "3" },
        { name: "Red onion", quantity: "1/4, diced" },
        { name: "Tomato", quantity: "1, diced" },
        { name: "Cilantro", quantity: "2 tbsp, chopped" },
        { name: "Jalapeno", quantity: "1, minced" },
        { name: "Lime juice", quantity: "2 tbsp" },
      ],
    },
  ];

  for (const recipe of recipes) {
    const existing = await prisma.recipe.findFirst({ where: { title: recipe.title } });
    if (existing) continue;

    await prisma.recipe.create({
      data: {
        title: recipe.title,
        description: recipe.description,
        instructions: recipe.instructions,
        prepTime: recipe.prepTime,
        cookTime: recipe.cookTime,
        servings: recipe.servings,
        difficulty: recipe.difficulty,
        imageUrl: recipe.imageUrl,
        categoryId: recipe.categoryId,
        authorId: user.id,
        ingredients: { create: recipe.ingredients },
      },
    });
  }

  console.log("Seed complete. Sample login: chef@example.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
