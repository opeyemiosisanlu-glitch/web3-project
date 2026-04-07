const fs = require("fs");

const totalNFTs = 10000; // Your total count
const metadataArray = [];

// Arrays of possible traits to randomize for your aliens
const backgrounds = [
  "Neon Red",
  "Void",
  "Orange",
  "Green",
  "Blue",
  "Deep Space",
  "Cyber Matrix",
  "Crimson Core",
];
const palettes = [
  "Gold",
  "Silver",
  "Bronze",
  "Iron",
  "Neon",
  "Chrome",
  "Obsidian",
];
const expressions = [
  "Angry",
  "Calm",
  "Sad",
  "Happy",
  "Blank",
  "Fierce",
  "Glitch",
];
const mouths = [
  "Fangs",
  "Sealed",
  "Open",
  "Smile",
  "None",
  "Mandibles",
  "Tusks",
];
const auras = [
  "Fire",
  "None",
  "Poison",
  "Holy",
  "Electric",
  "Dark Matter",
  "Plasma",
];
const corruptions = ["None", "Glitch", "High", "Low", "Fatal", "Corroded"];
const sigils = ["Alpha", "Beta", "Gamma", "Delta", "Omega", "Zeta", "Sigma"];

// Helper function to pick a random trait
const randomTrait = (arr) => arr[Math.floor(Math.random() * arr.length)];

console.log("Generating 5,000 metadata files...");

// Loop 5000 times to create the map
for (let i = 1; i <= totalNFTs; i++) {
  // Formats the ID like #0001, #0042, #5000
  const formattedId = "#" + String(i).padStart(4, "0");

  metadataArray.push({
    id: formattedId,
    image: `images/${i}.png`, // Perfectly maps to your new PNG files
    minted: false,
    owner: null,
    attrs: {
      bg: randomTrait(backgrounds),
      pal: randomTrait(palettes),
      exp: randomTrait(expressions),
      mouth: randomTrait(mouths),
      aura: randomTrait(auras),
      corr: randomTrait(corruptions),
      sigil: randomTrait(sigils),
    },
  });
}

// Write it all to the JSON file
fs.writeFileSync("_metadata.json", JSON.stringify(metadataArray, null, 2));

console.log(
  `✅ Success! _metadata.json has been created with ${totalNFTs} perfectly mapped aliens.`,
);
