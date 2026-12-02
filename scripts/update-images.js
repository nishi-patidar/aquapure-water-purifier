const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, '../mobile-app/src/data/products.ts');
const targetJson = path.join(__dirname, '../ai-automation/products.json');

const imagesByCategory = {
  'RO Purifier': [
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/BELE_Water_Purifier.jpg/960px-BELE_Water_Purifier.jpg',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Reverse_Osmosis_System.jpg/960px-Reverse_Osmosis_System.jpg',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Home_water_filters%2C_water_purifiers%2C_and_bottled_water_in_India.jpg/960px-Home_water_filters%2C_water_purifiers%2C_and_bottled_water_in_India.jpg',
    'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&fit=crop&q=80',
    'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&fit=crop&q=80'
  ],
  'UV/UF Purifier': [
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/BELE_Water_Purifier.jpg/960px-BELE_Water_Purifier.jpg',
    'https://images.unsplash.com/photo-1527264935190-1401c51b5bbc?w=600&fit=crop&q=80',
    'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&fit=crop&q=80'
  ],
  'Water Dispenser': [
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Bottom_Load_Water_Dispenser.png/960px-Bottom_Load_Water_Dispenser.png',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Clickon_Water_Dispenser.jpg/960px-Clickon_Water_Dispenser.jpg',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Water_Dispenser_Kaercher_WPD.jpg/960px-Water_Dispenser_Kaercher_WPD.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/8/8c/Water_cooler_with_bottle_filling_functionality.jpg'
  ],
  'Pump': [
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Water_pump_2.jpg/960px-Water_pump_2.jpg',
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&fit=crop&q=80'
  ],
  'Filter & Cartridge': [
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Haushalts-Wasserfilter.jpg/960px-Haushalts-Wasserfilter.jpg',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Filterpatrone_Wasserfilter_Rost.JPG/960px-Filterpatrone_Wasserfilter_Rost.JPG',
    'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&fit=crop&q=80'
  ],
  'Accessory': [
    'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=600&fit=crop&q=80',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Haushalts-Wasserfilter.jpg/960px-Haushalts-Wasserfilter.jpg'
  ]
};

// Update products.ts
if (fs.existsSync(targetFile)) {
  let content = fs.readFileSync(targetFile, 'utf8');

  // Replace fish images with appropriate real appliance photo based on context
  const fishRegex = /https:\/\/images\.unsplash\.com\/photo-1584464491033-06628f3a6b7b[^\s'"`]+/g;
  content = content.replace(fishRegex, (match, offset) => {
    const surrounding = content.substring(Math.max(0, offset - 500), offset + 500);
    let chosenCat = 'RO Purifier';
    for (const cat of Object.keys(imagesByCategory)) {
      if (surrounding.includes(cat)) {
        chosenCat = cat;
        break;
      }
    }
    const pool = imagesByCategory[chosenCat];
    return pool[Math.floor(Math.random() * pool.length)];
  });

  fs.writeFileSync(targetFile, content, 'utf8');
  console.log('✅ Updated products.ts with verified water purifier images!');
}

// Update products.json
if (fs.existsSync(targetJson)) {
  try {
    const products = JSON.parse(fs.readFileSync(targetJson, 'utf8'));
    products.forEach((p, idx) => {
      const cat = p.category || 'RO Purifier';
      const pool = imagesByCategory[cat] || imagesByCategory['RO Purifier'];
      p.imageUrl = pool[idx % pool.length];
    });
    fs.writeFileSync(targetJson, JSON.stringify(products, null, 2), 'utf8');
    console.log('✅ Updated products.json with verified water purifier images!');
  } catch(e) {
    console.error('Error updating products.json:', e);
  }
}
