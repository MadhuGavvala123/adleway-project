const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const { connectDB } = require('../config/db');
const Template = require('../models/Template');
const IndustryTheme = require('../models/IndustryTheme');
const { TEMPLATES, INDUSTRY_THEMES } = require('./seedData');

async function seedReferenceData() {
  for (const tpl of TEMPLATES) {
    await Template.findOneAndUpdate(
      { tier_key: tpl.tier_key },
      { $set: tpl },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  }

  for (const theme of INDUSTRY_THEMES) {
    await IndustryTheme.findOneAndUpdate(
      { industry_key: theme.industry_key },
      { $set: theme },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  }
}

if (require.main === module) {
  connectDB()
    .then(async () => {
      await seedReferenceData();
      console.log(`Seeded ${TEMPLATES.length} templates and ${INDUSTRY_THEMES.length} industry themes.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedReferenceData };
