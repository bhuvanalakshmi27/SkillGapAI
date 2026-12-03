const { seedCareerRoles } = require("./careerRoles");
const { seedSkillTests } = require("./skillTests");

async function initializeSeedData() {
  await seedCareerRoles();
  await seedSkillTests();

  console.log("Predefined career roles and skill tests initialized.");
}

module.exports = initializeSeedData;
